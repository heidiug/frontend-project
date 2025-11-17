import { userTable } from "../database"
import type { UserInfo } from "../stores/modules/user" // 从 Pinia Store 导入 UserInfo 类型
import { generateToken } from "../../../../packages/flow-utils/src"

export function loginApi(username: string, password:string): Promise<{ token: string }> {
  const user = userTable.findByUsername(username)
  
  if (!user || user.password !== password) {
    return Promise.reject('用户名或密码错误')
  }

  const token = generateToken(user.id,user.username)
  return Promise.resolve({token})
}


export function getUserInfoApi(username:string): Promise<UserInfo> {
  const mockUserInfo = userTable.findByUsername(username)

  if (!mockUserInfo) {
    return Promise.reject('该用户不存在！')
  }
  return Promise.resolve({
    id:mockUserInfo.id,
    username:mockUserInfo.username,
    roles:mockUserInfo.roles,
    permissions:mockUserInfo.permissions
  })
}

//注册API
export function registerApi(userData:{
  username:string
  password:string
}): Promise<UserInfo> {
  if(userTable.findByUsername(userData.username)) {
    return Promise.reject(new Error('用户名已存在！'))
  }

  const newUser = userTable.create({
    username:userData.username,
    password:userData.password,
    roles:['user'], // 默认角色
    permissions:['dashboard:view'], // 默认权限
  })

  return Promise.resolve({
    id: newUser.id,
    username: newUser.username,
    roles: newUser.roles,
    permissions: newUser.permissions
  })
}

// 实时更新用户权限
export function updatePermissonApi(userinfo: UserInfo, newPermissions: string[]): void {
  userinfo.permissions.splice(0, userinfo.permissions.length, ...newPermissions)
}
