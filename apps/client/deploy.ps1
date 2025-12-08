# GitHub Pages 部署脚本 (PowerShell)
# 使用方法: .\deploy.ps1
# 注意: 请先修改 vite.config.ts 中的 base 配置为您的仓库名

# 设置错误时退出
$ErrorActionPreference = "Stop"

Write-Host "🚀 开始构建项目..." -ForegroundColor Green

# 进入脚本所在目录（apps/client）
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# 设置 GitHub Pages 环境变量
$env:GITHUB_PAGES = "true"

# 构建项目
Write-Host "正在构建..." -ForegroundColor Yellow
npm run build
# 或使用 pnpm
# pnpm build

Write-Host "✅ 构建完成！" -ForegroundColor Green

# 检查是否存在 dist 目录
if (-not (Test-Path "dist")) {
    Write-Host "❌ 错误: dist 目录不存在，构建可能失败" -ForegroundColor Red
    exit 1
}

Write-Host "📦 准备部署到 GitHub Pages..." -ForegroundColor Green

# 返回项目根目录
Set-Location ..\..

# 检查是否在 Git 仓库中
if (-not (Test-Path ".git")) {
    Write-Host "❌ 错误: 当前目录不是 Git 仓库" -ForegroundColor Red
    exit 1
}

# 检查 gh-pages 分支是否存在
$ghPagesExists = $false
try {
    git show-ref --verify --quiet refs/heads/gh-pages 2>$null
    $ghPagesExists = $true
} catch {
    $ghPagesExists = $false
}

if (-not $ghPagesExists) {
    Write-Host "创建 gh-pages 分支..." -ForegroundColor Yellow
    git checkout --orphan gh-pages
    git rm -rf . 2>$null
} else {
    Write-Host "切换到 gh-pages 分支..." -ForegroundColor Yellow
    git checkout gh-pages
}

# 复制 dist 目录的内容到根目录
Write-Host "复制构建文件..." -ForegroundColor Yellow
Copy-Item -Path "apps\client\dist\*" -Destination "." -Recurse -Force

# 添加 .nojekyll 文件（防止 GitHub Pages 使用 Jekyll）
New-Item -ItemType File -Path ".nojekyll" -Force | Out-Null

# 添加所有文件到 Git
git add -A

# 提交更改
$commitMessage = "Deploy to GitHub Pages: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
$hasChanges = git diff --staged --quiet 2>$null
if ($LASTEXITCODE -ne 0 -or -not $hasChanges) {
    git commit -m $commitMessage
    Write-Host "✅ 更改已提交" -ForegroundColor Green
} else {
    Write-Host "⚠️  没有更改需要提交" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ 部署文件已准备完成！" -ForegroundColor Green
Write-Host ""
Write-Host "📝 下一步操作：" -ForegroundColor Cyan
Write-Host "1. 检查更改: git status"
Write-Host "2. 推送到远程: git push origin gh-pages"
Write-Host "   如果是第一次: git push -u origin gh-pages"
Write-Host "3. 在 GitHub 仓库设置中启用 Pages:"
Write-Host "   Settings -> Pages -> Source: gh-pages branch -> / (root)"
Write-Host ""
Write-Host "🌐 部署完成后，访问地址:" -ForegroundColor Cyan
Write-Host "   https://<您的用户名>.github.io/<仓库名>/" -ForegroundColor Yellow

