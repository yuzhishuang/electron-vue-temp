import { useDataStore } from './module/data'

import { pinia } from '@/common/pinia/pinia'

export const dataStore = useDataStore(pinia)
