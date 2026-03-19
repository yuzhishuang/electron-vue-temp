<template>
  <div v-if="visible" class="popup-mask" @click.self="actionCancel">
    <div class="popup-confirm">
      <div v-if="title" class="popup-confirm-title">{{ title }}</div>
      <div v-if="content" class="popup-confirm-content">{{ content }}</div>
      <div class="popup-confirm-footer">
        <button class="popup-btn popup-btn-cancel" @click="actionCancel">{{ cancelText || '取消' }}</button>
        <button class="popup-btn popup-btn-ok" @click="actionOk">{{ okText || '确定' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

defineProps<{
  isShow?: boolean
  title?: string
  content?: string
  okText?: string
  cancelText?: string
}>()

const emit = defineEmits(['cancel', 'ok'])
const visible = ref(false)

onMounted(() => {
  visible.value = true
})

function actionCancel() {
  visible.value = false
  emit('cancel')
}

function actionOk() {
  visible.value = false
  emit('ok')
}
</script>

<style scoped>
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.popup-confirm {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  min-width: 320px;
  max-width: 480px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.popup-confirm-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 12px;
}

.popup-confirm-content {
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
  line-height: 1.6;
}

.popup-confirm-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.popup-btn {
  padding: 6px 20px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.popup-btn-cancel {
  background: #fff;
  color: #606266;
}

.popup-btn-cancel:hover {
  color: #409eff;
  border-color: #c6e2ff;
  background: #ecf5ff;
}

.popup-btn-ok {
  background: #409eff;
  color: #fff;
  border-color: #409eff;
}

.popup-btn-ok:hover {
  background: #66b1ff;
  border-color: #66b1ff;
}
</style>
