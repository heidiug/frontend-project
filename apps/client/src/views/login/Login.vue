<template>
  <div class="login-container">
    <div class="login-content-wrapper">
      <div class="login-header">
        <div class="top-icons">
          <el-icon>
            <Menu />
          </el-icon>
          <el-icon>
            <QuestionFilled />
          </el-icon>
          <el-icon>
            <Sunny />
          </el-icon>
        </div>
      </div>

      <div class="login-card-layout">
        <el-card class="login-card" shadow="never">
          <div class="card-inner-wrapper">
            <!-- 标签切换头部 -->
            <div class="tab-header">
              <div 
                class="tab-item" 
                :class="{ active: activeTab === 'login' }"
                @click="switchTab('login')"
              >
                登录
              </div>
              <div 
                class="tab-item" 
                :class="{ active: activeTab === 'register' }"
                @click="switchTab('register')"
              >
                注册
              </div>
              <div class="tab-indicator" :style="{ transform: `translateX(${activeTab === 'login' ? '0' : '100%'})` }"></div>
            </div>

            <div class="form-title">
              {{ activeTab === 'login' ? '登录到' : '注册账号' }}
            </div>
            <div class="form-subtitle">EnterpriseFlow 流程协作平台</div>

            <!-- 表单容器，用于滑动效果 -->
            <div class="form-container">
              <!-- 登录表单 -->
              <div 
                class="form-wrapper" 
                :class="{ active: activeTab === 'login', 'slide-out': activeTab === 'register' }"
              >
                <el-form 
                  ref="loginFormRef" 
                  :model="loginForm" 
                  :rules="loginRules" 
                  label-position="top"
                  @keyup.enter="handleLogin" 
                  class="login-form"
                >
                  <el-form-item prop="username" class="form-item">
                    <el-input 
                      v-model="loginForm.username" 
                      placeholder="请输入用户名" 
                      :prefix-icon="UserIcon" 
                      size="large"
                      clearable 
                    />
                  </el-form-item>

                  <el-form-item prop="password" class="form-item">
                    <el-input 
                      v-model="loginForm.password" 
                      type="password" 
                      placeholder="请输入密码" 
                      :prefix-icon="LockIcon"
                      size="large" 
                      show-password 
                    />
                  </el-form-item>

                  <el-form-item>
                    <el-button 
                      type="primary" 
                      class="submit-button" 
                      :loading="loading" 
                      @click="handleLogin" 
                      size="large"
                    >
                      {{ loading ? '登录中...' : '登 录' }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>

              <!-- 注册表单 -->
              <div 
                class="form-wrapper" 
                :class="{ active: activeTab === 'register', 'slide-out': activeTab === 'login' }"
              >
                <el-form 
                  ref="registerFormRef" 
                  :model="registerForm" 
                  :rules="registerRules" 
                  label-position="top"
                  @keyup.enter="handleRegister" 
                  class="register-form"
                >
                  <el-form-item prop="username" class="form-item">
                    <el-input 
                      v-model="registerForm.username" 
                      placeholder="请输入用户名" 
                      :prefix-icon="UserIcon" 
                      size="large"
                      clearable 
                    />
                  </el-form-item>

                  <el-form-item prop="password" class="form-item">
                    <el-input 
                      v-model="registerForm.password" 
                      type="password" 
                      placeholder="请输入密码" 
                      :prefix-icon="LockIcon"
                      size="large" 
                      show-password 
                    />
                  </el-form-item>

                  <el-form-item prop="confirmPassword" class="form-item">
                    <el-input 
                      v-model="registerForm.confirmPassword" 
                      type="password" 
                      placeholder="请确认密码" 
                      :prefix-icon="LockIcon"
                      size="large" 
                      show-password 
                    />
                  </el-form-item>

                  <el-form-item>
                    <el-button 
                      type="primary" 
                      class="submit-button" 
                      :loading="registerLoading" 
                      @click="handleRegister" 
                      size="large"
                    >
                      {{ registerLoading ? '注册中...' : '注 册' }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <div class="copyright">Copyright ® 2026 ZhouPing. All Rights Reserved</div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard,
  ElForm,
  ElFormItem,
  ElInput,
  ElButton,
  ElMessage,
  ElMessageBox,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import { User, Lock, Menu, QuestionFilled, Sunny } from '@element-plus/icons-vue'
import { useUserStore } from '../../stores/index'
import { loginApi, getUserInfoApi, registerApi } from '../../api/user'
import { setupDynamicRoutes } from '../../router/index'

const UserIcon = User
const LockIcon = Lock

// 标签切换
const activeTab = ref<'login' | 'register'>('login')

const switchTab = (tab: 'login' | 'register') => {
  activeTab.value = tab
  // 切换时清空表单
  if (tab === 'login') {
    loginFormRef.value?.resetFields()
  } else {
    registerFormRef.value?.resetFields()
  }
}

// ---- 表单相关 ---
const loginFormRef = ref<FormInstance>()
const registerFormRef = ref<FormInstance>()
const loading = ref(false)
const registerLoading = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
})

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
})

