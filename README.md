# Enterprise Flow Platform

企业流程协作平台 - 一个基于 Vue 3 的现代化工作流管理系统

<<<<<<< HEAD
## 📋 项目简介

Enterprise Flow Platform 是一个功能完善的企业级流程协作平台，提供流程设计、任务审批、数据看板、用户管理等核心功能。平台采用现代化的前端技术栈，提供直观的可视化流程设计器和高效的任务审批系统。

## ✨ 核心功能

### 🏠 首页总览
=======
## 项目简介

Enterprise Flow Platform 是一个功能完善的企业级流程协作平台，提供流程设计、任务审批、数据看板、用户管理等核心功能。平台采用现代化的前端技术栈，提供直观的可视化流程设计器和高效的任务审批系统。

## 核心功能

### 首页总览
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c
- 欢迎界面和快速操作入口
- 关键指标展示（启用模板数、在办任务数、平均耗时、通过率）
- 快速访问：发起审批、我的任务、创建流程模板、模板库

<<<<<<< HEAD
### 🔄 流程设计
=======
### 流程设计
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c
- **可视化流程设计器**：基于 LogicFlow 的拖拽式流程设计
- **流程模板管理**：创建、编辑、保存流程模板
- **节点配置**：支持多种节点类型（开始、审批、结束等）
- **属性面板**：详细的节点属性配置
- **工具栏**：丰富的设计工具和快捷操作

<<<<<<< HEAD
### ✅ 任务审批
=======
### 任务审批
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c
- **任务列表**：查看所有审批任务
- **状态筛选**：全部、待处理、审批中、已完成、已驳回
- **高级筛选**：流程类型、优先级、发起人、时间范围
- **任务详情**：查看完整的任务信息和审批历史
- **快速审批**：支持通过、驳回、催办等操作
- **发起审批**：快速创建新的审批任务

<<<<<<< HEAD
### 📊 数据看板
=======
### 数据看板
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c
- **审批通过率图表**：可视化展示审批通过率趋势
- **流程耗时分析**：饼图展示不同流程的耗时分布
- **用户任务热力图**：展示用户任务分布情况
- **实时数据更新**：动态展示最新的业务数据

<<<<<<< HEAD
### 👥 用户管理
=======
### 用户管理
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c
- **用户列表**：查看所有用户信息
- **用户编辑**：修改用户基本信息、角色、权限
- **权限管理**：细粒度的权限控制
- **角色管理**：支持多种角色（管理员、部门经理、普通员工等）
- **密码重置**：管理员可重置用户密码

<<<<<<< HEAD
### 👤 个人中心
=======
### 个人中心
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c
- **个人信息**：查看和编辑个人资料
- **头像上传**：支持自定义头像
- **密码修改**：安全修改登录密码
- **我的任务**：查看个人相关的所有任务
- **权限申请**：申请新的系统权限

<<<<<<< HEAD
## 🛠️ 技术栈
=======
## 技术栈
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

### 前端框架
- **Vue 3.5+** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript 超集
- **Vite 7+** - 下一代前端构建工具

### UI 组件库
- **Element Plus 2.11+** - 基于 Vue 3 的组件库

### 状态管理
- **Pinia 3.0+** - Vue 官方推荐的状态管理库
- **pinia-plugin-persistedstate** - 状态持久化插件

### 路由管理
- **Vue Router 4.6+** - 官方路由管理器

### 流程设计
- **LogicFlow 2.1+** - 流程图编辑框架
- **@logicflow/extension** - LogicFlow 扩展包

### 数据可视化
- **ECharts 6.0+** - 强大的数据可视化库

### HTTP 客户端
- **Axios 1.13+** - 基于 Promise 的 HTTP 库

### 样式处理
- **Sass** - CSS 预处理器
- **SCSS** - Sass 的语法扩展

<<<<<<< HEAD
## 📁 项目结构
=======
## 项目结构
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

```
enterprise-flow-platform/
├── apps/
│   └── client/                    # 前端应用
│       ├── src/
│       │   ├── api/               # API 接口定义
│       │   ├── assets/            # 静态资源
│       │   ├── components/        # 公共组件
│       │   ├── composables/       # 组合式函数
│       │   ├── database/          # 本地数据库（IndexedDB）
│       │   ├── router/            # 路由配置
│       │   ├── stores/            # Pinia 状态管理
│       │   ├── styles/            # 样式文件
│       │   ├── utils/             # 工具函数
│       │   └── views/             # 页面组件
│       │       ├── charts/        # 图表组件
│       │       ├── dashboard/     # 仪表盘页面
│       │       ├── login/          # 登录页面
│       │       ├── profile/        # 个人中心
│       │       └── user/           # 用户管理
│       ├── package.json
│       └── vite.config.ts
├── packages/
│   └── flow-utils/                # 工具包
│       └── src/
│           ├── auth.ts            # 权限验证
│           ├── color.ts           # 颜色工具
│           ├── date.ts            # 日期工具
│           ├── request.ts         # HTTP 请求封装
│           └── token.ts           # Token 管理
└── package.json                   # 根 package.json
```

