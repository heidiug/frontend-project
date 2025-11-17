<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../../stores/modules/user'
import { getPendingTasksForUser, processApproval } from '../../../api/task'
import { processTemplateTable, taskTable } from '../../../database/index'
import { userTable } from '../../../database/index'
import { getCurrentNode } from '../../../api/task'
import { formatDateTime } from '../../../../../../packages/flow-utils/src/index.ts'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Task } from '../../../database/process/task'

const router = useRouter()
const userStore = useUserStore()

// 表格数据
const taskList = ref<Array<{
  id: number
  title: string
  process: string
  initiator: string
  currentNode: string
  priority: string
  createTime: number
}>>([])

// 加载状态
const loading = ref(false)

// 加载待审批任务
const loadTasks = () => {
  if (!userStore.userInfo) {
    ElMessage.warning('请先登录')
    return
  }

  loading.value = true
  try {
    const tasks = getPendingTasksForUser(userStore.userInfo.id)
    
    taskList.value = tasks.map(task => {
      const template = processTemplateTable.findById(task.processTemplateId)
      const currentNode = getCurrentNode(task, template!)
      const initiator = userTable.findById(task.initiatorId)
      
      return {
        id: task.id,
        title: task.title,
        process: template?.name || '未知流程',
        initiator: initiator?.name || initiator?.username || '未知用户',
        currentNode: currentNode?.name || '无',
        priority: task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低',
        createTime: task.createdAt,
      }
    })
  } catch (error) {
    console.error('加载任务失败:', error)
    ElMessage.error('加载任务失败')
  } finally {
    loading.value = false
  }
}

// 查看详情
const handleViewDetail = (taskId: number) => {
  router.push(`/taskApproval/${taskId}`)
}

// 同意审批
const handleApprove = async (taskId: number) => {
  if (!userStore.userInfo) {
    ElMessage.error('用户信息不存在')
    return
  }

  try {
    const { value } = await ElMessageBox.prompt('请输入审批意见（可选）', '同意审批', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: '请输入审批意见',
      inputType: 'textarea',
    })

    loading.value = true
    
    // 获取任务信息，用于判断是否是权限审批
    const task = taskTable.findById(taskId)
    const isPermissionTask = task && (() => {
      const template = processTemplateTable.findById(task.processTemplateId)
      return template && (template.category === '权限' || template.name === '权限审批流程')
    })()
    
    await processApproval(taskId, userStore.userInfo.id, 'approve', value || '')
    
    // 如果是权限审批任务且已通过，检查是否需要更新申请者的权限
    if (isPermissionTask && task) {
      // 重新获取任务状态
      const updatedTask = taskTable.findById(taskId)
      if (updatedTask && updatedTask.status === 'approved') {
        // 权限审批已通过，权限已在 processApproval 中自动更新到数据库
        // 如果当前登录用户就是申请者，同步更新 store 中的权限
        if (updatedTask.initiatorId === userStore.userInfo.id) {
          const { getUserInfoApi } = await import('../../../api/user')
          const { parseToken } = await import('../../../../../../packages/flow-utils/src')
          try {
            const parsed = parseToken(userStore.token || '')
            if (parsed && parsed.username) {
              const updatedUserInfo = await getUserInfoApi(parsed.username)
              userStore.userInfo = updatedUserInfo
              localStorage.setItem('USER_INFO', JSON.stringify(updatedUserInfo))
              ElMessage.success('审批成功，您的权限已更新，请刷新页面查看新权限')
            }
          } catch (error) {
            console.error('更新用户权限失败:', error)
            ElMessage.success('审批成功，权限已更新，请刷新页面以查看新权限')
          }
        } else {
          ElMessage.success('审批成功，申请者的权限已更新')
        }
      } else {
        ElMessage.success('审批成功')
      }
    } else {
      ElMessage.success('审批成功')
    }
    
    loadTasks() // 重新加载任务列表
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '审批失败')
    }
  } finally {
    loading.value = false
  }
}

// 拒绝审批
const handleReject = async (taskId: number) => {
  if (!userStore.userInfo) {
    ElMessage.error('用户信息不存在')
    return
  }

  try {
    const { value } = await ElMessageBox.prompt('请输入拒绝原因', '拒绝审批', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: '请输入拒绝原因',
      inputType: 'textarea',
      inputValidator: (value) => {
        if (!value || value.trim().length === 0) {
          return '拒绝原因不能为空'
        }
        return true
      },
    })

    loading.value = true
    await processApproval(taskId, userStore.userInfo.id, 'reject', value)
    ElMessage.success('已拒绝审批')
    loadTasks() // 重新加载任务列表
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '操作失败')
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadTasks()
})
</script>

<template>
  <div class="my-tasks">
    <h3 class="section-title">我的任务</h3>
    <p class="section-desc">待审批任务列表</p>

    <el-table
      :data="taskList"
      border
      stripe
      v-loading="loading"
      height="480px"
      style="margin-top: 20px"
    >
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="title" label="任务标题" min-width="150">
        <template #default="scope">
          <el-link type="primary" underline="never" @click="handleViewDetail(scope.row.id)" style="cursor: pointer;">
            {{ scope.row.title }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column prop="process" label="流程类型" min-width="130">
        <template #default="scope">
          <el-tag type="info">{{ scope.row.process }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="initiator" label="发起人" min-width="120" />
      <el-table-column prop="currentNode" label="当前节点" min-width="160">
        <template #default="scope">
          <el-tag type="warning">{{ scope.row.currentNode }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="priority" label="优先级" width="100" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.priority === '高' ? 'danger' : scope.row.priority === '中' ? 'warning' : 'info'">
            {{ scope.row.priority }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="发起时间" min-width="180">
        <template #default="scope">{{ formatDateTime(scope.row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right" align="center">
        <template #default="scope">
          <el-button type="primary" link @click="handleViewDetail(scope.row.id)">
            查看详情
          </el-button>
          <el-button type="success" link @click="handleApprove(scope.row.id)">
            同意审批
          </el-button>
          <el-button type="danger" link @click="handleReject(scope.row.id)">
            拒绝审批
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.my-tasks {
  width: 100%;
}

.section-title {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.section-desc {
  margin: 0 0 20px 0;
  color: #909399;
  font-size: 14px;
}
</style>

