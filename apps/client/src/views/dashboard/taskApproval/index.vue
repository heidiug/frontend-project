<!-- 
实现数据管理和筛选功能（状态筛选、条件筛选）
实现分页功能（页码、每页数量、数据切片）
实现表格交互功能（全选、批量操作、查看详情）
实现导出和催办功能
优化用户体验（加载状态、状态映射、优先级映射） -->
<script lang="ts" setup>
import { onMounted, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { taskTable } from '../../../database/index'
import { processTemplateTable } from '../../../database/index'
import { userTable } from '../../../database/index'
import { getCurrentNode } from '../../../api/task'
import { formatDateTime, formatDate } from '../../../../../../packages/flow-utils/src/index.ts'
import { useUserStore } from '../../../stores/modules/user'
import { ElMessage, ElMessageBox } from 'element-plus'

// ==================== 类型定义 ====================
interface TaskListItem {
  id: number
  title: string
  process: string
  processId: number  // 流程模板ID，用于筛选
  initiator: string
  initiatorId: number  // 发起人ID，用于筛选
  currentNode: string
  priority: 'low' | 'medium' | 'high'
  createTime: number
  status: 'pending' | 'approved' | 'rejected' | 'cancelled'
  displayStatus: 'pending' | 'processing' | 'approved' | 'rejected' | 'cancelled'  // 显示状态（processing表示审批中）
}

interface FilterForm {
  processCategory: string | null  // 流程类型（category）
  priority: 'low' | 'medium' | 'high' | null  // 优先级
  initiator: string | null  // 发起人姓名
  dateRange: [string, string] | null  // 时间范围 [start, end]
}

// ==================== 响应式数据 ====================
const router = useRouter()
const userStore = useUserStore()

// 原始数据：从数据库获取的所有任务
const allTasks = ref<TaskListItem[]>([])

// 筛选条件
// <el-tabs class="status-tabs" v-model="activeStatus" @tab-change="handleStatusChange">
const activeStatus = ref<'all' | 'pending' | 'processing' | 'approved' | 'rejected'>('all')
// <el-form class="filter-form" label-width="82px" inline>
const filterForm = ref<FilterForm>({
  processCategory: null,
  priority: null,
  initiator: null,
  dateRange: null,
})

// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)

// 表格选择
const selectedTasks = ref<TaskListItem[]>([])
const tableRef = ref()

// 加载状态
const loading = ref(false)

// ==================== 计算属性 ====================

/**
 * 筛选后的任务列表
 * 原理：根据状态标签和筛选条件，对原始数据进行过滤
 */
const filteredTasks = computed(() => {
  let result = [...allTasks.value]

  // 1. 状态筛选（通过标签页）
  if (activeStatus.value !== 'all') {
    result = result.filter(task => task.displayStatus === activeStatus.value)
  }

  // 2. 流程类型筛选
  if (filterForm.value.processCategory) {
    result = result.filter(task => {
      const template = processTemplateTable.findById(task.processId)
      return template?.category === filterForm.value.processCategory
    })
  }

  // 3. 优先级筛选
  if (filterForm.value.priority) {
    result = result.filter(task => task.priority === filterForm.value.priority)
  }

  // 4. 发起人筛选
  if (filterForm.value.initiator) {
    const keyword = filterForm.value.initiator.trim().toLowerCase()
    result = result.filter(task => 
      task.initiator.toLowerCase().includes(keyword)
    )
  }

  // 5. 时间范围筛选
  if (filterForm.value.dateRange && filterForm.value.dateRange.length === 2) {
    const [start, end] = filterForm.value.dateRange
    const startTime = new Date(start).getTime()
    const endTime = new Date(end).getTime() + 24 * 60 * 60 * 1000 - 1  // 包含结束日期当天
    
    result = result.filter(task => {
      return task.createTime >= startTime && task.createTime <= endTime
    })
  }

  return result
})

/**
 * 分页后的任务列表（当前页显示的数据）
 * 原理：根据当前页码和每页数量，对筛选后的数据进行切片
 */
const displayTasks = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredTasks.value.slice(start, end)
})

/**
 * 总数据量（用于分页组件）
 */
