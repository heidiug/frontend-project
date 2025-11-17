// 记录每次审批操作的详细信息，用于审批历史追溯
interface ApprovalRecord {
  id: number              // 审批记录ID（自增）
  taskId: number          // 关联的任务ID
  nodeId: string          // 审批节点ID
  approverId: number      // 审批人用户ID
  action: 'approve' | 'reject' | 'transfer'  // 审批动作
  comment: string         // 审批意见
  previousNodeId?: string // 上一个节点ID（用于追溯）
  nextNodeId?: string     // 下一个节点ID（审批通过后的流转目标）
  timestamp: number       // 审批时间戳
}

class ApprovalRecordTable {
  private storageKey = 'MOCK_DB_APPROVAL_RECORDS'

  init():void {
    if(!this.getAll().length) {
      this.seed()
    }
  }

  getAll():ApprovalRecord[] {
    const data = localStorage.getItem(this.storageKey)
    return data ? JSON.parse(data) : []
  }

  findById(id: number):ApprovalRecord | null {
    const records = this.getAll()
    return records.find(record => record.id === id) || null
  }

  findByTaskId(taskId: number):ApprovalRecord[] {
    const records = this.getAll()
    return records.filter(record => record.taskId === taskId)
  }

  findByApproverId(approverId: number):ApprovalRecord[] {
    const records = this.getAll()
    return records.filter(record => record.approverId === approverId)
  }

  findByNodeId(nodeId: string):ApprovalRecord[] {
    const records = this.getAll()
    return records.filter(record => record.nodeId === nodeId)
  }

  create(record:Omit<ApprovalRecord,'id' | 'timestamp'>):ApprovalRecord {
    const records = this.getAll()
    const newId = records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1
    const newRecord: ApprovalRecord = {
      ...record,
      id: newId,
      timestamp: Date.now()
    }
    records.push(newRecord)
    this.save(records)
    return newRecord
  }

  getTaskHistory(taskId: number):ApprovalRecord[] {
    const records = this.getAll()
    return records.filter(record => record.taskId === taskId)
    .sort((a, b) => a.timestamp - b.timestamp)
  }

  private save(records: ApprovalRecord[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(records))
  }

  private seed(): void {
    const initialRecords: ApprovalRecord[] = [
      {
        id: 1,
        taskId: 1,
        nodeId: "node_1",
        approverId: 1,
        action: "approve",
        comment: "审批通过",
        timestamp: Date.now()
      }
    ]
    this.save(initialRecords)
  }
}

const approvalRecordTable = new ApprovalRecordTable()
export { approvalRecordTable }
export type { ApprovalRecord }