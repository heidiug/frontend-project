export function filterRoutesByPermission(routes: Array<any>, userPermissions: string[]) {
  return routes.filter((route) => {
    if (!route.meta?.permissions) {
      return true
    }
    return route.meta.permissions.some((permission: string) => userPermissions.includes(permission))
  })
}
