<!-- 流程图的初始化、模板加载、节点属性编辑、模板保存以及生命周期管理 -->
<script setup lang="ts">
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useLogicFlow } from './composables/useLogicFlow'
import NodePalette from './components/NodePalette.vue'
import Toolbar from './components/Toolbar.vue'
import PropertyPanel from './components/PropertyPanel.vue'
import { processTemplateTable } from '../../../database/index'

const router = useRouter()
const route = useRoute()

// 画布容器
const flowContainerRef = ref<HTMLElement | null>(null)

// 从 composable 中获取
const { 
  lf, 
  initLogicFlow,
  dispose,
  renderFromTemplate,
  currentNode,
  showProperty,
  roleOptions,
  updateCurrentNode,
  saveAsTemplate
} = useLogicFlow()

// 保存模板表单
const saveDialogVisible = ref(false)
const form = ref({
  name: '',
  category: '',
  description: '',
})
const openSave = () => {
  saveDialogVisible.value = true
}
const confirmSave = () => {
  saveAsTemplate({
    name: form.value.name,
    category: form.value.category,
    description: form.value.description,
  })
  saveDialogVisible.value = false
  router.push('/flowlist').catch(() => {})
}

onMounted(async () => {
  // 确保 DOM 已经挂载
  await nextTick()
  if (flowContainerRef.value) {
    await initLogicFlow(flowContainerRef.value)
  } else {
    console.error('LogicFlow 画布容器未找到！')
    return
  }

  // 如果有 id，从模板渲染
  const id = Number(route.query.id)
  if (id) {
    const tpl = processTemplateTable.findById(id)
    if (tpl) {
      await renderFromTemplate(tpl)
    }
  }
})

const handleBack = () => router.back()
const handleSave = () => {
  openSave()
}
const handleClosePanel = () => {
  // 关闭属性面板
  // showProperty 是 ref
  (showProperty as any).value = false
}

onBeforeUnmount(() => {
  dispose()
})
</script>

<template>
  <div class="designer-root">
    <Toolbar :onBack="handleBack" :onSave="handleSave" />
    <div class="designer-container">
      <NodePalette :lf="lf" />
      <div id="flow-canvas" ref="flowContainerRef"></div>
    </div>

    <PropertyPanel
      :visible="showProperty"
      :currentNode="currentNode"
      :roleOptions="roleOptions"
      :onClose="handleClosePanel"
      :onChange="updateCurrentNode"
    />
  </div>

  <!-- 保存模板弹窗 -->
  <el-dialog v-model="saveDialogVisible" title="保存模板" width="520px">
    <el-form label-width="96px">
      <el-form-item label="模板名称">
        <el-input v-model="form.name" placeholder="请输入模板名称" />
      </el-form-item>
      <el-form-item label="模板类型">
        <el-input v-model="form.category" placeholder="如：采购、权限、请假" />
      </el-form-item>
      <el-form-item label="模板描述">
        <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="saveDialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="confirmSave">保 存</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.designer-root {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.designer-container {
  display: flex; 
  width: 100%;
  flex: 1;
  min-height: 0;
}
#flow-canvas {
  flex: 1; 
  height: 100%;
}
</style>