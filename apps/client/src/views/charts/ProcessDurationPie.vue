<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import * as echarts from 'echarts/core'
import { PieChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { taskTable } from '../../database/index'

echarts.use([PieChart, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer])

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

function bucket(ms: number) {
  const h = ms / 3600000
  if (h < 1) return '<1h'
  if (h < 4) return '1-4h'
  if (h < 24) return '4-24h'
  if (h < 72) return '1-3d'
  return '3d+'
}

function buildData() {
  // 认为 approved/rejected/cancelled 为已结束，用 updatedAt - createdAt 近似耗时
  const finished = new Set(['approved','rejected','cancelled'])
  const tasks = taskTable.getAll().filter((t: any) => finished.has(t.status) && t.createdAt && t.updatedAt)
  const map = new Map<string, number>()
  for (const t of tasks) {
    const dur = Math.max(0, (t.updatedAt as number) - (t.createdAt as number))
    const k = bucket(dur)
    map.set(k, (map.get(k) || 0) + 1)
  }
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
}

function render() {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value)
  chart.setOption({
    title: { text: '流程耗时分布', left: 'center' },
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: ['35%','65%'],
      avoidLabelOverlap: true,
      data: buildData()
    }]
  })
}

onMounted(() => {
  render()
  window.addEventListener('resize', () => chart?.resize())
})
onBeforeUnmount(() => {
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div ref="chartRef" style="width:100%;height:320px;"></div>
</template>

<style scoped>
</style>


