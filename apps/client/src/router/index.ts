import { routes } from "./routes"
import router from "./routes"
import { useUserStore } from "../stores/index"
import { filterRoutesByPermission } from "./permission"
import { ElMessage } from "element-plus"
import { hasAnyPermission } from "../../../../packages/flow-utils/src/auth"
import { parseToken } from "../../../../packages/flow-utils/src"
import { getUserInfoApi } from "../api/user"

const whiteList = ["/login", "/404", "/403"]
// 路由守卫
router.beforeEach(async (to, _from, next) => {
  const userStore = useUserStore()
  const routesAdded = userStore.routesAdded
  // 判断 token 是否存在
  if (!userStore.token) {
    if (to.path === "/login" || whiteList.includes(to.path)) {
      next() // 白名单或登录页直接放行
    } else {
      next(`/login?redirect=${to.path}`) // 重定向到登录页
    }
    return
  }

  // 如果用户已登录
  if (userStore.token) {
    // 如果是白名单路由，直接放行
    if (whiteList.includes(to.path)) {
      next()
      return
    }

    // 如果路由还没有添加过
    if (!routesAdded) {
      try {
        // 获取用户信息并动态添加路由
        let userinfo = localStorage.getItem("USER_INFO")
        if (!userinfo) {
          // 从 token 解析用户信息
          const parsed = parseToken(userStore.token)
          if (parsed && parsed.username) {
            const userData = await getUserInfoApi(parsed.username)
            userinfo = JSON.stringify(userData)
            localStorage.setItem("USER_INFO", userinfo)
            // 更新 store 中的用户信息
            userStore.userInfo = userData
          } else {
            throw new Error("无法解析用户信息")
          }
        }
        const permittedRoutes = filterRoutesByPermission(routes, userStore.getUserPermissions)
        // 仅当确实有需要注入的路由时才进行添加与替换导航
        if (permittedRoutes.length > 0) {
          permittedRoutes.forEach((route) => {
            router.addRoute(route)
          })
          userStore.setRoutesAdded(true)
          next({ ...to, replace: true })
          return
        }
        userStore.setRoutesAdded(true)
        next()
        return
      } catch (error) {
        ElMessage.error("获取用户信息失败，请重新登录")
        userStore.logout()
        next(`/login?redirect=${to.path}`)
        return
      }
    }

    // 判断权限
    if (to.meta.permissions) {
      const hasPermisson = hasAnyPermission(to.meta.permissions as string[])
      if (!hasPermisson) {
        ElMessage.error("没有权限访问该页面")
        next("/403")
        return
      }
      // 如果有denied参数，清除它（从403重定向过来的情况）
      if (to.query.denied === "1") {
        next({ path: to.path, query: {}, replace: true })
        return
      }
      // 有权限时直接放行，不显示成功消息
      next()
      return
    }
    
    // 如果没有权限要求，但有denied参数，清除它
    if (to.query.denied === "1") {
      next({ path: to.path, query: {}, replace: true })
      return
    }
  }
})

// 动态添加路由,根据用户权限过滤路由，这样就可以根据不同权限显示不同的菜单
export function setupDynamicRoutes(userPermissions: string[]) {
  const permittedRoutes = filterRoutesByPermission(routes, userPermissions)
  permittedRoutes.forEach((route) => router.addRoute(route))
}

export default router
