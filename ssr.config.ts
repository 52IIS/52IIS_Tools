import {constantRoute} from "./src/router/router"
import vitePluginSeoPrerender from "vite-plugin-seo-prerender";
import { SUPPORTED_LOCALES } from './src/lang'

function getChildPaths(routes: any[]): string[] {
  const paths: string[] = []
  for (const r of routes) {
    if (r.children) {
      for (const child of r.children) {
        if (child.path && !child.path.includes(':') && !child.path.includes('*') && child.path !== '404') {
          paths.push(child.path)
        }
      }
    }
  }
  return paths
}

export function seoperender(){
    // 获取所有子路由路径（无前导 /）
    const childPaths = getChildPaths(constantRoute)
    const filterPath = ['/:pathMatch(.*)*', '/404']

    // 为每种语言生成预渲染路径列表
    const allRoutes: string[] = []
    for (const locale of SUPPORTED_LOCALES) {
      allRoutes.push(`/${locale}/`)
      for (const p of childPaths) {
        allRoutes.push(`/${locale}/${p}`)
      }
    }

    return vitePluginSeoPrerender({
        routes: allRoutes.filter(path => !filterPath.includes(path)),
        network: true,
    })
}
