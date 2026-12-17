import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, setI18nLocale, type Locale } from '@/lang'
import { getCurrentElementLocale } from '@/lang/elementLocales'

export const useLocaleStore = defineStore('locale', () => {
  const storedLocale = localStorage.getItem('locale') as Locale | null
  const currentLocale = ref<Locale>(
    storedLocale && SUPPORTED_LOCALES.includes(storedLocale) ? storedLocale : DEFAULT_LOCALE
  )

  const availableLocales = SUPPORTED_LOCALES
  const isZh = computed(() => currentLocale.value === 'zh')
  const isEn = computed(() => currentLocale.value === 'en')

  async function setLocale(locale: Locale) {
    if (!SUPPORTED_LOCALES.includes(locale)) return
    currentLocale.value = locale
    localStorage.setItem('locale', locale)
    await setI18nLocale(locale)
  }

  async function initLocale() {
    await setI18nLocale(currentLocale.value)
  }

  return {
    currentLocale,
    availableLocales,
    isZh,
    isEn,
    setLocale,
    initLocale,
  }
})