// 确认密码验证规则
const validateConfirmPassword = (_rule: any, value: string, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const loginRules = reactive<FormRules>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 5, message: '长度在 3 到 5 个字符', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9]+$/,
      message: '用户名只能包含字母和数字',
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 15, message: '长度在 6 到 15 个字符', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9]+$/,
      message: '密码只能包含字母和数字',
      trigger: 'blur'
    }
  ]
})

const registerRules = reactive<FormRules>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 5, message: '长度在 3 到 5 个字符', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9]+$/,
      message: '用户名只能包含字母和数字',
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, max: 15, message: '长度在 8 到 15 个字符', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9]+$/,
      message: '密码只能包含字母和数字',
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ]
})

// --- 路由和状态管理 ---
const router = useRouter()
const userStore = useUserStore()

// --- 核心登录逻辑 ---
const handleLogin = async () => {
  if (!loginFormRef.value) {
    ElMessage.error('表单未加载完成，请稍后再试')
    return
  }

  await loginFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.error('请输入正确的用户名和密码')
      return
    }

    loading.value = true

    try {
      // loginApi会查询数据库里的用户名并返回一个token
      const loginRes = await loginApi(loginForm.username, loginForm.password)
      //从数据库查询并返回userinfo格式的数据
      const userInfo = await getUserInfoApi(loginForm.username)
      localStorage.setItem('USER_INFO', JSON.stringify(userInfo))
      // 设置用户相关信息并本地持久化
      userStore.setLoginInfo(loginRes.token, userInfo)
      setupDynamicRoutes(userStore.getUserPermissions)
      userStore.setRoutesAdded(true)

      ElMessage.success('登录成功！')
      router.push('/dashboard')

    } catch (error: any) {
      console.error('登录失败:', error)
      const errorMessage = error?.message || error || '登录失败，请稍后重试'
      
      // 询问是否注册
      try {
        await ElMessageBox.confirm(
          errorMessage + '，是否要注册一个新账号？',
          '登录失败',
          {
            confirmButtonText: '去注册',
            cancelButtonText: '取消',
            type: 'warning',
          }
        )
        // 用户选择注册，切换到注册标签
        switchTab('register')
        // 将用户名填入注册表单
        registerForm.username = loginForm.username
      } catch {
        // 用户取消，不做任何操作
      }
    } finally {
      loading.value = false
    }
  })
}

