# 任务审批功能 - 面试问答准备

## 1️⃣ 使用场景和目的

### Q1: 这个审批功能主要解决什么业务问题？

**答：**
- **场景**：企业内部流程审批（采购、请假、报销、权限申请等）
- **目的**：
  1. **规范化流程**：将线下审批流程线上化，确保每个环节都有记录
  2. **多级审批**：支持复杂组织架构下的逐级审批（部门经理→总监→总经理）
  3. **并行审批**：会签（所有审批人都通过）和或签（任意一人通过即可）
  4. **可追溯性**：完整记录审批历史，便于审计和问题排查
  5. **权限控制**：确保只有指定审批人才能操作，防止越权

### Q2: 实际业务中哪些场景会用到会签和或签？

**答：**
- **会签（AND）**：
  - 财务审批：需要财务经理+财务总监同时通过
  - 重大采购：需要多个部门负责人共同决策
  - 合同审批：法务+财务+业务三方必须都同意
  
- **或签（OR）**：
  - 请假审批：部门经理或副经理任意一人即可
  - 紧急采购：多个采购经理中任意一人审批即可
  - 权限申请：多个管理员中任意一人批准即可

---

## 2️⃣ 底层实现（原理）

### Q3: 审批流程的核心数据结构是什么？

**答：**
核心是**状态机模式**，三个核心表：

```typescript
// 1. 流程模板（可复用）
ProcessTemplate {
  nodes: ProcessNode[]  // 节点数组
}

// 2. 节点定义
ProcessNode {
  id: string
  type: 'sequential' | 'parallel' | 'condition'
  approvers: number[]  // 审批人列表
  order: number  // 执行顺序
}

// 3. 任务实例（运行时）
Task {
  currentNodeId: string | null  // 当前节点ID（状态机状态）
  status: 'pending' | 'approved' | 'rejected'
}
```

**原理**：
- `currentNodeId` 作为状态机的**当前状态**
- 审批通过后，通过 `getNextNode()` 计算下一个节点
- 节点类型决定流转逻辑：
  - `sequential`：顺序执行，一个接一个
  - `parallel`：并行执行，需要判断会签/或签
  - `condition`：条件分支，根据表单数据判断

### Q4: 节点流转的核心算法是什么？

**答：**
```typescript
// 核心逻辑在 getNextNode()
function getNextNode(task, template) {
  const currentNode = getCurrentNode(task, template)
  
  // 1. 条件节点：根据表单数据判断分支
  if (currentNode.type === 'condition') {
    const fieldValue = task.formData[currentNode.conditions.field]
    return fieldValue > value ? trueNode : falseNode
  }
  
  // 2. 顺序节点：按 order 找下一个
  const orderedNodes = template.nodes.sort((a, b) => a.order - b.order)
  return orderedNodes.find(node => node.order > currentNode.order)
}
```

**关键点**：
- 通过 `order` 属性维护节点顺序
- 条件节点通过 `conditions` 配置动态路由
- 并行节点需要额外判断：会签需要所有审批人都通过

### Q5: 会签/或签是如何实现的？

**答：**
**当前实现**：代码中定义了 `parallel` 类型，但实际流转逻辑还是按顺序处理。

**完整实现应该是**：
```typescript
// 并行节点需要维护审批状态
interface ParallelNodeState {
  nodeId: string
  approvers: number[]
  approved: number[]  // 已审批通过的用户ID
  rejected: number[]  // 已拒绝的用户ID
  mode: 'and' | 'or'  // 会签/或签
}

// 判断并行节点是否完成
function isParallelNodeComplete(state: ParallelNodeState): boolean {
  if (state.mode === 'or') {
    return state.approved.length > 0  // 或签：任意一人通过
  } else {
    return state.approved.length === state.approvers.length  // 会签：全部通过
  }
}
```

**注意**：当前代码中 `processApproval` 函数对并行节点的处理还不完整，需要改进。

