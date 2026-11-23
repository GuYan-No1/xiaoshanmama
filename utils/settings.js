// 本地设置 · 纯本机缓存，不上云
// - reduceMotion：减少动效开关，开启后各页根节点注入 .reduce-motion 类
const KEY_REDUCE_MOTION = 'reduceMotion';

function getReduceMotion() {
  try {
    return !!wx.getStorageSync(KEY_REDUCE_MOTION);
  } catch (error) {
    return false;
  }
}

function setReduceMotion(value) {
  try {
    wx.setStorageSync(KEY_REDUCE_MOTION, !!value);
  } catch (error) {
    // 存储不可用时静默降级，不阻断使用
  }
  return !!value;
}

// 供页面在 data 里拼根 class 用：开了就返回 'reduce-motion'，否则空串
function motionClass() {
  return getReduceMotion() ? 'reduce-motion' : '';
}

module.exports = { getReduceMotion, setReduceMotion, motionClass };
