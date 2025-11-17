import { defineStore } from "pinia"
import { ref, computed, watch } from "vue"
import { getUserInfoApi } from "../../api/user"
import { updatePermissonApi } from "../../api/user"
import router, { setupDynamicRoutes } from "../../router/index"
import { parseToken } from "../../../../../packages/flow-utils/src"

export interface UserInfo {
  id: number
  username: string
  roles: string[]
  permissions: string[]
}

export const useUserStore = defineStore(
  "user",
  () => {
    //提供 {State} 方便组件读取路由是否已经添加
    const routesAdded = ref(false)
    const setRoutesAdded = (val: boolean) => {
      routesAdded.value = val
    }

    //存储用户 {Token} 和用户信息
    const token = ref<string | null>(localStorage.getItem("ACCESS_TOKEN") || null)
    const setToken = (val: string) => {
      token.value = val
    }

    const userInfo = ref<UserInfo | null>(null)
    const getUserInfo = async () => {
      if (token.value && !userInfo.value) {
        try {
          // 从 token 中解析 username
          const parsed = parseToken(token.value)
          if (!parsed || !parsed.username) {
            throw new Error("Invalid token")
          }
          const info = await getUserInfoApi(parsed.username)
          userInfo.value = info
        } catch (error) {
          console.error("Failed to fetch user info:", error)
          logout()
          return Promise.reject(error)
        }
      }
    }
    const setUser = (val: any) => {
      userInfo.value = val
    }

    //提供 {Getters} 方便组件读取登录状态和权限列表
    const isLogin = computed(() => {
      return !!token.value
    })

    const permissons = ref<string[]>([])
    const getUserPermissions = computed(() => {
      permissons.value = userInfo.value?.permissions || []
      return permissons.value
    })

    //提供 {Actions} 方便组件调用登录和登出
    function setLoginInfo(token: string, userInfo: UserInfo) {
      setToken(token)
      setUser(userInfo)
      localStorage.setItem("ACCESS_TOKEN", token)
      routesAdded.value = true
    }

    function logout() {
      token.value = null
      userInfo.value = null
      localStorage.removeItem("ACCESS_TOKEN")
      routesAdded.value = false
    }

    //监听用户权限变化，实时更新用户权限
    watch(permissons, (newPermissions) => {
      console.log("User permissions updated:", newPermissions)
      if (!userInfo.value) {
        console.log("userInfo.value is null. Cannot update permissions.")
        return
      }
      updatePermissonApi(userInfo.value!, newPermissions)
      setupDynamicRoutes(newPermissions)
      routesAdded.value = true
      router.push("/")
    })

    return {
      token,
      userInfo,
      isLogin,
      getUserPermissions,
      setLoginInfo,
      logout,
      routesAdded,
      setRoutesAdded,
      getUserInfo,
    }
  },
  {
    persist: {
      key: "user-store",
      storage: localStorage,
      // @ts-ignore: TS2353
      paths: ["token", "userInfo"],
    },
  }
)
