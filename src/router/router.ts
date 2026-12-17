import { pdfRoute } from './pdfRouter'
import { chartRoute } from './chartRouter'
import { queryRoute } from './queryRouter'
import { otherRoute } from './otherRouter'

// 将路由的绝对路径转为相对路径（用于 /:locale 子路由）
function toRelativePath(routes: any[]): any[] {
  return routes.map(r => ({
    ...r,
    path: r.path.startsWith('/') ? r.path.slice(1) : r.path,
  }))
}

// 收集所有旧路径（用于生成旧链接重定向规则）
function collectOldPaths(routes: any[]): string[] {
  const paths: string[] = []
  for (const r of routes) {
    if (r.children) {
      paths.push(...collectOldPaths(r.children).map(p => r.path + '/' + p))
    } else if (r.path && !r.path.includes(':') && !r.path.includes('*') && r.path !== '/404') {
      paths.push(r.path)
    }
  }
  return paths
}

const commonRoutes = [
  //首页
  {
    path: '',
    component: () => import('@/components/Home/Home.vue'),
    name: 'home',
    meta: {
      keywords: '52IIS-Tools-Web,在线工具,开发人员工具,时间戳转换,加密,解密,md5,进制转换,二维码,正则表达式,json格式化,照片处理,字数统计',
      description: '52IIS-Tools-Web,在线工具,在线工具大全,开发人员工具,日常生活工具,办公助手,时间戳转换,加密,解密,md5,进制转换,二维码,正则表达式,json格式化,照片处理,字数统计',
    }
  },
  //图表路由
  ...chartRoute,
  //PDF路由
  ...pdfRoute,
  //查询路由
  ...queryRoute,
  //其他工具路由
  ...otherRoute,
  // 关于
  {
    path: '/about',
    component: () => import('@/components/Home/About.vue'),
    name: 'about',
    meta: {
      title: "关于",
      keywords: '关于52IIS,52IIS工具箱,关于工具站',
      description: '',
    }
  },
  // 友情连接
  {
    path: '/link',
    component: () => import('@/components/Home/Link.vue'),
    name: 'link',
    meta: {
      title: "友情连接",
      keywords: '友情连接,网站链接',
      description: '',
    }
  },
  // 404
  {
    path: '/404',
    component: () => import('@/components/404/404.vue'),
    name: '404',
    meta: {
      title: "404"
    }
  },
]

// 所有旧路径（无语言前缀）→ 用于生成重定向
const oldPaths = collectOldPaths(commonRoutes)

//对外暴露配置路由(常量路由)
export const constantRoute = [
  // 带语言前缀的主路由
  {
    path: '/:locale',
    children: toRelativePath(commonRoutes),
  },
  // 根路径重定向到默认语言
  { path: '/', redirect: '/zh/' },
  // 旧链接兼容层 → 重定向到中文版
  ...oldPaths.map(p => ({ path: p, redirect: `/zh${p}` })),
  { path: '/404', redirect: '/zh/404' },
  // 兜底重定向
  { path: '/:pathMatch(.*)*', redirect: '/zh/404' },
]
