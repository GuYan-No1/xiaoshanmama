const { getRecipeById } = require('../../utils/recipes.js');
const progress = require('../../utils/progress.js');
const settings = require('../../utils/settings.js');

// 只统计食材清单的勾选数（main-/extra-），不含备菜步骤，避免「13/8 已备齐」这类错误
function countIngredientChecked(checked) {
  let count = 0;
  Object.keys(checked).forEach((k) => {
    if (checked[k] && /^(main|extra)-/.test(k)) count++;
  });
  return count;
}

function countStepDone(checked) {
  let count = 0;
  Object.keys(checked).forEach((k) => {
    if (checked[k] && /^step-/.test(k)) count++;
  });
  return count;
}

function lightVibrate() {
  if (wx.vibrateShort) {
    wx.vibrateShort({ type: 'light', fail: () => {} });
  }
}

Page({
  data: {
    recipe: null,
    // 勾选状态，key 为 'prep-wash-0' / 'step-2' 形式
    checked: {},
    activeTab: 'prep',
    mainCheckedCount: 0,
    totalMainCount: 0,
    stepDoneCount: 0,
    totalStepCount: 0,
  },

  onLoad(options) {
    const recipe = getRecipeById(options.id);
    if (!recipe) {
      wx.showToast({ title: '菜谱不存在', icon: 'none' });
      return;
    }
    wx.setNavigationBarTitle({ title: recipe.name });
    this.setData({
      recipe,
      totalMainCount: recipe.ingredients.main.length + recipe.ingredients.extra.length,
      totalStepCount: recipe.steps.length,
    });
  },

  // 每次显示都从本机读一次：多菜品各自独立，且跨 24 小时后自动回到未勾选
  onShow() {
    this.setData({ reduceMotion: settings.getReduceMotion() });
    if (this.data.recipe) this.loadProgress();
  },

  loadProgress() {
    if (!this.data.recipe) return;
    const state = progress.load(this.data.recipe.id);
    this.setData({
      checked: state.checked,
      mainCheckedCount: countIngredientChecked(state.checked),
      stepDoneCount: countStepDone(state.checked),
    });
    // 过期只提示一次：load 已删 key，下次 onShow 不会再触发
    if (state.expired) {
      wx.showToast({ title: '上次那道放太久啦，重新来也不迟', icon: 'none' });
    }
  },

  // 写回本机缓存；startedAt 只在首次勾选时建立，24 小时绝对计时不续期
  saveProgress() {
    if (!this.data.recipe) return;
    progress.save(this.data.recipe.id, this.data.checked);
  },

  toggleCheck(event) {
    const key = event.currentTarget.dataset.key;
    const checked = Object.assign({}, this.data.checked);
    const nowChecked = !checked[key];
    if (nowChecked) checked[key] = true;
    else delete checked[key];
    this.setData(
      {
        checked,
        mainCheckedCount: countIngredientChecked(checked),
        stepDoneCount: countStepDone(checked),
      },
      () => {
        this.saveProgress();
      }
    );
    if (nowChecked) lightVibrate();
  },

  switchTab(event) {
    const tab = event.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;
    this.setData({ activeTab: tab });
    lightVibrate();
  },

  resetProgress() {
    const self = this;
    wx.showModal({
      title: '重置进度',
      content: '确定清空已勾选的步骤吗？',
      success(res) {
        if (!res.confirm) return;
        progress.reset(self.data.recipe.id);
        self.setData({ checked: {}, mainCheckedCount: 0, stepDoneCount: 0 });
        wx.showToast({ title: '已重置', icon: 'success' });
      },
    });
  },

  startCooking() {
    wx.navigateTo({
      url: '/pages/cook/cook?id=' + this.data.recipe.id,
    });
  },
});
