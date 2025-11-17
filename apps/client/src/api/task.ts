import type { ProcessNode } from "../database/process/processes";
import type { Task } from "../database/process/task";
import type { ProcessTemplate } from "../database/process/processes";
import { taskTable } from "../database/index";
import type { ApprovalRecord } from "../database/process/approvalRecords";
import { approvalRecordTable } from "../database/index";
import { processTemplateTable } from "../database/index";
import { userTable } from "../database/index";

// **********节点定位/流程推进*********************/
// 节点 ID ---> 对应节点
export function getCurrentNode(task:Task,template:ProcessTemplate):ProcessNode | null {
    const taskNodeId = task.currentNodeId
    if(!taskNodeId) {
        console.log('当前节点ID不存在')
        return null
    }
    const currentNode:ProcessNode | undefined = template.nodes.find(node => node.id === taskNodeId)
    if(!currentNode) {
        console.log('当前节点不存在,流程结束')
        return null
    }
    return currentNode
}

// 获取下一个节点 (顺序节点/并行节点/条件节点)
export function getNextNode(task: Task, template: ProcessTemplate): ProcessNode | null {
  const currentNode = getCurrentNode(task, template)
  if (!currentNode) {
    return null
  }

  const orderedNodes = [...template.nodes].sort((a, b) => a.order - b.order)
  const currentIndex = orderedNodes.findIndex(node => node.id === currentNode.id)
  if (currentIndex === -1) {
    return null
  }

  if (currentNode.type === 'condition' && currentNode.conditions && task.formData) {
    const { field, operator, value, trueNodeId, falseNodeId } = currentNode.conditions
    const fieldValue = task.formData[field]

    const resolveTarget = (targetId?: string) => {
      if (!targetId) return null
      return template.nodes.find(node => node.id === targetId) ?? null
    }

    switch (operator) {
      case '>':
        return fieldValue > value ? resolveTarget(trueNodeId) : resolveTarget(falseNodeId)
      case '>=':
        return fieldValue >= value ? resolveTarget(trueNodeId) : resolveTarget(falseNodeId)
      case '<':
        return fieldValue < value ? resolveTarget(trueNodeId) : resolveTarget(falseNodeId)
      case '<=':
        return fieldValue <= value ? resolveTarget(trueNodeId) : resolveTarget(falseNodeId)
      case '=':
        return fieldValue === value ? resolveTarget(trueNodeId) : resolveTarget(falseNodeId)
      default:
        return null
    }
  }

  const nextNode = orderedNodes.find(node => node.order > currentNode.order)
  return nextNode ?? null
}

// 判断是否为最终节点
export function isFinalNode(task: Task, template: ProcessTemplate): boolean {
  return getNextNode(task, template) === null
}


//***********权限与可审批性*********************/
// 判断当前用户是否可以审批当前任务
export function canApprove(task: Task, userId: number, template: ProcessTemplate): boolean {
  if (task.status !== 'pending') {
    return false
  }
  const currentNode = getCurrentNode(task, template)
  if (!currentNode) {
    return false
  }
  return currentNode.approvers.includes(userId)
}

// 判断当前用户是否有待审批任务
export function hasAnyPendingTask(userId: number): boolean {
  const tasks = taskTable.findByApproverId(userId)
  return tasks.some(task => task.status === 'pending')
}


//***********任务审批操作*********************/
//核心审批处理：校验权限 → 生成审批记录 → 更新任务状态/当前节点 → 若通过则流转至下一节点。
export async function processApproval(
  taskId: number,
  approverId: number,
  action: 'approve' | 'reject',
  comment = ''
): Promise<Task> {
  const task = taskTable.findById(taskId)
  if (!task) {
    throw new Error('任务不存在')
  }

  const template = processTemplateTable.findById(task.processTemplateId)
  if (!template) {
    throw new Error('流程模板不存在')
  }

  if (!canApprove(task, approverId, template)) {
    throw new Error('无权限审批')
  }

  createApprovalRecord({
    taskId: task.id,
    nodeId: task.currentNodeId ?? '',
    approverId,
    action,
    comment,
  })

  if (action === 'reject') {
    taskTable.updateCurrentNodeId(task.id, null)
    const updated = taskTable.updateStatus(task.id, 'rejected')
    return updated ?? (taskTable.findById(task.id) as Task)
  }

  const nextNode = getNextNode(task, template)
  if (nextNode) {
    taskTable.updateCurrentNodeId(task.id, nextNode.id)
    // 仍保持 pending 状态
    taskTable.updateStatus(task.id, 'pending')
    return taskTable.findById(task.id) as Task
  }

  // 审批通过，任务完成
  taskTable.updateCurrentNodeId(task.id, null)
  const updated = taskTable.updateStatus(task.id, 'approved')
  
  // 特殊处理：如果是权限审批流程，审批通过后更新用户权限
  if (template.category === '权限' || template.name === '权限审批流程') {
    updateUserPermissionsFromTask(task)
  }
  
  return updated ?? (taskTable.findById(task.id) as Task)
}