---

## 3️⃣ 使用方式和实现细节

### Q6: 一次完整的审批流程是如何执行的？

**答：**
```typescript
// 1. 发起流程
const task = createNewTask({
  templateId: 1,
  initiatorId: userId,
  title: "采购申请",
  formData: { amount: 5000 }
})
// → 自动设置 currentNodeId = 首节点ID

// 2. 审批操作
await processApproval(taskId, approverId, 'approve', '同意')
// → 内部流程：
//    a. canApprove() 检查权限
//    b. createApprovalRecord() 记录审批历史
//    c. getNextNode() 计算下一个节点
//    d. updateCurrentNodeId() 更新状态

// 3. 历史追溯
const history = getTaskHistory(taskId)
// → 返回按时间排序的审批记录数组
```

### Q7: 权限检查是如何实现的？

**答：**
```typescript
function canApprove(task, userId, template) {
  // 1. 任务必须是待审批状态
  if (task.status !== 'pending') return false
  
  // 2. 获取当前节点
  const currentNode = getCurrentNode(task, template)
  if (!currentNode) return false
  
  // 3. 检查当前节点的审批人列表是否包含该用户
  return currentNode.approvers.includes(userId)
}
```

**三层权限**：
1. **路由权限**：通过路由守卫检查页面访问权限
2. **功能权限**：按钮级别，通过 `canApprove()` 判断
3. **数据权限**：只能看到自己的任务或需要自己审批的任务

### Q8: 审批历史追溯是如何实现的？

**答：**
```typescript
// 每次审批都记录
interface ApprovalRecord {
  taskId: number
  nodeId: string
  approverId: number
  action: 'approve' | 'reject' | 'transfer'
  comment: string
  timestamp: number
  previousNodeId?: string  // 上一个节点（用于追溯）
  nextNodeId?: string      // 下一个节点
}

// 查询历史
function getTaskHistory(taskId) {
  return approvalRecordTable
    .findByTaskId(taskId)
    .sort((a, b) => a.timestamp - b.timestamp)
}
```

**前端展示**：使用 `el-timeline` 组件按时间线展示，每个记录显示审批人、动作、意见、时间。

---

## 4️⃣ 竞对方案及其优缺点对比

### Q9: 业界有哪些审批流程引擎方案？

**答：**

| 方案 | 优点 | 缺点 | 适用场景 |
|------|------|------|----------|
| **Activiti/Camunda** | 功能强大，支持BPMN标准，可视化设计器 | 重量级，学习成本高，Java生态 | 大型企业，复杂流程 |
| **Flowable** | 轻量级，性能好，支持多租户 | 文档较少，社区小 | 中型企业 |
| **自研状态机**（本项目） | 轻量，灵活，易定制，无依赖 | 功能有限，需要自己实现所有逻辑 | 中小型项目，简单流程 |
| **钉钉/飞书审批** | 开箱即用，移动端支持好 | 定制化能力弱，数据在第三方 | 中小企业，标准化流程 |
| **基于工作流的低代码平台** | 可视化配置，快速搭建 | 性能可能受限，扩展性差 | 快速原型，简单业务 |

### Q10: 为什么选择自研而不是用现成的库？

**答：**
1. **轻量级需求**：项目只需要基础的审批功能，不需要完整的BPMN引擎
2. **定制化**：需要与业务深度绑定（如权限审批后自动更新用户权限）
3. **技术栈**：前端Vue3 + TypeScript，后端可能Node.js，不想引入Java生态
4. **学习成本**：团队更熟悉状态机模式，自研更可控
5. **性能**：简单场景下，自研方案性能更好（无额外依赖）

**缺点**：
- 不支持复杂的流程设计（如子流程、循环）
- 需要自己处理边界情况（如节点删除、流程回退）

---

## 5️⃣ 延伸到的技术栈的八股

