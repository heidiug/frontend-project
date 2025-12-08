# 🚀 GitHub Pages 快速部署指南

## ⚡ 快速开始（3 步完成部署）

### 步骤 1: 修改仓库名称配置

编辑 `apps/client/vite.config.ts`，将仓库名替换为您的实际仓库名：

```typescript
base: process.env.GITHUB_PAGES === 'true' 
  ? '/您的仓库名/'  // ⚠️ 修改这里
  : '/',
```

### 步骤 2: 选择部署方式

#### 方式 A: GitHub Actions 自动部署（推荐）

1. 进入 GitHub 仓库 Settings -> Pages
2. Source 选择 **GitHub Actions**
3. 推送代码到 `main` 分支即可自动部署

#### 方式 B: 使用部署脚本

**Windows:**
```powershell
cd apps/client
.\deploy.ps1
git push origin gh-pages
```

**Linux/Mac:**
```bash
cd apps/client
chmod +x deploy.sh
./deploy.sh
git push origin gh-pages
```

然后在 GitHub 仓库 Settings -> Pages 中：
- Source 选择 **Deploy from a branch**
- Branch 选择 **gh-pages**
- Folder 选择 **/ (root)**

### 步骤 3: 访问网站

部署完成后，访问：
```
https://<您的用户名>.github.io/<仓库名>/
```

## 📝 详细说明

查看 [DEPLOY.md](./DEPLOY.md) 获取完整的部署文档。




