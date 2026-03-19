import { useDataCommonStore } from './module/data'
import { useUiCommonStore } from './module/ui'

import { pinia } from './pinia'
export const dataCommonStore = useDataCommonStore(pinia)
export const uiCommonStore = useUiCommonStore(pinia)
