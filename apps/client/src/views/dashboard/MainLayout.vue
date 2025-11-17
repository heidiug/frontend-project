<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  ElContainer,
  ElAside,
  ElHeader,
  ElMain,
  ElMenu,
  ElMenuItem,
  ElIcon,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElAvatar
} from 'element-plus'
import { QuestionFilled, House, EditPen, DocumentChecked, Histogram, UserFilled } from '@element-plus/icons-vue'
import { useUserStore } from '../../stores/index'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

// 获取用户头像
const getUserAvatar = () => {
  if (!userStore.userInfo) return ''
  const savedAvatar = localStorage.getItem(`avatar_${userStore.userInfo.id}`)
  return savedAvatar || ''
}

const handleCommand = (command: string) => {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'logout') {
    handleLogout()
  }
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    // 清除用户信息
    userStore.logout()
    localStorage.removeItem('USER_INFO')
    
    ElMessage.success('退出登录成功')
    
    // 跳转到登录页
    router.push('/login')
  } catch {
    // 用户取消，不做任何操作
  }
}
</script>

<template>
  <div class="common-layout">
    <el-container class="layout-shell">
      <!-- 侧边栏 -->
      <el-aside width="220px" class="sidebar">
        <div class="brand">
          <span class="brand-dot"></span>
          <span class="brand-title">PureAdmin</span>
        </div>
        
        <el-menu class="menu" :default-active="router.currentRoute.value.path" router>

          <el-menu-item index="/dashboard">
            <el-icon><House /></el-icon>
            <span>首页总览</span>
          </el-menu-item>

          <el-menu-item index="/flowlist">
            <el-icon><EditPen /></el-icon>
            <span>流程设计</span>
          </el-menu-item>

          <el-menu-item index="/taskApproval">
            <el-icon><DocumentChecked /></el-icon>
            <span>任务审批</span>
          </el-menu-item>

          <el-menu-item index="/dataDashboard">
            <el-icon><Histogram /></el-icon>
            <span>数据看板</span>
          </el-menu-item>

          <el-menu-item index="/user">
            <el-icon><UserFilled /></el-icon>
            <span>用户管理</span>
          </el-menu-item>

          <el-menu-item index="/profile">
            <el-icon><UserFilled /></el-icon>
            <span>个人中心</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 右侧主区域 -->
      <el-container class="main-area">
        <!-- 顶部栏 -->
        <el-header class="header" height="56px">
          <div class="header-left">
            <span class="breadcrumb">首页</span>
          </div>
          <div class="header-right">
            <el-icon class="header-icon"><QuestionFilled /></el-icon>
            <el-dropdown @command="handleCommand" class="user-dropdown">
              <div class="user-info">
                <el-avatar 
                  :size="32" 
                  :src="getUserAvatar()"
                  style="margin-right: 8px"
                >
                  {{ userStore.userInfo?.username?.charAt(0).toUpperCase() || 'U' }}
                </el-avatar>
                <span class="username">{{ userStore.userInfo?.username || '用户' }}</span>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">
                    <el-icon style="margin-right: 8px;"><UserFilled /></el-icon>
                    个人中心
                  </el-dropdown-item>
                  <el-dropdown-item command="logout">
                    <el-icon style="margin-right: 8px;"><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <!-- 内容区 -->
        <el-main class="content">
          <router-view></router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>


<style scoped>
.common-layout {
  height: 100vh;
}

/* 布局骨架 */
.layout-shell {
  background-color: #f5f6fb;
}

.sidebar {
  background-color: #fff;
  border-right: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
}

.brand {
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 16px;
  border-bottom: 1px solid #f5f5f5;
}

.brand-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #409eff;
  margin-right: 8px;
}

.brand-title {
  font-weight: 600;
  color: #303133;
}

.menu {
  border-right: none;
  padding: 8px 0;
  flex: 1;
  overflow: auto;
}

.main-area {
  background-color: #f5f6fb;
}

.header {
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}

.header-left .breadcrumb {
  color: #606266;
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  color: #606266;
  cursor: pointer;
  transition: color 0.3s;
}

.user-dropdown {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #409eff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.username {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.content {
  padding: 16px;
}

/* 顶部统计卡片 */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  --el-card-padding: 16px;
}

.stat-title {
  color: #606266;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
}

.stat-trend {
  margin-top: 6px;
  font-size: 12px;
}

.stat-trend.up {
  color: #67c23a;
}

/* 下方行：图表 + 侧栏 */
.row {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 16px;
}

.chart-card {
  --el-card-padding: 16px;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  color: #303133;
  font-weight: 600;
}

.segment {
  background: #f2f3f5;
  border-radius: 6px;
  padding: 2px;
}

.segment .btn {
  padding: 4px 10px;
  border-radius: 4px;
  color: #606266;
}

.segment .btn.active {
  background: #fff;
  color: #409eff;
  box-shadow: 0 0 0 1px rgba(64,158,255,0.15);
}

.chart-placeholder {
  height: 360px;
  background: repeating-linear-gradient(
    -45deg,
    #fafafa,
    #fafafa 10px,
    #f5f5f5 10px,
    #f5f5f5 20px
  );
  border: 1px dashed #e5e7eb;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.legend {
  margin-top: 10px;
  color: #606266;
  display: flex;
  align-items: center;
  gap: 12px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  margin-right: 4px;
}

.dot.blue { background: #409eff; }
.dot.orange { background: #f56c6c; }

.side-card {
  --el-card-padding: 16px;
}

.side-title {
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.progress-list .prog {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.prog-label {
  width: 32px;
  color: #606266;
  font-size: 12px;
  text-align: right;
}

/* 响应式 */
@media (max-width: 1280px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .row {
    grid-template-columns: 1fr;
  }
}
</style>