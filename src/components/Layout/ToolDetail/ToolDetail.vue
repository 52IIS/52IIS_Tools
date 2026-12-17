<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  title: {
    type: String,
    default: ''
  }
})

const displayTitle = computed(() => props.title || t('common.description'))
</script>

<template>
  <!-- desc -->
  <div class="mt-3 rounded-2xl bg-white p-4">
    <el-divider content-position="left">{{ displayTitle }}</el-divider>
    <div class="m-4">
      <slot></slot>
    </div> 
  </div>
</template>

<style scoped>

</style>