### Q11: 状态机模式在前端中的应用？

**答：**
**状态机核心概念**：
- **状态（State）**：系统在某个时刻的配置（如 `currentNodeId`）
- **事件（Event）**：触发状态转换的动作（如 `approve`、`reject`）
- **转换（Transition）**：状态之间的映射关系（如 `node_1 → node_2`）

**前端应用场景**：
1. **表单状态**：`idle → validating → submitting → success/error`
2. **组件生命周期**：`created → mounted → updated → destroyed`
3. **异步请求**：`pending → loading → success/error`
4. **路由守卫**：`beforeEnter → enter → leave`

**实现方式**：
```typescript
// 方式1：简单状态机
const state = {
  current: 'pending',
  transitions: {
    pending: { approve: 'approved', reject: 'rejected' }
  }
}

// 方式2：XState（状态机库）
import { createMachine } from 'xstate'
const approvalMachine = createMachine({
  initial: 'pending',
  states: {
    pending: { on: { APPROVE: 'approved', REJECT: 'rejected' } }
  }
})
```

### Q12: 如何保证审批操作的原子性？

**答：**
**问题**：审批操作涉及多个步骤（创建记录、更新任务状态、流转节点），如果中间失败，数据会不一致。

**解决方案**：

1. **数据库事务**（后端）：
```sql
BEGIN TRANSACTION
  INSERT INTO approval_records ...
  UPDATE tasks SET currentNodeId = ...
COMMIT
```

2. **乐观锁**（防止并发）：
```typescript
// 使用版本号
interface Task {
  version: number  // 版本号
}

// 更新时检查版本
UPDATE tasks SET ..., version = version + 1 
WHERE id = ? AND version = ?
```

3. **补偿机制**（前端）：
```typescript
try {
  await processApproval(...)
} catch (error) {
  // 回滚操作
  await rollbackApproval(taskId)
}
```

4. **事件溯源**（高级）：
- 所有操作都记录为事件
- 通过重放事件恢复状态
- 适合审计要求高的场景

### Q13: 如何优化大量审批记录的查询性能？

**答：**

1. **索引优化**：
```sql
-- 为常用查询字段建索引
CREATE INDEX idx_task_id ON approval_records(taskId)
CREATE INDEX idx_approver_id ON approval_records(approverId)
CREATE INDEX idx_timestamp ON approval_records(timestamp)
```

2. **分页查询**：
```typescript
function getTaskHistory(taskId, page = 1, pageSize = 20) {
  const records = approvalRecordTable.findByTaskId(taskId)
  return {
    data: records.slice((page - 1) * pageSize, page * pageSize),
    total: records.length
  }
}
```

3. **缓存策略**：
```typescript
// 使用 Map 缓存
const historyCache = new Map<number, ApprovalRecord[]>()

function getTaskHistory(taskId) {
  if (historyCache.has(taskId)) {
    return historyCache.get(taskId)!
  }
  const history = approvalRecordTable.findByTaskId(taskId)
  historyCache.set(taskId, history)
  return history
}
```

4. **虚拟滚动**（前端）：
- 使用 `vue-virtual-scroller` 只渲染可见区域
- 适合历史记录很多的情况

### Q14: 如何处理审批流程的版本升级？

**答：**
**问题**：流程模板修改后，已运行的任务如何处理？

**方案**：

1. **快照模式**（推荐）：
```typescript
interface Task {
  processTemplateId: number
  processSnapshot: ProcessTemplate  // 保存创建时的模板快照
}

// 创建任务时保存快照
const task = createNewTask({
  ...,
  processSnapshot: JSON.parse(JSON.stringify(template))  // 深拷贝
})
```

2. **版本号模式**：
```typescript
interface ProcessTemplate {
  id: number
  version: number  // 版本号
}

// 任务关联具体版本
interface Task {
  processTemplateId: number
  templateVersion: number
}
```

