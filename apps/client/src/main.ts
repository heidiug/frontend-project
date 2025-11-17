import { createApp } from "vue"
import App from "./App.vue"
import router from "./router/index"
import pinia, { useUserStore } from "./stores/index"
import { setupInterceptors } from "../../../packages/flow-utils/src/index"
import "./database" // 确保数据库初始化

const app = createApp(App)

// 必须在任何 Store 调用之前挂载 Pinia 实例
app.use(pinia)
// Router 挂载后，全局路由守卫 (router.beforeEach) 将开始工作
app.use(router)

// 3. 配置 Axios 拦截器
// 关键步骤：将 Pinia 实例和 useUserStore 函数，以及 router 实例注入到 Axios 拦截器中
// 这样在拦截器中才能安全地操作 store 和进行路由跳转
setupInterceptors(pinia, router, useUserStore)

import ElementPlus from "element-plus"
import "element-plus/dist/index.css"
app.use(ElementPlus)

import '@logicflow/core/lib/style/index.css';
import '@logicflow/extension/lib/style/index.css';

app.mount("#app")
