<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'

const { t } = useI18n()

const info = reactive({
  title: "tool name",
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 rounded-2xl bg-white">
      
    </div>

    <!-- desc -->
    <ToolDetail :title="t('common.description')">
      <el-text>
        示例...
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>

</style>