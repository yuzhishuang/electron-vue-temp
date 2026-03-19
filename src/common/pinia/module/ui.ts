import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import type {
  IUiParam,
  IUiParamType,
  IUiResult,
  ICallback,
  IConfirmParams
} from '@/common/util/types'

let uiCount = 0

function getUuid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useUiCommonStore = defineStore('common.ui', () => {
  const paramsMap = ref<Record<string, IUiParam>>({})
  const resultMap = ref<Record<string, IUiResult>>({})
  const callbackMap = {} as Record<string, ICallback>

  const paramList = computed(() => {
    return Object.values(paramsMap.value)
      .filter((item) => item.params && !item.isDestroyed)
      .sort((a, b) => a.index - b.index)
  })

  watch(resultMap, (map) => {
    const keys = Object.keys(map)
    keys.forEach((key) => {
      const callback = callbackMap[key]
      if (!callback) return
      callback(map[key])
      delete callbackMap[key]
      const params = paramsMap.value[key]
      if (params) {
        setTimeout(() => {
          paramsMap.value = { ...paramsMap.value, [key]: { ...params, isDestroyed: true } }
        }, 250)
      }
      delete resultMap.value[key]
      resultMap.value = { ...resultMap.value }
    })
  })

  function addParam<T = unknown>(config: {
    type: IUiParamType
    params: IConfirmParams
  }): Promise<IUiResult & { value: T }> {
    const { type, params } = config
    const id = getUuid()
    const newItem: IUiParam = { id, type, params, isDestroyed: false, index: uiCount++ }
    paramsMap.value = { ...paramsMap.value, [id]: newItem }
    return new Promise<IUiResult & { value: T }>((resolve) => {
      callbackMap[id] = resolve as ICallback
    })
  }

  function updateResult(id: string, data: IUiResult): void {
    resultMap.value = { ...resultMap.value, [id]: data }
  }

  const confirm = (params: IConfirmParams): Promise<IUiResult> =>
    addParam({ type: 'confirm', params })

  return {
    paramList,
    updateResult,
    confirm
  }
})
