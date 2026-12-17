<script setup lang="ts">
import { Star, Cpu, Failed, Operation } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const openGitHub = () => {
  globalThis.window.open('https://github.com/52IIS/52IIS_Tools', '_blank')
}
</script>

<template>
  <div class="px-4 mx-auto my-8 max-w-5xl sm:px-6 lg:px-8">
    <article class="overflow-hidden bg-white rounded-lg shadow-md">
      <!-- 头部区域 -->
      <div class="p-6 text-white bg-gradient-to-r from-blue-500 to-purple-600">
        <h1 class="text-3xl font-bold">{{ t('aboutPage.title') }}</h1>
      </div>
      
      <!-- 内容区域 -->
      <div class="p-6 md:p-8">
        <!-- 项目介绍 -->
        <section class="mb-10">
          <div class="max-w-none prose">
            <p class="leading-relaxed text-gray-700">
              <el-link href="https://github.com/52IIS/52IIS_Tools" target="_blank" type="primary" class="font-medium text-blue-600 hover:text-blue-800">
                {{ t('site.subtitle') }}{{ t('common.description') }}
              </el-link>
              {{ t('aboutPage.intro1') }}
            </p>
            <p class="mt-4 leading-relaxed text-gray-700">
              {{ t('aboutPage.intro2') }}
            </p>
            <div class="p-4 mt-6 bg-blue-50 rounded border-l-4 border-blue-500">
              <p class="text-blue-700">
                <el-icon class="mr-2"><Star /></el-icon>
                {{ t('aboutPage.starHint') }}
              </p>
            </div>
          </div>
        </section>
        
        <!-- 技术栈 -->
        <section class="mb-10">
          <h2 class="flex items-center mb-4 text-2xl font-bold text-gray-800">
            <el-icon class="mr-2 text-blue-500"><Cpu /></el-icon>
            {{ t('aboutPage.techStack') }}
          </h2>
          <div class="max-w-none prose">
            <p class="leading-relaxed text-gray-700">
              {{ t('aboutPage.techDesc') }}
            </p>
            <div class="grid grid-cols-2 gap-3 mt-4 md:grid-cols-3">
              <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <span class="font-medium text-gray-800">{{ t('aboutPage.framework') }}</span>
                <p class="text-sm text-gray-600">{{ t('aboutPage.frameworkVal') }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <span class="font-medium text-gray-800">{{ t('aboutPage.uiComponent') }}</span>
                <p class="text-sm text-gray-600">{{ t('aboutPage.uiComponentVal') }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <span class="font-medium text-gray-800">{{ t('aboutPage.language') }}</span>
                <p class="text-sm text-gray-600">{{ t('aboutPage.languageVal') }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <span class="font-medium text-gray-800">{{ t('aboutPage.style') }}</span>
                <p class="text-sm text-gray-600">{{ t('aboutPage.styleVal') }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <span class="font-medium text-gray-800">{{ t('aboutPage.build') }}</span>
                <p class="text-sm text-gray-600">{{ t('aboutPage.buildVal') }}</p>
              </div>
            </div>
            <p class="mt-4 leading-relaxed text-gray-700">
              {{ t('aboutPage.libNote') }}
              <el-link href="https://github.com/52IIS/52IIS_Tools/blob/main/package.json" target="_blank" type="primary">
                {{ t('aboutPage.packageJson') }}
              </el-link> 
              {{ t('aboutPage.libNote2') }}
            </p>
          </div>
        </section>
        
        <!-- Bug反馈 -->
        <section class="mb-10">
          <h2 class="flex items-center mb-4 text-2xl font-bold text-gray-800">
            <el-icon class="mr-2 text-blue-500"><Failed /></el-icon>
            {{ t('aboutPage.bugTitle') }}
          </h2>
          <div class="max-w-none prose">
            <p class="leading-relaxed text-gray-700">
              {{ t('aboutPage.bugDesc1') }}
              <el-link type="primary" target="_blank" href="https://github.com/52IIS/52IIS_Tools/issues/new">
                {{ t('aboutPage.issues') }}
              </el-link> 
              {{ t('aboutPage.bugDesc2') }}
            </p>
            <p class="mt-2 leading-relaxed text-gray-700">
              {{ t('aboutPage.bugDesc3') }}
            </p>
          </div>
        </section>
        
        <!-- 贡献指南 -->
        <section class="mb-6">
          <h2 class="flex items-center mb-4 text-2xl font-bold text-gray-800">
            <el-icon class="mr-2 text-blue-500"><Operation /></el-icon>
            {{ t('aboutPage.contributeTitle') }}
          </h2>
          <div class="max-w-none prose">
            <p class="leading-relaxed text-gray-700">
              {{ t('aboutPage.contributeDesc') }}
            </p>
            <ol class="mt-3 space-y-2 list-decimal list-inside text-gray-700">
              <li>{{ t('aboutPage.contributeStep1') }}</li>
              <li>{{ t('aboutPage.contributeStep2') }}</li>
              <li>{{ t('aboutPage.contributeStep3') }}</li>
              <li>{{ t('aboutPage.contributeStep4') }}</li>
            </ol>
          </div>
        </section>
      </div>
      
      <!-- 底部区域 -->
      <div class="p-6 bg-gray-50 border-t border-gray-200">
        <div class="flex flex-col justify-between items-center md:flex-row">
          <p class="text-sm text-gray-600">
            <el-link href="https://www.52iis.com" target="_blank" type="primary">
              {{ t('site.title') }}
            </el-link>
            © {{ new Date().getFullYear() }}
          </p>
          <div class="mt-3 md:mt-0">
            <el-button 
              type="primary" 
              plain 
              size="small"
              @click="openGitHub"
            >
              <el-icon><Star /></el-icon>
              {{ t('aboutPage.githubRepo') }}
            </el-button>
          </div>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
/* 自定义样式 */
.prose :where(a):not(:where([class~="not-prose"] *)) {
  color: #2563eb;
  text-decoration: none;
}

.prose :where(a:hover):not(:where([class~="not-prose"] *)) {
  color: #1d4ed8;
  text-decoration: underline;
}

/* 动画效果 */
article {
  transition: box-shadow 0.3s ease;
}

article:hover {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}
</style>
