import i18n from './index'

/**
 * 根据当前 locale 获取路由的本地化 meta 信息
 * @param routePath - 路由基础路径（不含语言前缀，如 "/qrcode"）
 * @param locale - 当前语言代码（如 "zh", "en"）
 * @returns { title, keywords, description } 本地化的 meta，不存在时返回 null
 */
export function getLocalizedRouteMeta(routePath: string, locale: string): {
  title: string
  keywords: string
  description: string
} | null {
  try {
    const messages = i18n.global.getLocaleMessage(locale)
    if (!messages || !(messages as any).routes) return null
    const route = (messages as any).routes[routePath]
    if (!route) return null
    return {
      title: route.title || '',
      keywords: route.keywords || '',
      description: route.description || '',
    }
  } catch {
    return null
  }
}