<<<<<<< HEAD
## 🚀 快速开始
=======
## 快速开始
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0 或 pnpm >= 8.0.0

### 安装依赖

```bash
# 使用 npm
npm install

# 或使用 pnpm（推荐）
pnpm install
```

### 开发模式

```bash
# 进入客户端目录
cd apps/client

# 启动开发服务器
npm run dev
# 或
pnpm dev
```

开发服务器将在 `http://localhost:5173` 启动

### 构建生产版本

```bash
cd apps/client

# 构建
npm run build
# 或
pnpm build

# 预览构建结果
npm run preview
# 或
pnpm preview
```

<<<<<<< HEAD
## 🔐 权限系统
=======
## 权限系统
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

平台采用基于角色的权限控制（RBAC），支持以下权限：

- `dashboard:view` - 数据看板查看
- `processDesigner:view` - 流程设计查看
- `processDesigner:edit` - 流程设计编辑
- `taskApproval:view` - 任务审批查看
- `taskApproval:approve` - 任务审批审批
- `user:view` - 用户管理查看
- `user:edit` - 用户管理编辑

<<<<<<< HEAD
## 🎨 功能特性
=======
## 功能特性
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

### 流程设计器
- 拖拽式节点创建
- 连线自动路由
- 节点属性配置
- 流程模板保存和加载
- 支持多种节点类型

### 任务审批
- 多状态任务管理
- 审批历史记录
- 批量操作支持
- 任务催办功能
- 附件上传支持

### 数据可视化
- 实时数据更新
- 多种图表类型
- 交互式数据探索
- 数据导出功能

### 用户体验
- 响应式设计
- 流畅的动画效果
- 直观的操作界面
- 完善的错误提示

<<<<<<< HEAD
## 📝 开发规范
=======
## 开发规范
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

### 代码风格
- 使用 TypeScript 进行类型检查
- 遵循 Vue 3 Composition API 最佳实践
- 使用 ESLint 和 Prettier 进行代码格式化

### 提交规范
- 使用语义化提交信息
- 提交前运行类型检查：`npm run build`

<<<<<<< HEAD
## 🔧 配置说明
=======
## 配置说明
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

### Vite 配置
项目使用 Vite 作为构建工具，配置文件位于 `apps/client/vite.config.ts`

### 路由配置
路由定义在 `apps/client/src/router/routes.ts`，支持：
- 动态路由加载
- 权限控制
- 路由守卫

### 状态管理
使用 Pinia 进行状态管理，store 定义在 `apps/client/src/stores/modules/`

<<<<<<< HEAD
## 📦 依赖说明
=======
## 依赖说明
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

### 核心依赖
- `vue` - Vue 框架
- `vue-router` - 路由管理
- `pinia` - 状态管理
- `element-plus` - UI 组件库
- `@logicflow/core` - 流程设计器核心
- `echarts` - 数据可视化
- `axios` - HTTP 客户端

### 开发依赖
- `typescript` - TypeScript 编译器
- `vite` - 构建工具
- `vue-tsc` - Vue TypeScript 检查
- `sass-embedded` - Sass 编译器

<<<<<<< HEAD
## 🐛 问题排查
=======
## 问题排查
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c

### 常见问题

1. **依赖安装失败**
   ```bash
   # 清除缓存后重新安装
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **类型检查错误**
   ```bash
   # 运行类型检查
   npm run build
   ```

3. **开发服务器启动失败**
   - 检查端口是否被占用
   - 确认 Node.js 版本是否符合要求

<<<<<<< HEAD
## 📄 许可证

本项目采用 MIT 许可证

## 👥 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📮 联系方式

=======
## 许可证

本项目采用 MIT 许可证

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 联系方式
邮箱：1244252082@qq.com
>>>>>>> 6eebdb64c54f24495fa2e5f0da1ec8aa035d236c
如有问题或建议，请通过 Issue 反馈。

---

**Enterprise Flow Platform** - 让工作流程更简单、更高效！

