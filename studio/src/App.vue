<script setup lang="ts">
import { useSimulation } from './simulation'
const device = useSimulation()
</script>

<template>
  <main>
    <h1>PM3 Studio</h1>
    <p>模拟环境 · {{ device.port }} · {{ device.compatibility }}</p>
    <button v-if="device.state === 'offline'" @click="device.connect">连接模拟设备</button>
    <button v-else @click="device.disconnect()">断开</button>
    <p v-for="task in device.tasks" :key="task.id">#{{ task.id }} {{ task.reason }}</p>
  </main>
</template>