const total = computed(() => filteredTasks.value.length)

/**
 * 流程类型选项（动态获取所有可用的流程类型）
 */
const processOptions = computed(() => {
  const templates = processTemplateTable.getAll()
  const categories = new Set<string>()
  templates.forEach(template => {
    if (template.category) {
      categories.add(template.category)
    }
  })
  return Array.from(categories).map(category => ({
    label: category,
    value: category,
  }))
})

// ==================== 方法 ====================

/**
 * 加载任务数据
 * 原理：从数据库获取所有任务，转换为列表项格式，并计算显示状态
 */
const loadTasks = () => {
  loading.value = true
  try {
    const tasks = taskTable.getAll()
    allTasks.value = tasks.map(task => {
      const template = processTemplateTable.findById(task.processTemplateId)
      const currentNode = getCurrentNode(task, template!)
      const initiator = userTable.findById(task.initiatorId)
      
      // 计算显示状态：如果status为pending且有currentNodeId，则显示为"processing"（审批中）
      let displayStatus: TaskListItem['displayStatus'] = task.status
      if (task.status === 'pending' && task.currentNodeId) {
        displayStatus = 'processing'
      }
      
      return {
        id: task.id,
        title: task.title,
        process: template?.name ?? '',
        processId: task.processTemplateId,
        initiator: initiator?.username ?? '',
        initiatorId: task.initiatorId,
        currentNode: currentNode?.name ?? '',
        priority: task.priority,
        createTime: task.createdAt,
        status: task.status,
        displayStatus,
      }
    })
    
    // 按创建时间倒序排序（最新的在前）
    allTasks.value.sort((a, b) => b.createTime - a.createTime)
  } catch (error) {
    console.error('加载任务失败:', error)
    ElMessage.error('加载任务失败')
  } finally {
    loading.value = false
  }
}

/**
 * 切换状态标签
 * 原理：更新activeStatus，重置到第一页
 */
const handleStatusChange = (status: string) => {
  activeStatus.value = status as typeof activeStatus.value
  currentPage.value = 1  // 切换状态时重置到第一页
  selectedTasks.value = []  // 清空选择
}

/**
 * 查询（应用筛选条件）
 * 原理：筛选条件已通过computed自动应用，这里只需要重置到第一页
 */
const handleSearch = () => {
  currentPage.value = 1
  selectedTasks.value = []
  ElMessage.success('查询成功')
}

/**
 * 重置筛选条件
 * 原理：清空所有筛选条件，重置到第一页
 */
const handleReset = () => {
  filterForm.value = {
    processCategory: null,
    priority: null,
    initiator: null,
    dateRange: null,
  }
  activeStatus.value = 'all'
  currentPage.value = 1
  selectedTasks.value = []
  ElMessage.success('已重置')
}

/**
 * 分页改变
 * 原理：更新当前页码，Element Plus的pagination组件会自动触发
 */
