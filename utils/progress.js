// 做菜进度 · 纯本机缓存
// - 不上云、不依赖登录：勾选直接写 wx.setStorageSync，离线/云不可用都照常可用
// - 每道菜一个独立 key：xs_progress_<recipeId>，多菜品互不干扰、各自独立计时
// - 「最近在做」的加入场景（2026-11-22 修订）：只要对一道菜真正动过手就入列——
//   勾食材 main-*/extra-*、勾洗切备 prep-*、勾做法 step-*，或进入/推进做菜模式，
//   一律算「在做」并启动 24h 计时；仅浏览详情页、无任何勾选且没进做菜模式 → 不入列。
//   阶段由「我的」页按勾选分布 + cookStep 显示为「备料中 / 备菜中 / 做到第 K 步 / 已完成」。
//   修订原因：旧版把「只勾食材」排除在外，用户勾完食材再返回首页，
//   「我的 - 做菜进度」却显示「暂无」，找不到刚做的那道菜。
// - 绝对 24 小时：从 startedAt（首次动手）起算，后续操作只刷新 updatedAt，绝不续期
//   到点由 load() 惰性清理 + app.onLaunch 的 pruneExpired() 兜底
// - 记录结构：{ checked, startedAt, updatedAt, cookStep }
//   cookStep：做菜模式当前所处步骤（0-based，等于步骤总数表示已完成），缺省 -1 表示未进入
const PREFIX = 'xs_progress_';
const TTL = 24 * 60 * 60 * 1000;

function currentTime() {
  return Date.now();
}

function keyOf(recipeId) {
  return PREFIX + String(recipeId);
}

function countBy(checked, predicate) {
  return Object.keys(checked).filter((key) => !!checked[key] && predicate(key)).length;
}

function countChecked(checked) {
  return Object.keys(checked).filter((key) => !!checked[key]).length;
}

function hasChecked(checked) {
  return countChecked(checked) > 0;
}

function normalizeCookStep(raw) {
  return typeof raw === 'number' && isFinite(raw) && raw >= 0 ? Math.floor(raw) : -1;
}

function readRecord(recipeId) {
  let raw;
  try {
    raw = wx.getStorageSync(keyOf(recipeId));
  } catch (error) {
    return null;
  }
  if (!raw || typeof raw !== 'object') return null;
  const checked = raw.checked && typeof raw.checked === 'object' && !Array.isArray(raw.checked)
    ? raw.checked : {};
  const now = currentTime();
  let startedAt = Number(raw.startedAt) || 0;
  let updatedAt = Number(raw.updatedAt) || startedAt || now;
  // 系统时间被往回调时修正为当前时间，避免进度永不过期
  if (startedAt > now) startedAt = now;
  if (updatedAt > now) updatedAt = now;
  return {
    checked: checked,
    startedAt: startedAt,
    updatedAt: updatedAt,
    cookStep: normalizeCookStep(raw.cookStep),
  };
}

// startedAt = 0 是旧版本遗留的「纯食材」记录，不视为过期；由 listActive() 就地补记起点
function isExpired(record, now) {
  if (!record || !record.startedAt) return false;
  return now - record.startedAt >= TTL;
}

function removeRecord(recipeId) {
  try {
    wx.removeStorageSync(keyOf(recipeId));
  } catch (error) {
    // 存储不可用时静默忽略，不阻断使用
  }
}

function emptyState(expired) {
  return {
    checked: {},
    startedAt: 0,
    updatedAt: 0,
    cookStep: -1,
    remainingMs: TTL,
    expired: !!expired,
  };
}

// 读取一道菜的进度；过期则删 key 并返回空态（expired=true 供页面提示一次）
function load(recipeId) {
  const now = currentTime();
  const record = readRecord(recipeId);
  if (!record) return emptyState(false);
  if (isExpired(record, now)) {
    removeRecord(recipeId);
    return emptyState(true);
  }
  return {
    checked: record.checked,
    startedAt: record.startedAt,
    updatedAt: record.updatedAt,
    cookStep: record.cookStep,
    remainingMs: record.startedAt
      ? Math.max(0, record.startedAt + TTL - now)
      : TTL,
    expired: false,
  };
}

// 保存进度：startedAt 一旦建立且未过期就固定不变（绝对计时不续期）
// extra.cookStep 由做菜模式传入；不传时沿用已有值，避免详情页取消勾选时把步骤位置冲掉
function save(recipeId, checked, extra) {
  const now = currentTime();
  const old = readRecord(recipeId);
  const fresh = isExpired(old, now);
  const value = checked && typeof checked === 'object' && !Array.isArray(checked) ? checked : {};
  const hasExtraStep = extra && typeof extra.cookStep === 'number' && extra.cookStep >= 0;
  const cookStep = hasExtraStep ? Math.floor(extra.cookStep) : (old ? old.cookStep : -1);
  // 任意勾选，或进入过做菜模式，都算「开始做这道菜」
  const engaged = hasChecked(value) || cookStep >= 0;
  let startedAt;
  if (old && !fresh && old.startedAt) {
    startedAt = old.startedAt;
  } else if (engaged) {
    startedAt = now;
  } else {
    startedAt = 0;
  }
  const record = {
    checked: value,
    startedAt: startedAt,
    updatedAt: now,
    cookStep: cookStep,
  };
  try {
    wx.setStorageSync(keyOf(recipeId), record);
  } catch (error) {
    // 存储不可用时本次会话仍可用，不阻断使用
  }
  return {
    startedAt: record.startedAt,
    updatedAt: record.updatedAt,
    remainingMs: startedAt ? Math.max(0, startedAt + TTL - now) : TTL,
    renewed: fresh,
    active: !!startedAt,
    cookStep: cookStep,
  };
}

