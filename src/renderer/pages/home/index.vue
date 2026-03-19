<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import Versions from '../../components/Versions.vue'
import Ui from '../../components/ui/Ui.vue'
import { dataCommonStore, uiCommonStore } from '@/common/pinia/index'

const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

const { baseInfo: test } = storeToRefs(dataCommonStore)

async function handleConfirm(): Promise<void> {
  const result = await uiCommonStore.confirm({
    title: '确认操作',
    content: '这是一个弹窗示例，是否确认？'
  })
  console.log('弹窗结果:', result)
}

onMounted(() => {
  setTimeout(() => {
    dataCommonStore.updateBaseInfo({
      test: 'test'
    })
  }, 1000)
})
</script>

<template>
  <img alt="logo" class="logo" src="../../assets/image/electron.svg" />
  <div class="creator">Powered by electron-vite</div>
  <div class="text">{{ test }}</div>
  <p class="tip">Please try pressing <code>F12</code> to open the devTool</p>
  <div class="actions">
    <div class="action">
      <a href="https://electron-vite.org/" target="_blank" rel="noreferrer">Documentation</a>
    </div>
    <div class="action">
      <a target="_blank" rel="noreferrer" @click="ipcHandle">Send IPC --</a>
    </div>
    <div class="action">
      <a @click="handleConfirm">弹窗测试</a>
    </div>
  </div>
  <Versions />
  <Ui />
</template>
