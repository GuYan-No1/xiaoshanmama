#!/usr/bin/env node
/**
 * 构建期数据注入：data/source/*.json -> utils/recipes.js（生成物）
 *
 * 用法：
 *   node scripts/build-data.js          # 先自动跑校验，通过才注入
 *   node scripts/build-data.js --force  # 跳过校验强制注入（仅调试，正式禁止）
 *
 * 契约（不可破坏）：
 * - 运行时接口保持 { recipes, categories, getRecipeById } 三件套不变；
 * - 业务字段与旧版逐字段等价，_meta 治理字段不进生成物（不增加包体积）；
 * - 顺序：base 8 道在前、collected 15 道在后，与原 concat 结果一致；
 * - 4 个页面零改动，不 require 云模块、不发网络请求。
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const force = process.argv.includes('--force');

if (!force) {
  const check = spawnSync(process.execPath, [path.join(__dirname, 'validate-data.js')], { stdio: 'inherit', cwd: ROOT });
  if (check.status !== 0) {
    console.error('\n构建中止：数据校验未通过。修复后重试，或（仅调试）加 --force。');
    process.exit(1);
  }
}

function readJSON(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

const base = readJSON('data/source/recipes.base.json');
const collected = readJSON('data/source/recipes.collected.json');
const categories = readJSON('data/categories.json');

// 只取 status=published 且未软删除的菜进入发布产物
function published(src) {
  return (src.recipes || []).filter((r) => r._meta && r._meta.status === 'published' && !r._meta.deletedAt);
}
// 剥离治理字段，业务字段原样输出（保持原字段顺序）
function stripMeta(r) {
  const out = {};
  for (const k of Object.keys(r)) if (k !== '_meta') out[k] = r[k];
  return out;
}

const list = published(base).concat(published(collected)).map(stripMeta);
const cats = categories.categories.slice();
const dataVersion = base.dataVersion || 1;

const header = [
  '// 小膳妈妈 · 本地菜谱数据（生成物，请勿手工编辑）',
  '// 数据源：data/source/recipes.base.json + recipes.collected.json',
  '// 生成命令：node scripts/build-data.js（会先跑 Schema + 食品安全门禁）',
  '// 生成时间：' + new Date().toISOString(),
  '// dataVersion: ' + dataVersion + '（预埋字段，当前不启用云层）',
  '// 修改菜品请改数据源后重新构建，直接改本文件会被下次构建覆盖。',
  '',
].join('\n');

const body = [
  'const recipes = ' + JSON.stringify(list, null, 2) + ';',
  '',
  'const categories = ' + JSON.stringify(cats) + ';',
  '',
  'module.exports = {',
  '  recipes,',
  '  categories,',
  '  getRecipeById(id) {',
  '    return recipes.find((item) => item.id === id) || null;',
  '  },',
  '};',
  '',
].join('\n');

const out = path.join(ROOT, 'utils/recipes.js');
const before = fs.existsSync(out) ? fs.statSync(out).size : 0;
fs.writeFileSync(out, header + body, 'utf8');
const after = fs.statSync(out).size;
console.log('✔ 已生成 utils/recipes.js');
console.log('  菜谱：' + list.length + ' 道（base ' + published(base).length + ' / collected ' + published(collected).length + '）');
console.log('  分类：' + cats.join(' / '));
console.log('  体积：' + before + ' -> ' + after + ' Byte（' + (after >= before ? '+' : '') + (after - before) + '）');
console.log('  治理字段 _meta 未进生成物；dataVersion=' + dataVersion + ' 仅预埋。');
