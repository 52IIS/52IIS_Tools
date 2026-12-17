<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { Md5 } from 'ts-md5'
import { copy } from '@/utils/string'

const { t } = useI18n()

const title = computed(() => t('tools.md5.title'))

const info = reactive({
  encryptStr: '',
  encryptUpper32: '',
  encryptLower32: '',
  encryptUpper16: '',
  encryptLower16: '',
  decryptStr: '',
  decryptResult: '',
})

//加密
const encrypt = () => {
  info.encryptLower32 = Md5.hashStr(info.encryptStr)
  info.encryptUpper32 = info.encryptLower32.toUpperCase()
  info.encryptUpper16 = info.encryptUpper32.substring(8, 24)
  info.encryptLower16 = info.encryptLower32.substring(8, 24)
}

//解密
const decrypt = () => {
  // MD5是单向哈希函数，理论上不可逆
  // 这里使用模拟数据进行演示
  // 实际项目中可以调用第三方MD5解密API
  
  // 基础明文-密文映射（只存储小写32位格式）
  const baseDecryptMap: Record<string, string> = {
    'e10adc3949ba59abbe56e057f20f883e': '123456',
    '25d55ad283aa400af464c76d713c07ad': '123456789',
    '098f6bcd4621d373cade4e832627b4f6': 'test',
    '5f4dcc3b5aa765d61d8327deb882cf99': 'password',
    'e99a18c428cb38d5f260853678922e03': 'admin',
    '202cb962ac59075b964b07152d234b70': '123',
    '827ccb0eea8a706c4c34a16891f84e7b': '12345',
    'c33367701511b4f6020ec61ded352059': '1234567890',
    '7b24afc8bc80e548d66c4e7ff72171c5': 'hello',
    '5d41402abc4b2a76b9719d911017c592': 'hello world',
    '6f4922f45568161a8cdf4ad2299f6d23': 'world',
    '349b476696b2319d96c9296903c919e9': 'abc',
    '900150983cd24fb0d6963f7d28e17f72': 'abc123',
    'c4ca4238a0b923820dcc509a6f75849b': '1',
    'c81e728d9d4c2f636f067f89cc14862c': '2',
    'eccbc87e4b5ce2fe28308fd9f2a7baf3': '3',
    'a87ff679a2f3e71d9181a67b7542122c': '4',
    'e4da3b7fbbce2345d7772b0674a318d5': '5',
  }
  
  const input = info.decryptStr.trim()
  
  if (!input) {
    info.decryptResult = ''
    return
  }
  
  let result: string | null = null
  let inputType: string = ''
  
  // 转换为小写进行处理
  const inputLower = input.toLowerCase()
  
  // 检查输入格式
  if (input.length === 32) {
    // 32位格式
    inputType = input === input.toUpperCase() ? t('tools.md5.ui.upper32') : t('tools.md5.ui.lower32')
    
    // 直接匹配32位小写
    if (baseDecryptMap[inputLower]) {
      result = baseDecryptMap[inputLower]
    }
  } else if (input.length === 16) {
    // 16位格式
    inputType = input === input.toUpperCase() ? t('tools.md5.ui.upper16') : t('tools.md5.ui.lower16')
    
    // 尝试匹配16位部分
    for (const [md532, plaintext] of Object.entries(baseDecryptMap)) {
      const md516 = md532.substring(8, 24)
      if (md516 === inputLower) {
        result = plaintext
        break
      }
    }
  } else {
    // 格式不正确
    const lines = [
      `${t('tools.md5.ui.invalidFormat')}\n`,
      `${t('tools.md5.ui.supportedFormats')}：`,
      `1. ${t('tools.md5.ui.formatUpper32')}`,
      `2. ${t('tools.md5.ui.formatLower32')}`,
      `3. ${t('tools.md5.ui.formatUpper16')}`,
      `4. ${t('tools.md5.ui.formatLower16')}`
    ]
    info.decryptResult = lines.join('\n')
    return
  }
  
  // 验证解密结果
  if (result) {
    // 重新加密验证
    const verifyMd5Lower32 = Md5.hashStr(result)
    const verifyMd5Upper32 = verifyMd5Lower32.toUpperCase()
    const verifyMd5Lower16 = verifyMd5Lower32.substring(8, 24)
    const verifyMd5Upper16 = verifyMd5Upper32.substring(8, 24)
    
    // 检查是否与任何一种格式匹配
    const isValid = [verifyMd5Lower32, verifyMd5Upper32, verifyMd5Lower16, verifyMd5Upper16].includes(input)
    
    if (isValid) {
      info.decryptResult = t('tools.md5.ui.decryptVerifySuccess', { result, inputType })
    } else {
      info.decryptResult = t('tools.md5.ui.decryptVerifyFail')
    }
  } else {
    info.decryptResult = t('tools.md5.ui.noMatchFound')
  }
}

