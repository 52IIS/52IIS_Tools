<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { transferred, copy } from '@/utils/string';
import { ElMessage } from 'element-plus';
import { Codemirror } from "vue-codemirror";
import { json } from '@codemirror/lang-json';
import '@codemirror/search';
import '@codemirror/state';
import '@codemirror/commands';
// import { syntaxTree } from '@codemirror/language';
// import { linter, Diagnostic } from '@codemirror/lint';

// const regexpLinter = linter(view => {
//   let diagnostics: Diagnostic[] = []
//   syntaxTree(view.state).cursor().iterate(node => {
//     if (node.name == "number") diagnostics.push({
//       from: node.from,
//       to: node.to,
//       severity: "warning",
//       message: "Regular expressions are FORBIDDEN",
//       actions: [{
//         name: "Remove",
//         apply(view, from, to) { view.dispatch({changes: {from, to}}) }
//       }]
//     })
//   })
//   return diagnostics
// })

const { t } = useI18n()

const title = computed(() => t('tools.json.title'))

const info = reactive({
  code: JSON.stringify({
    "name": "吾爱IIS",
    "url": "https://www.52iis.com",
    "description": "专为开发者和运维人员打造的在线工具集",
    "features": [
      "JSON格式化与解析",
      "数据编解码转换",
      "实用工具集合",
      "技术博客分享"
    ],
    "tools": [
      "JSON转换工具",
      "二维码生成器",
      "字符编码转换",
      "时间戳转换"
    ]
  }, null, 2),
  extensions: [json()],  //[json(), lineNumbers()],
  isParseErr: false,
  parseErr: ''
})


//格式化json
const formatJson = () => {
  try {
    //初始化错误信息
    info.isParseErr = false;
    info.parseErr = ''
    // 1、JSON.parse：把JSON字符串转换为JSON对象
    // 2、JSON.stringify：把JSON对象 转换为 有缩进的 JSON字符串格式
    info.code = JSON.stringify(JSON.parse(info.code), null, '\t');
  } catch(error) {
    info.isParseErr = true;
    // info.parseErr = (error as Error).message
    info.parseErr = t('tools.json.ui.invalidJson')
  }
}

//压缩
const compress = () => {
  info.code = info.code.replace(/[\r\n\t]/g, "")
}

//转义
const tran = () => {
  info.code = transferred(info.code, "\"")
}

//去转义
const unTransferred = () => {
  info.code = info.code.replace(/[\\]/g, ``)
}

//清空输入框
const clear = () => {
  info.code = ''
}

const copyRes = async () => {
  copy(info.code)
}

// 导出JSON文件
const exportJson = () => {
  if (!info.code) {
    ElMessage.warning(t('tools.json.ui.noExportContent'))
    return
  }
  
  try {
    // 验证JSON格式
    JSON.parse(info.code)
    
    const blob = new Blob([info.code], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'data.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    ElMessage.success(t('tools.json.ui.exportSuccess'))
  } catch (error) {
    ElMessage.error(t('tools.json.ui.invalidJsonExport'))
  }
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      
      <div>
        <!-- 
          tabSize: tab键前进的个数
          style： 自定义样式
          autofocus： 挂载后立即聚焦在编辑器
          indent-with-tab：绑定键盘tab事件
          extensions： 扩展，传数组
          
          @ready="console.log('ready', $event)"
          @change="console.log('change', $event)"
          @focus="console.log('focus', $event)"
          @blur="console.log('blur', $event)"
         -->
        <codemirror
          v-model="info.code"
          :placeholder="t('tools.json.ui.codePlaceholder')"
          :style="{ height: '400px' }"
          :autofocus="true"
          :indent-with-tab="true" 
          :tabSize="2"
          :extensions="info.extensions"
        />
      </div>
      
      <div class="mt-4">
        <el-button type="primary" @click="formatJson">{{ t('tools.json.ui.validateFormat') }}</el-button>
        <el-button type="primary" @click="compress">{{ t('tools.json.ui.compress') }}</el-button>
        <el-button type="primary" @click="tran">{{ t('tools.json.ui.transfer') }}</el-button>
        <el-button type="primary" @click="unTransferred">{{ t('tools.json.ui.unTransfer') }}</el-button>
        <el-button type="success" @click="exportJson">{{ t('tools.json.ui.exportJson') }}</el-button>
        <el-button type="primary" @click="copyRes">{{ t('tools.json.ui.copy') }}</el-button>
        <el-button type="primary" @click="clear">{{ t('tools.json.ui.clear') }}</el-button>
      </div>

      <div class="p-3 mt-3 mb-3 bg-red-100 min-h-md" v-show="info.isParseErr">
        <el-text type="danger">{{ info.parseErr }}</el-text>
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.json.ui.description')">
      <el-text>
        {{ t('tools.json.desc') }}
      </el-text> 
    </ToolDetail>
  </div>
</template>

<style scoped>
</style>