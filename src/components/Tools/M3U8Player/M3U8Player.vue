<template>
  <div class="flex flex-col flex-1 mt-3">
    <DetailHeader :title="info.title"></DetailHeader>

    <div class="p-4 bg-white rounded-2xl">
      <div class="mb-3">
        <el-text type="info">{{ t('tools.m3u8player.ui.supportHint') }}</el-text>
      </div>
      <div class="input-row">
        <el-input v-model="videoUrl" :placeholder="t('tools.m3u8player.ui.urlPlaceholder')"></el-input>
      </div>

      <div class="mt-4">
        <el-button type="primary" @click="loadVideo">{{ t('tools.m3u8player.ui.loadVideo') }}</el-button>
        <el-button type="primary" @click="fillDemo1">{{ t('tools.m3u8player.ui.example1') }}</el-button>
        <el-button type="primary" @click="fillDemo2">{{ t('tools.m3u8player.ui.example2') }}</el-button>
      </div>

      <div v-if="errorMsg" class="mt-3">
        <el-alert type="error" :title="errorMsg" show-icon :closable="false" />
      </div>

      <div class="mt-3 player-area">
        <VideoPlayer :source="currentVideo" showDownload />
      </div>
    </div>

    <!-- desc -->
    <ToolDetail :title="t('tools.m3u8player.ui.instructions')">
      <el-text>
        <ul>
          <li>{{ t('tools.m3u8player.ui.instruction1') }}</li>
          <li>{{ t('tools.m3u8player.ui.instruction2') }}</li>
        </ul>
      </el-text>
    </ToolDetail>
  </div>
</template>
 
 <script setup lang="ts">
import { ref, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import DetailHeader from '@/components/Layout/DetailHeader/DetailHeader.vue';
import ToolDetail from '@/components/Layout/ToolDetail/ToolDetail.vue';
import VideoPlayer from './components/VideoPlayer.vue';
import type { VideoSource } from '@/types/video';

const { t } = useI18n();

const info = reactive({
  title: t('tools.m3u8player.title'),
});

const videoUrl = ref('');
const errorMsg = ref('');
const currentVideo = ref<VideoSource>({
  id: '1',
  name: '测试视频',
  url: '',
});

const loadVideo = () => {
  errorMsg.value = '';
  currentVideo.value = {
    id: Date.now().toString(),
    name: `视频-${Date.now()}`,
    url: videoUrl.value,
  };
};

const fillDemo1 = () => {
  videoUrl.value = 'https://upyun.luckly-mjw.cn/Assets/media-source/example/media/index.m3u8';
};

const fillDemo2 = () => {
  videoUrl.value = 'https://dz59iptwz5rxs.cloudfront.net/live/master.m3u8';
};
</script>
 
 <style lang="less" scoped>
.input-row {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
}

.player-area {
  display: flex;
  justify-content: center;
}

.el-alert {
  margin-bottom: 0;
}

ul {
  padding-left: 20px;
  margin: 0;
  line-height: 1.7;
}
</style>
