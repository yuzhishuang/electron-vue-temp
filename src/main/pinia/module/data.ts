import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useDataStore = defineStore('data', () => {
  const mainDataTest = ref<string>('mainDataTest')

  const setMainDataTest = (value: string): void => {
    mainDataTest.value = value
  }

  return {
    mainDataTest,
    setMainDataTest
  }
})
