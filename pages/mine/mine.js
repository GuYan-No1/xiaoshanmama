// 「我的」：简洁个人中心
// 微信静默登录在 app.js 统一完成，仅用于宝宝昵称的云端对齐；做菜进度已改纯本地，不受登录影响
// 昵称编辑为本页弹窗，复用 nickname-form 组件与 baby-nickname 数据层
const babyNickname = require('../../utils/baby-nickname.js');
const progress = require('../../utils/progress.js');
const settings = require('../../utils/settings.js');
const { getRecipeById } = require('../../utils/recipes.js');

function formatRemaining(ms) {
  const hours = Math.ceil(ms / 3600000);
  if (hours >= 1) return '约 ' + hours + ' 小时后清理';
  return Math.max(1, Math.ceil(ms / 60000)) + ' 分钟后清理';
}

// 按勾选分布 + 做菜模式位置给出阶段：备料中 / 备菜中 / 做到第 K 步 / 已完成
function stageText(item, recipe) {
  const totalSteps = recipe && recipe.steps ? recipe.steps.length : 0;
  if (totalSteps > 0 && (item.stepCount >= totalSteps || item.cookStep >= totalSteps)) return '已完成';
  if (item.stepCount > 0) return '做到第 ' + item.stepCount + '/' + totalSteps + ' 步';
  if (item.cookStep >= 0 && totalSteps > 0) {
    return '做到第 ' + Math.min(item.cookStep + 1, totalSteps) + '/' + totalSteps + ' 步';
  }
  if (item.prepCount > 0) return '备菜中';
  if (item.ingredientCount > 0) return '备料中';
  return '刚开始';
}

Page({
  data: {
    progressText: '本机保存 · 24 小时后自动清理',
    progressExpanded: false,
    activeSummary: '暂无',
    activeCount: 0,
    activeList: [],
    babyNickname: '',
    babyMomLabel: '宝宝妈',
    showNicknameModal: false,
    toastText: '',
    toastVisible: false,
    reduceMotion: false,
    showClearConfirm: false,
    showDeleteConfirm: false,
    pendingDeleteId: '',
    pendingDeleteName: '',
  },

  onShow() {
    this.refreshProfile();
    this.refreshProgress();
    this.restore();
    this.setData({ reduceMotion: settings.getReduceMotion() });
  },

  onHide() {
    this.clearLocalToast();
  },

  onUnload() {
    this.clearLocalToast();
  },

  refreshProfile() {
    const state = babyNickname.getLocalState();
    this.setData({
      babyNickname: state.nickname,
      babyMomLabel: state.momLabel,
    });
  },

  // 「最近在做」：只读本机缓存，按最近操作倒序；分「进行中 / 已完成」两组
  refreshProgress() {
    const doing = [];
    const done = [];
    progress.listActive().forEach((item) => {
      const recipe = getRecipeById(item.recipeId);
      const stage = stageText(item, recipe);
      const checkedText = item.checkedCount > 0 ? ' · 已勾 ' + item.checkedCount + ' 项' : '';
      const row = {
        recipeId: item.recipeId,
        name: recipe ? recipe.name : item.recipeId,
        sub: stage + checkedText + ' · ' + formatRemaining(item.remainingMs),
      };
      if (stage === '已完成') done.push(row); else doing.push(row);
    });
    const total = doing.length + done.length;
    const patch = {
      doingList: doing,
      doneList: done,
      activeCount: total,
      activeList: doing.concat(done),
      activeSummary: total ? '最近在做 ' + total + ' 道' : '暂无',
    };
    // 首次进入按有无在做的菜决定默认展开；用户手动切换过就尊重其选择
    if (!this._progressTouched) patch.progressExpanded = total > 0;
    this.setData(patch);
  },

  toggleProgress() {
    this._progressTouched = true;
    this.setData({ progressExpanded: !this.data.progressExpanded });
  },

  // 会话只用于宝宝昵称云端对齐；云不可用静默跳过，不影响本地进度展示
  async restore() {
    const result = await getApp().ensureSession();
    if (result.unavailable || result.error || !result.data) return;
    const hydrated = await babyNickname.hydrateFromCloud();
    if (hydrated.changed) this.refreshProfile();
  },

  openActiveRecipe(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id });
  },

  // —— 宝宝昵称弹窗 ——
  openNickname() {
    this.setData({ showNicknameModal: true });
  },

  closeNickname() {
    this.setData({ showNicknameModal: false });
  },

  // 页面内自定义 toast：底部居中 + 200ms 淡入淡出，2 秒后自动消失。
  // 不调用原生提示接口（应用卡预览层会把它渲染成常驻横条）。
  showLocalToast(text) {
    if (this._toastTimer) clearTimeout(this._toastTimer);
    if (this._toastHideTimer) clearTimeout(this._toastHideTimer);
    this.setData({ toastText: text, toastVisible: true });
    this._toastTimer = setTimeout(() => {
      this._toastTimer = null;
      this.setData({ toastVisible: false });
      // 等淡出动画结束再清空文案，避免文字先消失
      this._toastHideTimer = setTimeout(() => {
        this._toastHideTimer = null;
        this.setData({ toastText: '' });
      }, 200);
    }, 2000);
  },

  clearLocalToast() {
    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
    }
    if (this._toastHideTimer) {
      clearTimeout(this._toastHideTimer);
      this._toastHideTimer = null;
    }
    if (this.data.toastText) this.setData({ toastText: '', toastVisible: false });
  },

  // 单条删除：二次确认
  openDeleteConfirm(event) {
    const id = event.currentTarget.dataset.id;
    const row = this.data.activeList.find((item) => item.recipeId === id);
    this.setData({
      showDeleteConfirm: true,
      pendingDeleteId: id,
      pendingDeleteName: row ? row.name : '这道菜',
    });
  },
  closeDeleteConfirm() {
    this.setData({ showDeleteConfirm: false, pendingDeleteId: '' });
  },
  confirmDeleteOne() {
    const id = this.data.pendingDeleteId;
    if (id) progress.reset(id);
    this.setData({ showDeleteConfirm: false, pendingDeleteId: '' });
    this.refreshProgress();
    this.showLocalToast('这条不做了，已经删掉');
  },

  // 减少动效开关：本地持久化，各页 onShow 读取后注入根类
  onReduceMotionChange(event) {
    const value = !!event.detail.value;
    settings.setReduceMotion(value);
    this.setData({ reduceMotion: value });
  },

  // 清除本机数据：二次确认，明确告知影响范围
  openClearConfirm() {
    this.setData({ showClearConfirm: true });
  },
  closeClearConfirm() {
    this.setData({ showClearConfirm: false });
  },
  confirmClearAll() {
    progress.clearAll();
    babyNickname.clearLocal();
    this.setData({
      showClearConfirm: false,
      activeList: [],
      activeCount: 0,
      progressExpanded: false,
      babyNickname: '',
      babyMomLabel: '宝宝妈',
    });
    this.showLocalToast('本机的进度和昵称都清掉了');
  },

  onNicknameSave(event) {
    const value = event.detail.value;
    const state = babyNickname.saveLocal(value);
    this.setData({
      babyNickname: state.nickname,
      babyMomLabel: state.momLabel,
      showNicknameModal: false,
    });
    babyNickname.syncNickname(); // 后台云同步，不阻塞 UI
    // 保存后立刻提示，文案居中，2 秒自动消失
    this.showLocalToast(
      state.nickname ? '已保存，叫您「' + state.momLabel + '」' : '已恢复默认称呼'
    );
  },

});
