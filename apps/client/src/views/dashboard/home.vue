<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { userTable, taskTable, processTemplateTable, approvalRecordTable } from '../../database/index'

const router = useRouter()
const me = ref(userTable.getAll()[0])

// KPI
const activeTemplateCount = computed(() => processTemplateTable.getActiveTemplates().length)
const processingTaskCount = computed(() => taskTable.getAll().filter(t => t.status === 'processing' || t.status === 'pending').length)
const finishedTasks = computed(() => taskTable.getAll().filter(t => t.status === 'finished'))
const passRate = computed(() => {
  const total = finishedTasks.value.length || 1
  const pass = finishedTasks.value.filter(t => t.result === 'approved').length
  return Math.round((pass / total) * 100)
})
const avgDuration = computed(() => {
  const list = finishedTasks.value.filter(t => t.finishedAt && t.createdAt)
  if (!list.length) return '-'
  const avgMs = Math.floor(list.reduce((s, t) => s + (t.finishedAt! - t.createdAt!), 0) / list.length)
  const h = Math.round(avgMs / 360000) / 10
  return `${h}h`
})

// 待我审批
const myTodo = computed(() => {
  const uid = me.value?.id
  return taskTable.getAll()
    .filter(t => t.approvers?.includes(uid as number))
    .filter(t => t.status === 'pending')
    .slice(0, 6)
})

// 我发起的
const myCreated = computed(() => {
  const uid = me.value?.id
  return taskTable.getAll()
    .filter(t => (t as any).initiatorId === uid)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 6)
})

// 常用模板（按最近使用/创建时间排序）
const hotTemplates = computed(() => {
  const all = processTemplateTable.getAll()
  return [...all].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 6)
})

function goCreate() {
  router.push('/taskApproval/create')
}
function goDesigner() {
  router.push('/processdesigner')
}
function goMyTasks() {
  router.push('/profile/tasks')
}
function goTemplates() {
  router.push('/flowlist')
}
</script>

<template>
  <div class="home">
    <el-card shadow="never" class="welcome">
      <div class="row">
        <div class="left">
          <div class="title">你好，{{ me?.name || me?.username }} 👋</div>
          <div class="sub">欢迎使用企业流程平台，开始你的今日工作吧</div>
          <div class="actions">
            <el-button type="primary" @click="goCreate">发起审批</el-button>
            <el-button @click="goMyTasks">我的任务</el-button>
            <el-button @click="goDesigner">创建流程模板</el-button>
            <el-button @click="goTemplates">模板库</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <div class="kpi">
      <el-card shadow="never"><div class="k">启用模板</div><div class="v">{{ activeTemplateCount }}</div></el-card>
      <el-card shadow="never"><div class="k">在办任务</div><div class="v">{{ processingTaskCount }}</div></el-card>
      <el-card shadow="never"><div class="k">平均耗时</div><div class="v">{{ avgDuration }}</div></el-card>
      <el-card shadow="never"><div class="k">通过率</div><div class="v">{{ passRate }}%</div></el-card>
    </div>

    <div class="grid">
      <el-card shadow="never">
        <template #header>待我审批</template>
        <el-empty v-if="!myTodo.length" description="暂无待办" />
        <el-timeline v-else>
          <el-timeline-item v-for="t in myTodo" :key="t.id" :timestamp="new Date(t.createdAt||Date.now()).toLocaleString()">
            {{ t.title || ('任务#'+t.id) }} - {{ t.status }}
          </el-timeline-item>
        </el-timeline>
      </el-card>
      <el-card shadow="never">
        <template #header>我发起的</template>
        <el-empty v-if="!myCreated.length" description="暂无数据" />
        <el-table v-else :data="myCreated" size="small">
          <el-table-column prop="id" label="#" width="60" />
          <el-table-column prop="title" label="标题" />
          <el-table-column prop="status" label="状态" width="100" />
          <el-table-column prop="createdAt" label="创建时间" width="180">
            <template #default="s">{{ new Date(s.row.createdAt).toLocaleString() }}</template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-card shadow="never">
      <template #header>常用模板</template>
      <el-empty v-if="!hotTemplates.length" description="暂无模板" />
      <el-space wrap size="small" v-else>
        <el-tag v-for="tp in hotTemplates" :key="tp.id" @click="router.push({path:'/processdesigner', query:{id: tp.id}})" style="cursor:pointer" type="info">
          {{ tp.name }}
        </el-tag>
      </el-space>
    </el-card>
  </div>
</template>

<style scoped>
.home{ display:flex; flex-direction:column; gap:16px; }
.welcome .title{ font-size:20px; font-weight:600; }
.welcome .sub{ color:#666; margin-top:4px; }
.welcome .actions{ margin-top:12px; display:flex; gap:8px; flex-wrap:wrap; }
.kpi{ display:grid; grid-template-columns: repeat(4,1fr); gap:12px; }
.k{ color:#999; font-size:12px; }
.v{ font-size:22px; font-weight:700; margin-top:6px; }
.grid{ display:grid; grid-template-columns: 1fr 1fr; gap:16px; }
@media (max-width: 1024px){
  .kpi{ grid-template-columns: repeat(2,1fr); }
  .grid{ grid-template-columns: 1fr; }
}
</style>


