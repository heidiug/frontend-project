import { useUserStore } from "../../../apps/client/src/stores/modules/user"

/**
 * 检查当前用户是否拥有指定的单个权限码。
 * @param permissionCode 要检查的权限码，例如 'user:create'
 * @returns boolean
 */
export function hasPermission(permissionCode: string): boolean {
  const userStore = useUserStore()
  const userPermissions = userStore.getUserPermissions

  if (!permissionCode) {
    return false
  }
  // 假设 'admin' 角色拥有所有权限
  if (userPermissions.includes("admin")) {
    return true
  }
  return userPermissions.includes(permissionCode)
}

/**
 * 检查当前用户是否拥有给定列表中的任意一个权限码。
 * 常用于按钮权限或路由权限检查。
 * @param permissionCodes 权限码数组，例如 ['user:create', 'user:edit']
 * @returns boolean
 */
export function hasAnyPermission(permissionCodes: string[]): boolean {
  if (!permissionCodes || permissionCodes.length === 0) {
    return true
  }
  return permissionCodes.some((code) => hasPermission(code))
}
