<script lang="ts" setup>
import { defineProps } from 'vue'

const props = defineProps<{
  onBack: () => void
  onSave: () => void
}>()
</script>

<template>
  <div class="toolbar">
    <div class="left">
      <el-button round @click="props.onBack">返回</el-button>
    </div>
    <div class="right">
      <el-button type="primary" round @click="props.onSave">保存模板</el-button>
    </div>
  </div>

</template>

<style scoped>
.toolbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: #fff;
  border-bottom: 1px solid #eef0f3;
}
</style>