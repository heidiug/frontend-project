interface UserRecord {
    id: number
    name?: string // 员工姓名
    username: string
    password: string
    gender?: 'male' | 'female' // 性别
    phone?: string // 电话号码
    email?: string
    roles: string[] // 角色数组，如 ['admin'] 或 ['user']
    permissions: string[] // 权限数组
    status?: 'active' | 'inactive' // 状态：启用/禁用
    createdAt?: number // 创建时间
    updatedAt?: number // 更新时间
}

export type { UserRecord }
