<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      <div class="mb-3">
        <el-text type="info">{{ t('tools.pdfmerge.ui.desc1') }}</el-text>
      </div>
      <div class="mb-3">
        <el-text type="info">{{ t('tools.pdfmerge.ui.desc2') }}</el-text>
      </div>
      <div class="mb-3">
        <el-upload
          action=""
          accept=".pdf"
          :auto-upload="false"
          :on-change="onFileChange"
          :multiple="true"
          :show-file-list="false"
        >
          <el-button type="primary">{{ t('tools.pdfmerge.ui.selectPdfFile') }}</el-button>
        </el-upload>
      </div>

      <div v-if="files.length" class="mt-3">
        <div class="mb-3">
          <el-button type="success" @click="mergePDFs" :disabled="loading">{{ t('tools.pdfmerge.ui.mergePdfFiles') }}</el-button>
          <el-button type="warning" @click="clearFiles" :disabled="loading">{{ t('tools.pdfmerge.ui.clearFiles') }}</el-button>
        </div>
        <div class="file-list">
          <div v-for="(file, idx) in files" :key="file.uid" class="file-item">
            <div class="file-info">
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ formatFileSize(file.size) }}</span>
            </div>
            <div class="file-actions">
              <el-button type="info" size="small" @click="moveUp(idx)" :disabled="idx === 0">{{ t('tools.pdfmerge.ui.moveUp') }}</el-button>
              <el-button type="info" size="small" @click="moveDown(idx)" :disabled="idx === files.length - 1">{{ t('tools.pdfmerge.ui.moveDown') }}</el-button>
              <el-button type="danger" size="small" @click="removeFile(idx)">{{ t('tools.pdfmerge.ui.delete') }}</el-button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="loading" class="mt-3">
        <el-alert type="info" :title="t('tools.pdfmerge.ui.processing')" show-icon :closable="false" />
      </div>

      <div v-if="mergedPDF" class="mt-3">
        <el-alert type="success" :title="t('tools.pdfmerge.ui.mergeSuccess')" show-icon :closable="false" />
        <div class="mt-3">
          <el-button type="primary" @click="downloadMergedPDF">{{ t('tools.pdfmerge.ui.downloadMergedPdf') }}</el-button>
        </div>
      </div>

      <div v-if="errorMsg" class="mt-3">
        <el-alert type="error" :title="errorMsg" show-icon :closable="false" />
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.pdfmerge.ui.usageGuide')">
      <el-text>
        <ul>
          <li>{{ t('tools.pdfmerge.ui.usage1') }}</li>
          <li>{{ t('tools.pdfmerge.ui.usage2') }}</li>
          <li>{{ t('tools.pdfmerge.ui.usage3') }}</li>
          <li>{{ t('tools.pdfmerge.ui.usage4') }}</li>
          <li>{{ t('tools.pdfmerge.ui.usage5') }}</li>
        </ul>
      </el-text>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue';
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min?url';
import { PDFDocument } from 'pdf-lib';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const { t } = useI18n();

const info = computed(() => ({
  title: t('tools.pdfmerge.title'),
}));

interface FileItem {
  uid: string;
  name: string;
  size: number;
  raw: File;
}

const files = ref<FileItem[]>([]);
const loading = ref(false);
const errorMsg = ref('');
const mergedPDF = ref('');

const onFileChange = (file: any) => {
  if (!file || !file.raw) return;
  if (file.raw.type !== 'application/pdf') {
    errorMsg.value = t('tools.pdfmerge.ui.pleaseSelectPdf');
    return;
  }
  
  errorMsg.value = '';
  const newFile: FileItem = {
    uid: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name: file.name,
    size: file.size,
    raw: file.raw
  };
  files.value.push(newFile);
};

const formatFileSize = (size: number): string => {
  if (size < 1024) return size + ' B';
  if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB';
  return (size / (1024 * 1024)).toFixed(2) + ' MB';
};

const moveUp = (idx: number) => {
  if (idx > 0) {
    [files.value[idx], files.value[idx - 1]] = [files.value[idx - 1], files.value[idx]];
  }
};

const moveDown = (idx: number) => {
  if (idx < files.value.length - 1) {
    [files.value[idx], files.value[idx + 1]] = [files.value[idx + 1], files.value[idx]];
  }
};

const removeFile = (idx: number) => {
  files.value.splice(idx, 1);
};

const clearFiles = () => {
  files.value = [];
  mergedPDF.value = '';
  errorMsg.value = '';
};

const mergePDFs = async () => {
  if (files.value.length < 2) {
    errorMsg.value = t('tools.pdfmerge.ui.needTwoFiles');
    return;
  }
  
  loading.value = true;
  errorMsg.value = '';
  mergedPDF.value = '';
  
  try {
    const mergedPdf = await PDFDocument.create();
    
    for (const file of files.value) {
      const arrayBuffer = await file.raw.arrayBuffer();
      
      const pdfjsBuffer = arrayBuffer.slice(0);
      await pdfjsLib.getDocument({ data: pdfjsBuffer }).promise;
      
      const pdfLibBuffer = arrayBuffer.slice(0);
      const pdf = await PDFDocument.load(pdfLibBuffer);
      
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }
    
    const pdfBytes = await mergedPdf.save();
    
    const arrayBuffer = new ArrayBuffer(pdfBytes.length);
    const view = new Uint8Array(arrayBuffer);
    for (let i = 0; i < pdfBytes.length; i++) {
      view[i] = pdfBytes[i];
    }
    const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
    mergedPDF.value = URL.createObjectURL(blob);
  } catch (err) {
    errorMsg.value = t('tools.pdfmerge.ui.mergeError');
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const downloadMergedPDF = () => {
  if (!mergedPDF.value) return;
  
  const link = document.createElement('a');
  link.href = mergedPDF.value;
  link.download = 'merged.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
</script>

<style scoped>
.file-list {
  margin-top: 18px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-bottom: 1px solid #e4e7ed;
  background: #fafbfc;
  transition: background-color 0.2s;
}

.file-item:hover {
  background: #f0f9ff;
}

.file-item:last-child {
  border-bottom: none;
}

.file-info {
  flex: 1;
}

.file-name {
  font-weight: 500;
  margin-right: 18px;
}

.file-size {
  color: #666;
  font-size: 14px;
}

.file-actions {
  display: flex;
  gap: 8px;
}

ul {
  padding-left: 20px;
  margin: 0;
  line-height: 1.7;
}
</style>
