<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PersonalInfo from './components/PersonalInfo.vue'
import MyTasks from './components/MyTasks.vue'
import PermissionRequest from './components/PermissionRequest.vue'

const route = useRoute()
const router = useRouter()

// 当前激活的菜单
const activeMenu = ref('info')

// 菜单项
const menuItems = [
  { key: 'info', label: '个人信息', component: PersonalInfo },
  { key: 'tasks', label: '我的任务', component: MyTasks },
  { key: 'permission', label: '权限申请', component: PermissionRequest },
]

// 根据路由参数设置激活菜单
const currentComponent = ref(menuItems[0]?.component)

// 切换菜单
const handleMenuChange = (key: string) => {
  activeMenu.value = key
  const item = menuItems.find(m => m.key === key)
  if (item) {
    currentComponent.value = item.component
    router.replace(`/profile/${key}`)
  }
}

// 初始化时根据路由设置菜单
const initMenu = () => {
  const path = route.path
  if (path.includes('/tasks')) {
    activeMenu.value = 'tasks'
    currentComponent.value = MyTasks
  } else if (path.includes('/permission')) {
    activeMenu.value = 'permission'
    currentComponent.value = PermissionRequest
  } else {
    activeMenu.value = 'info'
    currentComponent.value = PersonalInfo
  }
}

initMenu()
</script>

<template>
  <div class="profile-page">
    <el-card class="profile-card" shadow="never">
      <div class="profile-layout">
        <!-- 左侧二级菜单 -->
        <el-aside width="160px" class="profile-sidebar">
          <el-menu
            :default-active="activeMenu"
            @select="handleMenuChange"
            class="profile-menu"
          >
            <el-menu-item index="info">
              <span>个人信息</span>
            </el-menu-item>
            <el-menu-item index="tasks">
              <span>我的任务</span>
            </el-menu-item>
            <el-menu-item index="permission">
              <span>权限申请</span>
            </el-menu-item>
          </el-menu>
        </el-aside>

        <!-- 右侧内容区 -->
        <el-main class="profile-content">
          <component :is="currentComponent" />
        </el-main>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.profile-page {
  width: 100%;
  height: 100%;
}

.profile-card {
  min-height: calc(100vh - 120px);
}

.profile-layout {
  display: flex;
  min-height: 600px;
}

.profile-sidebar {
  background: #fff;
  border-right: 1px solid #e4e7ed;
  padding: 0;
}

.profile-menu {
  border-right: none;
}

.profile-content {
  flex: 1;
  padding: 20px;
  background: #fff;
}
</style>

