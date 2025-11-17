//请求拦截器中自动注入 {Token}，以及响应拦截器中统一处理错误
import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from "axios"
import { ElMessage } from "element-plus"
import { type Pinia } from "pinia"
import { type Router } from "vue-router"

const baseURL = "https://api.http://localhost:5173.com"

const instance = axios.create({
  baseURL: baseURL,
  timeout: 10000,
})

// 在主应用入口（main.ts）中调用此函数，用于安全地注入 Pinia 和 Router 实例。
// 解决了 Monorepo 中共享包不能直接依赖应用包 Pinia 的问题。
export function setupInterceptors(pinia: Pinia, router: Router, useUserStore: any) {
  // 1. 请求拦截器：注入 Token
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // 在这里安全地调用 Pinia Store，因为 Pinia 已被挂载到 Vue 实例
      const userStore = useUserStore(pinia)
      if (userStore.token) {
        config.headers.Authorization = `Bearer ${userStore.token}`
      }
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  // 2. 响应拦截器：统一错误处理，特别是 401
  instance.interceptors.response.use(
    // 成功的响应：返回 res.data
    (res: AxiosResponse) => {
      // 假设后端返回的数据结构是 { code, data, msg }
      return res.data
    },
    // 失败的响应：401 权限不足/Token 过期
    (error) => {
      const status = error.response?.status

      if (status === 401) {
        const userStore = useUserStore(pinia)
        userStore.logout()
        ElMessage.error("登录状态已过期，请重新登录！")
        // 跳转到登录页面，并带上重定向路径
        const currentPath = router.currentRoute.value.fullPath
        router.push({
          path: "/login",
          query: { redirect: currentPath === "/login" ? undefined : currentPath },
        })
      } else if (status && status >= 500) {
        ElMessage.error(`服务器错误：${status}`)
      } else {
        ElMessage.error(error.message)
      }

      return Promise.reject(error)
    }
  )
}

export default instance
export { baseURL }
