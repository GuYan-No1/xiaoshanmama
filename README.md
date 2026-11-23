# 小膳妈妈

面向带娃宝妈的菜谱分步引导微信小程序。

## 项目结构

- `pages/index` — 首页（菜谱列表、分类、搜索）
- `pages/detail` — 菜谱详情（食材、步骤、营养）
- `pages/cook` — 做菜模式（分步引导、计时、勾选）
- `pages/mine` — 我的（昵称、进度、缓存）
- `components/nickname-form` — 昵称表单组件
- `image/dishes/` — 菜品图片

## 配置

`project.config.json` 含真实 AppID，已加入 `.gitignore`。
克隆后请复制 `project.config.example.json` 为 `project.config.json`，填入自己的 AppID。

## 设计改造

见 `设计规范落地改动清单.md`（设计规范 v1.1 与现有代码的差异对照）。