//清空输入框
const clear = () => {
  info.encryptStr = ''
}

//清空解密输入框
const clearDecrypt = () => {
  info.decryptStr = ''
  info.decryptResult = ''
}

//copy
const copyRes = async (resStr: string) => {
  copy(resStr)
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="title"></DetailHeader>

    <!-- 加密区域 -->
    <div class="p-4 mb-4 bg-white rounded-2xl">
      <div class="mb-2 text-xl font-bold">{{ t('tools.md5.ui.md5Encrypt') }}</div>
      <div>
        <el-input v-model="info.encryptStr" :rows="5" type="textarea" :placeholder="t('tools.md5.ui.encryptPlaceholder')"></el-input>
      </div>
      
      <div class="mt-4">
        <el-button type="primary" @click="encrypt()" >{{ t('tools.md5.ui.encrypt') }}</el-button>
        <el-button @click="clear()">{{ t('tools.md5.ui.clearInput') }}</el-button>
      </div>

      <div class="w-[30rem]">
        <el-input :value="info.encryptUpper32" class="mt-4" readonly>
          <template #prepend>
            <el-text>{{ t('tools.md5.ui.upper32') }}</el-text>
          </template>
          <template #append>
            <el-button @click="copyRes(info.encryptUpper32)">{{ t('tools.md5.ui.copy') }}</el-button>
          </template>
        </el-input>

        <el-input :value="info.encryptLower32" class="mt-2" readonly>
          <template #prepend>
            <el-text>{{ t('tools.md5.ui.lower32') }}</el-text>
          </template>
          <template #append>
            <el-button @click="copyRes(info.encryptLower32)">{{ t('tools.md5.ui.copy') }}</el-button>
          </template>
        </el-input>

        <el-input :value="info.encryptUpper16" class="mt-2" readonly>
          <template #prepend>
            <el-text>{{ t('tools.md5.ui.upper16') }}</el-text>
          </template>
          <template #append>
            <el-button @click="copyRes(info.encryptUpper16)">{{ t('tools.md5.ui.copy') }}</el-button>
          </template>
        </el-input>

        <el-input :value="info.encryptLower16" class="mt-2" readonly>
          <template #prepend>
            <el-text>{{ t('tools.md5.ui.lower16') }}</el-text>
          </template>
          <template #append>
            <el-button @click="copyRes(info.encryptLower16)">{{ t('tools.md5.ui.copy') }}</el-button>
          </template>
        </el-input>
      </div>
    </div>
    
    <!-- 解密区域 -->
    <div class="p-4 bg-white rounded-2xl">
      <div class="mb-2 text-xl font-bold">{{ t('tools.md5.ui.md5Decrypt') }}</div>
      <div>
        <el-input v-model="info.decryptStr" :rows="3" type="textarea" :placeholder="t('tools.md5.ui.decryptPlaceholder')"></el-input>
      </div>
      
      <div class="mt-4">
        <el-button type="success" @click="decrypt()" >{{ t('tools.md5.ui.decrypt') }}</el-button>
        <el-button @click="clearDecrypt()">{{ t('tools.md5.ui.clearInput') }}</el-button>
      </div>

      <div class="w-[30rem]" v-if="info.decryptResult">
        <el-input :value="info.decryptResult" class="mt-4" readonly type="textarea" :rows="info.decryptResult.includes('\n') ? 5 : 1">
          <template #prepend>
            <el-text>{{ t('tools.md5.ui.decryptResult') }}</el-text>
          </template>
          <template #append>
            <el-button @click="copyRes(info.decryptResult)">{{ t('tools.md5.ui.copy') }}</el-button>
          </template>
        </el-input>
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.md5.ui.description')">
      <el-text>
        {{ t('tools.md5.desc') }}
      </el-text> 
    </ToolDetail>
    
    <ToolDetail :title="t('tools.md5.ui.supportedFormats')">
      <el-text>
        <ul>
          <li>{{ t('tools.md5.ui.formatUpper32') }}</li>
          <li>{{ t('tools.md5.ui.formatLower32') }}</li>
          <li>{{ t('tools.md5.ui.formatUpper16') }}</li>
          <li>{{ t('tools.md5.ui.formatLower16') }}</li>
        </ul>
      </el-text> 
    </ToolDetail>
    
    <ToolDetail :title="t('tools.md5.ui.note')">
      <el-text>
        <ul>
          <li>{{ t('tools.md5.ui.noteItem1') }}</li>
          <li>{{ t('tools.md5.ui.noteItem2') }}</li>
          <li>{{ t('tools.md5.ui.noteItem3') }}</li>
          <li>{{ t('tools.md5.ui.noteItem4') }}</li>
        </ul>
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>

</style>