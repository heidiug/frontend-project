<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { processTemplateTable } from '../../../database/index'

interface TemplateRow {
  id: number
  name: string
  category: string
  isActive: boolean
  updatedAt: number
  [key: string]: any
}

// 下拉选项与筛选值
const processCategories = ref<string[]>([])
const categoryFilter = ref<string | ''>('')

const router = useRouter()
const loading = ref(false)

// 全量数据
const allRows = ref<TemplateRow[]>([])

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const total = computed(() => {
  const filtered = categoryFilter.value
    ? allRows.value.filter(r => r.category === categoryFilter.value)
    : allRows.value
  return filtered.length
})
const tableData = computed(() => {
  const filtered = categoryFilter.value
    ? allRows.value.filter(r => r.category === categoryFilter.value)
    : allRows.value
  const start = (currentPage.value - 1) * pageSize.value
  return filtered.slice(start, start + pageSize.value)
})

// 加载
const load = () => {
  loading.value = true
  allRows.value = processTemplateTable.getAll()
  processCategories.value = Array.from(new Set(allRows.value.map(i => i.category)))
  loading.value = false
}
onMounted(load)

const formatTime = (ts: number) => {
  try {
    return new Date(ts).toLocaleString()
  } catch {
    return String(ts ?? '')
  }
}

// 查看详情
const handleView = (row: TemplateRow) => {
  router.push({ path: '/processdesigner', query: { id: row.id } })
}

// 查询与重置
const handleQuery = () => {
  currentPage.value = 1
}
const handleReset = () => {
  categoryFilter.value = ''
  currentPage.value = 1
}

// 删除
const handleDelete = (row: TemplateRow) => {
  processTemplateTable.delete(row.id)
  load()
}
</script>

<template>
  <div class="task-approval-page">
    <el-card class="page-card" shadow="never" v-loading="loading">
      <div class="card-header">
        <div class="title">流程模板</div>
        <div class="actions">
          <el-button type="primary" plain>导出</el-button>
          <el-button type="primary" @click="$router.push('/processdesigner')">
            新增模板
          </el-button>
        </div>
      </div>

      <el-divider class="section-divider" />

      <!-- 筛选表单 -->
      <el-form class="filter-form" label-width="82px" inline>
        <el-form-item label="流程类型">
          <el-select 
            placeholder="请选择流程类型" 
            clearable 
            class="filter-item"
            v-model="categoryFilter"
          >
            <el-option 
              v-for="option in processCategories" 
              :key="option" 
              :label="option" 
              :value="option" 
            />
          </el-select>
        </el-form-item>
        <div class="filter-actions">
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </el-form>

      <!-- 模板列表 -->
      <el-table 
        ref="tableRef"
        class="task-table" 
        border 
        stripe 
        height="480px" 
        :data="tableData"
      >
        <el-table-column type="selection" width="40" />
        <el-table-column
          type="index"
          width="60"
          label="#"
          :index="(index: number) => (currentPage - 1) * pageSize + index + 1"
        />
        <el-table-column prop="name" label="流程模板名称" min-width="150">
          <template #default="scope">
            <el-link 
              type="primary" 
              :underline="false" 
              @click="handleView(scope.row)"
              style="cursor: pointer;"
            >
              {{ scope.row.name }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="流程类型" min-width="130">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="流程状态" min-width="90">
          <template #default="scope">
            <div class="user-cell">
              <span>{{ scope.row.isActive ? '启用' : '禁用' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" min-width="160">
          <template #default="scope">
            <el-tag type="warning">{{ formatTime(scope.row.updatedAt) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
              @click="handleView(scope.row)"
            >
              查看详情
            </el-button>
            <el-button 
              type="primary" 
              link 
              
            >
              编辑
            </el-button>
            <el-popconfirm title="确定删除该模板吗？" @confirm="handleDelete(scope.row)">
              <template #reference>
                <el-button link type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页和批量操作 -->
      <div class="table-footer">
        <div class="batch-actions"></div>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[5,10,20,50]"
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