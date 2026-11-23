// 会话入口：小程序内用微信静默登录建立真实身份，用户无需任何操作。
// wx.login 不弹窗、不索取昵称/头像/手机号，只拿临时 code；云端换取 WorkBuddy session 后
// 仍由 auth.uid() 做行级隔离。拿不到 code 或登录失败一律不伪造会话。
const { cloud, cloudEnabled, cloudError } = require('./utils/cloud');
const progress = require('./utils/progress');

App({
  // 冷启动清理过期的本地做菜进度（绝对 24 小时），避免 storage 堆积
  onLaunch() {
    progress.pruneExpired();
  },

  globalData: {
    appName: '小膳妈妈',
    cloudEnabled,
    cloudError,
  },

  // 统一返回 { data: session|null, error, unavailable }
  ensureSession() {
    if (!cloudEnabled || !cloud) {
      return Promise.resolve({
        data: null,
        error: { message: cloudError || '云服务暂不可用' },
        unavailable: true,
      });
    }
    if (!this.sessionPromise) {
      this.sessionPromise = this.resolveSession().catch((error) => ({
        data: null,
        error,
      }));
    }
    return this.sessionPromise;
  },

  // 已有会话直接复用；没有则自动走微信静默登录
  async resolveSession() {
    const result = (await cloud.auth.getSession()) || { data: null, error: null };
    if (result.error || !result.data) {
      return await this.signInWithWechat();
    }
    return result;
  },

  // 微信静默登录：wx.login 无授权弹窗，只换一个稳定身份（无昵称/头像/手机号）
  signInWithWechat() {
    if (typeof wx === 'undefined' || typeof wx.login !== 'function' ||
        typeof wx.getAccountInfoSync !== 'function') {
      return Promise.resolve({
        data: null,
        error: { message: '当前环境不支持微信登录' },
        unavailable: true,
      });
    }
    if (this.wechatLoginPromise) return this.wechatLoginPromise;
    this.wechatLoginPromise = new Promise((resolve) => {
      wx.login({
        success: async ({ code }) => {
          try {
            const info = wx.getAccountInfoSync();
            const appid = info && info.miniProgram && info.miniProgram.appId;
            if (!code || !appid) {
              resolve({ data: null, error: { message: '微信登录凭证获取失败' }, unavailable: true });
              return;
            }
            // 当前运行时 appid：体验版/正式版不同，绝不硬编码
            const signed = await cloud.auth.signInWithWechat(code, appid);
            if (signed.error) {
              resolve({ data: null, error: signed.error });
              return;
            }
            resolve({ data: signed.data || null, error: null });
          } catch (error) {
            console.error('[小膳妈妈] 微信登录失败', JSON.stringify({
              stage: 'wechat-login-handler',
              message: (error && error.message) || '微信登录失败，请重试',
            }));
            resolve({ data: null, error: { message: '微信登录失败，请重试' } });
          }
        },
        fail: (error) => {
          console.error('[小膳妈妈] 微信登录失败', JSON.stringify({
            stage: 'wx.login',
            message: (error && error.errMsg) || '微信登录失败',
          }));
          resolve({ data: null, error: { message: '微信登录失败，请重试' }, unavailable: true });
        },
      });
    }).then((result) => {
      this.wechatLoginPromise = null;
      return result;
    });
    return this.wechatLoginPromise;
  },

  // 会话失效 / 登录失败后允许下次重新尝试
  resetSession() {
    this.sessionPromise = null;
    this.wechatLoginPromise = null;
  },
});
