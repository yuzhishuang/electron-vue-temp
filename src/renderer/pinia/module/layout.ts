import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useLayoutStore = defineStore('layout', () => {
  const appSize = ref({ width: 0, height: 0 })

  function updateAppSize(size: { width: number; height: number }): void {
    appSize.value = { ...appSize.value, ...size }
  }

  return {
    appSize,
    updateAppSize
  }
})
