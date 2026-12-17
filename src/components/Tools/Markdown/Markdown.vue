<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'

const { t } = useI18n()

const info = reactive({
  title: t('tools.markdown.title'),
  content: '',
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="">
      <v-md-editor v-model="info.content" height="500px"></v-md-editor>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.markdown.ui.description')">
      <el-text>
        {{ t('tools.markdown.desc') }}
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>

</style>
