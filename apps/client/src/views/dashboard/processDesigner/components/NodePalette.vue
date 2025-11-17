<script setup lang="ts">
import { defineProps } from 'vue'
import type { LogicFlow } from '@logicflow/core'

const props = defineProps<{
  lf: LogicFlow | null
}>()

// 左侧可拖拽节点清单
const nodes = [
  { type: 'apply-node', text: '申请', color: '#E53935', shape: 'circle' },
  { type: 'approve-node', text: '审批', color: '#4CAF50', shape: 'rect' },
  { type: 'judge-node', text: '判断', color: '#1E88E5', shape: 'diamond' },
  { type: 'result-node', text: '结果', color: '#E53935', shape: 'circle' },
]

function handleMouseDown(nodeType: string) {
  if (!props.lf) return
  // 直接使用 LogicFlow 自带的 dnd 拖拽，避免第三方面板在 Vue 中的挂载问题引发 parentNode 报错
  props.lf.dnd.startDrag({
    type: nodeType,
    text: nodes.find(n => n.type === nodeType)?.text || nodeType,
  })
}
</script>

<template>
  <div class="node-palette" v-if="lf">
    <div
      v-for="item in nodes"
      :key="item.type"
      class="palette-item"
      @mousedown.prevent="handleMouseDown(item.type)"
    >
      <div class="node-shape" :class="item.shape" :style="{ borderColor: item.color }" />
      <div class="node-text">{{ item.text }}</div>
    </div>
  </div>
  <div v-else class="node-palette" />
</template>

<style scoped>
.node-palette {
  width: 120px;
  padding: 10px;
  background-color: #f7f7f7;
  border-right: 1px solid #e0e0e0;
  box-sizing: border-box;
}
.palette-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  cursor: grab;
  user-select: none;
}
.palette-item + .palette-item {
  margin-top: 6px;
}
.node-shape {
  width: 22px;
  height: 22px;
  border: 2px solid;
}
.node-shape.circle {
  border-radius: 100%;
}
.node-shape.rect {
  border-radius: 4px;
}
.node-shape.diamond {
  transform: rotate(45deg);
}
.node-text {
  font-size: 13px;
}
</style>