<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { copy, numberToChinese } from '@/utils/string'

const { t } = useI18n()

const info = reactive({
  title: t('tools.numbertochinese.title'),
  content: '',
  tranRes: '',
  unit: '元'
})

const tran = () => {
  info.tranRes = numberToChinese(parseFloat(info.content), info.unit)
}

const clear = () => {
  info.content = ''
  info.tranRes = ''
}

const copyRes = async (resStr: string) => {
  copy(resStr)
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      <div>
        <el-input v-model="info.content" :placeholder="t('tools.numbertochinese.ui.numberPlaceholder')"></el-input>
      </div>

      <div class="mt-3">
        <el-radio-group v-model="info.unit">
          <el-radio value="元">{{ t('tools.numbertochinese.ui.yuan') }}</el-radio>
          <el-radio value="圆">{{ t('tools.numbertochinese.ui.circle') }}</el-radio>
        </el-radio-group>
      </div>

      <div class="mt-4">
        <el-button type="primary" @click="tran">{{ t('tools.numbertochinese.ui.convert') }}</el-button>
        <el-button type="primary" @click="copyRes(info.tranRes)">{{ t('tools.numbertochinese.ui.copyResult') }}</el-button>
        <el-button type="danger" @click="clear">{{ t('tools.numbertochinese.ui.clearContent') }}</el-button>
      </div>

      <div class="p-3 mt-3 mb-3 bg-gray-100 min-h-md">
        <el-input type="textarea" :rows="8" v-model="info.tranRes"></el-input>
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.numbertochinese.ui.description')">
      <el-text>
        {{ t('tools.numbertochinese.desc') }}
      </el-text>
    </ToolDetail>
  </div>
</template>

<style scoped>

</style>
