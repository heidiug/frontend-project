// 定义完整的审批流程模板，可以被多个任务复用
interface ProcessTemplate {
    id: number              // 流程模板ID（自增）
    name: string            // 流程名称，如 "采购审批流程"
    description: string     // 流程描述
    category: string        // 流程分类，如 "采购", "请假", "报销"
    nodes: ProcessNode[]   // 审批节点数组
    isActive: boolean       // 是否启用
    createdAt: number       // 创建时间戳
    updatedAt: number       // 更新时间戳
  }
  

interface ProcessNode {
  id: string              
  name: string            // 节点名称，如 "部门经理审批"
  type: 'sequential' | 'parallel' | 'condition'  
  approvers: number[]     // 审批人用户ID数组
  order: number          // 节点顺序，从0开始
  conditions?: {          // 条件审批规则（可选）
    field: string         // 判断字段，如 "amount"
    operator: string      // 操作符，如 ">", "<", ">="
    value: number         // 判断值
    trueNodeId: string    // 条件为真时跳转的节点ID
    falseNodeId: string   // 条件为假时跳转的节点ID
  }
}

class ProcessTemplateTable {
    private storageKey = 'MOCK_DB_PROCESS_TEMPLATES'

    init():void {
        const existing = this.getAll()
        if(!existing.length) {
            // 如果没有任何模板，执行完整初始化
            this.seed()
        } else {
            // 如果已有模板，检查权限审批流程模板是否存在，不存在则添加
            const permissionTemplate = existing.find(t => t.name === '权限审批流程')
            if (!permissionTemplate) {
                const permissionTemplateData: ProcessTemplate = {
                  id: existing.length > 0 ? Math.max(...existing.map(p => p.id)) + 1 : 2,
                  name: "权限审批流程",
                  description: "适用于权限申请审批",
                  category: "权限",
                  nodes: [
                    {
                      id: "permission_node_1",
                      name: "管理员审批",
                      type: "sequential",
                      approvers: [1], // 默认管理员ID为1
                      order: 0,
                    },
                  ],
                  isActive: true,
                  createdAt: Date.now(),
                  updatedAt: Date.now(),
                }
                existing.push(permissionTemplateData)
                this.save(existing)
            }
        }
    }

    getAll():ProcessTemplate[] {
        const data = localStorage.getItem(this.storageKey)
        return data ? JSON.parse(data) : []
    }

    findById(id:number):ProcessTemplate | null {
        const processes = this.getAll()
        return processes.find(processe => processe.id === id) || null
    }

    findByName(name:string):ProcessTemplate | null {
        const processes = this.getAll()
        return processes.find(processe => processe.name === name) || null
    }

    findByCatogory(category:string):ProcessTemplate | null {
        const processes = this.getAll()
        return processes.find(processe => processe.category === category) || null
    }

    create(template:Omit<ProcessTemplate,'id' | 'createdAt' | 'updatedAt'>):ProcessTemplate {
      const processes = this.getAll()
      const newId = processes.length > 0 ? Math.max(...processes.map(p => p.id)) + 1 : 1
      const newProcessTemplate: ProcessTemplate = {
          ...template,
          id: newId,
          createdAt:Date.now(),
          updatedAt:Date.now()
      }
      processes.push(newProcessTemplate)
      this.save(processes)
      return newProcessTemplate
    }

    update(id: number, updates: Partial<ProcessTemplate>): ProcessTemplate | null {
      const processes = this.getAll()
      const index = processes.findIndex(process => process.id === id)
      if(index === -1) return null
      const updatedProcess = {
        ...processes[index],
        ...updates,
        updatedAt: Date.now(),
      } as ProcessTemplate
      processes[index] = updatedProcess
      this.save(processes)
      return updatedProcess
    }

    delete(id: number): void {
      const processes = this.getAll().filter(process => process.id !== id)
      this.save(processes)
    }

    getActiveTemplates(): ProcessTemplate[] {
      const processes = this.getAll()
      return processes.filter(process => process.isActive)
    }

    private save(templates: ProcessTemplate[]):void {
      localStorage.setItem(this.storageKey, JSON.stringify(templates))
    }
    
    private seed(): void {
      const initialProcessTemplates: ProcessTemplate[] = [
        {
          id: 1,
          name: "采购审批流程",
          description: "适用于采购金额审批",
          category: "采购",
          nodes: [
            {
              id: "node_1",
              name: "部门经理审批",
              type: "sequential",
              approvers: [2],
              order: 0,
            },
            {
              id: "node_2",
              name: "财务审批",
              type: "sequential",
              approvers: [3],
              order: 1,
            },
            {
              id: "node_3",
              name: "总经理审批",
              type: "sequential",
              approvers: [1],
              order: 2,
            },
          ],
          isActive: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          id: 2,
          name: "权限审批流程",
          description: "适用于权限申请审批",
          category: "权限",
          nodes: [
            {
              id: "permission_node_1",
              name: "管理员审批",
              type: "sequential",
              approvers: [1], // 默认管理员ID为1
              order: 0,
            },
          ],
          isActive: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ]

      this.save(initialProcessTemplates)
    }
}

export const processTemplateTable = new ProcessTemplateTable()
export type { ProcessTemplate, ProcessNode }