3. **迁移策略**：
- 已运行的任务：使用旧版本模板
- 新任务：使用新版本模板
- 提供迁移工具：将旧任务迁移到新模板（需谨慎）

---

## 6️⃣ 如果不用库让你自己实现该怎么做

### Q15: 从零开始设计一个审批系统，你会怎么做？

**答：**

**第一步：数据模型设计**
```typescript
// 1. 流程模板表
interface ProcessTemplate {
  id: number
  name: string
  nodes: ProcessNode[]
}

// 2. 任务表
interface Task {
  id: number
  processTemplateId: number
  currentNodeId: string | null
  status: 'pending' | 'approved' | 'rejected'
}

// 3. 审批记录表
interface ApprovalRecord {
  id: number
  taskId: number
  nodeId: string
  approverId: number
  action: 'approve' | 'reject'
  timestamp: number
}
```

**第二步：核心算法实现**
```typescript
// 1. 节点流转引擎
class ApprovalEngine {
  // 获取下一个节点
  getNextNode(task: Task, template: ProcessTemplate): ProcessNode | null {
    const currentNode = this.getCurrentNode(task, template)
    if (!currentNode) return null
    
    // 条件节点
    if (currentNode.type === 'condition') {
      return this.evaluateCondition(currentNode, task)
    }
    
    // 顺序节点
    if (currentNode.type === 'sequential') {
      return this.getNextSequentialNode(currentNode, template)
    }
    
    // 并行节点
    if (currentNode.type === 'parallel') {
      return this.checkParallelNodeComplete(currentNode, task)
    }
  }
  
  // 处理审批
  async processApproval(taskId: number, approverId: number, action: string) {
    const task = this.getTask(taskId)
    const template = this.getTemplate(task.processTemplateId)
    
    // 1. 权限检查
    if (!this.canApprove(task, approverId, template)) {
      throw new Error('无权限')
    }
    
    // 2. 记录审批历史
    this.createRecord(taskId, approverId, action)
    
    // 3. 更新状态
    if (action === 'reject') {
      this.updateTaskStatus(taskId, 'rejected')
      return
    }
    
    // 4. 流转到下一个节点
    const nextNode = this.getNextNode(task, template)
    if (nextNode) {
      this.updateCurrentNode(taskId, nextNode.id)
    } else {
      this.updateTaskStatus(taskId, 'approved')
    }
  }
}
```

**第三步：并行节点处理**
```typescript
// 并行节点需要维护审批状态
interface ParallelNodeState {
  nodeId: string
  approvers: number[]
  approved: Set<number>  // 已审批通过
  mode: 'and' | 'or'
}

// 判断是否完成
function isParallelComplete(state: ParallelNodeState): boolean {
  if (state.mode === 'or') {
    return state.approved.size > 0
  }
  return state.approved.size === state.approvers.length
}
```

**第四步：持久化存储**
```typescript
// 使用 IndexedDB 或 localStorage（当前项目）
class ApprovalRecordTable {
  private storageKey = 'APPROVAL_RECORDS'
  
  create(record: ApprovalRecord): ApprovalRecord {
    const records = this.getAll()
    const newRecord = { ...record, id: this.generateId() }
    records.push(newRecord)
    this.save(records)
    return newRecord
  }
  
  private save(records: ApprovalRecord[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(records))
  }
}
```

---

## 7️⃣ 在此之上还能否做优化

### Q16: 性能优化方向？

**答：**

1. **批量操作优化**：
```typescript
// 批量查询待办任务
function getPendingTasksBatch(userIds: number[]) {
  // 一次查询，而不是循环查询
  const allTasks = taskTable.findByStatus('pending')
  return userIds.map(userId => 
    allTasks.filter(task => canApprove(task, userId, template))
  )
}
```

2. **懒加载审批历史**：
```typescript
// 初始只加载最近10条
const history = getTaskHistory(taskId, { limit: 10 })
// 点击"查看更多"再加载全部
```

