<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToolsStore } from '@/store/modules/tools'
import { isIp } from '@/utils/verify'
import { ElMessage } from 'element-plus'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import { ipProviders } from '@/api/ip'

const { t } = useI18n()

const info = reactive({
  title: t('tools.ip.title'),
})

//store
const toolsStore = useToolsStore()
const params = reactive({
  ip: '',
})

// 数据源选择
const selectedSource = ref('ipinfo') // 默认使用IPinfo.io
const dataSources = ipProviders
//查询
const loading = ref(false)

// 获取用户的公网IP地址
const getPublicIp = async () => {
  try {
    const response = await fetch('https://api.ipify.org?format=json')
    if (response.ok) {
      const data = await response.json()
      params.ip = data.ip
    }
  } catch (error) {
    console.log('获取公网IP失败:', error)
  }
}
const search = async (type: string) => {
  try {
    //通过点击获取ip信息
    if (type == 'click') {
      //验证是否ip地址
      if (!isIp(params.ip)) {
        ElMessage({
          message: t('tools.ip.ui.invalidIp'),
          type: "warning",
          duration: 1500
        })
        return
      }
    }
    // 显示加载状态
    loading.value = true
    //获取信息
    await toolsStore.getIp(params, selectedSource.value)
    ElMessage({
      message: t('tools.ip.ui.querySuccess'),
      type: "success",
      duration: 1500
    })
  } catch (error: any) {
    console.log(error)
    ElMessage({
      message: error.message || t('tools.ip.ui.queryFailed'),
      type: "error",
      duration: 1500
    })
  } finally {
    // 隐藏加载状态
    loading.value = false
  }
}

onMounted(async () => {
  await getPublicIp()
  search('')
})
</script>

<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      <div class="flex flex-col gap-3 items-start mb-4 md:flex-row md:items-center">
        <div class="w-full md:w-60">
          <el-input v-model="params.ip" :placeholder="t('tools.ip.ui.enterIpAddress')" size="large"></el-input>
        </div>
        <div class="w-full md:w-48">
          <el-select v-model="selectedSource" :placeholder="t('tools.ip.ui.selectDataSource')" size="large" style="width: 100%">
            <el-option
              v-for="item in dataSources"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </div>
        <div class="w-full md:w-auto">
          <el-button type="primary" @click="search('click')" :loading="loading" size="large">{{ t('tools.ip.ui.query') }}</el-button>
        </div>
      </div>
      <div class="bg-gray-100 rounded-2xl overflow-hidden">
        <div class="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
          <h3 class="text-xl font-bold">{{ t('tools.ip.ui.yourIpInfo') }}</h3>
        </div>
        <div class="p-4 space-y-3">
          <div class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.dataSource') }}:</div>
            <div class="flex-1 text-gray-900">{{ dataSources.find(item => item.value === selectedSource)?.label || t('tools.ip.ui.unknown') }}</div>
          </div>
          <div class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.ipAddress') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.ip || t('tools.ip.ui.unknown') }}</div>
          </div>
          <div class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.location') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.pos || t('tools.ip.ui.unknown') }}</div>
          </div>
          <div class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.isp') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.isp || t('tools.ip.ui.unknown') }}</div>
          </div>
          <div v-if="toolsStore.ipData.city" class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.city') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.city }}</div>
          </div>
          <div v-if="toolsStore.ipData.region" class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.region') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.region }}</div>
          </div>
          <div v-if="toolsStore.ipData.country" class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.country') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.country }}</div>
          </div>
          <div v-if="toolsStore.ipData.timezone" class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.timezone') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.timezone }}</div>
          </div>
          <div v-if="toolsStore.ipData.asn" class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.asn') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.asn }}</div>
          </div>
          <div v-if="toolsStore.ipData.organization" class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.organization') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.organization }}</div>
          </div>
          <div v-if="toolsStore.ipData.latitude && toolsStore.ipData.longitude" class="bg-white rounded-lg p-3 flex items-center">
            <div class="w-24 font-medium text-gray-700">{{ t('tools.ip.ui.coordinates') }}:</div>
            <div class="flex-1 text-gray-900">{{ toolsStore.ipData.latitude }}, {{ toolsStore.ipData.longitude }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>