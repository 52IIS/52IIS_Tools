<script setup lang="ts">
import { reactive,ref,onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import {jwtDecode} from 'jwt-decode'

const { t } = useI18n()

const info = reactive({
  title: t('tools.jwt.title'),
  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJ0b29scy5yYW5ibG9ncy5jb20iLCJzdWIiOiJhcnlhIiwiYXVkIjoidGFvcmFuIiwiaWF0IjoxNzE3MDM2MzMzLCJleHAiOjE3MTcwMzY5MzN9.9v_eDdsPnvcY7qZatNnKvN9VEf7t7o72OgwhLS6gy6w',
})

const decodeHeader = ref()
const decodePayload = ref()
const invalidToken = ref(false)

//解析
const parser = () => {
  try {
    decodePayload.value = JSON.stringify(jwtDecode(info.token), null, '\t')
    decodeHeader.value = JSON.stringify(jwtDecode(info.token, {header: true}), null, '\t')
  } catch (e) {

    console.log('Invalid token', e)
    invalidToken.value = true
  }  
}

//清空输入框
const clear = () => {
  info.token = ''
  decodeHeader.value = ''
  decodePayload.value = ''
}

onMounted(() => {
  parser()
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 rounded-2xl bg-white ">
      <div class="mb-6">
        <el-input v-model="info.token" :rows="5" type="textarea" :placeholder="t('tools.jwt.ui.tokenPlaceholder')" @change="parser"></el-input>
        <el-text type="danger" v-if="invalidToken">Invalid token</el-text>
        <div class="mt-3">
          <el-button type="primary" @click="parser">{{ t('tools.jwt.ui.decode') }}</el-button>
          <el-button type="primary" @click="clear">{{ t('tools.jwt.ui.clear') }}</el-button>
        </div>
      </div>

      <!-- header -->
      <div v-if="decodeHeader">
        <div class="mb-3">{{ t('tools.jwt.ui.header') }}</div>
        <el-input
          v-model="decodeHeader"
          type="textarea"
          :autosize="true"
          class="w-full"
        />
      </div>


      <!-- payload -->
      <div v-if="decodePayload">
        <div class="mb-3 mt-3">{{ t('tools.jwt.ui.payload') }}</div>
        <el-input
          v-model="decodePayload"
          type="textarea"
          :autosize="true"
          v-if="decodePayload"
          class="w-full"
        />
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.jwt.ui.description')">
      <el-text>
        {{ t('tools.jwt.desc') }}
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>

</style>
