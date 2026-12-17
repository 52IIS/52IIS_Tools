<script setup lang="ts">
import { onMounted, onUnmounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { VideoPause,VideoPlay,CopyDocument } from '@element-plus/icons-vue'
import { Jh_getTimeStamp,Jh_timeStampToTime,Jh_convertTimeStamp } from '@/utils/time'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { copy } from '@/utils/string'

const { t } = useI18n()

const info = reactive({
  title: t('tools.timetran.title'),
  nowTime: Jh_getTimeStamp(),
  isPlay: true,
  waitTimeStamp: Jh_getTimeStamp(),//待转换的时间戳
  tranTimeStamp: 0, //转换后的时间戳
  waitDate: Jh_timeStampToTime(Jh_getTimeStamp(), '{y}-{m}-{d} {h}:{i}:{s}'),  //待转换时间
  tranDate: '', //转换后时间
  chooseTranStampOption: '0',
  chooseTranDateOption: '0',
  tranOptions: [
    {
      value: '0',
      label: t('tools.timetran.ui.milliseconds')
    },
    {
      value: '1',
      label: t('tools.timetran.ui.seconds')
    }
  ]
})
let timer: any

//开始定时任务
const start = () => {
  if (!timer) {
    timer = setInterval(() => {
      info.nowTime = Jh_getTimeStamp()
    }, 1000)
  }
}

//停止定时任务
const stop = () => {
  clearInterval(timer)
  timer = null
}

//进入
onMounted(() => {
  start()
})

//消亡
onUnmounted(() => {
  stop()
})


const isPlayChange = () => {
  if (info.isPlay == true) {
    info.isPlay = false
    stop()
  } else {
    info.isPlay = true
    start()

  }
}

//时间日期相互转换
const timeTran = (type: string) => {
  if (type == 'toStamp') {
    info.tranTimeStamp = info.chooseTranStampOption == '0' ? Jh_convertTimeStamp(info.waitDate) : Jh_convertTimeStamp(info.waitDate) / 1000
  } else {
    //转换number类型
    if (typeof(info.waitTimeStamp) === 'string') info.waitTimeStamp = parseInt(info.waitTimeStamp as string)
    info.tranDate = Jh_timeStampToTime(info.waitTimeStamp, '{y}-{m}-{d} {h}:{i}:{s}')
  }
}

//复制时间戳
const copyRes = async () => {
  copy('' + info.nowTime)
}

//复制转换后的日期
const copyTranDate = async () => {
  if (info.tranDate) copy(info.tranDate)
}

//复制转换后的时间戳
const copyTranTimeStamp = async () => {
  if (info.tranTimeStamp) copy('' + info.tranTimeStamp)
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3 ml-4">
    <DetailHeader :title="info.title"></DetailHeader>
    <div class="flex flex-col p-4 bg-white rounded-2xl">
      <div class="flex flex-direction">
        <el-text class="mr-2 w-12">{{ t('tools.timetran.ui.now') }}</el-text>
        <el-button class="mr-3" link @click="copyRes()">{{ info.nowTime }} <el-icon class="mr-1 ml-1"><CopyDocument /></el-icon></el-button>
        <el-button v-if="info.isPlay" type="danger" link class="flex items-center" @click="isPlayChange()"><el-icon class="mr-1" size="16"><VideoPlay/></el-icon>{{ t('tools.timetran.ui.stop') }}</el-button>
        <el-button v-else="info.isPlay" type="primary" link class="flex items-center" @click="isPlayChange()"><el-icon class="mr-1" size="16"><VideoPause /></el-icon>{{ t('tools.timetran.ui.start') }}</el-button>
      </div>

      <div class="flex justify-start mt-4 flex-direction">
        <el-text class="mr-2 w-12">{{ t('tools.timetran.ui.timestamp') }}</el-text>
        <el-input v-model="info.waitTimeStamp" class="h-8 mr-2 w-60 max-w-[30%]" :placeholder="t('tools.timetran.ui.msSec')">
        </el-input> 
        <el-button class="mr-2 max-w-[25%]" @click="timeTran('toDate')">{{ t('tools.timetran.ui.convert') }}</el-button>
        <el-input v-model="info.tranDate" class="h-8 w-72 mr-2 max-w-[30%]" :placeholder="t('tools.timetran.ui.beijingTime')">
          <template #append>
            <el-button :icon="CopyDocument" @click="copyTranDate()" :disabled="!info.tranDate" />
          </template>
        </el-input>
      </div>

      <div class="flex justify-start mt-4 flex-direction">
        <el-text class="mr-2 w-12">{{ t('tools.timetran.ui.time') }}</el-text>
        <el-date-picker v-model="info.waitDate" type="datetime" class="h-8 mr-2 w-60 max-w-[30%]" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" /> 
        <el-button class="mr-2 max-w-[25%]" @click="timeTran('toStamp')">{{ t('tools.timetran.ui.convert') }}</el-button>
        <el-input v-model="info.tranTimeStamp" :value="info.tranTimeStamp == 0 ? '' : info.tranTimeStamp" class="h-8 w-72 mr-2 max-w-[30%]" :placeholder="t('tools.timetran.ui.timestampPlaceholder')">
          <template #prepend>
            <el-select v-model="info.chooseTranStampOption" placeholder="Select"  class="trantimestamp-select">
              <el-option
                v-for="item in info.tranOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </template>
          <template #append>
            <el-button :icon="CopyDocument" @click="copyTranTimeStamp()" :disabled="!info.tranTimeStamp" />
          </template>
        </el-input>
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.timetran.ui.description')">
      <el-text>
        {{ t('tools.timetran.desc') }}
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>
.trantimestamp-select{
  @apply w-24
}
</style>