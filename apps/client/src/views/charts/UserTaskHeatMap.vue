<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import * as echarts from 'echarts/core'
import { HeatmapChart } from 'echarts/charts'
import { GridComponent, VisualMapComponent, TooltipComponent, TitleComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { taskTable, userTable } from '../../database/index'

echarts.use([HeatmapChart, GridComponent, VisualMapComponent, TooltipComponent, TitleComponent, CanvasRenderer])

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

function buildData() {
  const users = userTable.getAll()
  const userIndex = new Map(users.map((u, i) => [u.id, i]))
  const data: number[][] = []
  const tasks = taskTable.getAll()
  for (const t of tasks) {
    const uid = (t as any).initiatorId
    if (!uid || !userIndex.has(uid) || !t.createdAt) continue
    const day = new Date(t.createdAt).getDay() // 0-6
    data.push([userIndex.get(uid)!, day, 1])
  }
  const matrix: number[][] = Array.from({ length: users.length }, () => Array(7).fill(0))
  for (const [uIdx, d, c] of data) {
    matrix[uIdx][d] += c
  }
  const seriesData: [number, number, number][] = []
  matrix.forEach((row, i) => row.forEach((v, j) => seriesData.push([j, i, v])))
  return { users: users.map(u => u.name || u.username), seriesData }
}

function render() {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value)
  const { users, seriesData } = buildData()
  chart.setOption({
    title: { text: '用户任务活跃热力', left: 'center' },
    tooltip: { position: 'top' },
    grid: { height: '70%', top: 60 },
    xAxis: { type: 'category', data: ['日','一','二','三','四','五','六'] },
    yAxis: { type: 'category', data: users },
    visualMap: {
      min: 0, max: Math.max(1, Math.max(...seriesData.map(d => d[2]))),
      orient: 'horizontal', left: 'center', bottom: 10
    },
    series: [{
      type: 'heatmap',
      data: seriesData,
      label: { show: false },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.4)' } }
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
  <div ref="chartRef" style="width:100%;height:360px;"></div>
</template>

<style scoped>
</style>