// 从权限审批任务中更新用户权限
function updateUserPermissionsFromTask(task: Task): void {
  try {
    // 获取发起人
    const initiator = userTable.findById(task.initiatorId)
    if (!initiator) {
      console.error('发起人不存在，无法更新权限')
      return
    }

    // 从 formData 中提取申请的权限
    const requestedPermissionsStr = task.formData?.['申请权限'] as string | undefined
    if (!requestedPermissionsStr) {
      console.error('任务中没有申请权限信息')
      return
    }

    // 解析权限字符串（格式：逗号分隔，可能有空格）
    const requestedPermissions = requestedPermissionsStr
      .split(',')
      .map(p => p.trim())
      .filter(p => p.length > 0)

    if (requestedPermissions.length === 0) {
      console.error('申请的权限列表为空')
      return
    }

    // 合并权限：将新申请的权限添加到现有权限中（去重）
    const currentPermissions = initiator.permissions || []
    const updatedPermissions = [...new Set([...currentPermissions, ...requestedPermissions])]

    // 更新用户权限
    const updated = userTable.update(task.initiatorId, {
      permissions: updatedPermissions,
    })

    if (updated) {
      console.log(`用户 ${initiator.username} 的权限已更新：`, updatedPermissions)
    } else {
      console.error('更新用户权限失败')
    }
  } catch (error) {
    console.error('更新用户权限时发生错误:', error)
  }
}

// 将当前节点的审批权转移给其他用户，记录日志
export async function processTransfer(
  taskId: number,
  approverId: number,
  targetUserId: number,
  comment = ''
): Promise<Task> {
  const task = taskTable.findById(taskId)
  if (!task) {
    throw new Error('任务不存在')
  }

  const updatedTask = taskTable.updateApprovers(taskId, [approverId], [targetUserId])
  if (!updatedTask) {
    throw new Error('审批权转移失败')
  }

  createApprovalRecord({
    taskId,
    nodeId: task.currentNodeId ?? '',
    approverId,
    action: 'transfer',
    comment,
  })

  return updatedTask
}


//**************审批记录/历史追溯 *********************
// 创建审批记录,并写入数据库（包括时间戳）
export function createApprovalRecord(record: Omit<ApprovalRecord, 'id' | 'timestamp'>): ApprovalRecord {
  return approvalRecordTable.create(record)
}

//获取任务的审批记录列表，按时间排序，用于历史追溯时间线
export function getTaskHistory(taskId:number):ApprovalRecord[] {
    return approvalRecordTable.getTaskHistory(taskId)
}


//**************任务管理/看板*********************/
// 获取当前用户的所有待审批任务（当前节点包含该用户且状态为 pending)
export function getPendingTasksForUser(userId:number):Task[] {
    // 获取所有待审批的任务
    const allPendingTasks = taskTable.findByStatus('pending')
    
    // 过滤：只返回当前节点的审批人包含当前用户的任务
    return allPendingTasks.filter(task => {
        const template = processTemplateTable.findById(task.processTemplateId)
        if (!template) return false
        
        // 获取当前节点
        const currentNode = getCurrentNode(task, template)
        if (!currentNode) return false
        
        // 检查当前节点的审批人是否包含当前用户
        return currentNode.approvers.includes(userId)
    })
}

// 获取用户已处理过的任务（根据审批记录判定）
export function getProcessedTasksForUser(userId:number):Task[] {
    const records = approvalRecordTable.findByApproverId(userId)
    const taskIds = records.map(record => record.taskId)
    const tasks:Task[] = []
    for(const taskId of taskIds) {
        const task = taskTable.findById(taskId)
        if(task) {
            tasks.push(task)
        }
    }
    return tasks
}

// 获取用户发起的所有任务，用于“我发起的流程”列表
export function getInitiatedTasks(userId:number):Task[] {
    return taskTable.findByInitiatorId(userId)
}


// *****************流成发起/表单提交*********************/
// 创建新任务：读取流程模板 → 设置 currentNodeId 为首节点 → 写入任务表 → 返回任务实体
export function createNewTask(payload: {
  templateId: number
  initiatorId: number
  title: string
  content: string
  formData: Record<string, any> | {}
  priority: 'low' | 'medium' | 'high'
  attachments?: string[]
}): Task {
  const template = processTemplateTable.findById(payload.templateId)
  if (!template) {
    throw new Error('流程模板不存在')
  }

  const firstNode = [...template.nodes].sort((a, b) => a.order - b.order)[0]
  if (!firstNode) {
    throw new Error('流程模板未配置任何审批节点')
  }

  const approvers = template.nodes.reduce<number[]>((list, node) => {
    node.approvers.forEach(approver => {
      if (!list.includes(approver)) {
        list.push(approver)
      }
    })
    return list
  }, [])

  const newTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
    processTemplateId: template.id,
    title: payload.title,
    content: payload.content,
    formData: payload.formData,
    initiatorId: payload.initiatorId,
    approvers,
    currentNodeId: firstNode.id,
    status: 'pending',
    priority: payload.priority,
    attachments: payload.attachments,
  }

  return taskTable.create(newTask)
}

// 在发起流程前，对表单字段进行校验（金额范围、必填项等）
export function validateFormData(formData: Record<string, any>, template: ProcessTemplate): boolean {
  for (const node of template.nodes) {
    if (node.type === 'condition' && node.conditions) {
      if (!(node.conditions.field in formData)) {
        return false
      }
    }
  }
  return true
}