3. **WebSocket 实时通知**：
```typescript
// 审批后实时推送
ws.send({
  type: 'approval_notification',
  taskId: 123,
  message: '您有新的待审批任务'
})
```

4. **防抖优化**：
```typescript
// 审批按钮防抖，防止重复提交
const handleApprove = debounce(async () => {
  await processApproval(...)
}, 300)
```

### Q17: 功能扩展方向？

**答：**

1. **审批撤回**：
```typescript
// 允许发起人在审批前撤回
function cancelTask(taskId: number, initiatorId: number) {
  const task = getTask(taskId)
  if (task.initiatorId !== initiatorId) throw new Error('无权限')
  if (task.status !== 'pending') throw new Error('任务已处理')
  updateTaskStatus(taskId, 'cancelled')
}
```

2. **审批转交**：
```typescript
// 已实现，但可以优化
function transferApproval(taskId, fromUserId, toUserId) {
  // 更新节点的审批人列表
  updateNodeApprovers(taskId, fromUserId, toUserId)
  // 记录转交日志
  createRecord({ action: 'transfer', ... })
}
```

3. **审批超时提醒**：
```typescript
// 定时任务检查超时
setInterval(() => {
  const pendingTasks = getPendingTasks()
  pendingTasks.forEach(task => {
    const hours = (Date.now() - task.updatedAt) / (1000 * 60 * 60)
    if (hours > 24) {
      sendNotification(task.approvers, '审批超时提醒')
    }
  })
}, 60 * 60 * 1000)  // 每小时检查一次
```

4. **审批统计报表**：
```typescript
// 统计审批效率
interface ApprovalStats {
  avgApprovalTime: number  // 平均审批时长
  pendingCount: number     // 待审批数量
  approvalRate: number     // 通过率
}
```

5. **流程可视化**：
```typescript
// 使用流程图库（如 LogicFlow）展示流程
import LogicFlow from '@logicflow/core'
// 根据 ProcessTemplate 生成流程图
function renderProcessFlow(template: ProcessTemplate) {
  // 将 nodes 转换为 LogicFlow 节点
}
```

### Q18: 安全性优化？

**答：**

1. **操作日志审计**：
```typescript
// 记录所有敏感操作
interface AuditLog {
  userId: number
  action: string
  target: string
  timestamp: number
  ip: string
}
```

2. **审批人动态验证**：
```typescript
// 审批时再次验证审批人是否还在审批人列表中
// 防止审批人被移除后仍能审批
function canApprove(task, userId, template) {
  const currentNode = getCurrentNode(task, template)
  // 实时查询审批人列表，而不是用缓存的
  const currentApprovers = getCurrentApprovers(currentNode.id)
  return currentApprovers.includes(userId)
}
```

3. **数据加密**：
```typescript
// 敏感字段加密存储
import CryptoJS from 'crypto-js'
const encryptedComment = CryptoJS.AES.encrypt(comment, secretKey).toString()
```

4. **防重放攻击**：
```typescript
// 使用 nonce 防止重复提交
interface ApprovalRequest {
  taskId: number
  nonce: string  // 一次性随机数
  timestamp: number
}
```

---

## 📝 总结：核心要点记忆

1. **核心原理**：状态机模式，`currentNodeId` 作为状态，`getNextNode()` 计算流转
2. **数据结构**：三个核心表（模板、任务、记录），节点类型（顺序/并行/条件）
3. **会签/或签**：并行节点需要维护审批状态，会签全部通过，或签任意通过
4. **历史追溯**：每次审批记录 `ApprovalRecord`，按时间排序展示
5. **权限控制**：三层权限（路由/功能/数据），`canApprove()` 核心判断
6. **优化方向**：批量查询、懒加载、WebSocket、防抖、缓存
7. **扩展功能**：撤回、转交、超时提醒、统计报表、流程可视化

