# GitHub Pages 部署指南

本指南将帮助您将 Enterprise Flow Platform 部署到 GitHub Pages。

## 📋 前置要求

1. 项目已推送到 GitHub 仓库
2. 已安装 Node.js 和 npm/pnpm
3. 已安装 Git

## ⚠️ 重要提示

**在开始部署前，请先修改 `apps/client/vite.config.ts` 中的 `base` 配置：**

```typescript
base: process.env.GITHUB_PAGES === 'true' 
  ? '/您的仓库名/'  // ⚠️ 请将这里替换为您的实际 GitHub 仓库名称
  : '/',
```

例如，如果您的仓库名是 `my-enterprise-flow`，则应该设置为：
```typescript
base: process.env.GITHUB_PAGES === 'true' 
  ? '/my-enterprise-flow/' 
  : '/',
```

## 🚀 部署步骤

### 方法一：使用 GitHub Actions 自动部署（推荐）

项目已配置 GitHub Actions 工作流，当您推送代码到 `main` 分支时会自动部署。

#### 1. 启用 GitHub Pages

1. 进入您的 GitHub 仓库
2. 点击 **Settings** -> **Pages**
3. 在 **Source** 部分：
   - 选择 **GitHub Actions**
4. 点击 **Save**

#### 2. 推送代码触发部署

```bash
# 确保在 main 分支
git checkout main

# 添加并提交更改
git add .
git commit -m "准备部署到 GitHub Pages"
git push origin main
```

#### 3. 查看部署状态

1. 进入仓库的 **Actions** 标签页
2. 查看 "Deploy to GitHub Pages" 工作流
3. 等待构建和部署完成（通常需要 2-5 分钟）

#### 4. 访问网站

部署完成后，您的网站将在以下地址可用：
```
https://<您的用户名>.github.io/<仓库名>/
```

例如：`https://username.github.io/enterprise-flow-platform/`

### 方法二：使用部署脚本（手动部署）

#### Windows 用户

```powershell
# 在项目根目录执行
cd apps/client
.\deploy.ps1
```

#### Linux/Mac 用户

```bash
# 在项目根目录执行
cd apps/client
chmod +x deploy.sh
./deploy.sh
```

脚本会自动：
1. 构建项目
2. 创建/切换到 gh-pages 分支
3. 复制构建文件到根目录
4. 提交更改

#### 手动推送

脚本执行完成后，手动推送到远程：

```bash
# 检查更改
git status

# 推送到远程（首次）
git push -u origin gh-pages

# 后续更新
git push origin gh-pages
```

#### 配置 GitHub Pages

1. 进入您的 GitHub 仓库
2. 点击 **Settings** -> **Pages**
3. 在 **Source** 部分：
   - 选择 **Deploy from a branch**
   - Branch 选择 **gh-pages**
   - Folder 选择 **/ (root)**
4. 点击 **Save**

### 方法三：完全手动部署

#### 1. 修改构建配置

确保 `apps/client/vite.config.ts` 中的 `base` 配置正确（见上方重要提示）。

#### 2. 构建项目

```bash
cd apps/client

# 设置环境变量并构建
export GITHUB_PAGES=true  # Linux/Mac
# 或
$env:GITHUB_PAGES="true"  # Windows PowerShell

npm run build
# 或
pnpm build
```

#### 3. 创建 gh-pages 分支

```bash
# 返回项目根目录
cd ../..

# 创建或切换到 gh-pages 分支
git checkout --orphan gh-pages
# 或如果分支已存在
git checkout gh-pages
```

#### 4. 复制构建文件

```bash
# 复制 dist 目录内容到根目录
cp -r apps/client/dist/* .  # Linux/Mac
# 或
Copy-Item -Path "apps\client\dist\*" -Destination "." -Recurse -Force  # Windows

# 创建 .nojekyll 文件（防止 GitHub Pages 使用 Jekyll）
touch .nojekyll  # Linux/Mac
# 或
New-Item -ItemType File -Path ".nojekyll" -Force  # Windows
```

