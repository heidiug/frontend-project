<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../../../stores/modules/user'
import { createNewTask } from '../../../api/task'
import { processTemplateTable } from '../../../database/index'
import type { FormInstance, FormRules } from 'element-plus'

const userStore = useUserStore()

// 表单引用
const formRef = ref<FormInstance>()

// 表单数据
const form = ref({
  permissions: [] as string[],
  expectedTime: '',
  reason: '',
})

// 权限选项
const permissionOptions = [
  { label: '数据看板查看', value: 'dashboard:view' },
  { label: '流程设计查看', value: 'processDesigner:view' },
  { label: '流程设计编辑', value: 'processDesigner:edit' },
  { label: '任务审批查看', value: 'taskApproval:view' },
  { label: '任务审批审批', value: 'taskApproval:approve' },
  { label: '用户管理查看', value: 'user:view' },
  { label: '用户管理编辑', value: 'user:edit' },
]

// 表单验证规则
const rules: FormRules = {
  permissions: [
    { required: true, message: '请至少选择一个权限', trigger: 'change' },
    { type: 'array', min: 1, message: '请至少选择一个权限', trigger: 'change' },
  ],
  expectedTime: [
    { required: true, message: '请选择期望时间', trigger: 'change' },
  ],
  reason: [
    { required: true, message: '请输入申请原因', trigger: 'blur' },
    { min: 10, max: 500, message: '申请原因长度在 10 到 500 个字符', trigger: 'blur' },
  ],
}

// 提交申请
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (!userStore.userInfo) {
      ElMessage.error('用户信息不存在')
      return
    }

    // 查找权限审批流程模板
    let permissionTemplate = processTemplateTable.findByName('权限审批流程')
    
    // 如果找不到，尝试通过分类查找
    if (!permissionTemplate) {
      permissionTemplate = processTemplateTable.findByCatogory('权限')
    }
    
    // 如果还是找不到，尝试自动创建
    if (!permissionTemplate) {
      // 获取所有模板，确保权限审批流程模板存在
      const allTemplates = processTemplateTable.getAll()
      const existingPermission = allTemplates.find(t => t.name === '权限审批流程' || t.category === '权限')
      
      if (!existingPermission) {
        // 自动创建权限审批流程模板
        permissionTemplate = processTemplateTable.create({
          name: "权限审批流程",
          description: "适用于权限申请审批",
          category: "权限",
          nodes: [
            {
              id: "permission_node_1",
              name: "管理员审批",
              type: "sequential",
              approvers: [1], // 默认管理员ID为1
              order: 0,
            },
          ],
          isActive: true,
        })
      } else {
        permissionTemplate = existingPermission
      }
    }
    
    if (!permissionTemplate) {
      ElMessage.error('权限审批流程模板不存在，请联系管理员')
      return
    }

    // 创建权限申请任务
    try {
      createNewTask({
        title: `权限申请 - ${form.value.permissions.join(', ')}`,
        templateId: permissionTemplate.id,
        initiatorId: userStore.userInfo.id,
        content: `申请权限：${form.value.permissions.join(', ')}\n期望时间：${form.value.expectedTime}\n申请原因：${form.value.reason}`,
        priority: 'medium',
        formData: {
          申请权限: form.value.permissions.join(', '),
          期望时间: form.value.expectedTime,
          申请原因: form.value.reason,
        },
        attachments: [],
      })

      ElMessage.success('权限申请已提交，等待审批')
    } catch (error: any) {
      ElMessage.error(error.message || '提交权限申请失败')
      return
    }
    
    // 重置表单
    form.value = {
      permissions: [],
      expectedTime: '',
      reason: '',
    }
    formRef.value.resetFields()
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '提交失败')
    }
  }
}

// 重置表单
const handleReset = () => {
  form.value = {
    permissions: [],
    expectedTime: '',
    reason: '',
  }
  formRef.value?.resetFields()
}
</script>

<template>
  <div class="permission-request">
    <h3 class="section-title">权限申请</h3>
    <p class="section-desc">填写权限申请信息，提交后等待管理员审批</p>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      style="max-width: 700px; margin-top: 24px"
    >
      <el-form-item label="申请权限" prop="permissions">
        <el-checkbox-group v-model="form.permissions">
          <el-checkbox
            v-for="option in permissionOptions"
            :key="option.value"
            :label="option.value"
          >
            {{ option.label }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item label="期望时间" prop="expectedTime">
        <el-date-picker
          v-model="form.expectedTime"
          type="date"
          placeholder="请选择期望获得权限的时间"
          style="width: 100%"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>

      <el-form-item label="申请原因" prop="reason">
        <el-input
          v-model="form.reason"
          type="textarea"
          :rows="5"
          placeholder="请详细说明申请权限的原因和用途（10-500字）"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleSubmit">提交申请</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped>
.permission-request {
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

:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

:deep(.el-checkbox) {
  margin-right: 0;
}
</style>

