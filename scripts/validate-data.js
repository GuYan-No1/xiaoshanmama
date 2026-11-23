#!/usr/bin/env node
/**
 * 菜谱数据校验 + 食品安全门禁（零新增依赖，Node 原生）
 *
 * 用法：
 *   node scripts/validate-data.js             # 全量校验（默认）
 *   node scripts/validate-data.js --no-safety # 仅做 Schema 校验（调试用；正式构建禁止跳过）
 *
 * 退出码：0 = 通过；1 = 有错误（Schema 或 P0/P1 食品安全问题）
 * 门禁规则：食品安全 Skill 输出 P0=0 且 P1=0 才放行；P2 允许但必须带规避说明。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SAFETY_VALIDATOR = '/Users/zhangman/.workbuddy/skills/recipe-ingredient-validator/scripts/validate.js';
const MAX_IMAGE_TOTAL = 1.3 * 1024 * 1024; // 1.3MB 护栏（23 张合计，当前约 1156KB）
const MAX_IMAGE_SINGLE = 80 * 1024;        // 单张 ≤80KB

const noSafety = process.argv.includes('--no-safety');
const errors = [];
const warnings = [];
const info = [];

function readJSON(rel) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) throw new Error('缺少文件：' + rel);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function fail(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

// ---------- 1. 源文件结构 ----------
const baseData = readJSON('data/source/recipes.base.json');
const collectedData = readJSON('data/source/recipes.collected.json');
const categoriesData = readJSON('data/categories.json');
const allSources = [baseData, collectedData];

for (const src of allSources) {
  if (src._format !== 'xiaoshanmama-recipes-source/v1') fail('源数据 _format 不正确：' + src._format);
  if (!Array.isArray(src.recipes)) fail('源数据缺少 recipes 数组');
}

const categories = categoriesData.categories;
if (!Array.isArray(categories) || categories[0] !== '全部') fail('categories.json 必须以「全部」开头');

const recipes = allSources.flatMap((s) => s.recipes || []);
const ids = new Set();

// ---------- 2. 逐条 Schema 校验 ----------
const REQUIRED_STRING = ['id', 'name', 'image', 'subtitle', 'desc', 'difficulty', 'servings', 'category', 'color', 'reminder'];
const REQUIRED_NUMBER = ['duration'];
const REQUIRED_BOOL = ['babyFriendly'];
const DIFFICULTY = ['简单', '中等', '困难'];
const STATUS = ['draft', 'pending_review', 'published', 'archived'];

function check(cond, msg) { if (!cond) fail(msg); }

for (const r of recipes) {
  const tag = r.id || '(无 id)';
  for (const k of REQUIRED_STRING) check(typeof r[k] === 'string' && r[k].length > 0, tag + '：' + k + ' 必须是非空字符串');
  for (const k of REQUIRED_NUMBER) check(Number.isInteger(r[k]) && r[k] > 0, tag + '：' + k + ' 必须是正整数');
  for (const k of REQUIRED_BOOL) check(typeof r[k] === 'boolean', tag + '：' + k + ' 必须是布尔值');
  check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id || ''), tag + '：id 必须是小写连字符 slug');
  check(!ids.has(r.id), tag + '：id 重复');
  ids.add(r.id);
  check(DIFFICULTY.includes(r.difficulty), tag + '：difficulty 不在枚举内（' + r.difficulty + '）');
  check(categories.includes(r.category) && r.category !== '全部', tag + '：category 不在 categories.json 内（' + r.category + '）');
  check(Array.isArray(r.tags) && r.tags.every((t) => typeof t === 'string'), tag + '：tags 必须是字符串数组');
  check(r.ingredients && Array.isArray(r.ingredients.main) && r.ingredients.main.length > 0, tag + '：ingredients.main 不能为空');
  check(Array.isArray(r.ingredients.extra), tag + '：ingredients.extra 必须是数组');
  for (const key of ['main', 'extra']) {
    (r.ingredients[key] || []).forEach((it, i) => {
      check(typeof it.name === 'string' && it.name.length > 0 && typeof it.amount === 'string', tag + '：ingredients.' + key + '[' + i + '] 字段错误');
    });
  }
  check(r.prep && Array.isArray(r.prep.wash) && Array.isArray(r.prep.cut) && Array.isArray(r.prep.ready), tag + '：prep 必须含 wash/cut/ready 数组');
  check(Array.isArray(r.steps) && r.steps.length > 0, tag + '：steps 不能为空');
  (r.steps || []).forEach((s, i) => {
    check(typeof s.title === 'string' && typeof s.time === 'string' && typeof s.desc === 'string', tag + '：steps[' + i + '] 缺少 title/time/desc');
    // 步骤状态图可选；一旦填了必须指向真实的 /image/dishes/*.jpg
    if (s.image !== undefined) {
      check(typeof s.image === 'string' && s.image.startsWith('/image/dishes/') && s.image.endsWith('.jpg'),
        tag + '：steps[' + i + '].image 必须是 /image/dishes/*.jpg');
    }
  });
  check(typeof r.reminder === 'string' && r.reminder.length >= 10, tag + '：reminder 过短（食品安全提示必须明确）');
  check(r.image.startsWith('/image/dishes/') && r.image.endsWith('.jpg'), tag + '：image 必须是 /image/dishes/*.jpg（云端图走远端字段，见方案）');
  // 治理字段
  const m = r._meta;
  if (!m) fail(tag + '：缺少 _meta 治理字段');
  else {
    check(STATUS.includes(m.status), tag + '：_meta.status 非法');
    check(Number.isInteger(m.version) && m.version >= 1, tag + '：_meta.version 必须 ≥1');
    check(['base', 'collected'].includes(m.origin), tag + '：_meta.origin 非法');
    check(m.deletedAt === null || typeof m.deletedAt === 'string', tag + '：_meta.deletedAt 必须是 null 或 ISO 字符串');
    check(m.status === 'published' ? !!m.reviewedBy && !!m.reviewedAt : true, tag + '：published 必须有 reviewedBy / reviewedAt');
  }
}

// ---------- 3. 图片清单与体积护栏 ----------
const imageDir = path.join(ROOT, 'image/dishes');
if (!fs.existsSync(imageDir)) fail('缺少 image/dishes 目录');
const imageFiles = fs.existsSync(imageDir) ? fs.readdirSync(imageDir).filter((f) => f.endsWith('.jpg')) : [];
const referenced = new Set();
for (const r of recipes) {
  referenced.add(path.basename(r.image));
  (r.steps || []).forEach((s) => { if (s.image) referenced.add(path.basename(s.image)); });
}
let totalBytes = 0;
const oversized = [];
const manifest = { rules: { maxSingleBytes: MAX_IMAGE_SINGLE, maxTotalBytes: MAX_IMAGE_TOTAL }, count: imageFiles.length, totalBytes: 0, images: [] };

for (const f of imageFiles) {
  const bytes = fs.statSync(path.join(imageDir, f)).size;
  totalBytes += bytes;
  manifest.images.push({ file: f, bytes, referenced: referenced.has(f) });
  if (bytes > MAX_IMAGE_SINGLE) oversized.push(f);
  if (!referenced.has(f)) warn('孤立图片（无菜谱引用）：' + f);
}
manifest.totalBytes = totalBytes;
for (const name of referenced) if (!imageFiles.includes(name)) fail('菜谱引用的图片不存在：' + name);
if (totalBytes > MAX_IMAGE_TOTAL) fail('图片合计 ' + totalBytes + ' Byte 超过 1.3MB 护栏，需压缩或转云图');
oversized.forEach((f) => warn('单张图片 >80KB：' + f));
info.push('图片：' + imageFiles.length + ' 张 / ' + totalBytes + ' Byte（护栏 1,363,149 Byte）');

// 写入图片清单（构建期产物，供体积门禁与审计）
fs.writeFileSync(path.join(ROOT, 'data/image-manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

// ---------- 4. 食品安全 Skill 门禁 ----------
let safetyResult = null;
if (!noSafety) {
  if (!fs.existsSync(SAFETY_VALIDATOR)) {
    fail('食品安全 Skill 校验脚本不存在：' + SAFETY_VALIDATOR);
  } else {
    const { validateRecipes, formatReport } = require(SAFETY_VALIDATOR);
    // 只校验已发布的菜（draft/archived 不进发布产物，无需门禁）
    const published = recipes.filter((r) => r._meta && r._meta.status === 'published');
    safetyResult = validateRecipes(published);
    const byLevel = safetyResult.summary.byLevel || {};
    const p0 = byLevel.P0 || 0;
    const p1 = byLevel.P1 || 0;
    const p2 = byLevel.P2 || 0;
    info.push('食品安全：P0=' + p0 + ' P1=' + p1 + ' P2=' + p2 + '（门禁：P0=0 且 P1=0）');
    if (p0 > 0 || p1 > 0) {
      errors.push('食品安全门禁未通过：P0=' + p0 + ' P1=' + p1 + '\n' + formatReport(safetyResult));
    } else {
      // 归档简版报告（不写入 Skill 原始报告，避免覆盖历史）
      fs.writeFileSync(path.join(ROOT, 'data/safety-check-result.json'), JSON.stringify({
        checkedAt: new Date().toISOString(),
        recipeCount: published.length,
        summary: safetyResult.summary,
        issues: safetyResult.issues,
      }, null, 2) + '\n', 'utf8');
    }
  }
} else {
  warn('已跳过食品安全门禁（--no-safety），正式构建禁止使用');
}

// ---------- 5. 汇总 ----------
console.log('=== 菜谱数据校验 ===');
info.forEach((s) => console.log('  ' + s));
console.log('  菜谱数：' + recipes.length + '（base ' + (baseData.recipes || []).length + ' / collected ' + (collectedData.recipes || []).length + '）');
if (warnings.length) {
  console.log('\n--- 警告 ' + warnings.length + ' 条 ---');
  warnings.forEach((w) => console.log('  ⚠ ' + w));
}
if (errors.length) {
  console.log('\n--- 错误 ' + errors.length + ' 条 ---');
  errors.forEach((e) => console.log('  ✖ ' + e));
  console.log('\n校验失败，构建已阻断。');
  process.exit(1);
}
console.log('\n✔ 校验通过（Schema + 图片体积' + (noSafety ? '）' : ' + 食品安全门禁）'));
