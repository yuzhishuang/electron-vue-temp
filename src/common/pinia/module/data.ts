import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useDataCommonStore = defineStore('common.data', () => {
  const baseInfo = ref({ user: 'yzs' })

  function updateBaseInfo(val): void {
    baseInfo.value = { ...baseInfo.value, ...val }
  }

  return {
    baseInfo,
    updateBaseInfo
  }
})
