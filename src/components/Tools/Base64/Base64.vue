<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { copy } from '@/utils/string'

const { t } = useI18n()

const title = computed(() => t('tools.base64.title'))

const info = reactive({
} as { title?: string })

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_FORMATS = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp']

const uploadRef = ref()
const fileList = ref()
const imagePreviewUrl = ref('')
const base64Result = ref('')
const base64Input = ref('')
const imageFromBase64 = ref('')
const errorMsg = ref('')
const activeTab = ref('imageToBase64')

const handleFileChange = (uploadFile: any) => {
  const file = uploadFile.raw
  if (!file) return

  if (!ALLOWED_FORMATS.includes(file.type)) {
    ElMessage({
      message: t('tools.base64.ui.unsupportedFormat'),
      type: 'error',
      duration: 2000
    })
    return
  }

  if (file.size > MAX_FILE_SIZE) {
    ElMessage({
      message: t('tools.base64.ui.fileTooLarge'),
      type: 'error',
      duration: 2000
    })
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    const result = e.target?.result as string
    base64Result.value = result
    imagePreviewUrl.value = result
    errorMsg.value = ''
  }
  reader.onerror = () => {
    ElMessage({
      message: t('tools.base64.ui.readError'),
      type: 'error',
      duration: 2000
    })
  }
  reader.readAsDataURL(file)
}

const convertBase64ToImage = () => {
  errorMsg.value = ''
  imageFromBase64.value = ''
  
  const base64Str = base64Input.value.trim()
  
  if (!base64Str) {
    ElMessage({
      message: t('tools.base64.ui.pleaseEnterBase64'),
      type: 'warning',
      duration: 2000
    })
    return
  }

  try {
    if (base64Str.startsWith('data:image/')) {
      imageFromBase64.value = base64Str
    } else {
      const formattedBase64 = `data:image/png;base64,${base64Str}`
      imageFromBase64.value = formattedBase64
    }
  } catch (error) {
    errorMsg.value = t('tools.base64.ui.base64FormatErrorDetail')
    ElMessage({
      message: t('tools.base64.ui.base64FormatError'),
      type: 'error',
      duration: 2000
    })
  }
}

const copyBase64 = () => {
  if (!base64Result.value) {
    ElMessage({
      message: t('tools.base64.ui.noBase64ToCopy'),
      type: 'warning',
      duration: 2000
    })
    return
  }
  copy(base64Result.value)
}

const downloadImage = (dataUrl: string, filename: string = 'image.png') => {
  if (!dataUrl) {
    ElMessage({
      message: t('tools.base64.ui.noImageToDownload'),
      type: 'warning',
      duration: 2000
    })
    return
  }

  try {
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    ElMessage({
      message: t('tools.base64.ui.downloadSuccess'),
      type: 'success',
      duration: 1500
    })
  } catch (error) {
    ElMessage({
      message: t('tools.base64.ui.downloadFail'),
      type: 'error',
      duration: 2000
    })
  }
}

const downloadConvertedImage = () => {
  if (!imageFromBase64.value) {
    ElMessage({
      message: t('tools.base64.ui.convertFirst'),
      type: 'warning',
      duration: 2000
    })
    return
  }

  const mimeType = imageFromBase64.value.match(/^data:(image\/[a-zA-Z]+);base64,/)?.[1] || 'image/png'
  const ext = mimeType.split('/')[1] || 'png'
  const filename = `converted-image.${ext}`
  downloadImage(imageFromBase64.value, filename)
}

const clearImageToBase64 = () => {
  base64Result.value = ''
  imagePreviewUrl.value = ''
  errorMsg.value = ''
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
}

const clearBase64ToImage = () => {
  base64Input.value = ''
  imageFromBase64.value = ''
  errorMsg.value = ''
}

