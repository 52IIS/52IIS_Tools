<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { copy } from '@/utils/string';
import { Codemirror } from "vue-codemirror";
import '@codemirror/search';
import '@codemirror/state';
import '@codemirror/commands';
import * as prettier from "prettier/standalone";
import * as parserBabel from 'prettier/parser-babel';
import prettierPluginEstree from "prettier/plugins/estree";
import { ElMessage } from 'element-plus'
import { minify } from "terser"

const { t } = useI18n()

const info = reactive({
  code: '',
  isParseErr: false,
  parseErr: '',
})

const title = computed(() => t('tools.jsforamt.title'))

interface Error {
    name: string;
    message: string;
    stack?: string;
}


//格式化
const formatCode = async () => {
  try {
    info.code = await prettier.format(info.code, { parser: "babel", plugins: [parserBabel, prettierPluginEstree]})
  } catch (error) {
    ElMessage({
      showClose: true,
      message: t('tools.jsforamt.ui.invalidCode'),
      type: 'error',
    })
  }
}

//混淆压缩
const confuseCompress = async () => {
  try {
    let res = await minify(info.code, {
      mangle: {
        toplevel: true,
      }
    })
    info.code = res.code != undefined ? res.code : info.code
  } catch(error) {
    ElMessage({
      showClose: true,
      message: t('tools.jsforamt.ui.invalidCode') + ': ' + (error as Error).message,
      type: 'error',
    })
  }
}

//清空输入框
const clear = () => {
  info.code = ''
}

const copyRes = async () => {
  copy(info.code)
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      
      <div>
        <codemirror
          v-model="info.code"
          :placeholder="t('tools.jsforamt.ui.codePlaceholder')"
          :style="{ height: '400px' }"
          :autofocus="true"
          :indent-with-tab="true" 
          :tabSize="2"
        />
      </div>
      
      <div class="mt-4">
        <el-button type="primary" @click="formatCode">{{ t('tools.jsforamt.ui.format') }}</el-button>
        <el-button type="primary" @click="confuseCompress">{{ t('tools.jsforamt.ui.compressObfuscate') }}</el-button>
        <el-button type="primary" @click="copyRes">{{ t('tools.jsforamt.ui.copy') }}</el-button>
        <el-button type="primary" @click="clear">{{ t('tools.jsforamt.ui.clear') }}</el-button>
      </div>

      <div class="p-3 mt-3 mb-3 bg-red-100 min-h-md" v-show="info.isParseErr">
        <el-text type="danger">{{ info.parseErr }}</el-text>
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.jsforamt.ui.description')">
      <el-text>
        {{ t('tools.jsforamt.desc') }}
      </el-text> 
    </ToolDetail>
  </div>
</template>

<style scoped>
</style>
