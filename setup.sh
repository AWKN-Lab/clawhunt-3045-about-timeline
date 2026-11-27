#!/usr/bin/env bash
# S4-SITE-011 最小样品一键自测（setup.sh）
# 顺序：装依赖 -> 静态生成 -> 截图 -> 全部测试 -> 变异自证 -> MANIFEST 核验。
# 任何一步失败都退出非零；结果全部打印出来。
set -u
cd "$(dirname "$0")"

echo "=== 1/6 安装依赖（npm ci）==="
if [ -d node_modules ]; then
  echo "node_modules 已存在，跳过安装"
else
  npm ci || { echo "ERROR: npm ci 失败" >&2; exit 1; }
fi

echo "=== 2/6 静态生成（revalidate=3600）==="
node scripts/build.mjs || { echo "ERROR: 构建失败" >&2; exit 1; }

echo "=== 3/6 截图（4 档视口）==="
node scripts/screenshots.mjs || { echo "ERROR: 截图失败" >&2; exit 1; }

echo "=== 4/6 全部测试 ==="
node --test tests/test_*.mjs || { echo "ERROR: 测试未通过" >&2; exit 1; }

echo "=== 5/6 变异自证 ==="
node scripts/mutation_check.mjs || { echo "ERROR: 变异自证未通过" >&2; exit 1; }

echo "=== 6/6 核对 MANIFEST ==="
sha256sum -c MANIFEST || { echo "ERROR: MANIFEST 核对失败" >&2; exit 1; }

echo "SELFTEST: PASS"
exit 0
