<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { Codemirror } from "vue-codemirror"
// import { lineNumbers } from '@codemirror/view';

const { t } = useI18n()

const info = reactive({
  title: t('tools.reg.title'),
  // extensions: [lineNumbers()],
  reg: '',
  content: t('tools.reg.content'),
  matchRes: '',
  matchNum: 0,
  isAll: true,
  isCase: false,
  isParseErr: false,
  parseErr: '',
  regList: [
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchPhone',
      reg: '(13\\d|14[579]|15[^4\\D]|17[^49\\D]|18\\d)\\d{8}'
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchUrl',
      reg: '(http|ftp|https):\\\/\\\/[\\w\\-_]+(\\.[\\w\\-_]+)+([\\w\\-\\.,@?^=%&:/~\\+#]*[\\w\\-\\@?^=%&/~\\+#])?'
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchEmail',
      reg: `\\w[-\\w.+]*@([A-Za-z0-9][-A-Za-z0-9]+\\.)+[A-Za-z]{2,14}`
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchChineseChars',
      reg: "[\u4e00-\u9fa5]"
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchDoubleByteChars',
      reg: "[^\x00-\xff]+"
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchIdCard',
      reg: "\\d{17}[0-9Xx]|\\d{15}"
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchInteger',
      reg: "[1-9]\\d*"
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchIp',
      reg: "\\d{0,3}\\.\\d{0,3}\\.\\d{0,3}\\.\\d{0,3}"
    },
    {
      id: 1,
      i18nKey: 'tools.reg.ui.matchDate',
      reg: "(([0-9]{3}[1-9]|[0-9]{2}[1-9][0-9]{1}|[0-9]{1}[1-9][0-9]{2}|[1-9][0-9]{3})-(((0[13578]|1[02])-(0[1-9]|[12][0-9]|3[01]))|((0[469]|11)-(0[1-9]|[12][0-9]|30))|(02-(0[1-9]|[1][0-9]|2[0-8]))))|((([0-9]{2})(0[48]|[2468][048]|[13579][26])|((0[48]|[2468][048]|[3579][26])00))-02-29)"
    },
  ]
})

//使用正则
const useReg = (reg: string) => {
  info.reg = reg
}

const clearOldRes = () => {
  info.matchNum = 0
  info.matchRes = ''
}

//测试匹配(执行匹配)
const execMatch = () => {
  //清除旧结果
  clearOldRes()
  //check
  if (info.reg == '') {
    return
  }
  
  let rule = ''
  //是否全局
  rule = info.isAll === true ? 'g' : ''
  //是否区分大小写
  rule += info.isCase === true ? 'i' : ''

  let pattern = new RegExp(info.reg, rule);
  let matchArr = info.content.match(pattern)
  
  if (info.isAll === true) {
    if (matchArr?.length) {
      info.matchNum = matchArr?.length
      for (let index in matchArr) {
        info.matchRes += matchArr[index] + `\n`
      }
    }
  } else {
    if (matchArr?.[0]) {
      info.matchRes = matchArr[0]
      info.matchNum = 1
    }
  }
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      <div>
        <codemirror
          v-model="info.content"
          placeholder=""
          :style="{ height: '300px' }"
          :autofocus="true"
          :indent-with-tab="true" 
          :tabSize="2"
        />
      </div>

      <div class="mt-4">
        <el-text class="font-bold">{{ t('tools.reg.ui.commonRegex') }}</el-text>
        <ul class="flex flex-wrap">
          <li v-for="(item, index) in info.regList" :key="index">
            <el-button link type="primary" @click="useReg(item.reg)" class="mt-2 mr-2">{{ t(item.i18nKey) }}</el-button>
          </li>
        </ul>
        <div class="flex items-center mt-4">
          <el-input v-model="info.reg" class="mr-2" :placeholder="t('tools.reg.ui.regexPlaceholder')"></el-input>
          
          <div class="mr-2">
            <el-checkbox v-model="info.isAll" :label="t('tools.reg.ui.globalSearch')" size="large"/>
          </div>
          <div class="mr-2">
            <el-checkbox v-model="info.isCase" :label="t('tools.reg.ui.ignoreCase')" size="large" /> 
          </div>

          <el-button type="primary" @click="execMatch">{{ t('tools.reg.ui.testMatch') }}</el-button>
        </div>
      </div>

      <div class="p-3 mt-3 mb-3 bg-gray-100 min-h-md">
        <el-text>{{ t('tools.reg.ui.matchResult', { count: info.matchNum }) }}</el-text>
        <el-input type="textarea" :rows="4" readonly v-model="info.matchRes"></el-input>
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.reg.ui.description')">
      <el-text>
        {{ t('tools.reg.desc') }}
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>
</style>