<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      <div class="mb-3">
        <el-text type="info">{{ t('tools.pdflongshot.ui.desc1') }}</el-text>
      </div>
      <div class="mb-3">
        <el-text type="info">{{ t('tools.pdflongshot.ui.desc2') }}</el-text>
      </div>
      <div class="mb-3 flex items-center gap-4 flex-wrap">
        <el-upload
          action=""
          accept=".pdf"
          :auto-upload="false"
          :on-change="onFileChange"
          :show-file-list="false"
        >
          <el-button type="primary">{{ t('tools.pdflongshot.ui.selectPdfFile') }}</el-button>
        </el-upload>
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-500">{{ t('tools.pdflongshot.ui.scale') }}</span>
          <el-select v-model="scale" style="width: 100px" :disabled="loading">
            <el-option label="1x" :value="1" />
            <el-option label="1.5x" :value="1.5" />
            <el-option label="2x" :value="2" />
            <el-option label="3x" :value="3" />
          </el-select>
        </div>
      </div>

      <div v-if="loading" class="mt-3">
        <el-alert type="info" :title="progressText" show-icon :closable="false" />
        <el-progress :percentage="progress" :stroke-width="10" class="mt-2" />
      </div>

      <div v-if="longImage" class="mt-3">
        <div class="mb-3 flex items-center gap-2 flex-wrap">
          <el-button type="success" @click="downloadImage">{{ t('tools.pdflongshot.ui.downloadLongShot') }}</el-button>
          <el-button type="primary" @click="previewImage">{{ t('tools.pdflongshot.ui.previewLarge') }}</el-button>
          <el-tag type="info">{{ imageInfo }}</el-tag>
        </div>
        <div class="preview-container">
          <img :src="longImage" :alt="t('tools.pdflongshot.ui.altText')" class="preview-img" @click="previewImage" />
        </div>
      </div>

      <div v-if="errorMsg" class="mt-3">
        <el-alert type="error" :title="errorMsg" show-icon :closable="false" />
      </div>
    </div>

    <ToolDetail :title="t('tools.pdflongshot.ui.usageGuide')">
      <el-text>
        <ul>
          <li>{{ t('tools.pdflongshot.ui.usage1') }}</li>
          <li>{{ t('tools.pdflongshot.ui.usage2') }}</li>
          <li>{{ t('tools.pdflongshot.ui.usage3') }}</li>
          <li>{{ t('tools.pdflongshot.ui.usage4') }}</li>
          <li>{{ t('tools.pdflongshot.ui.usage5') }}</li>
        </ul>
      </el-text>
    </ToolDetail>

    <div v-if="showPreview" class="preview-mask" @click.self="showPreview = false">
      <div class="preview-box">
        <img :src="longImage" />
        <el-button class="close-btn" @click="showPreview = false">×</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue';
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const { t } = useI18n();

const info = computed(() => ({
  title: t('tools.pdflongshot.title'),
}));

const longImage = ref<string>('');
const loading = ref(false);
const errorMsg = ref('');
const showPreview = ref(false);
const scale = ref(2);
const progress = ref(0);
const totalPages = ref(0);
const currentPage = ref(0);

const progressText = computed(() => {
  if (totalPages.value > 0) {
    return t('tools.pdflongshot.ui.processingPage', { current: currentPage.value, total: totalPages.value });
  }
  return t('tools.pdflongshot.ui.processing');
});

const imageInfo = computed(() => {
  if (!longImage.value) return '';
  const img = new Image();
  img.src = longImage.value;
  return t('tools.pdflongshot.ui.pixels', { width: String(img.naturalWidth), height: String(img.naturalHeight) });
});

const onFileChange = async (file: any) => {
  longImage.value = '';
  errorMsg.value = '';
  progress.value = 0;
  currentPage.value = 0;
  totalPages.value = 0;

  if (!file || !file.raw) return;
  const rawFile = file.raw;
  if (rawFile.type !== 'application/pdf') {
    errorMsg.value = t('tools.pdflongshot.ui.pleaseSelectPdf');
    return;
  }

  loading.value = true;
  try {
    const arrayBuffer = await rawFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    totalPages.value = pdf.numPages;

    const pageCanvases: HTMLCanvasElement[] = [];
    let maxWidth = 0;
    let totalHeight = 0;

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: scale.value });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const context = canvas.getContext('2d');
      await page.render({ canvasContext: context!, viewport, canvas }).promise;
      pageCanvases.push(canvas);
      maxWidth = Math.max(maxWidth, canvas.width);
      totalHeight += canvas.height;
      currentPage.value = i;
      progress.value = Math.round((i / pdf.numPages) * 80);
    }

    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = maxWidth;
    finalCanvas.height = totalHeight;
    const finalContext = finalCanvas.getContext('2d')!;

    finalContext.fillStyle = '#ffffff';
    finalContext.fillRect(0, 0, maxWidth, totalHeight);

    let yOffset = 0;
    for (const pageCanvas of pageCanvases) {
      const x = (maxWidth - pageCanvas.width) / 2;
      finalContext.drawImage(pageCanvas, x, yOffset);
      yOffset += pageCanvas.height;
    }

    progress.value = 100;
    longImage.value = finalCanvas.toDataURL('image/png');
  } catch (err) {
    errorMsg.value = t('tools.pdflongshot.ui.parseError');
    console.error(err);
  }
  loading.value = false;
};

function previewImage() {
  showPreview.value = true;
}

function downloadImage() {
  if (!longImage.value) return;
  const link = document.createElement('a');
  link.href = longImage.value;
  link.download = 'pdf-long-screenshot.png';
  link.click();
}
</script>

<style scoped>
.preview-container {
  margin-top: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 12px;
  background: #fafbfc;
  max-height: 400px;
  overflow-y: auto;
}

.preview-img {
  max-width: 100%;
  border-radius: 4px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.preview-img:hover {
  opacity: 0.9;
}

.preview-mask {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-box {
  position: relative;
  background: #fff;
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
}

.preview-box img {
  max-width: 80vw;
  border-radius: 6px;
  background: #eee;
}

.close-btn {
  position: absolute;
  right: 8px;
  top: 8px;
  background: #e74c3c !important;
  color: #fff !important;
  border: none !important;
  border-radius: 50% !important;
  width: 32px !important;
  height: 32px !important;
  font-size: 22px !important;
  cursor: pointer !important;
  line-height: 32px !important;
  text-align: center !important;
  padding: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

ul {
  padding-left: 20px;
  margin: 0;
  line-height: 1.7;
}
</style>
