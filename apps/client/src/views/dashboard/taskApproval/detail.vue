<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { taskTable } from '../../../database/index'
import { processTemplateTable } from '../../../database/index'
import { userTable } from '../../../database/index'
import { getCurrentNode, getTaskHistory } from '../../../api/task'
import { formatDateTime } from '../../../../../../packages/flow-utils/src/index.ts'
import { Document } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { Task } from '../../../database/process/task'
import type { ProcessTemplate } from '../../../database/process/processes'
import type { ApprovalRecord } from '../../../database/process/approvalRecords'

// ==================== 路由和状态 ====================
const route = useRoute()
const router = useRouter()

// ==================== 响应式数据 ====================
const loading = ref(false)
const task = ref<Task | null>(null)
const template = ref<ProcessTemplate | null>(null)
const approvalRecords = ref<ApprovalRecord[]>([])

// ==================== 计算属性 ====================

/**
 * 流程模板名称
 */
const templateName = computed(() => {
  return template.value?.name || '未知流程'
})

/**
 * 当前节点信息
 */
const currentNode = computed(() => {
  if (!task.value || !template.value) return null
  return getCurrentNode(task.value, template.value)
})

/**
 * 当前节点名称
 */
const currentNodeName = computed(() => {
  return currentNode.value?.name || '无'
})

/**
 * 发起人信息
 */
const initiator = computed(() => {
  if (!task.value) return null
  return userTable.findById(task.value.initiatorId)
})

/**
 * 发起人姓名
 */
const initiatorName = computed(() => {
  return initiator.value?.username || '未知用户'
})

/**
 * 优先级标签（中文）
 */
const priorityLabel = computed(() => {
  if (!task.value) return ''
  const map = {
    low: '低',
    medium: '中',
    high: '高',
  }
  return map[task.value.priority]
})

/**
 * 优先级类型（用于 el-tag）
 */
const priorityType = computed(() => {
  if (!task.value) return 'info'
  const map = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
  }
  return map[task.value.priority]
})

/**
 * 状态标签（中文）
 */
const statusLabel = computed(() => {
  if (!task.value) return ''
  const map = {
    pending: '待处理',
    approved: '已完成',
    rejected: '已驳回',
    cancelled: '已取消',
  }
  return map[task.value.status]
})

/**
 * 状态类型（用于 el-tag）
 */
const statusType = computed(() => {
  if (!task.value) return 'info'
  const map = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    cancelled: 'info',
  }
  return map[task.value.status]
})

/**
 * 流程节点列表（按顺序排序）
 */
const processNodes = computed(() => {
  if (!template.value) return []
  return [...template.value.nodes].sort((a, b) => a.order - b.order)
})

/**
 * 当前审批步骤的激活索引
 * 原理：找到当前节点在流程中的位置，作为激活步骤
 */
const activeStep = computed(() => {
  if (!task.value || !template.value) return 0
  
  // 如果任务已完成或已驳回，显示最后一步
  if (task.value.status === 'approved' || task.value.status === 'rejected') {
    return processNodes.value.length
  }
  
  // 找到当前节点在流程中的位置
  if (task.value.currentNodeId) {
    const currentIndex = processNodes.value.findIndex(
      node => node.id === task.value!.currentNodeId
    )
    return currentIndex >= 0 ? currentIndex + 1 : 0  // +1 因为步骤从1开始（发起申请是第0步）
  }
  
  return 0
})

/**
 * 审批记录列表（按时间倒序，最新的在前）
 */
const sortedApprovalRecords = computed(() => {
  return [...approvalRecords.value].sort((a, b) => b.timestamp - a.timestamp)
})

/**
 * 获取节点对应的审批人姓名
 */
const getApproverName = (approverId: number) => {
  const user = userTable.findById(approverId)
  return user?.username || `用户${approverId}`
}

/**
 * 获取审批动作标签
 */
const getActionLabel = (action: ApprovalRecord['action']) => {
  const map = {
    approve: '通过',
    reject: '驳回',
    transfer: '转交',
  }
  return map[action]
}

/**
 * 获取审批动作类型（用于 el-timeline-item）
 */
const getActionType = (action: ApprovalRecord['action']) => {
  const map = {
    approve: 'success',
    reject: 'danger',
    transfer: 'warning',
  }
  return map[action]
}

// ==================== 方法 ====================

/**
 * 加载任务详情
 * 原理：从路由参数获取任务ID，然后从数据库加载任务、模板和审批记录
 */
const loadTaskDetail = async () => {
  loading.value = true
  
  try {
    // 1. 从路由参数获取任务ID
    const taskId = Number(route.params.id)
    if (!taskId || isNaN(taskId)) {
      ElMessage.error('无效的任务ID')
      router.back()
      return
    }

    // 2. 加载任务数据
    const taskData = taskTable.findById(taskId)
    if (!taskData) {
      ElMessage.error('任务不存在')
      router.back()
      return
    }
    task.value = taskData

    // 3. 加载流程模板
    const templateData = processTemplateTable.findById(taskData.processTemplateId)
    if (!templateData) {
      ElMessage.error('流程模板不存在')
      return
    }
    template.value = templateData

    // 4. 加载审批记录
    approvalRecords.value = getTaskHistory(taskId)
    
  } catch (error) {
    console.error('加载任务详情失败:', error)
    ElMessage.error('加载任务详情失败')
    router.back()
  } finally {
    loading.value = false
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadTaskDetail()
})
</script>

