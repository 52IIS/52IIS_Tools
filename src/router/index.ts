//通过vue-router插件实现模板路由配置
import { createRouter, createWebHistory } from 'vue-router'
import { constantRoute } from './router'
import i18n, { SUPPORTED_LOCALES } from '@/lang'
import { getLocalizedRouteMeta } from '@/lang/routeMeta'

//创建路由器
const router = createRouter({
  //路由模式hash
  // history: createWebHashHistory(),
  history: createWebHistory(),
  routes: constantRoute,
  //滚动行为
  scrollBehavior() {
    return {
      left: 0,
      top: 0,
    }
  },
})

// 前置守卫：处理无语言前缀路径 + 同步 locale store
router.beforeEach((to, _from, next) => {
  const firstSegment = to.path.split('/')[1]
  const hasLocalePrefix = (SUPPORTED_LOCALES as readonly string[]).includes(firstSegment)

  if (!hasLocalePrefix) {
    // 没有语言前缀 → 获取用户偏好语言或默认中文
    const savedLang = localStorage.getItem('locale')
    const isValidLocale = savedLang && (SUPPORTED_LOCALES as readonly string[]).includes(savedLang)
    const defaultLang = isValidLocale ? savedLang : 'zh'
    const newPath = `/${defaultLang}${to.path === '/' ? '/' : to.path}`
    return next({ path: newPath, replace: true })
  }

  // 校验 locale 参数是否在支持列表中
  if (!(SUPPORTED_LOCALES as readonly string[]).includes(firstSegment)) {
    return next({ path: '/zh' + to.path.slice(firstSegment.length + 1), replace: true })
  }

  next()
})

//路由后置守卫：动态注入 meta + hreflang（支持多语言 localize）
router.afterEach((to) => {
  // 获取当前语言
  const locale = (to.params.locale as string) || 'zh'
  document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale

  // 获取基础路径（去除语言前缀）
  const basePath = '/' + to.path.split('/').slice(2).join('/') || '/'

  // 尝试从本地化 routes.json 获取 meta，fallback 到路由定义 meta
  const localizedMeta = getLocalizedRouteMeta(basePath, locale)
  const { title, keywords, description } = localizedMeta || {
    title: to.meta.title as string || '',
    keywords: to.meta.keywords as string || '',
    description: to.meta.description as string || '',
  }

  //详情页标题
  const detailTitle = title
  //设置title
  if (detailTitle) {
    document.title = detailTitle + ' - ' + i18n.global.t('site.title')
  } else {
    document.title = i18n.global.t('site.title') + ' - ' + i18n.global.t('footer.desc')
  }

  //设置meta
  document.querySelector('meta[name="keywords"]')?.setAttribute("content", `${keywords || ''}`)
  document.querySelector('meta[name="description"]')?.setAttribute("content", `${description || ''}`)
  //设置meta og
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", `${document.title}`)
  document.querySelector('meta[property="og:site_name"]')?.setAttribute("content", `${document.title}`)
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", `${description || ''}`)

  // 更新 og:locale
  const ogLocaleMap: Record<string, string> = { zh: 'zh_CN', 'zh-TW': 'zh_TW' }
  const ogLocale = ogLocaleMap[locale] || locale
  document.querySelector('meta[property="og:locale"]')?.setAttribute("content", ogLocale)

  // 更新 canonical url
  const canonical = document.querySelector('link[rel="canonical"]')
  if (canonical) {
    canonical.setAttribute('href', `https://www.52iis.com${to.path}`)
  }
})
export default router
