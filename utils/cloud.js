// 唯一云服务客户端实例 · 所有模块（auth / database）共用它
// 参考 cloud-service skill 的小程序接入方式：/miniprogram 子路径 + 诊断包装 + publicConfig
const config = require('./cloud-config');

let cloud = null;
let cloudEnabled = false;
let cloudError = '';

try {
  const {
    createMiniProgramWorkBuddyCloud,
  } = require('@tencent-ai/workbuddy-cloud-sdk/miniprogram');
  const { createDiagnosticWx } = require('./workbuddy-cloud-diagnostics');

  cloud = createMiniProgramWorkBuddyCloud({
    endpoint: config.endpoint,
    publishableKey: config.publishableKey,
    workBuddyOAuthClientId: config.workBuddyOAuthClientId,
    wx: createDiagnosticWx(wx),
  });
  cloudEnabled = true;
} catch (e) {
  // 预览/未构建 npm 的环境里 SDK 可能不可用：明确暴露状态，绝不伪造登录或数据
  cloudError = e && e.message ? e.message : String(e);
  console.warn('[小膳妈妈] 云服务 SDK 未就绪：' + cloudError);
}

module.exports = { cloud, cloudEnabled, cloudError };
