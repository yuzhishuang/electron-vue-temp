<template>
  <div class="ui-box">
    <Item v-for="item in items" :key="item.id" :param="item" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { uiCommonStore } from '@/common/pinia'
import Item from './Item.vue'

const items = computed(() => uiCommonStore.paramList)
</script>
