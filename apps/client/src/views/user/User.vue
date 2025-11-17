<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import UserForm from './components/UserForm.vue'
import type { UserFormData } from './components/UserForm.vue'
import {
  getUserListApi,
  createUserApi,
  updateUserApi,
  resetPasswordApi,
  type UserListItem,
} from '../../api/userManagement'

// 搜索表单
const searchForm = ref({
  name: '',
  username: '',
  role: '',
})

// 表格数据
const tableData = ref<UserListItem[]>([])

// 加载状态
const loading = ref(false)

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 表单对话框
const formDialogVisible = ref(false)
const isEdit = ref(false)
const currentEditData = ref<Partial<UserFormData>>({})
const currentEditId = ref<number | null>(null)

// 加载用户列表
const loadUserList = async () => {
  loading.value = true
  try {
    const result = await getUserListApi({
      name: searchForm.value.name,
      username: searchForm.value.username,
      role: searchForm.value.role,
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    tableData.value = result.list
    total.value = result.total
  } catch (error: any) {
    ElMessage.error(error.message || '加载用户列表失败')
  } finally {
    loading.value = false
  }
}

// 新增员工
const handleAdd = () => {
  isEdit.value = false
  currentEditId.value = null
  currentEditData.value = {}
  formDialogVisible.value = true
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadUserList()
}

// 重置搜索
const handleReset = () => {
  searchForm.value = {
    name: '',
    username: '',
    role: '',
  }
  currentPage.value = 1
  loadUserList()
}

// 编辑员工
const handleEdit = (row: UserListItem) => {
  isEdit.value = true
  currentEditId.value = row.id
  currentEditData.value = {
    name: row.name,
    gender: row.gender,
    phone: row.phone,
    role: row.role,
    permissions: row.permissions,
  }
  formDialogVisible.value = true
}

// 重置密码
const handleResetPassword = async (row: UserListItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户 "${row.name}" 的密码吗？默认密码为：123456`,
      '重置密码',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    loading.value = true
    await resetPasswordApi(row.id)
    ElMessage.success('密码重置成功，默认密码为：123456')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '重置密码失败')
    }
  } finally {
    loading.value = false
  }
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadUserList()
}

// 页码改变
const handlePageChange = (page: number) => {
  currentPage.value = page
  loadUserList()
}

// 表单提交
const handleFormSubmit = async (data: UserFormData) => {
  loading.value = true
  try {
    if (isEdit.value && currentEditId.value) {
      // 编辑员工
      await updateUserApi(currentEditId.value, {
        name: data.name,
        gender: data.gender,
        phone: data.phone,
        email: '', // 可以从表单中添加邮箱字段
        role: data.role,
        permissions: data.permissions,
      })
      ElMessage.success('员工信息更新成功')
    } else {
      // 新增员工 - 员工账号直接使用员工姓名
      await createUserApi({
        name: data.name,
        username: data.name, // 员工账号直接使用员工姓名
        gender: data.gender,
        phone: data.phone,
        role: data.role,
        permissions: data.permissions,
      })
      ElMessage.success('员工创建成功，默认密码为：123456')
    }
    formDialogVisible.value = false
    loadUserList()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    loading.value = false
  }
}

// 表单取消
const handleFormCancel = () => {
  currentEditData.value = {}
  currentEditId.value = null
}

// 获取角色标签
const getRoleLabel = (role: string): string => {
  const roleMap: Record<string, string> = {
    general_manager: '总经理',
    project1_manager: '项目1部门经理',
    project2_manager: '项目2部门经理',
    project1_team1_leader: '项目1部门小组1负责人',
    project1_team2_leader: '项目1部门小组2负责人',
    employee: '普通员工',
    admin: '管理员',
    user: '普通用户', // 兼容旧数据
  }
  return roleMap[role] || role
}

// 获取角色标签类型
const getRoleTagType = (role: string): string => {
  if (role === 'admin' || role === 'general_manager') return 'danger'
  if (role.includes('manager') || role.includes('leader')) return 'warning'
  return 'info'
}

// 初始化加载
onMounted(() => {
  loadUserList()
})
</script>

<template>
  <div class="user-management">
    <el-card class="page-card" shadow="never">
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-left">
          <h2 class="page-title">用户管理</h2>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="handleAdd">
            <el-icon style="margin-right: 4px;"><Plus /></el-icon>
            新增员工
          </el-button>
        </div>
      </div>

      <el-divider />

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="员工姓名">
            <el-input
              v-model="searchForm.name"
              placeholder="请输入员工姓名"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="员工账号">
            <el-input
              v-model="searchForm.username"
              placeholder="请输入员工账号"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="角色">
            <el-select
              v-model="searchForm.role"
              placeholder="请选择角色"
              clearable
              style="width: 180px"
            >
              <el-option label="总经理" value="general_manager" />
              <el-option label="项目1部门经理" value="project1_manager" />
              <el-option label="项目2部门经理" value="project2_manager" />
              <el-option label="项目1部门小组1负责人" value="project1_team1_leader" />
              <el-option label="项目1部门小组2负责人" value="project1_team2_leader" />
              <el-option label="普通员工" value="employee" />
              <el-option label="管理员" value="admin" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格 -->
      <el-table
        ref="tableRef"
        class="user-table"
        :data="tableData"
        border
        stripe
        height="480px"
        v-loading="loading"
      >
        <el-table-column type="index" width="60" label="序号" align="center" :index="(index: number) => (currentPage - 1) * pageSize + index + 1" />
        <el-table-column prop="name" label="员工姓名" min-width="120" />
        <el-table-column prop="username" label="员工账号" min-width="120" />
        <el-table-column prop="gender" label="性别" width="80" align="center">
          <template #default="scope">
            <span>{{ scope.row.gender === 'male' ? '男' : '女' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="电话号码" min-width="130" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="role" label="角色" min-width="140" align="center">
          <template #default="scope">
            <el-tag :type="getRoleTagType(scope.row.role)">
              {{ getRoleLabel(scope.row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="permissions" label="权限" min-width="200">
          <template #default="scope">
            <el-tag
              v-for="permission in scope.row.permissions"
              :key="permission"
              size="small"
              style="margin-right: 4px; margin-bottom: 4px"
            >
              {{ permission }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-button type="warning" link @click="handleResetPassword(scope.row)">
              重置密码
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 用户表单组件（新增/编辑共用） -->
    <UserForm
      v-model="formDialogVisible"
      :form-data="currentEditData"
      :is-edit="isEdit"
      @submit="handleFormSubmit"
      @cancel="handleFormCancel"
    />
  </div>
</template>

<style scoped>
.user-management {
  width: 100%;
  height: 100%;
}

.page-card {
  min-height: calc(100vh - 120px);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.search-bar {
  margin-bottom: 16px;
}

.search-form {
  margin: 0;
}

.pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

/* 表格样式 */
.user-table {
  margin-top: 16px;
}
</style>