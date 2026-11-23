// 「我的」：简洁个人中心
// 微信静默登录在 app.js 统一完成，仅用于宝宝昵称的云端对齐；做菜进度已改纯本地，不受登录影响
// 昵称编辑为本页弹窗，复用 nickname-form 组件与 baby-nickname 数据层
const babyNickname = require('../../utils/baby-nickname.js');
const progress = require('../../utils/progress.js');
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
  },

  onShow() {
    this.refreshProfile();
    this.refreshProgress();
    this.restore();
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

  // 「最近在做」：只读本机缓存，按最近操作倒序；点击条目回到该菜详情页恢复勾选
  refreshProgress() {
    const activeList = progress.listActive().map((item) => {
      const recipe = getRecipeById(item.recipeId);
      const checkedText = item.checkedCount > 0 ? ' · 已勾 ' + item.checkedCount + ' 项' : '';
      return {
        recipeId: item.recipeId,
        name: recipe ? recipe.name : item.recipeId,
        sub: stageText(item, recipe) + checkedText + ' · ' + formatRemaining(item.remainingMs),
      };
    });
    const patch = {
      activeCount: activeList.length,
      activeList: activeList,
      activeSummary: activeList.length ? '最近在做 ' + activeList.length + ' 道' : '暂无',
    };
    // 首次进入按有无在做的菜决定默认展开；用户手动切换过就尊重其选择
    if (!this._progressTouched) patch.progressExpanded = activeList.length > 0;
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

  // 页面内自定义 toast：不调用原生提示接口（应用卡预览层会把它渲染成常驻横条、
  // 不会自动消失并占据文档流）。改用 fixed 居中层 + setTimeout，2 秒后必定消失。
  showLocalToast(text) {
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this.setData({ toastText: text });
    this._toastTimer = setTimeout(() => {
      this._toastTimer = null;
      this.setData({ toastText: '' });
    }, 2000);
  },

  clearLocalToast() {
    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
    }
    if (this.data.toastText) this.setData({ toastText: '' });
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
