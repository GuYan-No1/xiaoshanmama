// 宝宝昵称 · 共享数据层（首页欢迎语 / 个人中心设置共用）
//
// 昵称规范（替代「最多两个汉字」的硬限制）：
//   - 字符白名单：中文、英文字母、数字；空格 / emoji / 标点一律丢弃
//   - 按「显示宽度」计：汉字 = 2，字母/数字 = 1，上限 6（≈3 个汉字 / 6 个字母）
//     这样「一一」「小糯米」「Emma」都能用，又不会把首页欢迎语挤换行
//   - 称呼：有昵称 -> `${昵称}妈`，无昵称 -> 「宝宝妈」
//
// 存储策略：本地优先（打开即用、非强制），有会话时后台同步到云端
// baby_profile（RLS owner-only）实现换设备同步；云不可用时静默降级为纯本地。
// 微信静默登录后不再有主动退出操作，昵称随微信身份走，无需按账号清空。

const { cloud, cloudEnabled, cloudError } = require('./cloud');
const { createTableAccess } = require('./workbuddy-data-access');

const KEY_NICKNAME = 'babyNickname';
const KEY_PROMPTED = 'babyNicknamePrompted';
const MAX_WIDTH = 6;

const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fa5\u3007]/;
const ALLOWED_RE = /[\u3400-\u4dbf\u4e00-\u9fa5\u3007a-zA-Z0-9]/;

let syncing = false; // 正在推送，避免 hydrate 读到云端旧值覆盖本地
let dirty = false;   // 上次推送失败，本地有改动待补推

function charWidth(ch) {
  return CJK_RE.test(ch) ? 2 : 1;
}

// 过滤非法字符并按显示宽度截断，返回 { value, width, truncated }
function normalize(input) {
  const raw = typeof input === 'string' ? input : '';
  let value = '';
  let width = 0;
  let truncated = false;
  const chars = Array.from(raw);
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (!ALLOWED_RE.test(ch)) continue;
    const w = charWidth(ch);
    if (width + w > MAX_WIDTH) {
      truncated = true;
      break;
    }
    value += ch;
    width += w;
  }
  return { value: value, width: width, truncated: truncated };
}

function momLabel(nickname) {
  const value = normalize(nickname).value;
  return value ? value + '妈' : '宝宝妈';
}

function readLocal() {
  try {
    const nickname = wx.getStorageSync(KEY_NICKNAME);
    const prompted = wx.getStorageSync(KEY_PROMPTED);
    return {
      nickname: typeof nickname === 'string' ? nickname : '',
      prompted: prompted === '1' || prompted === true,
    };
  } catch (error) {
    return { nickname: '', prompted: false };
  }
}

function writeLocal(nickname, prompted) {
  try {
    wx.setStorageSync(KEY_NICKNAME, nickname);
    if (prompted !== undefined) {
      wx.setStorageSync(KEY_PROMPTED, prompted ? '1' : '0');
    }
  } catch (error) {
    // 存储不可用时仍让本次会话生效，不阻断使用
  }
}

// 同步读取当前展示状态：页面 onShow 首屏立即渲染，不等网络
function getLocalState() {
  const local = readLocal();
  const nickname = normalize(local.nickname).value;
  return {
    nickname: nickname,
    momLabel: momLabel(nickname),
    prompted: local.prompted,
    showPrompt: !nickname && !local.prompted,
  };
}

// 保存昵称：同步写本地并立刻返回，云同步由 syncNickname 后台完成
function saveLocal(input) {
  const value = normalize(input).value;
  writeLocal(value, true); // 一旦设置过（含清空），不再自动弹首次引导
  dirty = true;            // 标记有改动待同步
  return getLocalState();
}

// 跳过首次引导：不写昵称，只记住「别再问了」
function skipLocal() {
  const local = readLocal();
  writeLocal(normalize(local.nickname).value, true);
  return getLocalState();
}

const TABLE = 'baby_profile';

