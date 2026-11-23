#!/usr/bin/env node
/**
 * 菜品图片处理：聊天收到的照片 -> 1:1 方图 -> JPEG <=80KB
 *
 * 用法：
 *   node scripts/prepare-dish-image.js <输入图片> <菜品ID> [输出路径]
 *
 * 默认输出：image/dishes/<菜品ID>.jpg
 * 依赖：macOS 自带 sips（零新增依赖）
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const input = process.argv[2];
const id = process.argv[3];
const output = process.argv[4] ? path.resolve(process.argv[4]) : path.join(ROOT, 'image', 'dishes', id + '.jpg');

if (!input || !id) {
  console.error('用法：node scripts/prepare-dish-image.js <输入图片> <菜品ID> [输出路径]');
  process.exit(1);
}
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
  console.error('菜品 ID 必须是小写字母、数字和连字符。');
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error('输入图片不存在：' + input);
  process.exit(1);
}
fs.mkdirSync(path.dirname(output), { recursive: true });

const MAX = 80 * 1024;
let result = null;

// 先读取原图尺寸，按短板居中裁成正方形，再缩放到目标尺寸
const info = spawnSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', input], { encoding: 'utf8' });
if (info.status !== 0) {
  console.error(info.stderr || info.stdout);
  process.exit(1);
}
const w = Number((info.stdout.match(/pixelWidth:\s*(\d+)/) || [])[1]);
const h = Number((info.stdout.match(/pixelHeight:\s*(\d+)/) || [])[1]);
if (!w || !h) {
  console.error('无法读取图片尺寸。');
  process.exit(1);
}
const shortSide = Math.min(w, h);

const temp = path.join(path.dirname(output), '.crop-' + id + '.jpg');

for (const size of [640, 600, 560, 520, 480]) {
  for (const quality of [82, 76, 70, 64, 58]) {
    // sips 的裁切和缩放必须分两步，否则会保持原比例
    const crop = spawnSync('sips', [
      input,
      '-c', String(shortSide), String(shortSide),
      '-s', 'format', 'jpeg',
      '-s', 'formatOptions', String(quality),
      '--out', temp,
    ], { encoding: 'utf8' });
    if (crop.status !== 0) {
      console.error(crop.stderr || crop.stdout);
      process.exit(1);
    }
    const resize = spawnSync('sips', [
      temp,
      '-z', String(size), String(size),
      '-s', 'format', 'jpeg',
      '-s', 'formatOptions', String(quality),
      '--out', output,
    ], { encoding: 'utf8' });
    if (resize.status !== 0) {
      console.error(resize.stderr || resize.stdout);
      process.exit(1);
    }
    const bytes = fs.statSync(output).size;
    result = { size, quality, bytes };
    if (bytes <= MAX) break;
  }
  if (result && result.bytes <= MAX) break;
}

if (fs.existsSync(temp)) fs.unlinkSync(temp);

if (!result) {
  console.error('图片处理失败。');
  process.exit(1);
}
if (result.bytes > MAX) {
  console.error('图片压缩后仍超过 80KB（' + result.bytes + ' Byte），请换一张更简单的照片。');
  process.exit(1);
}

console.log(JSON.stringify({
  ok: true,
  id,
  output: path.relative(ROOT, output),
  image: '/image/dishes/' + id + '.jpg',
  size: result.size,
  quality: result.quality,
  bytes: result.bytes,
}, null, 2));
