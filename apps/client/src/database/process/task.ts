// 存储具体的审批任务实例，每个任务关联一个流程模板
interface Task {
    id: number              // 任务ID（自增）
    processTemplateId: number  // 关联的流程模板ID
    title: string           // 任务标题
    content: string         // 任务内容/详情描述
    formData: Record<string, any>  // 表单数据（JSON格式），如 { amount: 1000, reason: "采购办公用品" }
    initiatorId: number     // 发起人用户ID
    approvers: number[]     // 审批人用户ID数组
    currentNodeId: string | null   // 当前审批节点ID（null表示已完成或已取消）
    status: 'pending' | 'approved' | 'rejected' | 'cancelled'  // 任务状态
    priority: 'low' | 'medium' | 'high'  // 优先级
    attachments?: string[]  // 附件URL数组（可选）
    createdAt: number       // 创建时间戳
    updatedAt: number       // 更新时间戳
  }

  class TaskTable {
    private storageKey = 'MOCK_DB_TASKS'

    init(): void {
      if (!this.getAll().length) {
        this.seed()
      }
    }

    getAll(): Task[] {
      const data = localStorage.getItem(this.storageKey)
      return data ? JSON.parse(data) : []
    }

    findById(id: number): Task | null {
      const tasks = this.getAll()
      return tasks.find(task => task.id === id) || null
    }

    findByInitiatorId(initiatorId: number): Task[] {
      const tasks = this.getAll()
      return tasks.filter(task => task.initiatorId === initiatorId)
    }

    findByApproverId(approverId: number): Task[] {
      const tasks = this.getAll()
      return tasks.filter(task => task.approvers.includes(approverId))
    }

    findPendingByApproverId(approverId: number): Task[] {
      const tasks = this.getAll()
      return tasks.filter(task => task.approvers.includes(approverId) && task.status === 'pending')
    }

    findByStatus(status:Task['status']): Task[] {
      const tasks = this.getAll()
      return tasks.filter(task => task.status === status)
    }

    create(task:Omit<Task,'id' | 'createdAt' | 'updatedAt'>): Task {
      const tasks = this.getAll()
      const newId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1
      const newTask: Task = {
        ...task,
        id: newId,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
      tasks.push(newTask)
      this.save(tasks)
      return newTask
  }

  update(id: number, updates: Partial<Task>): Task | null {
    const tasks = this.getAll()
    const index = tasks.findIndex(task => task.id === id)
    if (!tasks[index]) return null
    const updatedTask: Task = {
      ...tasks[index],
      ...updates,
      updatedAt: Date.now()
    }
    tasks[index] = updatedTask
    this.save(tasks)
    return updatedTask
  }

  updateCurrentNodeId(id: number, currentNodeId: string | null): Task | null {
    const tasks = this.getAll()
    const index = tasks.findIndex(task => task.id === id)
    if (!tasks[index]) return null
    const updatedTask: Task = {
      ...tasks[index],
      currentNodeId: currentNodeId,
      updatedAt: Date.now()
    }
    tasks[index] = updatedTask
    this.save(tasks)
    return updatedTask
  }

  updateStatus(id: number, status: Task['status']): Task | null {
    const tasks = this.getAll()
    const index = tasks.findIndex(task => task.id === id)
    if (!tasks[index]) return null
    const updatedTask: Task = {
      ...tasks[index],
      status: status,
      updatedAt: Date.now()
    }
    tasks[index] = updatedTask
    this.save(tasks)
    return updatedTask
  }

  updateApprovers(id: number, oldapprovers: number[],newapprovers: number[]): Task | null {
    const tasks = this.getAll()
    const index = tasks.findIndex(task => task.id === id)
    if (!tasks[index]) return null
    const approvers = tasks[index].approvers.filter(approver => !oldapprovers.includes(approver))
    const updatedTask: Task = {
      ...tasks[index],
      approvers: [...approvers,...newapprovers],
      updatedAt: Date.now()
    }
    tasks[index] = updatedTask
    this.save(tasks)
    return updatedTask
  }

  delete(id: number): void {
    const tasks = this.getAll().filter(task => task.id !== id)
    this.save(tasks)
  }

  private save(tasks: Task[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(tasks))
  }

  private seed(): void {
    const initialTasks: Task[] = [
      {
        id: 1,
        processTemplateId: 1,
        title: "采购审批流程",
        content: "采购审批流程",
        formData: {
          amount: 1000,
          reason: "采购办公用品"
        },
        initiatorId: 1,
        approvers: [2, 3, 1],
        currentNodeId: "node_1",
        status: "pending",
        priority: "low",
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    ]
    this.save(initialTasks)
  } 
}

const taskTable = new TaskTable()
export { taskTable }
export type { Task }