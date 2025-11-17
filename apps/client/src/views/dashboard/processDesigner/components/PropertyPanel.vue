<script lang="ts" setup>
import { defineProps, computed } from 'vue'

const props = defineProps<{
  visible: boolean
  currentNode: any | null
  roleOptions: string[]
  onClose: () => void
  onChange: (payload: { field: string; value: any }) => void
}>()

const isApproveNode = computed(() => props.currentNode?.type === 'approve-node')
const approveTypes = [
  { label: '顺序(串行)', value: 'sequential' },
  { label: '并行(并发)', value: 'parallel' },
]
</script>

<template>
  <transition name="el-zoom-in-top">
    <div v-if="visible" class="property-panel">
      <div class="header">
        <div>属性面板</div>
        <el-button link @click="props.onClose">收起</el-button>
      </div>

      <div class="content" v-if="currentNode">
        <el-form label-width="96px" class="form">
          <el-form-item label="文案">
            <el-input
              :model-value="currentNode?.text?.value || currentNode?.text"
              @update:modelValue="val => props.onChange({ field: 'text', value: val })"
            />
          </el-form-item>

          <template v-if="isApproveNode">
            <el-form-item label="审批节点类型：">
              <el-select
                placeholder="请选择"
                :model-value="currentNode?.properties?.role || ''"
                @update:modelValue="val => props.onChange({ field: 'role', value: val })"
              >
                <el-option v-for="r in roleOptions" :key="r" :label="r" :value="r" />
              </el-select>
            </el-form-item>

            <el-form-item label="执行方式：">
              <el-select
                placeholder="顺序/并行"
                :model-value="currentNode?.properties?.approvalType || 'sequential'"
                @update:modelValue="val => props.onChange({ field: 'approvalType', value: val })"
              >
                <el-option v-for="op in approveTypes" :key="op.value" :label="op.label" :value="op.value" />
              </el-select>
            </el-form-item>
          </template>
        </el-form>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.property-panel {
  position: fixed;
  left: 140px;
  right: 20px;
  bottom: 18px;
  background: #fff;
  border: 1px solid #eef0f3;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(31,47,80,.08);
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f2f5;
  font-weight: 500;
}
.content {
  padding: 12px;
}
.form :deep(.el-input), .form :deep(.el-select) {
  width: 260px;
}
</style>