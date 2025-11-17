# 任务审批模块设计方案

## 一、数据模型设计

需要创建以下数据表（在模拟数据库中）：

#### 1. 审批流程模板（ProcessTemplate）

```tsx
interface ProcessTemplate {
  id: number
  name: string  // 流程名称，如"采购审批"、"请假审批"
  description: string
  nodes: ProcessNode[]  // 审批节点配置
  createdAt: number
  updatedAt: number
}

interface ProcessNode {
  id: string  // 节点ID
  name: string  // 节点名称，如"部门经理审批"
  type: 'sequential' | 'parallel' | 'condition'  // 审批类型
  approvers: number[]  // 审批人用户ID数组
  order: number  // 节点顺序
  conditions?: any  // 条件审批的规则
}
```

#### 2. 审批任务（Task）

```tsx
interface Task {
  id: number
  processTemplateId: number  // 关联的流程模板
  title: string  // 任务标题
  content: string  // 任务内容/详情
  initiatorId: number  // 发起人ID
  currentNodeId: string  // 当前审批节点ID
  status: 'pending' | 'approved' | 'rejected' | 'cancelled'  // 任务状态
  priority: 'low' | 'medium' | 'high'  // 优先级
  attachments?: string[]  // 附件
  createdAt: number
  updatedAt: number
}
```

#### 3. 审批记录（ApprovalRecord)

```tsx
interface ApprovalRecord {
  id: number
  taskId: number  // 关联的任务ID
  nodeId: string  // 审批节点ID
  approverId: number  // 审批人ID
  action: 'approve' | 'reject' | 'transfer'  // 审批动作
  comment: string  // 审批意见
  timestamp: number  // 审批时间
  nextNodeId?: string  // 下一个节点ID（用于追溯）
}
```

**********

## 二、权限控制方案

#### 权限设计：

- `taskApproval:view` - 查看任务列表

- `taskApproval:approve` - 审批任务

- `taskApproval:create` - 发起任务

- `taskApproval:manage` - 管理所有任务（管理员）

#### 权限检查逻辑：

```
// 1. 页面访问权限（路由守卫已实现）
// 2. 功能权限（按钮级别）
// 3. 数据权限（只能看到自己的任务或需要自己审批的任务）
```

***********************

## 三、多级审批流程实现

#### 1. 顺序审批（一级一级上报）

```
发起人 → 部门经理 → 总监 → 总经理
```

实现方式：

- 每个节点有 order 属性

- 当前节点审批通过后，自动流转到下一个节点

- 使用 currentNodeId 跟踪当前节点

#### 2. 并行审批（会签/或签）

```
发起人 → [部门经理A, 部门经理B, 部门经理C] → 总监
```

实现方式：

- 节点类型为 parallel

- 会签：所有审批人都通过才算通过

- 或签：任意一个审批人通过就算通过

#### 3. 条件审批

```tsx
发起人 → 根据金额判断
  ├─ 金额 < 1000 → 部门经理
  └─ 金额 >= 1000 → 总监 → 总经理
```

*********************

## 四、审批历史追溯

#### 实现方式：

1. 每次审批都创建一条 ApprovalRecord

1. 记录完整的审批链路

1. 前端展示审批时间线

**********

## 五、实现步骤

#### 阶段1：数据库设计

1. 创建 database/processes.ts - 流程模板表

1. 创建 database/tasks.ts - 任务表

1. 创建 database/approvalRecords.ts - 审批记录表

#### 阶段2：API 设计

1. 创建 api/task.ts - 任务相关 API

1. 创建 api/process.ts - 流程相关 API

#### 阶段3：前端页面

1. 任务列表页（待办、已办、我发起的）

1. 任务详情页（查看、审批）

1. 发起任务页

1. 审批历史时间线

#### 阶段4：核心逻辑

1. 审批流程引擎（节点流转）

1. 权限检查

1. 状态管理

*******

## 六、具体实现代码结构

```
apps/client/src/
├── database/
│   ├── processes.ts      # 流程模板表
│   ├── tasks.ts          # 任务表
│   └── approvalRecords.ts # 审批记录表
├── api/
│   ├── task.ts           # 任务API
│   └── process.ts        # 流程API
├── views/dashboard/
│   └── taskApproval/
│       ├── index.vue     # 任务列表页
│       ├── detail.vue    # 任务详情页
│       └── cr
```

