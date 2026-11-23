const { getRecipeById } = require('../../utils/recipes.js');
const progress = require('../../utils/progress.js');
const settings = require('../../utils/settings.js');

Page({
  data: {
    recipe: null,
    current: 0,
    total: 0,
    progressPercent: 0,
    finished: false,
    // 阶段状态条：基于 startedAt 的正计时（不倒计时），切前后台回来看着接着走
    elapsedText: '刚开始',
    stageLabel: '备料中',
    // 步骤切换方向动画：slide-next（新步骤从右进）/ slide-prev（从左进）
    animClass: '',
  },

  // 刷新阶段状态条：文案与正计时一起算，常驻可信来源
  refreshStageStatus() {
    const state = progress.load(this.data.recipe.id);
    this.setData({
      elapsedText: progress.elapsedText(state.startedAt),
      stageLabel: this.data.finished ? '已完成' : '做到第 ' + (this.data.current + 1) + ' 步',
    });
  },

  onLoad(options) {
    const recipe = getRecipeById(options.id);
    if (!recipe) {
      wx.showToast({ title: '菜谱不存在', icon: 'none' });
      return;
    }
    wx.setNavigationBarTitle({ title: recipe.name + ' · 做菜模式' });
    const state = progress.load(recipe.id);
    const total = recipe.steps.length;
    // 从「最近在做」点回来时恢复到上次那一步，不用从头再翻
    const resumed = state.cookStep >= 0 && state.cookStep < total ? state.cookStep : 0;
    this.setData({
      recipe,
      current: resumed,
      total: total,
      progressPercent: Math.round(((resumed + 1) / total) * 100),
    });
    // 进入做菜模式就算「开始做这道菜」：立刻落一条进度，
    // 中途退出、逐步返回首页后，「我的 - 做菜进度」也能找到它
    this.persistStep(resumed, false);
    this.refreshStageStatus();
    // 做菜时手占着，保持屏幕常亮，避免频繁息屏点亮
    this.keepScreen(true);
  },

  onShow() {
    this.setData({ reduceMotion: settings.getReduceMotion() });
    if (this.data.recipe && !this.data.finished) {
      this.keepScreen(true);
      // 回前台按时间戳重算正计时，不依赖被冻结的定时器
      this.refreshStageStatus();
    }
  },

  onHide() {
    this.keepScreen(false);
  },

  keepScreen(on) {
    if (wx.setKeepScreenOn) {
      wx.setKeepScreenOn({ keepScreenOn: on });
    }
  },

  // ---------- 切换步骤（统一走这里，保证动画/震动/回写一致） ----------
  goStep(index, direction, markDone) {
    const total = this.data.total;
    if (index < 0 || index >= total) return;
    // 先清空再设类名，确保连续切换时动画能重新播放
    this.setData({ animClass: '' }, () => {
      this.setData({
        current: index,
        progressPercent: Math.round(((index + 1) / total) * 100),
        animClass: direction === 'prev' ? 'slide-prev' : 'slide-next',
      });
    });
    // 每次翻页都记下「做到第几步」，中途退出也能在「我的」里续上
    this.persistStep(index, !!markDone);
    this.refreshStageStatus();
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  // 把做菜位置写回本机缓存；markDone=true 时把已走过的步骤补勾
  // （点「下一步」/ 左滑 = 当前这步做完了；点圆点跳步只记录位置，不误标完成）
  persistStep(index, markDone) {
    if (!this.data.recipe) return;
    const recipeId = this.data.recipe.id;
    const state = progress.load(recipeId);
    const checked = Object.assign({}, state.checked);
    if (markDone) {
      for (let i = 0; i < index; i++) checked['step-' + i] = true;
    }
    progress.save(recipeId, checked, { cookStep: index });
  },

  onAnimationEnd() {
    if (this.data.animClass) this.setData({ animClass: '' });
  },

  nextStep() {
    const next = this.data.current + 1;
    if (next >= this.data.total) {
      // 全部步骤走完：进入完成页并回写进度
      this.setData({ finished: true, animClass: 'slide-next' });
      this.syncAllStepsDone();
      if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
      return;
    }
    this.goStep(next, 'next', true);
  },

  prevStep() {
    if (this.data.finished) {
      this.setData({ finished: false });
      return;
    }
    if (this.data.current > 0) this.goStep(this.data.current - 1, 'prev', false);
  },

  // 跳转到指定步骤
  goToStep(event) {
    const index = event.currentTarget.dataset.index;
    if (index === this.data.current) return;
    this.goStep(index, index > this.data.current ? 'next' : 'prev', false);
  },

  // ---------- 左右滑动手势：手占着也能翻步骤 ----------
  onTouchStart(event) {
    const touch = event.touches[0];
    this._touchStartX = touch.clientX;
    this._touchStartY = touch.clientY;
  },

  onTouchEnd(event) {
    if (this.data.finished) return;
    if (this._touchStartX === undefined) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - this._touchStartX;
    const dy = touch.clientY - this._touchStartY;
    this._touchStartX = undefined;
    // 横向位移需明显大于纵向，避免上下滑动页面时误触
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) this.nextStep();  // 左滑 → 下一步
    else this.prevStep();         // 右滑 → 上一步
  },

  // ---------- 进度回写：全部步骤完成时写回本机缓存 ----------
  // 进度纯本地、不依赖登录；按 recipeId 隔离，做多道菜互不干扰
  // 幂等：nextStep 走到最后一步与完成页按钮都会触发，只写一次
  syncAllStepsDone() {
    if (!this.data.recipe) return Promise.resolve();
    if (this._syncPromise) return this._syncPromise;
    this._syncPromise = (async () => {
      const recipeId = this.data.recipe.id;
      const state = progress.load(recipeId);
      const checked = Object.assign({}, state.checked);
      // 保留已有的食材/备菜勾选，只把所有做法步骤补勾
      for (let i = 0; i < this.data.recipe.steps.length; i++) {
        checked['step-' + i] = true;
      }
      progress.save(recipeId, checked, { cookStep: this.data.recipe.steps.length });
    })();
    return this._syncPromise;
  },

  async finishCook() {
    await this.syncAllStepsDone();
    if (wx.vibrateShort) wx.vibrateShort({ type: 'medium' });
    wx.showToast({ title: '端上桌啦，辛苦啦', icon: 'success', duration: 2000 });
    // 保存 timer 引用，页面提前卸载时可清理，避免重复 navigateBack
    this._backTimer = setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  backToDetail() {
    wx.navigateBack();
  },

  onUnload() {
    // 离开页面恢复屏幕亮度设置
    this.keepScreen(false);
    if (this._backTimer) {
      clearTimeout(this._backTimer);
      this._backTimer = null;
    }
  },
});
