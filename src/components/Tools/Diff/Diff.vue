<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { CodeDiff } from "v-code-diff";

const { t } = useI18n()

const info = reactive({
  title: t('tools.diff.title'),
  leftTxt: t('tools.diff.ui.leftText'),
  rightTxt: t('tools.diff.ui.rightText')
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="">
      <div class="flex justify-between">
        <el-input type="textarea" :rows="16" v-model="info.leftTxt"></el-input>
        <el-input type="textarea" :rows="16" v-model="info.rightTxt" class="ml-3"></el-input>
      </div>
      <code-diff
        :old-string="info.leftTxt"
        :new-string="info.rightTxt"
        output-format="side-by-side"
        theme="dark"
      />
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.diff.ui.description')">
      <el-text>
        {{ t('tools.diff.desc') }}
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>

</style>
