#!/bin/sh

# GitHub Pages 部署脚本
# 使用方法: ./deploy.sh 或 sh deploy.sh
# 注意: 请先修改 vite.config.ts 中的 base 配置为您的仓库名

# 设置错误时退出
set -e

echo "🚀 开始构建项目..."

# 进入脚本所在目录（apps/client）
cd "$(dirname "$0")" || exit

# 设置 GitHub Pages 环境变量
export GITHUB_PAGES=true

# 构建项目
echo "正在构建..."
npm run build
# 或使用 pnpm
# pnpm build

echo "✅ 构建完成！"

# 检查是否存在 dist 目录
if [ ! -d "dist" ]; then
  echo "❌ 错误: dist 目录不存在，构建可能失败"
  exit 1
fi

echo "📦 准备部署到 GitHub Pages..."

# 返回项目根目录
cd ../..

# 检查是否在 Git 仓库中
if [ ! -d ".git" ]; then
  echo "❌ 错误: 当前目录不是 Git 仓库"
  exit 1
fi

# 如果 gh-pages 分支不存在，创建它
if ! git show-ref --verify --quiet refs/heads/gh-pages 2>/dev/null; then
  echo "创建 gh-pages 分支..."
  git checkout --orphan gh-pages
  git rm -rf . 2>/dev/null || true
else
  echo "切换到 gh-pages 分支..."
  git checkout gh-pages
fi

# 复制 dist 目录的内容到根目录
echo "复制构建文件..."
cp -r apps/client/dist/* .

# 添加 .nojekyll 文件（防止 GitHub Pages 使用 Jekyll）
touch .nojekyll

# 添加所有文件到 Git
git add -A

# 提交更改
COMMIT_MSG="Deploy to GitHub Pages: $(date '+%Y-%m-%d %H:%M:%S')"
if git diff --staged --quiet; then
  echo "⚠️  没有更改需要提交"
else
  git commit -m "$COMMIT_MSG"
  echo "✅ 更改已提交"
fi

echo ""
echo "✅ 部署文件已准备完成！"
echo ""
echo "📝 下一步操作："
echo "1. 检查更改: git status"
echo "2. 推送到远程: git push origin gh-pages"
echo "   如果是第一次: git push -u origin gh-pages"
echo "3. 在 GitHub 仓库设置中启用 Pages:"
echo "   Settings -> Pages -> Source: gh-pages branch -> / (root)"
echo ""
echo "🌐 部署完成后，访问地址:"
echo "   https://<您的用户名>.github.io/<仓库名>/"