const handleExceed = () => {
  uploadRef.value?.clearFiles()
  ElMessage({
    message: t('tools.base64.ui.onlyOneFile'),
    type: 'warning',
    duration: 2000
  })
}
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="title"></DetailHeader>

    <div class="p-4 rounded-2xl bg-white">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane :label="t('tools.base64.ui.imageToBase64')" name="imageToBase64">
          <div class="space-y-4">
            <div>
              <el-upload
                ref="uploadRef"
                v-model:file-list="fileList"
                class="upload-demo"
                action=""
                accept="image/*"
                :auto-upload="false"
                :on-change="handleFileChange"
                :on-exceed="handleExceed"
                :limit="1"
                :show-file-list="true"
              >
                <el-button type="primary">{{ t('tools.base64.ui.selectImageFile') }}</el-button>
                <template #tip>
                  <div class="el-upload__tip">
                    {{ t('tools.base64.ui.formatTip') }}
                  </div>
                </template>
              </el-upload>
            </div>

            <div v-if="imagePreviewUrl" class="space-y-4">
              <div>
                <el-text class="font-bold">{{ t('tools.base64.ui.imagePreview') }}</el-text>
                <div class="mt-2 p-4 bg-gray-100 rounded-lg flex justify-center">
                  <img :src="imagePreviewUrl" :alt="t('tools.base64.ui.previewImage')" class="max-w-full max-h-64 object-contain rounded border">
                </div>
              </div>

              <div>
                <div class="flex justify-between items-center mb-2">
                  <el-text class="font-bold">Base64编码结果</el-text>
                  <div class="flex gap-2">
                    <el-button type="primary" size="small" @click="copyBase64">复制编码</el-button>
                    <el-button type="danger" size="small" @click="clearImageToBase64">{{ t('tools.base64.ui.clear') }}</el-button>
                  </div>
                </div>
                <el-input
                  v-model="base64Result"
                  type="textarea"
                  :rows="8"
                  readonly
                  :placeholder="t('tools.base64.ui.base64Placeholder')"
                ></el-input>
              </div>
            </div>

            <div v-else class="text-center py-8">
              <el-empty :image-size="150" :description="t('tools.base64.ui.uploadImageHint')"></el-empty>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane :label="t('tools.base64.ui.base64ToImage')" name="base64ToImage">
          <div class="space-y-4">
            <div>
              <el-text class="font-bold">{{ t('tools.base64.ui.inputBase64') }}</el-text>
              <div class="mt-2">
                <el-input
                  v-model="base64Input"
                  type="textarea"
                  :rows="8"
                  :placeholder="t('tools.base64.ui.base64InputPlaceholder')"
                ></el-input>
              </div>
              <div class="mt-3 flex gap-2">
                <el-button type="primary" @click="convertBase64ToImage">{{ t('tools.base64.ui.convertToImage') }}</el-button>
                <el-button type="danger" @click="clearBase64ToImage">{{ t('tools.base64.ui.clear') }}</el-button>
              </div>
            </div>

            <div v-if="imageFromBase64" class="space-y-4">
              <div>
                <div class="flex justify-between items-center mb-2">
                  <el-text class="font-bold">{{ t('tools.base64.ui.imagePreview') }}</el-text>
                  <el-button type="success" size="small" @click="downloadConvertedImage">{{ t('tools.base64.ui.downloadImage') }}</el-button>
                </div>
                <div class="p-4 bg-gray-100 rounded-lg flex justify-center">
                  <img :src="imageFromBase64" :alt="t('tools.base64.ui.previewImage')" class="max-w-full max-h-64 object-contain rounded border">
                </div>
              </div>
            </div>

            <div v-else class="text-center py-8">
              <el-empty :image-size="150" :description="t('tools.base64.ui.convertHint')"></el-empty>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>

      <div v-if="errorMsg" class="mt-4">
        <el-alert type="error" :title="errorMsg" show-icon :closable="true" @close="errorMsg = ''"></el-alert>
      </div>
    </div>

    <ToolDetail :title="t('tools.base64.ui.featureDesc')">
      <el-text>
        <ul class="list-disc pl-5 space-y-2">
          <li v-html="t('tools.base64.ui.feature1')"></li>
          <li v-html="t('tools.base64.ui.feature2')"></li>
          <li v-html="t('tools.base64.ui.feature3')"></li>
          <li v-html="t('tools.base64.ui.feature4')"></li>
          <li v-html="t('tools.base64.ui.feature5')"></li>
        </ul>
      </el-text>
    </ToolDetail>

    <ToolDetail :title="t('tools.base64.ui.useCaseTitle')">
      <el-text>
        <ul class="list-disc pl-5 space-y-2">
          <li>{{ t('tools.base64.ui.useCase1') }}</li>
          <li>{{ t('tools.base64.ui.useCase2') }}</li>
          <li>{{ t('tools.base64.ui.useCase3') }}</li>
          <li>{{ t('tools.base64.ui.useCase4') }}</li>
          <li>{{ t('tools.base64.ui.useCase5') }}</li>
        </ul>
      </el-text>
    </ToolDetail>
  </div>
</template>

<style scoped>
.space-y-4 > * + * {
  margin-top: 1rem;
}
</style>
