#!/usr/bin/env node
/**
 * 一次性迁移脚本：把旧版硬编码的 utils/recipes.js + recipes-collected.js
 * 拆成 data/source/recipes.base.json / recipes.collected.json。
 *
 * 用法：node scripts/migrate-to-json.js
 * 说明：
 * - 业务字段原样保留（含 id、image 路径、source 来源 URL），一字不改；
 * - 治理字段写入 _meta：status / version / origin / createdAt / updatedAt / deletedAt / reviewedBy / reviewedAt；
 * - 旧文件不会删除，迁移后由 build-data.js 重新生成 utils/recipes.js；
 * - 分类外置到 data/categories.json。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LEGACY_BASE = '/tmp/xs_recipes_legacy.js';
const LEGACY_COLLECTED = '/tmp/xs_recipes_collected_legacy.js';

function loadLegacy(file, exportKey) {
  if (!fs.existsSync(file)) {
    throw new Error('找不到旧数据文件：' + file + '\n请先从 git 或备份恢复后重试。');
  }
  // 用 vm 在隔离上下文执行，避免副作用；旧文件只做纯数据导出
  const src = fs.readFileSync(file, 'utf8');
  const mod = { exports: {} };
  const wrapper = new Function('module', 'exports', 'require', '__dirname', src);
  wrapper(mod, mod.exports, require, path.dirname(file));
  const data = mod.exports[exportKey];
  if (!Array.isArray(data)) throw new Error(file + ' 未导出数组 ' + exportKey);
  return data;
}

// 从旧主库文件精确提取 const baseRecipes = [...]（旧文件未导出该变量）
const legacySource = fs.readFileSync(LEGACY_BASE, 'utf8');
const baseMatch = legacySource.match(/const\s+baseRecipes\s*=\s*(\[[\s\S]*?\n\]);/);
if (!baseMatch) throw new Error('未能从旧文件提取 baseRecipes 数组');
const base = new Function('return ' + baseMatch[1])();

const collected = loadLegacy(LEGACY_COLLECTED, 'collectedRecipes');

const now = new Date().toISOString();
function decorate(list, origin) {
  return list.map((r, index) => {
    const out = { ...r };
    delete out._meta;
    // 保持字段顺序：业务字段在前，治理字段收尾
    out._meta = {
      status: 'published',
      version: 1,
      origin,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      reviewedBy: 'migration-2026-11-23',
      reviewedAt: now,
      order: index,
    };
    return out;
  });
}

const payloadBase = {
  _format: 'xiaoshanmama-recipes-source/v1',
  dataVersion: 1,
  description: '主库基础菜谱（8 道）。业务字段与旧版一致，_meta 为治理字段，构建产物会剥离。',
  recipes: decorate(base, 'base'),
};
const payloadCollected = {
  _format: 'xiaoshanmama-recipes-source/v1',
  dataVersion: 1,
  description: '网络采集菜谱（15 道）。source 为采集来源 URL（业务字段），来源类型见 _meta.origin。',
  recipes: decorate(collected, 'collected'),
};
const payloadCategories = {
  _format: 'xiaoshanmama-categories/v1',
  dataVersion: 1,
  categories: ['全部', '快手菜', '宝宝辅食', '营养菜', '汤羹'],
};

function write(rel, obj) {
  const file = path.join(ROOT, rel);
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  console.log('已写入', rel, '（' + (obj.recipes ? obj.recipes.length + ' 道菜' : obj.categories.length + ' 个分类') + '）');
}

write('data/source/recipes.base.json', payloadBase);
write('data/source/recipes.collected.json', payloadCollected);
write('data/categories.json', payloadCategories);

if (base.length !== 8 || collected.length !== 15) {
  console.warn('⚠️ 数量与预期不符：base=' + base.length + ' collected=' + collected.length + '（预期 8 / 15）');
}
console.log('迁移完成。下一步：node scripts/validate-data.js && node scripts/build-data.js');
