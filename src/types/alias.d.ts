declare module '@common/pinia' {
  import type { Ref } from 'vue'
  export const dataCommonStore: {
    baseInfo: Ref<Record<string, unknown>>
    updateBaseInfo: (val: Record<string, unknown>) => void
  }
}