const handlePageChange = (page: number) => {
  currentPage.value = page
  // 滚动到顶部（可选）
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

/**
 * 每页数量改变
 * 原理：更新每页数量，重置到第一页
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

/**
 * 表格选择改变
 * 原理：Element Plus的table组件会触发selection-change事件，传入选中的行数据
 */
const handleSelectionChange = (selection: TaskListItem[]) => {
  selectedTasks.value = selection
}

/**
 * 全选/取消全选
 * 原理：通过table组件的ref调用toggleAllSelection方法
 */
const handleToggleSelectAll = (checked: boolean) => {
  if (checked) {
    tableRef.value?.toggleAllSelection()
  } else {
    tableRef.value?.clearSelection()
  }
}

/**
 * 批量撤回
 * 原理：对选中的任务执行撤回操作（需要任务状态为pending且是当前用户发起的）
 */
const handleBatchCancel = async () => {
  if (selectedTasks.value.length === 0) {
    ElMessage.warning('请选择要撤回的任务')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要撤回选中的 ${selectedTasks.value.length} 个任务吗？`,
      '批量撤回',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    const currentUserId = userStore.userInfo?.id
    if (!currentUserId) {
      ElMessage.error('用户信息不存在')
      return
    }

    let successCount = 0
    let failCount = 0

    for (const task of selectedTasks.value) {
      // 检查是否是当前用户发起的任务
      if (task.initiatorId !== currentUserId) {
        failCount++
        continue
      }

      // 检查任务状态是否为pending
      if (task.status !== 'pending') {
        failCount++
        continue
      }

      // 更新任务状态为cancelled
      try {
        const originalTask = taskTable.findById(task.id)
        if (originalTask) {
          taskTable.updateStatus(task.id, 'cancelled')
          taskTable.updateCurrentNodeId(task.id, null)
          successCount++
        } else {
          failCount++
        }
      } catch (error) {
        console.error(`撤回任务 ${task.id} 失败:`, error)
        failCount++
      }
    }

    // 重新加载数据
    loadTasks()
    selectedTasks.value = []

    if (successCount > 0) {
      ElMessage.success(`成功撤回 ${successCount} 个任务`)
    }
    if (failCount > 0) {
      ElMessage.warning(`${failCount} 个任务撤回失败（可能不是您发起的或状态不正确）`)
    }
  } catch {
    // 用户取消
  }
}

/**
 * 查看详情
 * 原理：跳转到任务详情页，传递任务ID
 */
const handleViewDetail = (task: TaskListItem) => {
  // 使用router.push跳转到详情页
  router.push(`/taskApproval/${task.id}`)
}

/**
 * 催办
 * 原理：发送催办通知（这里只是模拟，实际应该调用API）
 */
const handleUrge = (task: TaskListItem) => {
  ElMessage.success(`已向 ${task.currentNode} 发送催办通知`)
}

/**
 * 导出数据
 * 原理：将筛选后的数据导出为CSV格式
 */
const handleExport = () => {
  if (filteredTasks.value.length === 0) {
    ElMessage.warning('没有数据可导出')
    return
  }

  try {
    // 准备CSV数据
    const headers = ['任务标题', '流程类型', '发起人', '当前节点', '优先级', '发起时间', '状态']
    const rows = filteredTasks.value.map(task => [
      task.title,
      task.process,
      task.initiator,
      task.currentNode,
      getPriorityLabel(task.priority),
      formatDateTime(task.createTime),
      getStatusLabel(task.displayStatus),
    ])

    // 转换为CSV格式
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n')

    // 创建下载链接
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `任务审批列表_${formatDate(Date.now(), 'YYYY-MM-DD')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

/**
 * 获取优先级标签
 */
const getPriorityLabel = (priority: 'low' | 'medium' | 'high') => {
  const map = {
    low: '低',
    medium: '中',
    high: '高',
  }
  return map[priority]
}

/**
 * 获取状态标签
 */
const getStatusLabel = (status: TaskListItem['displayStatus']) => {
  const map = {
    pending: '待处理',
    processing: '审批中',
    approved: '已完成',
    rejected: '已驳回',
    cancelled: '已取消',
  }
  return map[status]
}

/**
 * 获取状态类型（用于el-tag的type属性）
 */
const getStatusType = (status: TaskListItem['displayStatus']) => {
  const map = {
    pending: 'warning',
    processing: 'primary',
    approved: 'success',
    rejected: 'danger',
    cancelled: 'info',
  }
  return map[status]
}

/**
 * 获取优先级类型（用于el-tag的type属性）
 */
const getPriorityType = (priority: 'low' | 'medium' | 'high') => {
  const map = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
  }
  return map[priority]
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadTasks()
})

// ==================== 监听器 ====================
// 当筛选条件改变时，重置到第一页
watch([() => filterForm.value.processCategory, () => filterForm.value.priority, () => filterForm.value.initiator, () => filterForm.value.dateRange], () => {
  currentPage.value = 1
})
</script>

<template>
  <div class="task-approval-page">
    <el-card class="page-card" shadow="never" v-loading="loading">
      <div class="card-header">
        <div class="title">任务审批</div>
        <div class="actions">
          <el-button type="primary" plain @click="handleExport">导出</el-button>
          <el-button type="primary" @click="$router.push('/taskApproval/create')">
            发起审批
          </el-button>
        </div>
      </div>

      <el-divider class="section-divider" />

      <!-- 状态标签页 -->
      <el-tabs class="status-tabs" v-model="activeStatus" @tab-change="handleStatusChange">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="待处理" name="pending" />
        <el-tab-pane label="审批中" name="processing" />
        <el-tab-pane label="已完成" name="approved" />
        <el-tab-pane label="已驳回" name="rejected" />
      </el-tabs>

      <!-- 筛选表单 -->
      <el-form class="filter-form" label-width="82px" inline>
        <el-form-item label="流程类型">
          <el-select 
            v-model="filterForm.processCategory" 
            placeholder="请选择流程类型" 
            clearable 
            class="filter-item"
          >
            <el-option 
              v-for="option in processOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select 
            v-model="filterForm.priority" 
            placeholder="请选择优先级" 
            clearable 
            class="filter-item"
          >
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="发起人">
          <el-input 
            v-model="filterForm.initiator" 
            placeholder="输入发起人姓名" 
            class="filter-item" 
            clearable 
          />
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            class="filter-item"
          />
        </el-form-item>
        <div class="filter-actions">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </el-form>

      <!-- 任务列表 -->
      <el-table 
        ref="tableRef"
        class="task-table" 
        border 
        stripe 
        height="480px" 
        :data="displayTasks"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="40" />
        <el-table-column type="index" width="40" label="#" :index="(index: number) => (currentPage - 1) * pageSize + index + 1" />
        <el-table-column prop="title" label="任务标题" min-width="150">
          <template #default="scope">
            <el-link 
              type="primary" 
              :underline="false" 
              @click="handleViewDetail(scope.row)"
              style="cursor: pointer;"
            >
              {{ scope.row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="process" label="流程类型" min-width="130">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.process }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="initiator" label="发起人" min-width="90">
          <template #default="scope">
            <div class="user-cell">
              <span>{{ scope.row.initiator }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="currentNode" label="当前节点" min-width="160">
          <template #default="scope">
            <el-tag type="warning">{{ scope.row.currentNode || '无' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" min-width="100">
          <template #default="scope">
            <el-tag :type="getPriorityType(scope.row.priority)">
              {{ getPriorityLabel(scope.row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发起时间" min-width="180">
          <template #default="scope">{{ formatDateTime(scope.row.createTime) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.displayStatus)">
              {{ getStatusLabel(scope.row.displayStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
              @click="handleViewDetail(scope.row)"
            >
              查看详情
            </el-button>
            <el-button 
              type="primary" 
              link 
              @click="handleUrge(scope.row)"
              :disabled="scope.row.displayStatus !== 'processing'"
            >
              催办
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页和批量操作 -->
      <div class="table-footer">
        <div class="batch-actions">
          <el-checkbox 
            :model-value="selectedTasks.length === displayTasks.length && displayTasks.length > 0"
            @change="handleToggleSelectAll"
          >
            全选当前页
          </el-checkbox>
          <el-button 
            type="danger" 
            plain 
            @click="handleBatchCancel"
            :disabled="selectedTasks.length === 0"
          >
            批量撤回 ({{ selectedTasks.length }})
          </el-button>
        </div>
        <el-pagination
          background
          layout="total, sizes, prev, pager, next"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          :current-page="currentPage"
          :page-size="pageSize"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.task-approval-page {
  padding: 0;
  background: linear-gradient(180deg, rgba(0, 82, 217, 0.08), transparent 240px);
  min-height: calc(100vh - 56px);
}

.page-card {
  border-radius: 12px;
  box-shadow: 0 16px 40px rgba(0, 82, 217, 0.08);
  border: none;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2f50;
}

.actions {
  display: flex;
  gap: 12px;
}

.section-divider {
  margin: 16px 0 12px;
}

.status-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 0;
}

.status-tabs :deep(.el-tabs__item) {
  font-weight: 500;
  padding: 0 20px;
}

.filter-form {
  padding: 12px 16px;
  border-radius: 10px;
  background: #f5f7fb;
  margin-bottom: 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
}

.filter-item {
  width: 200px;
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-table {
  border-radius: 10px;
  overflow: hidden;
}

.user-cell {
  display: flex;
  align-items: center;
}

.table-footer {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}
</style>
