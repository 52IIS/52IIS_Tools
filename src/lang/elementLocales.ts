// Element Plus locale 动态加载与切换
// 通过 Pinia locale store 驱动，在 setI18nLocale 中调用

let cachedElementLocale: any = null

export async function getElementLocale(locale: string) {
  if (locale === 'zh') {
    cachedElementLocale = (await import('element-plus/dist/locale/zh-cn.mjs')).default
  } else if (locale === 'zh-TW') {
    cachedElementLocale = (await import('element-plus/dist/locale/zh-tw.mjs')).default
  } else if (locale === 'en') {
    cachedElementLocale = (await import('element-plus/dist/locale/en.mjs')).default
  }
  return cachedElementLocale
}

export function getCurrentElementLocale() {
  return cachedElementLocale
}