// --- 注册逻辑 ---
const handleRegister = async () => {
  if (!registerFormRef.value) {
    ElMessage.error('表单未加载完成，请稍后再试')
    return
  }

  await registerFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.error('请填写正确的注册信息')
      return
    }

    registerLoading.value = true

    try {
      const userInfo = await registerApi({
        username: registerForm.username,
        password: registerForm.password
      })

      ElMessage.success('注册成功！正在为您登录...')

      // 注册成功后自动登录
      const loginRes = await loginApi(registerForm.username, registerForm.password)
      localStorage.setItem('USER_INFO', JSON.stringify(userInfo))
      userStore.setLoginInfo(loginRes.token, userInfo)

      setupDynamicRoutes(userStore.getUserPermissions)
      userStore.setRoutesAdded(true)

      ElMessage.success('登录成功！')
      router.push('/dashboard')

    } catch (error: any) {
      console.error('注册失败:', error)
      const errorMessage = error?.message || error || '注册失败，请稍后重试'
      ElMessage.error(errorMessage)
    } finally {
      registerLoading.value = false
    }
  })
}
</script>

<style scoped>
:root {
  --el-color-primary: #0052d9;
  --el-fill-color-extra-light: #f7f7f7;
}

/* --- 整体布局与背景 --- */
.login-container {
  background-image: url('../../assets/login-bgi.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  min-height: 100vh;
  width: 100vw;
  position: relative;
  display: flex;
  flex-direction: column;
}

.login-content-wrapper {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  padding: 0 5% 0 50%;
  max-width: 1600px;
  margin: 0 auto;
  width: 100%;
}

.login-header {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  padding: 30px 0;
}

.top-icons .el-icon {
  font-size: 20px;
  color: #fff;
  margin-left: 15px;
  cursor: pointer;
}

.login-card-layout {
  flex-grow: 1;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  padding: 40px 0;
  min-height: calc(100vh - 100px);
}

.login-card {
  width: 100%;
  max-width: 480px;
  background-color: transparent;
  border: none;
  box-shadow: none;
}

.card-inner-wrapper {
  padding: 50px;
  border-radius: 12px;
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  text-align: left;
  position: relative;
  overflow: hidden;
}

/* --- 标签切换头部 --- */
.tab-header {
  display: flex;
  position: relative;
  margin-bottom: 30px;
  border-bottom: 2px solid #f0f0f0;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 12px 0;
  font-size: 16px;
  font-weight: 500;
  color: #909399;
  cursor: pointer;
  transition: color 0.3s ease;
  position: relative;
  z-index: 2;
}

.tab-item.active {
  color: var(--el-color-primary);
  font-weight: 600;
}

.tab-indicator {
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 50%;
  height: 2px;
  background-color: var(--el-color-primary);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

/* --- 表单标题 --- */
.form-title {
  font-size: 20px;
  color: #606266;
  margin-bottom: 5px;
}

.form-subtitle {
  font-size: 32px;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 35px;
}

/* --- 表单容器（滑动效果） --- */
.form-container {
  position: relative;
  width: 100%;
  min-height: 300px;
  overflow: hidden;
}

.form-wrapper {
  position: absolute;
  width: 100%;
  opacity: 0;
  transform: translateX(100%);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
}

.form-wrapper.active {
  position: relative;
  opacity: 1;
  transform: translateX(0);
  pointer-events: auto;
}

.form-wrapper.slide-out {
  transform: translateX(-100%);
}

/* --- 表单样式 --- */
.form-item {
  margin-bottom: 25px;
}

.el-input {
  --el-input-height: 52px;
  --el-input-border-color: #e0e0e0;
  --el-input-hover-border-color: var(--el-color-primary);
  --el-input-focus-border-color: var(--el-color-primary);
  --el-input-bg-color: var(--el-fill-color-extra-light);
  border-radius: 6px;
}

.el-input__wrapper {
  background-color: var(--el-input-bg-color) !important;
  box-shadow: none !important;
  border-radius: 6px !important;
}

.submit-button {
  width: 100%;
  height: 52px;
  font-size: 18px;
  border-radius: 6px;
  background-color: var(--el-color-primary);
  border-color: var(--el-color-primary);
}

/* --- 底部版权 --- */
.copyright {
  position: absolute;
  bottom: 20px;
  width: 100%;
  text-align: center;
  font-size: 12px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}
</style>
