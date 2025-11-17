<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../../../stores/modules/user'
import { userTable } from '../../../database/index'
import type { FormInstance, FormRules } from 'element-plus'

const userStore = useUserStore()

// 表单引用
const formRef = ref<FormInstance>()

// 表单数据
const form = ref({
  username: '',
  phone: '',
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

// 头像
const avatarUrl = ref('')
const avatarFile = ref<File | null>(null)

// 表单验证规则
const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' },
  ],
  oldPassword: [
    { required: false, message: '请输入原密码', trigger: 'blur' },
  ],
  newPassword: [
    { required: false, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: false, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (form.value.newPassword && value !== form.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

// 加载用户信息
const loadUserInfo = () => {
  if (!userStore.userInfo) return

  const user = userTable.findById(userStore.userInfo.id)
  if (user) {
    form.value.username = user.name || user.username
    form.value.phone = user.phone || ''
    // 头像可以从 user.avatar 或 localStorage 中获取
    const savedAvatar = localStorage.getItem(`avatar_${user.id}`)
    if (savedAvatar) {
      avatarUrl.value = savedAvatar
    }
  }
}

// 上传头像
const handleAvatarChange = (file: any) => {
  // Element Plus 的 on-change 回调会传入 { raw: File, ... } 对象
  const fileObj = file.raw || file
  if (!fileObj) {
    ElMessage.warning('请选择图片文件')
    return false
  }

  // 检查文件类型
  if (!fileObj.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件')
    return false
  }

  // 检查文件大小（限制 2MB）
  if (fileObj.size > 2 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }

  avatarFile.value = fileObj
  const reader = new FileReader()
  reader.onload = (e) => {
    if (e.target?.result) {
      avatarUrl.value = e.target.result as string
      ElMessage.success('头像预览成功，请点击保存按钮保存')
    }
  }
  reader.onerror = () => {
    ElMessage.error('图片读取失败')
  }
  reader.readAsDataURL(fileObj)
  return false // 阻止自动上传
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (!userStore.userInfo) {
      ElMessage.error('用户信息不存在')
      return
    }

    const user = userTable.findById(userStore.userInfo.id)
    if (!user) {
      ElMessage.error('用户不存在')
      return
    }

    // 更新用户名和手机号
    // 注意：如果用户名改变，需要同时更新 username 和 name
    const updates: any = {
      phone: form.value.phone,
    }
    
    // 如果用户名改变，更新 name（员工姓名）
    if (form.value.username !== (user.name || user.username)) {
      updates.name = form.value.username
      // 如果当前用户的 username 等于 name，也更新 username
      if (user.username === user.name) {
        // 需要更新 username，但 update 方法不支持更新 username
        // 这里只更新 name，username 保持不变（因为登录用的是 username）
      }
    }
    
    userTable.update(user.id, updates)

    // 更新密码（如果填写了新密码）
    if (form.value.newPassword) {
      if (form.value.oldPassword !== user.password) {
        ElMessage.error('原密码错误')
        return
      }
      userTable.updatePassword(user.id, form.value.newPassword)
    }

    // 保存头像
    if (avatarFile.value && avatarUrl.value) {
      localStorage.setItem(`avatar_${user.id}`, avatarUrl.value)
    }

    // 更新 store 中的用户信息
    if (userStore.userInfo) {
      // 重新获取用户信息并更新 store
      const updatedUser = userTable.findById(user.id)
      if (updatedUser) {
        userStore.userInfo.username = updatedUser.name || updatedUser.username
      }
    }

    ElMessage.success('个人信息更新成功')
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

onMounted(() => {
  loadUserInfo()
})
</script>

<template>
  <div class="personal-info">
    <h3 class="section-title">个人信息</h3>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      style="max-width: 600px"
    >
      <!-- 头像上传 -->
      <el-form-item label="头像">
        <div class="avatar-upload">
          <el-avatar :size="100" :src="avatarUrl">
            {{ form.username?.charAt(0).toUpperCase() || 'U' }}
          </el-avatar>
          <el-upload
            :auto-upload="false"
            :show-file-list="false"
            :on-change="handleAvatarChange"
            accept="image/*"
          >
            <el-button type="primary" size="small" style="margin-top: 10px">
              上传头像
            </el-button>
          </el-upload>
          <div v-if="avatarUrl" class="avatar-preview-hint" style="margin-top: 8px; color: #67c23a; font-size: 12px;">
            ✓ 头像已选择，点击保存按钮保存
          </div>
        </div>
      </el-form-item>

      <!-- 用户名 -->
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" placeholder="请输入用户名" />
      </el-form-item>

      <!-- 手机号 -->
      <el-form-item label="手机号" prop="phone">
        <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
      </el-form-item>

      <!-- 密码修改 -->
      <el-divider>修改密码</el-divider>

      <el-form-item label="原密码" prop="oldPassword">
        <el-input
          v-model="form.oldPassword"
          type="password"
          placeholder="请输入原密码（不修改密码可不填）"
          show-password
        />
      </el-form-item>

      <el-form-item label="新密码" prop="newPassword">
        <el-input
          v-model="form.newPassword"
          type="password"
          placeholder="请输入新密码（不修改密码可不填）"
          show-password
        />
      </el-form-item>

      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          v-model="form.confirmPassword"
          type="password"
          placeholder="请再次输入新密码"
          show-password
        />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
        <el-button @click="loadUserInfo">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped>
.personal-info {
  width: 100%;
}

.section-title {
  margin: 0 0 24px 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.avatar-upload {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
</style>

