<script setup lang="ts">
import { ref, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

// 定义表单数据接口
export interface UserFormData {
  name: string
  gender: 'male' | 'female'
  phone: string
  role: string
  permissions: string[]
}

// Props
interface Props {
  modelValue: boolean // 控制对话框显示
  formData?: Partial<UserFormData> // 表单数据（编辑时传入）
  isEdit?: boolean // 是否为编辑模式
}

const props = withDefaults(defineProps<Props>(), {
  formData: () => ({}),
  isEdit: false,
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'submit': [data: UserFormData]
  'cancel': []
}>()

// 表单引用
const formRef = ref<FormInstance>()

// 表单数据
const form = ref<UserFormData>({
  name: '',
  gender: 'male',
  phone: '',
  role: '',
  permissions: [],
})

// 表单验证规则
const rules: FormRules = {
  name: [
    { required: true, message: '请输入员工姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' },
  ],
  gender: [
    { required: true, message: '请选择性别', trigger: 'change' },
  ],
  phone: [
    { required: true, message: '请输入电话号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' },
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' },
  ],
  permissions: [
    { required: true, message: '请至少选择一个权限', trigger: 'change' },
    { type: 'array', min: 1, message: '请至少选择一个权限', trigger: 'change' },
  ],
}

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

// 角色选项
const roleOptions = [
  { label: '总经理', value: 'general_manager' },
  { label: '项目1部门经理', value: 'project1_manager' },
  { label: '项目2部门经理', value: 'project2_manager' },
  { label: '项目1部门小组1负责人', value: 'project1_team1_leader' },
  { label: '项目1部门小组2负责人', value: 'project1_team2_leader' },
  { label: '普通员工', value: 'employee' },
  { label: '管理员', value: 'admin' },
]

// 对话框显示状态
const dialogVisible = ref(props.modelValue)

// 监听 props 变化
watch(() => props.modelValue, (val) => {
  dialogVisible.value = val
  if (val && props.isEdit && props.formData) {
    // 编辑模式：填充表单数据
    form.value = {
      name: props.formData.name || '',
      gender: props.formData.gender || 'male',
      phone: props.formData.phone || '',
      role: props.formData.role || '',
      permissions: props.formData.permissions || [],
    }
  } else if (val && !props.isEdit) {
    // 新增模式：重置表单
    resetForm()
  }
})

watch(dialogVisible, (val) => {
  emit('update:modelValue', val)
})

// 重置表单
const resetForm = () => {
  form.value = {
    name: '',
    gender: 'male',
    phone: '',
    role: '',
    permissions: [],
  }
  formRef.value?.clearValidate()
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    emit('submit', { ...form.value })
    dialogVisible.value = false
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 取消
const handleCancel = () => {
  dialogVisible.value = false
  emit('cancel')
  resetForm()
}

// 对话框关闭
const handleClose = () => {
  resetForm()
}
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑员工' : '新增员工'"
    width="600px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="员工姓名" prop="name">
        <el-input
          v-model="form.name"
          placeholder="请输入员工姓名"
          clearable
        />
      </el-form-item>

      <el-form-item label="性别" prop="gender">
        <el-radio-group v-model="form.gender">
          <el-radio label="male">男</el-radio>
          <el-radio label="female">女</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="电话号码" prop="phone">
        <el-input
          v-model="form.phone"
          placeholder="请输入电话号码"
          clearable
          maxlength="11"
        />
      </el-form-item>

      <el-form-item label="角色" prop="role">
        <el-select
          v-model="form.role"
          placeholder="请选择角色"
          style="width: 100%"
        >
          <el-option
            v-for="option in roleOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="权限" prop="permissions">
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
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

:deep(.el-checkbox) {
  margin-right: 0;
}
</style>