<template>
  <div class="task-detail-page" v-loading="loading">
    <el-page-header content="任务详情" @back="router.back()" class="detail-header" />

    <!-- 基本信息卡片 -->
    <el-card class="info-card" shadow="never" v-if="task">
      <template #header>
        <div class="section-title">基本信息</div>
      </template>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="任务标题">{{ task.title }}</el-descriptions-item>
        <el-descriptions-item label="流程模板">
          <el-tag type="info">{{ templateName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="当前节点">
          <el-tag type="warning">{{ currentNodeName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发起人">
          <div class="user-cell">
            <el-avatar size="small">{{ initiatorName.charAt(0).toUpperCase() }}</el-avatar>
            <span>{{ initiatorName }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="priorityType">{{ priorityLabel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusType">{{ statusLabel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发起时间" :span="2">
          {{ formatDateTime(task.createdAt) }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 审批进度卡片 -->
    <el-card class="flow-card" shadow="never" v-if="template">
      <template #header>
        <div class="section-title">审批进度</div>
      </template>
      <el-steps 
        :active="activeStep" 
        align-center 
        :finish-status="task?.status === 'approved' ? 'success' : task?.status === 'rejected' ? 'error' : 'success'"
      >
        <el-step title="发起申请" :description="initiatorName" />
        <el-step 
          v-for="node in processNodes" 
          :key="node.id"
          :title="node.name"
          :description="node.approvers.map(id => getApproverName(id)).join('、')"
        />
      </el-steps>

      <el-divider />

      <div class="flow-content">
        <!-- 表单信息 -->
        <el-descriptions :column="2" title="表单信息" v-if="task?.formData && Object.keys(task.formData).length > 0">
          <el-descriptions-item 
            v-for="(value, key) in task.formData" 
            :key="key"
            :label="key"
          >
            <template v-if="typeof value === 'number' && key.toLowerCase().includes('amount')">
              ￥{{ value.toLocaleString() }}
            </template>
            <template v-else-if="typeof value === 'number' && key.toLowerCase().includes('time')">
              {{ formatDateTime(value) }}
            </template>
            <template v-else>
              {{ value }}
            </template>
          </el-descriptions-item>
        </el-descriptions>
        <el-empty v-else description="暂无表单数据" image-size="80" />

        <!-- 附件资料 -->
        <el-card class="attachment-card" shadow="hover">
          <template #header>
            <div class="attachment-title">附件资料</div>
          </template>
          <div v-if="task?.attachments && task.attachments.length > 0" class="attachment-list">
            <div 
              v-for="(attachment, index) in task.attachments" 
              :key="index"
              class="attachment-item"
            >
              <el-icon class="attachment-icon"><Document /></el-icon>
              <span class="attachment-name">{{ attachment }}</span>
            </div>
          </div>
          <el-empty v-else description="暂无附件" image-size="80" />
        </el-card>
      </div>
    </el-card>

    <!-- 审批记录卡片 -->
    <el-card class="timeline-card" shadow="never">
      <template #header>
        <div class="section-title">审批记录</div>
      </template>
      <el-timeline v-if="sortedApprovalRecords.length > 0">
        <el-timeline-item 
          v-for="record in sortedApprovalRecords" 
          :key="record.id"
          :timestamp="formatDateTime(record.timestamp)"
          :type="getActionType(record.action)"
          :size="record === sortedApprovalRecords[0] ? 'large' : 'normal'"
        >
          <div class="timeline-item">
            <div class="timeline-title">
              {{ getApproverName(record.approverId) }} - {{ getActionLabel(record.action) }}
            </div>
            <div class="timeline-desc" v-if="record.comment">
              审批意见：{{ record.comment }}
            </div>
            <div class="timeline-desc" v-else>
              无审批意见
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无审批记录" image-size="80" />
    </el-card>
  </div>
</template>

<style scoped>
.task-detail-page {
  padding: 16px 20px 24px;
  background: linear-gradient(180deg, rgba(0, 122, 255, 0.08), transparent 260px);
  min-height: calc(100vh - 56px);
}

.detail-header {
  margin-bottom: 16px;
}

.section-title {
  font-weight: 600;
  color: #1f2f50;
}

.info-card,
.flow-card,
.timeline-card {
  border: none;
  border-radius: 12px;
  margin-bottom: 18px;
  box-shadow: 0 16px 40px rgba(0, 122, 255, 0.08);
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.flow-content {
  margin-top: 18px;
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 18px;
}

.attachment-card {
  border-radius: 10px;
}

.attachment-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.timeline-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.timeline-title {
  font-weight: 500;
  color: #1f2f50;
}

.timeline-desc {
  color: #606266;
}

.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f5f7fb;
  border-radius: 6px;
  transition: background 0.2s;
}

.attachment-item:hover {
  background: #e8ecf0;
}

.attachment-icon {
  color: #409eff;
  font-size: 18px;
}

.attachment-name {
  color: #1f2f50;
  font-size: 14px;
}

@media (max-width: 1200px) {
  .flow-content {
    grid-template-columns: 1fr;
  }
}
</style>
