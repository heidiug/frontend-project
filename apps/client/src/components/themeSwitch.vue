<template>
    <div>
      <el-color-picker
        v-model="color"
        :predefine="presetColors"
        @change="updateColor"
        />
      <el-switch
        :model-value="isDark"
        @change="toggleDark"
        inline-prompt
        active-text="暗"
        inactive-text="明"
        />
    </div>
  </template>
  <script setup lang="ts">
    import { storeToRefs } from 'pinia'
    import { useSettingsStore } from '../stores/index'
    import { ref } from 'vue'
    const store = useSettingsStore()
    const { themeConfig } = storeToRefs(store)
    const color = ref(themeConfig.value.primary)
    const isDark = ref(themeConfig.value.isDark)
    // 切换暗黑模式
    const toggleDark = () => {
      store.updateTheme({
        isDark: !themeConfig.value.isDark
      })
    }
    // 更新主题色
    const updateColor = (val: string) => {
      store.updateTheme({ primary: val })
      document.documentElement.style.setProperty('--el-color-primary', val)
    }
    const presetColors = [
      '#409EFF', '#67C23A', '#E6A23C',
      '#F56C6C', '#909399', '#722ED1'
    ]
  </script>