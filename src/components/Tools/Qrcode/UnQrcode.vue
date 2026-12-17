<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import { Delete, Camera, CopyDocument } from '@element-plus/icons-vue'
import { ElMessage, type UploadFile } from 'element-plus'
import jsQR from 'jsqr'

const { t } = useI18n()

const info = reactive({
  title: t('tools.unqrcode.title'),
  content: t('tools.unqrcode.content'),
  fileList: <UploadFile[]>[],
  fileUrl: '',
  urlInput: '',
  qrResult: '',
  loading: false
})

const upload = ref()
const canvasRef = ref<HTMLCanvasElement | null>(null)

//上传达到上限触发
const handleExceed = () => {
  ElMessage({
    message: t('tools.unqrcode.ui.uploadLimitExceeded'),
    type: 'warning',
  })
}

// 处理图片上传
const handleChange = (file: UploadFile) => {
  info.fileList = [file]
  info.fileUrl = file.url as string
  info.qrResult = ''
  // 延迟执行识别，确保图片已加载
  setTimeout(() => {
    decodeQRCode()
  }, 100)
}

// 处理URL识别
const handleUrlIdentify = () => {
  if (!info.urlInput.trim()) {
    ElMessage.warning(t('tools.unqrcode.ui.enterImageUrl'))
    return
  }
  
  info.fileUrl = info.urlInput.trim()
  info.qrResult = ''
  decodeQRCode()
}

// 移除图片
const handleRemove = (_file?: UploadFile) => {
  info.fileList = []
  info.fileUrl = ''
  info.qrResult = ''
}

// 复制结果
const copyResult = () => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(info.qrResult);
    ElMessage.success(t('tools.unqrcode.ui.copySuccess'));
  } else {
    ElMessage.error(t('tools.unqrcode.ui.clipboardNotSupported'));
  }
}

// 二维码识别核心逻辑
const decodeQRCode = async () => {
  if (!info.fileUrl || !canvasRef.value) return

  info.loading = true
  try {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.src = info.fileUrl

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error(t('tools.unqrcode.ui.imageLoadFailed')))
    })

    const canvas = canvasRef.value
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 设置canvas尺寸与图片一致
    canvas.width = image.width
    canvas.height = image.height

    // 绘制图片到canvas
    ctx.drawImage(image, 0, 0, image.width, image.height)

    // 获取canvas图像数据
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

    // 使用jsQR识别二维码，优化配置提高识别率
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth'
    } as any)

    if (code) {
      info.qrResult = code.data
      ElMessage.success(t('tools.unqrcode.ui.identifySuccess'))
    } else {
      info.qrResult = ''
      ElMessage.warning(t('tools.unqrcode.ui.notFoundQrCode'))
    }
  } catch (error) {
    console.error('识别失败:', error)
    ElMessage.error(t('tools.unqrcode.ui.identifyFailed'))
  } finally {
    info.loading = false
  }
}

// 清空所有内容
const clearAll = () => {
  info.fileList = []
  info.fileUrl = ''
  info.urlInput = ''
  info.qrResult = ''
  if (upload.value) {
    upload.value.clearFiles()
  }
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3 mr-3 ml-4">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 w-full bg-white rounded-2xl">
      <div class="flex flex-col items-center mb-6">
        <div class="mb-4 text-center">
          <el-text>{{ info.content }}</el-text>
        </div>
        
        <!-- 图片URL输入框 -->
        <div class="flex gap-2 mb-4 w-full max-w-2xl">
          <el-input
            v-model="info.urlInput"
            :placeholder="t('tools.unqrcode.ui.imageUrlPlaceholder')"
            class="flex-1"
          >
            <template #append>
              <el-button type="primary" @click="handleUrlIdentify">
                {{ t('tools.unqrcode.ui.identify') }}
              </el-button>
            </template>
          </el-input>
        </div>
        
        <!-- 本地图片上传 -->
        <div class="flex gap-3 mb-2">
          <el-upload 
            ref="upload"
            action="#" 
            :auto-upload="false" 
            :limit="1" 
            list-type="picture-card" 
            accept=".png,.jpg,.jpeg,.bmp,.gif"
            :on-change="handleChange"
            :on-remove="handleRemove"
            :on-exceed="handleExceed"
            :file-list="info.fileList">
            <el-icon class="text-4xl"><Camera /></el-icon>
            <div class="mt-2">{{ t('tools.unqrcode.ui.uploadImage') }}</div>
            <template #file="{ file }">
              <div class="w-full border-2 border-blue-400">
                <img class="el-upload-list__item-thumbnail" :src="file.url" :alt="t('tools.unqrcode.ui.qrCodeImage')" />
                <span class="el-upload-list__item-actions">
                  <span
                    class="el-upload-list__item-delete"
                    @click="handleRemove(file)"
                  >
                    <el-icon><Delete /></el-icon>
                  </span>
                </span>
              </div>
            </template>
          </el-upload>
        </div>
      </div>



      <!-- 识别结果区域 -->
      <div v-if="info.qrResult" class="mb-6">
        <div class="mb-2 text-center">
          <el-text type="success">{{ t('tools.unqrcode.ui.identifyResult') }}</el-text>
        </div>
        <div class="flex justify-center">
          <div class="relative w-full max-w-2xl">
            <el-input
              v-model="info.qrResult"
              type="textarea"
              :rows="4"
              class="w-full"
              :placeholder="t('tools.unqrcode.ui.identifiedContent')"
              readonly
            />
            <div 
              class="absolute top-2 right-2 text-gray-500 cursor-pointer hover:text-blue-500"
              @click="copyResult"
              :title="t('tools.unqrcode.ui.copyContent')"
            >
              <el-icon class="w-5 h-5"><CopyDocument /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- 重置按钮 -->
      <div v-if="info.fileUrl || info.urlInput" class="flex justify-center">
        <el-button type="default" @click="clearAll">
          {{ t('tools.unqrcode.ui.reset') }}
        </el-button>
      </div>

      <!-- 隐藏的canvas，用于二维码识别 -->
      <canvas ref="canvasRef" class="hidden"></canvas>

      <!-- 加载状态 -->
      <el-loading v-if="info.loading" target=".bg-white" :fullscreen-text="t('tools.unqrcode.ui.identifying')" />
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.unqrcode.ui.description')">
      <el-text>
        {{ t('tools.unqrcode.desc') }}
      </el-text> 
    </ToolDetail>
  </div>
</template>

<style scoped>
</style>