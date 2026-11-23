const { recipes, categories, getRecipeById } = require('../../utils/recipes.js');
const babyNickname = require('../../utils/baby-nickname.js');
const progress = require('../../utils/progress.js');
const settings = require('../../utils/settings.js');

Page({
  data: {
    greeting: '',
    momLabel: '宝宝妈',
    categories,
    activeCategory: '全部',
    keyword: '',
    allRecipes: [],
    displayRecipes: [],
    featured: null,
    // 接着做：本机有进行中进度时，推荐区顶部出现恢复入口
    continueItem: null,
  },

  onLoad() {
    const state = babyNickname.getLocalState();
    this.setData({
      greeting: this.getGreeting(),
      momLabel: state.momLabel,
      allRecipes: recipes,
      displayRecipes: recipes,
      featured: recipes[0],
    });
  },

  async onShow() {
    // 每次进入都重算时段与本地昵称：跨时段、从详情页返回都会刷新
    this.refreshWelcome();
    this.refreshContinue();
    this.setData({ reduceMotion: settings.getReduceMotion() });
    // 静默会话就绪后再对齐云端昵称（换设备同步）；云不可用不影响浏览菜谱
    const result = await getApp().ensureSession();
    if (result.unavailable || result.error || !result.data) return;
    const hydrated = await babyNickname.hydrateFromCloud();
    if (hydrated.changed) this.refreshWelcome();
  },

  refreshWelcome() {
    const state = babyNickname.getLocalState();
    this.setData({
      greeting: this.getGreeting(),
      momLabel: state.momLabel,
    });
  },

  getGreeting() {
    const hour = new Date().getHours();
    if (hour < 11) return '早上好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    return '晚上好';
  },

  onCategoryTap(event) {
    const category = event.currentTarget.dataset.category;
    if (category === this.data.activeCategory) return;
    this.setData({ activeCategory: category }, () => {
      this.filterRecipes();
    });
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light', fail: () => {} });
  },

  // 搜索防抖：连续输入时只在停顿后过滤，避免频繁 setData
  onSearchInput(event) {
    const value = event.detail.value;
    this.setData({ keyword: value });
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => {
      this.filterRecipes();
    }, 180);
  },

  onSearchClear() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this.setData({ keyword: '' }, () => {
      this.filterRecipes();
    });
  },

  // 搜索框回车收起键盘
  onSearchConfirm() {
    wx.hideKeyboard && wx.hideKeyboard();
  },

  // 空态一键清空筛选
  resetFilter() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this.setData({ keyword: '', activeCategory: '全部' }, () => {
      this.filterRecipes();
    });
  },

  onUnload() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
  },

  filterRecipes() {
    const { activeCategory, keyword } = this.data;
    const kw = keyword.trim().toLowerCase();
    const list = this.data.allRecipes.filter((item) => {
      const matchCategory = activeCategory === '全部' || item.category === activeCategory;
      const matchKeyword =
        !kw ||
        item.name.toLowerCase().indexOf(kw) > -1 ||
        item.tags.some((tag) => tag.toLowerCase().indexOf(kw) > -1);
      return matchCategory && matchKeyword;
    });
    this.setData({ displayRecipes: list });
  },

  // 本机有进行中进度时，构造「接着做」卡数据；无进度或菜谱已下架则不显示
  refreshContinue() {
    const active = progress.listActive();
    if (!active.length) {
      this.setData({ continueItem: null });
      return;
    }
    const top = active[0];
    const recipe = getRecipeById(top.recipeId);
    if (!recipe) {
      this.setData({ continueItem: null });
      return;
    }
    const stepIndex = top.cookStep >= 0 && top.cookStep < recipe.steps.length
      ? top.cookStep : 0;
    this.setData({
      continueItem: {
        id: recipe.id,
        name: recipe.name,
        image: recipe.image || '',
        emoji: recipe.emoji || '🍚',
        color: recipe.color || '#FFF0D8',
        stepIndex: stepIndex,
        resumeText: '接着上次第 ' + (stepIndex + 1) + ' 步做',
      },
    });
  },

  // 一键回到上次那一步的做菜模式
  goToContinue() {
    const item = this.data.continueItem;
    if (!item) return;
    wx.navigateTo({
      url: '/pages/cook/cook?id=' + item.id,
    });
  },

  goToDetail(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id,
    });
  },
});
