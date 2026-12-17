<script setup lang="ts">
import { reactive,ref,onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { escape, unescape } from 'lodash';
import { copy } from '@/utils/string'

const { t } = useI18n()

const info = reactive({
  title: t('tools.htmlentity.title'),
})

const content = ref('')
const cleanContent = ref('')

const parser = (type: string) => {
  if (type == 'toHTML') {
    //转html
    cleanContent.value = unescape(content.value)
  } else {
    //转实体
    cleanContent.value = escape(content.value)
  }
}

//清空输入框
const clear = () => {
  content.value = ''
  cleanContent.value = ''
}


onMounted(() => {
})

</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 rounded-2xl bg-white ">
      <div class="mb-6">
        <el-input v-model="content" :rows="10" type="textarea" :placeholder="t('tools.htmlentity.ui.contentPlaceholder')" @change="parser"></el-input>
        <div class="mt-3">
          <el-button type="primary" @click="parser('toEntity')">{{ t('tools.htmlentity.ui.htmlToEntity') }}</el-button>
          <el-button type="primary" @click="parser('toHTML')">{{ t('tools.htmlentity.ui.entityToHtml') }}</el-button>
          <el-button type="primary" @click="copy(cleanContent)">{{ t('tools.htmlentity.ui.copyResult') }}</el-button>
          <el-button type="primary" @click="clear">{{ t('tools.htmlentity.ui.clear') }}</el-button>
        </div>
      </div>

      <div>
        <el-input v-html="cleanContent" v-model="cleanContent" :rows="10" type="textarea" placeholder="" @change="parser"></el-input>
      </div>


      <!-- desc -->
      <ToolDetail :title="t('tools.htmlentity.ui.description')">
        <el-text>
          {{ t('tools.htmlentity.desc') }}
        </el-text> 
      </ToolDetail>
    </div>
  </div>
</template>

<style scoped>

</style>