// 重置：直接删掉该菜的本地记录
function reset(recipeId) {
  removeRecord(recipeId);
}

// 冷启动清理：扫所有 xs_progress_ 前缀的 key
// 1) 已开始计时且过 24h → 清；2) 旧版纯食材记录 24h 没动过 → 也清，避免空记录堆积
function pruneExpired() {
  let keys = [];
  try {
    keys = wx.getStorageInfoSync().keys || [];
  } catch (error) {
    return 0;
  }
  const now = currentTime();
  let removed = 0;
  keys.forEach((key) => {
    if (key.indexOf(PREFIX) !== 0) return;
    const recipeId = key.slice(PREFIX.length);
    const record = readRecord(recipeId);
    if (!record) return;
    const staleLegacy = !record.startedAt && record.cookStep < 0 &&
      now - record.updatedAt >= TTL;
    if (isExpired(record, now) || staleLegacy) {
      try {
        wx.removeStorageSync(key);
        removed += 1;
      } catch (error) {
        // 忽略单条删除失败
      }
    }
  });
  return removed;
}

// 「最近在做」列表：未过期 + 有任意勾选或进过做菜模式 + 计时已启动，按最近操作倒序
// 返回三类勾选计数与 cookStep，供页面显示「备料中 / 备菜中 / 做到第 K 步 / 已完成」
function listActive() {
  let keys = [];
  try {
    keys = (wx.getStorageInfoSync().keys || []).filter((key) => key.indexOf(PREFIX) === 0);
  } catch (error) {
    return [];
  }
  const now = currentTime();
  const list = [];
  keys.forEach((key) => {
    const recipeId = key.slice(PREFIX.length);
    const record = readRecord(recipeId);
    if (!record) return;
    if (isExpired(record, now)) {
      removeRecord(recipeId);
      return;
    }
    const checkedCount = countChecked(record.checked);
    const inCookMode = record.cookStep >= 0;
    // 动手项全部取消且没进过做菜模式 → 退出列表，不留幽灵条目（startedAt 仍保留，不续期）
    if (checkedCount === 0 && !inCookMode) return;
    // 兼容旧版：有勾选但 startedAt=0 的纯食材记录，按最后一次操作时间补记起点，
    // 旧进度不丢，且 24h 绝对计时口径与新记录一致
    let startedAt = record.startedAt;
    if (!startedAt) {
      startedAt = Math.min(record.updatedAt || now, now);
      try {
        wx.setStorageSync(key, {
          checked: record.checked,
          startedAt: startedAt,
          updatedAt: record.updatedAt,
          cookStep: record.cookStep,
        });
      } catch (error) {
        // 迁移失败不影响本次展示
      }
    }
    const stepCount = countBy(record.checked, (k) => /^step-/.test(k));
    const prepCount = countBy(record.checked, (k) => /^prep-/.test(k));
    list.push({
      recipeId: recipeId,
      checkedCount: checkedCount,
      ingredientCount: countBy(record.checked, (k) => /^(main|extra)-/.test(k)),
      prepCount: prepCount,
      stepCount: stepCount,
      cookStep: record.cookStep,
      startedAt: startedAt,
      updatedAt: record.updatedAt,
      remainingMs: Math.max(0, startedAt + TTL - now),
    });
  });
  list.sort((a, b) => b.updatedAt - a.updatedAt);
  return list;
}

// 清除本机全部做菜进度：只删 xs_progress_ 前缀的 key，不碰昵称等其他缓存
function clearAll() {
  let removed = 0;
  try {
    const keys = wx.getStorageInfoSync().keys || [];
    keys.forEach((key) => {
      if (key.indexOf(PREFIX) !== 0) return;
      try {
        wx.removeStorageSync(key);
        removed += 1;
      } catch (error) {
        // 忽略单条删除失败
      }
    });
  } catch (error) {
    return 0;
  }
  return removed;
}

// 正计时文案：从 startedAt 起累计的分钟数，不倒计时。
// - 前 1 分钟（<60s）显示「刚开始」，避免刚开火就显示 0 分钟
// - 用时间戳算差，切前后台/息屏后回前台自动续算，不依赖会被冻结的定时器
function elapsedText(startedAt) {
  if (!startedAt) return '刚开始';
  const ms = Math.max(0, currentTime() - startedAt);
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return '刚开始';
  return '已用 ' + minutes + ' 分钟';
}

module.exports = { TTL, load, save, reset, pruneExpired, listActive, clearAll, elapsedText };
