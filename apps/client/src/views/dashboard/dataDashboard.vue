<script setup lang="ts">
import ApprovalRateChart from '../charts/ApprovalRateChart.vue'
import ProcessDurationPie from '../charts/ProcessDurationPie.vue'
import UserTaskHeatMap from '../charts/UserTaskHeatMap.vue'
</script>

<template>
  <div class="dashboard">
    <div class="grid">
      <el-card shadow="never">
        <ApprovalRateChart />
      </el-card>
      <el-card shadow="never">
        <ProcessDurationPie />
      </el-card>
    </div>
    <el-card shadow="never" class="wide">
      <UserTaskHeatMap />
    </el-card>
  </div>

</template>

<style scoped>
.dashboard{
  display:flex;
  flex-direction:column;
  gap:16px;
}
.grid{
  display:grid;
  grid-template-columns: 1fr 1fr;
  gap:16px;
}
.wide{
  width:100%;
}
</style>