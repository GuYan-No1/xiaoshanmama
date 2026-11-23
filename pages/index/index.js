const { recipes, categories } = require('../../utils/recipes.js');
const babyNickname = require('../../utils/baby-nickname.js');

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

  goToDetail(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id,
    });
  },
});
