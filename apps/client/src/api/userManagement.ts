import { userTable } from '../database'
import type { UserRecord } from '../database/user/type'

// 用户列表接口（带搜索和分页）
export interface UserListParams {
  name?: string
  username?: string
  role?: string
  page?: number
  pageSize?: number
}

export interface UserListItem {
  id: number
  name: string
  username: string
  gender: 'male' | 'female'
  phone: string
  email: string
  role: string // 从 roles 数组中取第一个
  permissions: string[]
  status: 'active' | 'inactive'
}

// 获取用户列表
export function getUserListApi(params: UserListParams = {}): Promise<{
  list: UserListItem[]
  total: number
}> {
  let users = userTable.getAll()

  // 搜索过滤
  if (params.name) {
    users = users.filter(u => u.name?.includes(params.name!))
  }
  if (params.username) {
    users = users.filter(u => u.username.includes(params.username!))
  }
  if (params.role) {
    users = users.filter(u => u.roles.includes(params.role!))
  }

  // 转换为列表格式
  const list: UserListItem[] = users.map(user => ({
    id: user.id,
    name: user.name || user.username,
    username: user.username,
    gender: user.gender || 'male',
    phone: user.phone || '',
    email: user.email || '',
    role: user.roles[0] || 'user',
    permissions: user.permissions || [],
    status: user.status || 'active',
  }))

  const total = list.length

  // 分页
  const page = params.page || 1
  const pageSize = params.pageSize || 10
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const paginatedList = list.slice(start, end)

  return Promise.resolve({
    list: paginatedList,
    total,
  })
}

// 创建用户
export function createUserApi(data: {
  name: string
  username: string
  password?: string
  gender: 'male' | 'female'
  phone: string
  email?: string
  role: string
  permissions: string[]
}): Promise<UserRecord> {
  // 检查用户名是否已存在
  const existingUser = userTable.findByUsername(data.username)
  if (existingUser) {
    return Promise.reject(new Error('用户名已存在'))
  }

  // 生成默认密码（如果没有提供）
  const password = data.password || '123456'

  // 创建用户
  const newUser = userTable.create({
    name: data.name,
    username: data.username,
    password,
    gender: data.gender,
    phone: data.phone,
    email: data.email,
    roles: [data.role],
    permissions: data.permissions,
    status: 'active',
  })

  return Promise.resolve(newUser)
}

// 更新用户
export function updateUserApi(
  id: number,
  data: {
    name: string
    gender: 'male' | 'female'
    phone: string
    email?: string
    role: string
    permissions: string[]
    status?: 'active' | 'inactive'
  }
): Promise<UserRecord> {
  const updated = userTable.update(id, {
    name: data.name,
    gender: data.gender,
    phone: data.phone,
    email: data.email,
    roles: [data.role],
    permissions: data.permissions,
    status: data.status || 'active',
  })

  if (!updated) {
    return Promise.reject(new Error('用户不存在'))
  }

  return Promise.resolve(updated)
}

// 重置密码
export function resetPasswordApi(id: number, newPassword: string = '123456'): Promise<boolean> {
  const success = userTable.updatePassword(id, newPassword)
  if (!success) {
    return Promise.reject(new Error('用户不存在'))
  }
  return Promise.resolve(true)
}

// 删除用户
export function deleteUserApi(id: number): Promise<boolean> {
  const success = userTable.delete(id)
  if (!success) {
    return Promise.reject(new Error('用户不存在'))
  }
  return Promise.resolve(true)
}

