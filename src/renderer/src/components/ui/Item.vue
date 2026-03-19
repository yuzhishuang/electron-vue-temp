<template>
  <component :is="component" v-if="component" v-bind="param.params" :is-show="true" @cancel="actionCancel" @ok="actionOk" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { IUiParam } from '@/common/util/types'
import { uiCommonStore } from '@/common/pinia'
import PopupConfirm from '../popup/PopupConfirm.vue'

const props = defineProps<{ param: IUiParam }>()

const componentMap = {
  confirm: PopupConfirm
}

const component = computed(() => componentMap[props.param.type])

function actionCancel() {
  uiCommonStore.updateResult(props.param.id, { ok: false })
}

function actionOk(value: any) {
  uiCommonStore.updateResult(props.param.id, { ok: true, value })
}
</script>
