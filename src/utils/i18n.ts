import i18n from '@/lang'
import type { ToolsInfo } from '@/menu/tools.type'

/**
 * 获取本地化字符串
 * 尝试从 i18n 获取翻译，失败时返回 fallback 值
 */
export function getLocalizedString(key: string, fallback: string): string {
  try {
    const result = i18n.global.t(key)
    return result !== key ? result : fallback
  } catch {
    return fallback
  }
}

/**
 * 获取工具的本地化标题和描述
 * 如果有 key 字段且存在翻译，使用翻译；否则使用原始值
 */
export function getLocalizedTool(tool: ToolsInfo): { title: string; desc: string } {
  if (tool.key) {
    return {
      title: getLocalizedString(`tools.${tool.key}.title`, tool.title),
      desc: getLocalizedString(`tools.${tool.key}.desc`, tool.desc),
    }
  }
  return { title: tool.title, desc: tool.desc }
}

/**
 * 获取工具分类的本地化标题
 */
export function getLocalizedCategory(cateTitle: string): string {
  const cateKeyMap: Record<string, string> = {
    '开发运维': 'categories.devops',
    '文本处理': 'categories.text',
    '图片处理': 'categories.image',
    '选择随机': 'categories.random',
    '数据图表': 'categories.chart',
    '查询相关': 'categories.query',
    'PDF工具箱': 'categories.pdf',
    'PDF工具': 'categories.pdf',
    '其他工具': 'categories.other',
  }
  const key = cateKeyMap[cateTitle]
  if (key) {
    return getLocalizedString(key, cateTitle)
  }
  return cateTitle
}
