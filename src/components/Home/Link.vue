<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, tm } = useI18n()

const links = computed(() => tm('linkPage.links') as { name: string; url: string; desc: string }[])

// 打开链接
const openLink = (url: string) => {
  globalThis.window.open(url, '_blank')
}
</script>

<template>
  <div class="px-4 mx-auto my-8 max-w-5xl sm:px-6 lg:px-8">
    <article class="overflow-hidden bg-white rounded-lg shadow-md">
      <!-- 头部区域 -->
      <div class="p-6 text-white bg-gradient-to-r from-blue-500 to-purple-600">
        <h1 class="text-3xl font-bold">{{ t('linkPage.title') }}</h1>
      </div>
      
      <!-- 内容区域 -->
      <div class="p-6 md:p-8">
        <!-- 介绍 -->
        <section class="mb-10">
          <div class="max-w-none prose">
            <p class="leading-relaxed text-gray-700">
              {{ t('linkPage.intro') }}
            </p>
          </div>
        </section>
        
        <!-- 友情连接列表 -->
        <section class="mb-10">
          <div class="grid gap-4 md:grid-cols-2">
            <div 
              v-for="(link, index) in links" 
              :key="index"
              class="p-6 bg-gray-50 rounded-lg border border-gray-200 transition-shadow hover:shadow-md"
            >
              <h3 class="text-xl font-bold text-gray-800">
                <el-link 
                  :href="link.url" 
                  target="_blank" 
                  type="primary" 
                  class="hover:text-blue-700"
                >
                  {{ link.name }}
                </el-link>
              </h3>
              <p class="mt-2 text-gray-600">{{ link.desc }}</p>
              <el-button 
                class="mt-4" 
                type="primary" 
                size="small" 
                plain
                @click="openLink(link.url)"
              >
                {{ t('common.visitSite') }}
              </el-button>
            </div>
          </div>
        </section>
        
        <!-- 申请友链 -->
        <section class="mb-6">
          <h2 class="flex items-center mb-4 text-2xl font-bold text-gray-800">
            {{ t('linkPage.applyTitle') }}
          </h2>
          <div class="max-w-none prose">
            <p class="leading-relaxed text-gray-700">
              {{ t('linkPage.applyDesc') }}
            </p>
            <div class="p-4 mt-4 bg-blue-50 rounded border-l-4 border-blue-500">
              <p class="text-blue-700">
                {{ t('linkPage.applyContact') }}
              </p>
            </div>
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
