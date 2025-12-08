import { createRouter, createWebHashHistory } from "vue-router"

// const rules = [
//   { path: "/login", component: () => import("../views/login/Login.vue") },
//   {
//     path: "/",
//     component: () => import("../views/layout/LayOut.vue"),
//     children: [
//       {
//         path: "user",
//         component: () => import("../views/user/User.vue"),
//         meta: {
//           title: "用户个人信息",
//           permisson: ["user:view"],
//         },
//       },
//     ],
//   },
// ]

const constantRoutes = [
  {
    path: "/login",
    name: "login",
    component: () => import("../views/login/Login.vue"),
    meta: {
      title: "登录",
    },
  },
  {
    path: "/",
    redirect: "/dashboard",
    meta: {
      title: "首页",
    },
  },
  // 无权限与未找到页：使用重定向以避免缺少页面组件时报错
  {
    path: "/403",
    redirect: { path: "/dashboard", query: { denied: "1" } },
    meta: {
      title: "无权限",
    },
  },
  {
    path: "/404",
    redirect: "/dashboard",
    meta: {
      title: "未找到",
    },
  },
  // // 根级直达路径重定向到 /dashboard 下的子页面，保证布局不丢失
  // {
  //   path: "/processDesigner",
  //   redirect: "/dashboard/processDesigner",
  //   meta: {
  //     title: "流程设计器",
  //     permissions: ["processDesigner:view", "processDesigner:edit"],
  //   },
  // },
  // {
  //   path: "/taskApproval",
  //   redirect: "/dashboard/taskApproval",
  //   meta: {
  //     title: "任务审批",
  //     permissions: ["taskApproval:view", "taskApproval:approve"],
  //   },
  // },
  // {
  //   path: "/dataDashboard",
  //   redirect: "/dashboard/dataDashboard",
  //   meta: {
  //     title: "数据看板",
  //     permissions: ["dataDashboard:view"],
  //   },
  // },
  // 将 /dashboard 置于初始路由，避免刷新后首次解析无匹配
  //刷新时路由需要“先能匹配到路径”，再由守卫去做权限拦截。如果路由本身不存在，守卫还没来得及补路由就会报“找不到匹配”，从而白屏
  {
    path: "/dashboard",
    name: "dashboard",
    component: () => import("../views/dashboard/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "dashboardHome",
        component: () => import("../views/dashboard/home.vue"),
        meta: {
          title: "首页",
          permissions: ["dashboard:view"],
        },
      },
      {
        path: "/flowlist",
        name: "flowList",
        component: () => import("../views/dashboard/processDesigner/index.vue"),
        meta: {
          title: "流程设计",
          permissions: ["processDesigner:view"],
        },
      },
      {
        path: "/processdesigner",
        name: "processDesigner",
        component: () => import("../views/dashboard/processDesigner/flowList.vue"),
        meta: {
          title: "流程设计器",
          permissions: ["processDesigner:edit", "processDesigner:view"],
          hidden: true,
        },
      },
      {
        path: "/user",
        name: "user",
        component: () => import("../views/user/User.vue"),
        meta: {
          title: "用户管理",
          permissions: ["user:view", "user:edit"], // 只有管理员才能访问
        },
      },
      {
        path: "/taskApproval",
        name: "taskApproval",
        component: () => import("../views/dashboard/taskApproval/index.vue"),
        meta: {
          title: "任务审批",
          permissions: ["taskApproval:view", "taskApproval:approve"],
        },
      },
      {
        path: "/taskApproval/create",
        name: "taskApprovalCreate",
        component: () => import("../views/dashboard/taskApproval/create.vue"),
        meta: {
          title: "发起审批",
          permissions: ["taskApproval:view", "taskApproval:approve"],
          hidden: true,
        },
      },
      {
        path: "/taskApproval/:id",
        name: "taskApprovalDetail",
        component: () => import("../views/dashboard/taskApproval/detail.vue"),
        meta: {
          title: "审批详情",
          permissions: ["taskApproval:view", "taskApproval:approve"],
          hidden: true,
        },
      },
      {
        path: "/dataDashboard",
        name: "dataDashboard",
        component: () => import("../views/dashboard/dataDashboard.vue"),
        meta: {
          title: "数据看板",
          permissions: ["dataDashboard:view"],
        },
      },
      {
        path: "/profile",
        name: "profile",
        component: () => import("../views/profile/index.vue"),
        meta: {
          title: "个人中心",
          permissions: ["dashboard:view"], // 所有登录用户都可以访问
        },
      },
      {
        path: "/profile/info",
        name: "profileInfo",
        component: () => import("../views/profile/index.vue"),
        meta: {
          title: "个人信息",
          permissions: ["dashboard:view"],
          hidden: true,
        },
      },
      {
        path: "/profile/tasks",
        name: "profileTasks",
        component: () => import("../views/profile/index.vue"),
        meta: {
          title: "我的任务",
          permissions: ["dashboard:view"],
          hidden: true,
        },
      },
      {
        path: "/profile/permission",
        name: "profilePermission",
        component: () => import("../views/profile/index.vue"),
        meta: {
          title: "权限申请",
          permissions: ["dashboard:view"],
          hidden: true,
        },
      },
    ],
    meta: {
      title: "仪表盘",
      permissions: ["dashboard:view"],
    },
  },
]

// 动态路由目前为空，避免与初始路由重复
const asyncRoutes: [] = []

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: constantRoutes, //懒加载
})

export default router
export const routes = asyncRoutes
