<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const currentYear = new Date().getFullYear()
</script>

<template>
  <div class="z-10 p-5 w-full text-center rounded-2xl">
    <el-text>{{ t('footer.desc') }} &copy; {{ currentYear }} <a href="https://github.com/52IIS/52IIS_Tools" target="_blank" class="text-blue-700">52IIS Tools</a></el-text>
  </div>
</template>

<style scoped>

</style>
