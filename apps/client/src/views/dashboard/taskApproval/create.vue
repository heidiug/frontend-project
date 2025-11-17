<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import type { FormInstance, FormRules, UploadFile, UploadFiles } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../../../stores/modules/user'
import { createNewTask } from '../../../api/task'
import { processTemplateTable } from '../../../database/index'

const userStore = useUserStore()

//如果有草稿，则先获取草稿数据
onMounted(() => {
  if(localStorage.getItem(`task_draft_${userStore.userInfo?.id}_${getTemplateId()}`)) {
    const draftData = JSON.parse(localStorage.getItem(`task_draft_${userStore.userInfo?.id}_${getTemplateId()}`) || '{}')
    basicFormData.value = draftData
  }
})


// 先获取表单数据
// 基础信息表单
const basicFormRef = ref<FormInstance | null>(null)
interface BasicFormModel {
  title: string
  templateName: string
  priority: 'low' | 'medium' | 'high'
  expectedTime: Date | null
  content: string
}
const basicFormData = ref<BasicFormModel>({
  title: '',
  templateName: '',
  priority: 'low',
  expectedTime: null,
  content: '',
})

const basicFormRules:FormRules = ({
  title: [
    { required: true, message: '请输入任务标题', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' },
  ],
  templateId: [
    { required: true, message: '请选择流程模板', trigger: 'change' },
  ],
  priority: [
    { required: true, message: '请选择优先级', trigger: 'change' },
  ],
  expectedTime: [
    { required: true, message: '请选择期望完成时间', trigger: 'change' },
  ],
  content: [
    { required: true, message: '请输入任务内容', trigger: 'blur' },
  ],
})

// 预算与明细
interface BudgetModel {
  name: string
  quantity: number
  price: number
  remark: string
  isDelete: boolean
}
const budgetRows= ref<BudgetModel[]>([{
  name: '办公用品采购',
  quantity: 10,
  price: 100,
  remark: '采购办公用品',
  isDelete: false,
}])

const handleAddRow = () => {
  (budgetRows.value as BudgetModel[]).push({
    name: '',
    quantity: 0,
    price: 0,
    remark: '',
    isDelete: false,
  })
}

const handleDeleteRow = (row: BudgetModel) => {
  (budgetRows.value as BudgetModel[]).splice(budgetRows.value.indexOf(row), 1)
}

// 附件上传
// Element Plus 的 el-upload 组件使用 UploadFile 类型，而不是原生 File 类型
const fileList = ref<UploadFile[]>([])

/**
 * 处理文件变化
 * 原理：Element Plus 的 on-change 事件会传递 UploadFile 对象和文件列表
 * 需要手动更新 fileList.value 以保持响应式
 */
const handleChangeFile = (_file: UploadFile, uploadFiles: UploadFiles) => {
  // 手动更新文件列表，确保响应式更新
  fileList.value = uploadFiles
}

/**
 * 处理文件移除
 */
const handleRemoveFile = (_file: UploadFile) => {
  // Element Plus 会自动处理文件移除
  // 这里可以添加额外的逻辑，比如清理相关资源
}

// 根据表单数据选择的模板获取模板Id
function getTemplateId() {
  const templateName = basicFormData.value.templateName
  const template = processTemplateTable.findByName(templateName)
  return template?.id
}

function getPriority() {
  return basicFormData.value.priority
}

// 保存草稿
function handleSaveDraft() {
  //获取用户Id:
  const userId = userStore.userInfo?.id
  const templateId = getTemplateId()
  const taskData = {
    templateId: templateId??0,
    initiatorId: userId??0,
    title: basicFormData.value.title,
    content: basicFormData.value.content,
    formData: {} as Record<string, any>,
    priority: getPriority(),
    expectedTime: basicFormData.value.expectedTime,
      attachments: fileList.value.map(file => {
        // UploadFile 对象可能有 name 属性，或者需要从 raw 属性中获取 File 对象
        return file.name || (file.raw as File)?.name || ''
      }).filter(name => name !== ''),  // 过滤掉空文件名
  }

  const saveDraftKey = `task_draft_${userId}_${templateId}`
  localStorage.setItem(saveDraftKey, JSON.stringify(taskData))
  ElMessage.success('草稿保存成功')
}


// 获取预计审批节点
const expectedApprovers = ref<string[]>([])
function getExpectedApprovers() {
  const templateId = getTemplateId()
  const template = processTemplateTable.findById(templateId??0)
  console.log(template)
  return template?.nodes.map(node => node.name)
}


// 提交审批
function handleSubmit() {
  const userId = userStore.userInfo?.id
  const templateId = getTemplateId()
  //先检查草稿是否存在
  if(localStorage.getItem(`task_draft_${userId}_${templateId}`)) {
    const draftData = JSON.parse(localStorage.getItem(`task_draft_${userId}_${templateId}`) || '{}')
    //创建新任务
    createNewTask(draftData)
    expectedApprovers.value = getExpectedApprovers()??[]
    ElMessage.success('提交审批成功')
    localStorage.removeItem(`task_draft_${userId}_${templateId}`)
    //提交成功后清空表单数据
    basicFormData.value = {
      title: '',
      templateName: '',
      priority: 'low',
      expectedTime: null,
      content: '',
    }
    budgetRows.value = []
    fileList.value = []
  }
  //如果没有草稿，则直接提交
  else {
    const taskData = {
    templateId: templateId??0,
    initiatorId: userId??0,
    title: basicFormData.value.title,
    content: basicFormData.value.content,
    formData: {} as Record<string, any>,
    priority: getPriority(),
    expectedTime: basicFormData.value.expectedTime,
      attachments: fileList.value.map(file => {
        // UploadFile 对象可能有 name 属性，或者需要从 raw 属性中获取 File 对象
        return file.name || (file.raw as File)?.name || ''
      }).filter(name => name !== ''),  // 过滤掉空文件名
  }
  createNewTask(taskData)
  expectedApprovers.value = getExpectedApprovers()??[]
  ElMessage.success('提交审批成功')
  localStorage.removeItem(`task_draft_${userId}_${templateId}`)
    //提交成功后清空表单数据
    basicFormData.value = {
      title: '',
      templateName: '',
      priority: 'low',
      expectedTime: null,
      content: '',
    }
    budgetRows.value = []
    fileList.value = []
  } 
}
</script>

<template>
  <div class="task-create-page">
    <el-card class="wizard-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="title">新建任务审批</div>
          <el-button text type="primary" @click="$router.back()">返回</el-button>
        </div>
      </template>

      <!-- <el-steps 
      :active="activeStep" 
      finish-status="success" 
      align-center class="wizard-steps">
        <el-step title="填写表单" description="录入基础信息" />
        <el-step title="上传附件" description="补充证明资料" />
        <el-step title="确认提交" description="校验并发送审批" />
      </el-steps> -->

      <!-- 基础表单信息 -->
      <div class="form-section">
        <div class="section-title">1. 基础信息</div>
        <el-form 
        label-width="110px" 
        class="main-form" 
        :model="basicFormData" 
        :rules="basicFormRules" 
        ref="basicFormRef">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="任务标题" prop="title">
                <el-input placeholder="请填写任务标题" clearable v-model="basicFormData.title" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="流程模板" prop="templateId">
                <el-select placeholder="请选择模板" clearable v-model="basicFormData.templateName">
                  <el-option label="采购审批流程" value="采购审批流程" />
                  <el-option label="请假审批流程" value="请假审批流程" />
                  <el-option label="费用报销流程" value="费用报销流程" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="优先级" prop="priority">
                <el-radio-group v-model="basicFormData.priority">
                  <el-radio-button value="high">高</el-radio-button>
                  <el-radio-button value="medium">中</el-radio-button>
                  <el-radio-button value="low">低</el-radio-button>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="期望完成时间" prop="expectedTime">
                <el-date-picker type="datetime" placeholder="选择日期时间" v-model="basicFormData.expectedTime" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="详细说明" prop="content">
            <el-input
              type="textarea"
              :rows="4"
              placeholder="请描述业务背景、审批诉求等信息"
              v-model="basicFormData.content"
            />
          </el-form-item>
        </el-form>
      </div>

      <!-- 预算与明细 -->
      <div class="form-section">
        <div class="section-title">2. 预算与明细</div>
        <el-table border stripe class="detail-table" :data="budgetRows">
          <el-table-column type="index" width="60" label="#" />
          <el-table-column label="品名/项目">
            <template #default="scope">
              <el-input placeholder="请输入品名" v-model="scope.row.name" />
            </template>
          </el-table-column>
          <el-table-column label="数量" width="180">
            <template #default="scope">
              <el-input-number :min="1" v-model="scope.row.quantity" />
            </template>
          </el-table-column>
          <el-table-column label="单价" width="160">
            <template #default="scope">
              <el-input placeholder="￥" v-model="scope.row.price" />
            </template>
          </el-table-column>
          <el-table-column label="备注">
            <template #default="scope">
              <el-input placeholder="补充说明" v-model="scope.row.remark" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button type="danger" link @click="handleDeleteRow(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="table-actions">
          <el-button type="primary" link @click="handleAddRow">新增行</el-button>
          <el-button type="primary" link>从模板导入</el-button>
        </div>
      </div>

      <!-- 附件上传 -->
      <div class="form-section">
        <div class="section-title">3. 附件上传</div>
        <el-upload
          drag
          multiple
          action="#"
          class="upload-area"
          :show-file-list="true"
          :auto-upload="false"
          :on-change="handleChangeFile"
          :on-remove="handleRemoveFile"
          :file-list="fileList"
        >
          <div class="upload-icon">+</div>
          <div class="upload-text">将文件拖拽到此处，或点击上传，支持 PDF / PNG / JPG</div>
        </el-upload>
        <el-alert
          title="请确保上传的资料清晰可读，审批通过后将自动归档到流程中心"
          type="info"
          show-icon
          class="upload-tip"
        />
      </div>

      <div class="form-section">
        <div class="section-title">4. 提交</div>
        <el-card class="summary-card" shadow="hover">
          <div class="summary-row">
            <span class="summary-label">预计审批节点：</span>
            <div class="summary-value">
              <el-tag 
              effect="dark" 
              type="primary" 
              v-for="approver in expectedApprovers" 
              :key="approver">{{ approver }}</el-tag>
            </div>
          </div>
          <div class="summary-row">
            <span class="summary-label">审批耗时预估：</span>
            <span class="summary-value">约 2 ~ 3 个工作日</span>
          </div>
        </el-card>
        <div class="submit-actions">
          <el-button size="large" @click="handleSaveDraft">保存草稿</el-button>
          <el-button size="large" type="primary" @click="handleSubmit">提交审批</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.task-create-page {
  padding:0;
  background: linear-gradient(180deg, rgba(64, 158, 255, 0.1), transparent 260px);
  min-height: calc(100vh - 56px);
}

.wizard-card {
  border: none;
  border-radius: 14px;
  box-shadow: 0 18px 40px rgba(64, 158, 255, 0.12);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2f50;
}

.wizard-steps {
  margin: 12px 0 24px;
}

.form-section {
  margin-bottom: 28px;
}

.section-title {
  font-weight: 600;
  color: #1f2f50;
  margin-bottom: 16px;
}

.main-form {
  background: #f7f9fc;
  border-radius: 12px;
  padding: 18px 20px 4px;
}

.detail-table {
  border-radius: 12px;
  overflow: hidden;
}

.table-actions {
  margin-top: 12px;
  display: flex;
  gap: 12px;
}

.upload-area {
  border: 1px dashed #a0c4ff;
  border-radius: 12px;
  background: #f0f6ff;
  padding: 32px 0;
  text-align: center;
}

.upload-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px dashed #409eff;
  color: #409eff;
  font-size: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.upload-text {
  margin-top: 12px;
  color: #606266;
}

.upload-tip {
  margin-top: 16px;
  border-radius: 10px;
}

.summary-card {
  border-radius: 12px;
  background: #f7f9fc;
}

.summary-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.summary-label {
  font-weight: 500;
  color: #303133;
}

.summary-value {
  display: flex;
  gap: 8px;
  align-items: center;
}

.submit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 20px;
}
</style>
