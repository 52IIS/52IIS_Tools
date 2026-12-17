<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { RouterLink } from "vue-router"
import { useToolsStore } from '@/store/modules/tools'
import { useI18n } from 'vue-i18n'
import { getLocalizedCategory } from '@/utils/i18n'
import { useRoute } from "vue-router"
import { ElAlert } from 'element-plus'

const { t } = useI18n()
const toolsStore = useToolsStore()
const route = useRoute()

// 获取本地化工具标题
const getToolTitle = (item: any) => {
  if (item.key) {
    const translated = t('tools.' + item.key + '.title')
    return translated && translated !== 'tools.' + item.key + '.title' ? translated : item.title
  }
  return item.title
}

// 获取本地化工具描述
const getToolDesc = (item: any) => {
  if (item.key) {
    const translated = t('tools.' + item.key + '.desc')
    return translated && translated !== 'tools.' + item.key + '.desc' ? translated : item.desc
  }
  return item.desc
}

onMounted(() => {
  if (route.query && route.query.value) {
      document?.querySelector('#' + `${route.query.value}`)?.scrollIntoView();
  } else {
      document?.querySelector('#collect')?.scrollIntoView()
  }
})
const appDesc = computed(() => t('footer.desc'))
</script>

<template>
  <div class="md:mr-6 c-xs:mr-0">
    <!-- alert -->
     <el-alert :title="appDesc" type="primary" />
    <!-- list -->
    <div v-for="(cate, index) in toolsStore.cates" :key="index">
      <!-- cate title -->
      <div class="mt-8 mb-3 text-xl font-bold text-[--base-black]" :id="'cate_' + cate.id">
        {{ getLocalizedCategory(cate.title) }}
      </div>
      <!-- card -->
      <div class="flex flex-wrap justify-between self-card-div c-xs:ml-0" :gutter="10">
          <router-link v-for="(item, index) in cate.list" :key="index" :to="item.url" class="flex flex-col mt-5 border-solid rounded-2xl border-gray w-[24%] p-2 bg-white hover:shadow-md c-xs:w-[99.5%] c-md:w-[24%] c-sm:w-[32%] p-5 hover:-translate-y-2 duration-300">
            <div class="flex items-center pb-2 border-b">
              <el-image :src="item.logo" class="w-10 h-10 min-h-[2.5rem] min-w-[2.5rem] rounded-full"></el-image>
              <div class="flex flex-col ml-2 w-full">
                <div class="flex">
                  <div class="text-lg font-semibold line-clamp-1">{{ getToolTitle(item) }}</div>
                </div>
                <div class="flex justify-between">
                  <el-text size="small">{{ getLocalizedCategory(item.cate) }}</el-text>
                  <!-- <el-button :icon="Star" circle size="small" @click.prevent="collect(item.id)" type="warning" :plain="!toolsStore.collectIds.includes(item.id)"/> -->
                </div>
              </div>
            </div>
            <div class="flex justify-between items-center mt-2">
              <el-text line-clamp="2">{{ getToolDesc(item) }}</el-text>
            </div>
          </router-link>
          <!-- 占位 div -->
          <div class="w-[24%] c-md:w-[24%] c-sm:w-[32%] "></div>
      </div>
    </div>

    <!-- 返回顶部 -->
    <el-backtop :right="10" :bottom="50" />
  </div>
</template>

<style scoped>
.self-card-div:after{
  content: "";
  width: 24%
}
</style>