let access = null;
if (cloudEnabled && cloud) {
  // SDK 半可用（如未构建 npm）时不能让整个模块加载失败：降级为纯本地昵称
  try {
    access = createTableAccess(cloud, {
      table: TABLE,
      columns: ['id', 'nickname', 'updated_at'],
      fromRow(row) {
        return {
          rowId: row.id,
          nickname: normalize(row.nickname).value,
          updatedAt: row.updated_at,
        };
      },
      toRow(payload) {
        const row = {};
        if (payload.nickname !== undefined) row.nickname = payload.nickname;
        if (payload.updatedAt !== undefined) row.updated_at = payload.updatedAt;
        return row;
      },
    });
  } catch (error) {
    access = null;
    console.warn('[小膳妈妈] 宝宝昵称云端访问未就绪：' + (error && error.message));
  }
}

function cloudUnavailable() {
  return {
    code: 'CLOUD_UNAVAILABLE',
    message: cloudError ? '云服务未就绪：' + cloudError : '云服务暂不可用',
  };
}

// 把当前本地昵称推到云端（upsert：有记录 update，无记录 create）
async function pushToCloud(nickname) {
  if (!access) return { error: cloudUnavailable() };
  const stamp = new Date().toISOString();
  const listed = await access.list();
  if (listed.error) return { error: listed.error };
  const row = (listed.data || [])[0];
  if (row) {
    const result = await access.update(row.rowId, {
      nickname: nickname,
      updatedAt: stamp,
    });
    return { error: result.error };
  }
  const result = await access.create({ nickname: nickname, updatedAt: stamp });
  if (result.error && result.error.code === '23505') {
    // 并发下唯一约束冲突：重取后改为更新，避免重复行
    const again = await access.list();
    const existing = (again.data || [])[0];
    if (!again.error && existing) {
      const retry = await access.update(existing.rowId, {
        nickname: nickname,
        updatedAt: stamp,
      });
      return { error: retry.error };
    }
  }
  return { error: result.error };
}

// 后台同步：页面保存后调用，不 await，失败静默降级为本地
async function syncNickname() {
  if (syncing) return { synced: false, error: null };
  const nickname = normalize(readLocal().nickname).value;
  syncing = true;
  try {
    const result = await pushToCloud(nickname);
    if (!result.error) dirty = false;
    return { synced: !result.error, error: result.error || null };
  } catch (error) {
    return { synced: false, error: error };
  } finally {
    syncing = false;
  }
}

// 已登录时从云端对齐：云端有记录一律为准；云端无记录则把本地值补推上去（首次登录迁移）
// 返回 { nickname, changed, error }
async function hydrateFromCloud() {
  const local = normalize(readLocal().nickname).value;
  if (!access) return { nickname: local, changed: false, error: cloudUnavailable() };
  if (syncing || dirty) {
    // 本地有未同步/正在同步的改动，优先补推，避免被云端旧值覆盖
    const pushed = await syncNickname();
    return { nickname: local, changed: false, error: pushed.error };
  }
  const listed = await access.list();
  if (listed.error) return { nickname: local, changed: false, error: listed.error };
  const row = (listed.data || [])[0];
  if (row) {
    if (row.nickname !== local) {
      writeLocal(row.nickname, true);
      return { nickname: row.nickname, changed: true, error: null };
    }
    return { nickname: local, changed: false, error: null };
  }
  if (local) {
    const pushed = await syncNickname();
    return { nickname: local, changed: false, error: pushed.error };
  }
  return { nickname: '', changed: false, error: null };
}

// 仅清除本机昵称缓存；云端副本保留，换设备登录仍可同步回来
function clearLocal() {
  try {
    wx.removeStorageSync(KEY_NICKNAME);
  } catch (error) {
    // 存储不可用时静默忽略
  }
}

module.exports = {
  MAX_WIDTH,
  clearLocal,
  normalize,
  momLabel,
  getLocalState,
  saveLocal,
  skipLocal,
  syncNickname,
  hydrateFromCloud,
};
