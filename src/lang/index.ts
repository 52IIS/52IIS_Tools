import { createI18n } from 'vue-i18n'
import { getElementLocale } from './elementLocales'

export const SUPPORTED_LOCALES = ['zh', 'zh-TW', 'en'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'zh'

const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: 'zh',
  messages: {},
  missingWarn: false,
  fallbackWarn: false,
})

export async function loadLocaleMessages(locale: string) {
  const [common, tools, routes] = await Promise.all([
    import(`./${locale}/common.json`),
    import(`./${locale}/tools.json`),
    import(`./${locale}/routes.json`),
  ])
  const messages = {
    ...common.default,
    tools: tools.default,
    routes: routes.default,
  }
  i18n.global.setLocaleMessage(locale, messages)
}

export async function setI18nLocale(locale: string) {
  if (!i18n.global.availableLocales.includes(locale)) {
    await loadLocaleMessages(locale)
  }
  i18n.global.locale.value = locale
  document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale
  getElementLocale(locale)
}

export { getElementLocale }
export default i18n
