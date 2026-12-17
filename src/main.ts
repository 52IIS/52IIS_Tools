import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
//vite-plugin-svg-icons
import 'virtual:svg-icons-register'
//router
import router from './router'
//styles
import './styles/tailwind.css'
//element-plus css
import 'element-plus/dist/index.css'
//pinia
import pinia from './store'
//i18n
import i18n from './lang'
import { useLocaleStore } from './store/modules/locale'
import { getCurrentElementLocale } from './lang/elementLocales'
//v-md-editor
import { setupMdEditor } from './plugins/v-md-editor'
//default-passive-events
import 'default-passive-events'

async function initApp() {
  const app = createApp(App)

  // 安装仓库
  app.use(pinia)

  // 初始化 locale store（从 localStorage 读取偏好）
  const localeStore = useLocaleStore()
  await localeStore.initLocale()

  // 安装 i18n
  app.use(i18n)

  // 安装路由
  app.use(router)

  // Element Plus 按当前语言动态配置
  const elLocale = getCurrentElementLocale()
  app.use(ElementPlus, { locale: elLocale })

  setupMdEditor(app)
  app.mount('#app')
}

initApp()
