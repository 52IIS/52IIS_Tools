<script setup lang="ts">
import { reactive,ref } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue'
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue'
import QRCodeVue3 from 'qrcode-vue3'
import { Delete, Download, Plus } from '@element-plus/icons-vue'
import { ElMessage, type UploadFile } from 'element-plus'

const { t } = useI18n()

const info = reactive({
  title: t('tools.qrcode.title'),
  content: t('tools.qrcode.content'),
  width: 200,
  height: 200,
  size: '200',
  sizeSelect: '',
  margin: 1,
  fileList: <string[]>[],
  fileUrl: '',
  preColor: '#000',
  bgColor: '#fff',
  qrKey: 1,
  errorCorrectionLevel: 'Q',
})

const uploadLogo = ref()
const qrCodeRef = ref()

//上传达到上限触发
const handleExceed = () => {
  ElMessage({
    message: t('tools.qrcode.ui.uploadLimitExceeded'),
    type: 'warning',
  })
}

//设置尺寸
const setQRSize = () => {
  info.width = parseInt(info.size)
  info.height = parseInt(info.size)
}

const handleChange = (file: UploadFile) => {
  info.fileList.push(file.url as string)
  info.fileUrl = info.fileList[0] ?? ''
}

const handleRemove = (file: UploadFile) => {
  info.fileList = uploadLogo.value.handleRemove(file)
}


//生成二维码
const gen = () => {
  //设置尺寸
  setQRSize()
  info.qrKey += 1
}

//下载二维码
const downloadQRCode = () => {
  if (!qrCodeRef.value) return
  
  try {
    // 获取二维码图像数据
    const imgElement = qrCodeRef.value.$el.querySelector('img')
    if (!imgElement) {
      ElMessage.error(t('tools.qrcode.ui.cannotGetQrImage'))
      return
    }
    
    // 创建下载链接
    const link = document.createElement('a')
    link.href = imgElement.src
    link.download = `qrcode-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    ElMessage.success(t('tools.qrcode.ui.downloadSuccess'))
  } catch (error) {
    console.error('下载二维码失败:', error)
    ElMessage.error(t('tools.qrcode.ui.downloadFailed'))
  }
}
</script>

<template>
  <div class="flex flex-col flex-1 mt-3 mr-3 ml-4">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="flex justify-between p-4 w-full bg-white rounded-2xl">
      <div class="w-4/6">
        <div class="flex mb-3">
          <div class="mr-2 w-16"><el-text>{{ t('tools.qrcode.ui.content') }}</el-text></div>
          <el-input v-model="info.content" type="textarea" :rows="3" class="w-full" :placeholder="t('tools.qrcode.ui.contentPlaceholder')"></el-input>
        </div>
        <div class="flex mb-3">
          <div class="mr-2 w-16"><el-text>{{ t('tools.qrcode.ui.size') }}</el-text></div>
          <el-input v-model="info.size" class="">
            <template #append>
                <el-select v-model="info.size" class="size-select">
                  <el-option :label="t('tools.qrcode.ui.normal200')" value="200" />
                  <el-option :label="t('tools.qrcode.ui.normal300')" value="300" />
                  <el-option :label="t('tools.qrcode.ui.medium350')" value="350" />
                  <el-option :label="t('tools.qrcode.ui.large500')" value="500" />
                  <!-- 分割线 start -->
                  <div class="flex justify-center w-full bg-gray-200">
                    <div class="h-[1px] bg-gray-200 w-4/5"></div>
                  </div>
                  <!-- 分割线 end -->
                  <el-option :label="t('tools.qrcode.ui.extraLarge1000')" value="1000" />
                  <el-option :label="t('tools.qrcode.ui.extraLarge1200')" value="1200" />
                </el-select>
            </template>
          </el-input>
        </div>
        <div class="flex mb-3">
          <div class="w-16">
            <el-text>{{ t('tools.qrcode.ui.errorCorrectionLevel') }}</el-text>
          </div>
          <el-select v-model="info.errorCorrectionLevel" class="corr-select">
            <el-option :label="t('tools.qrcode.ui.errorLevelL')" value="L" />
            <el-option :label="t('tools.qrcode.ui.errorLevelM')" value="M" />
            <el-option :label="t('tools.qrcode.ui.errorLevelQ')" value="Q" />
            <el-option :label="t('tools.qrcode.ui.errorLevelH')" value="H" />
          </el-select>
        </div>
        <div class="flex mb-3">
          <div class="w-16"><el-text>{{ t('tools.qrcode.ui.margin') }}</el-text></div>
          <el-input-number v-model="info.margin" :step="1" :min="0"/>
        </div>
        <div class="flex mb-3">
          <div class="w-16"><el-text>{{ t('tools.qrcode.ui.color') }}</el-text></div>
          <!-- <div class="flex flex-col items-center p-1 mr-2 w-16 bg-gray-100 rounded-md">
            <el-text>前景色</el-text>
            <el-color-picker v-model="info.preColor" />
          </div> -->
          <div class="flex flex-col items-center p-1 w-16 bg-gray-100 rounded-md">
            <el-text>{{ t('tools.qrcode.ui.backgroundColor') }}</el-text>
            <el-color-picker v-model="info.bgColor" />
          </div>
        </div>
        <div class="flex mb-3">
          <div class="w-16"><el-text>{{ t('tools.qrcode.ui.logo') }}</el-text></div>
          <el-upload 
            ref="uploadLogo"
            action="#" 
            :auto-upload="false" 
            :limit="1" 
            list-type="picture-card" 
            accept=".png,.ico,.jpg,.jpeg"
            :on-change="handleChange"
            :on-exceed="handleExceed">
            <el-icon><Plus /></el-icon>
            <template #file="{ file }">
              <div class="w-full border-2 border-blue-400">
                <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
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
        <div class="flex gap-3 mb-3">
          <div class="w-16"></div>
          <el-button type="primary" @click="gen">{{ t('tools.qrcode.ui.generateQrCode') }}</el-button>
          <el-button type="default" @click="downloadQRCode">
            <el-icon><Download /></el-icon>
            {{ t('tools.qrcode.ui.downloadQrCode') }}
          </el-button>
        </div>
      </div>
      <div class="w-[200px] h-[200px]">
        <QRCodeVue3
          ref="qrCodeRef"
          :key="info.qrKey"
          :width="info.width"
          :height="info.height"
          :value="info.content"
          :margin="info.margin"
          :qrOptions="{ typeNumber: 0, errorCorrectionLevel: info.errorCorrectionLevel }"
          :imageOptions="{ hideBackgroundDots: true, imageSize: 0.4, margin: 0 }"
          :image="info.fileList[0]"
          :dotsOptions="{
            type: 'square',
            color: '#000000'
          }"
          :backgroundOptions="{ color: info.bgColor }"
          :cornersSquareOptions="{ type: 'square', color: '#000000' }"
          :cornersDotOptions="{ type: 'square', color: '#000000' }"
          fileExt="png"
          myclass="my-qur"
          imgclass="img-qr"
        />
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.qrcode.ui.description')">
      <el-text>
        {{ t('tools.qrcode.desc') }}
      </el-text> 
    </ToolDetail>

  </div>
</template>

<style scoped>
.my-button{
  background-color:red;
}
.size-select{
  @apply w-36
}
.corr-select{
  @apply w-36
}
</style>