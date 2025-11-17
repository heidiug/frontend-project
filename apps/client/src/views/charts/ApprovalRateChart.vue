<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import * as echarts from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { processTemplateTable, taskTable } from '../../database/index'

echarts.use([BarChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer])

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

function buildSeries() {
  const templates = processTemplateTable.getAll()
  const labels = templates.map(t => t.name)
  const passData: number[] = []
  const rejectData: number[] = []
  const allTasks = taskTable.getAll()
  for (const t of templates) {
    const tasks = allTasks.filter(x => x.processTemplateId === t.id)
    const pass = tasks.filter(x => x.status === 'approved').length
    const reject = tasks.filter(x => x.status === 'rejected').length
    passData.push(pass)
    rejectData.push(reject)
  }
  return { labels, passData, rejectData }
}

function render() {
  if (!chartRef.value) return
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  const { labels, passData, rejectData } = buildSeries()
  chart.setOption({
    title: { text: '审批通过率', left: 'center', top: 5 },
    tooltip: { trigger: 'axis' },
    legend: { data: ['通过', '驳回'], top: 28 },
    grid: { left: 30, right: 20, bottom: 40, top: 70 },
    xAxis: { type: 'category', data: labels, axisLabel: { interval: 0, rotate: 20 } },
    yAxis: { type: 'value' },
    series: [
      { type: 'bar', name: '通过', data: passData, itemStyle: { color: '#67C23A' } },
      { type: 'bar', name: '驳回', data: rejectData, itemStyle: { color: '#F56C6C' } },
    ]
  })
}

onMounted(() => {
  render()
  window.addEventListener('resize', handleResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
  chart = null
})

function handleResize() {
  chart?.resize()
}
</script>

<template>
  <div ref="chartRef" style="width:100%;height:320px;"></div>
</template>

<style scoped>
</style>