#### 5. 提交并推送

```bash
# 添加所有文件
git add -A

# 提交更改
git commit -m "Deploy to GitHub Pages"

# 推送到远程（首次推送）
git push -u origin gh-pages

# 后续更新
git push origin gh-pages
```

#### 6. 配置 GitHub Pages

1. 进入您的 GitHub 仓库
2. 点击 **Settings** -> **Pages**
3. 在 **Source** 部分：
   - 选择 **Deploy from a branch**
   - Branch 选择 **gh-pages**
   - Folder 选择 **/ (root)**
4. 点击 **Save**

## ⚙️ 配置说明

### 修改仓库名称

如果您的仓库名称不是 `enterprise-flow-platform`，需要修改以下文件：

1. **apps/client/vite.config.ts**
   ```typescript
   base: process.env.GITHUB_PAGES === 'true' 
     ? '/您的仓库名/'  // 修改这里
     : '/',
   ```

2. **.github/workflows/deploy.yml**（如果使用 GitHub Actions）
   - 工作流会自动使用正确的 base 路径

### 使用自定义域名

如果您使用自定义域名，将 `base` 设置为 `/`：

```typescript
base: '/',
```

并在仓库根目录创建 `CNAME` 文件，内容为您的域名：
```
yourdomain.com
```

## 🔄 更新部署

### 使用 GitHub Actions（自动）

每次推送代码到 `main` 分支，GitHub Actions 会自动构建和部署。

### 使用脚本（手动）

每次更新代码后，重新运行部署脚本：

```bash
cd apps/client
./deploy.sh  # 或 .\deploy.ps1
git push origin gh-pages
```

## ⚠️ 注意事项

1. **路由模式**: 项目使用 `createWebHistory`，需要确保 GitHub Pages 配置正确
2. **相对路径**: 所有资源路径都是相对路径，确保 `base` 配置正确
3. **404 页面**: GitHub Pages 不支持服务端路由，所有路由都会返回 `index.html`，这是正常的
4. **环境变量**: 确保在构建时设置 `GITHUB_PAGES=true` 环境变量
5. **分支名称**: 如果您的默认分支不是 `main`，需要修改 `.github/workflows/deploy.yml` 中的分支名称

## 🐛 常见问题

### 问题 1: 页面空白

**原因**: `base` 配置不正确

**解决**: 检查 `vite.config.ts` 中的 `base` 配置，确保与仓库名匹配

### 问题 2: 资源加载失败（404）

**原因**: 资源路径不正确

**解决**: 
1. 检查构建后的 `dist/index.html` 中的资源路径
2. 确保 `base` 配置正确
3. 重新构建项目

### 问题 3: 路由不工作

**原因**: GitHub Pages 不支持服务端路由

**解决**: 这是正常的，Vue Router 的 history 模式会在客户端处理路由。如果遇到问题，可以：
1. 检查 `base` 配置是否正确
2. 确保所有路由都指向 `index.html`

### 问题 4: 构建失败

**原因**: 依赖未安装或类型错误

**解决**:
```bash
cd apps/client
npm install  # 或 pnpm install
npm run build
```

### 问题 5: GitHub Actions 部署失败

**原因**: 权限不足或配置错误

**解决**:
1. 检查仓库 Settings -> Actions -> General -> Workflow permissions，确保设置为 "Read and write permissions"
2. 检查 `.github/workflows/deploy.yml` 中的配置是否正确
3. 查看 Actions 标签页中的错误日志

## 📚 相关资源

- [GitHub Pages 文档](https://docs.github.com/en/pages)
- [Vite 部署指南](https://vitejs.dev/guide/static-deploy.html)
- [Vue Router History 模式](https://router.vuejs.org/guide/essentials/history-mode.html)
- [GitHub Actions 文档](https://docs.github.com/en/actions)
