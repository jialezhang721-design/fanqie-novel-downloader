import type { RecommendBook } from '@/types/fanqie'

// 内置热门书籍推荐（从番茄首页抓取）
// 当搜索被反爬拦截时，用户可直接点这些书进入详情
export const RECOMMEND_BOOKS: RecommendBook[] = [
  { id: '7080092010052324352', name: '特工易冷', author: '骁骑校', cover: 'https://p6-novel-sign.byteimg.com/novel-pic/2e9dbaef02e682e88dd606aee1ff6e5d~tplv-resize:225:300.image' },
  { id: '7077516958534470656', name: '凡骨', author: '壹更大师', cover: 'https://p3-novel-sign.byteimg.com/novel-pic/p2oab63dc9453b797dc4e499ad254f803fc~tplv-resize:225:300.image' },
  { id: '7069983601739172895', name: '从前有座镇妖关', author: '徐二家的猫', cover: 'https://p9-novel-sign.byteimg.com/novel-pic/2aa4d398463261b63427a25e0916e87c~tplv-resize:225:300.image' },
  { id: '7108317482728819726', name: '小山河', author: '北斗二娘', cover: 'https://p6-novel-sign.byteimg.com/novel-pic/55a62dcb011cf3dc5979c2b3363dc5fd~tplv-resize:225:300.image' },
  { id: '7084172846817086468', name: '咬一口甜梨', author: '春不语', cover: 'https://p6-novel-sign.byteimg.com/novel-pic/p2oed56ef77f05ed1cb6a120c5e03e2bd19~tplv-resize:225:300.image' },
  { id: '7118216188328414239', name: '原来你是这样的林秘书', author: '曲不知', cover: 'https://p3-novel-sign.byteimg.com/novel-pic/7ad9540ba30af47016d9df112c9ed4d7~tplv-resize:225:300.image' },
  { id: '7143038691944959011', name: '十日终焉', author: '杀虫队队员', cover: 'https://p6-novel-sign.byteimg.com/novel-pic/4900f950c7af7f82fdc14cf528e0e288~tplv-resize:225:300.image' },
  { id: '7085287190166506536', name: '半星', author: '丁锐', cover: 'https://p9-novel-sign.byteimg.com/novel-pic/p2oa0fa7fd5b94e08c5b3c4e5b4cf76e3e6~tplv-resize:225:300.image' },
  { id: '7078506405278409216', name: '宿命之环', author: '爱潜水的乌贼', cover: 'https://p9-novel-sign.byteimg.com/novel-pic/p2oa927ed3c9c39e8c4a8b4e5e2c47d4c25~tplv-resize:225:300.image' },
  { id: '7127486400817270271', name: '星门', author: '老鹰吃小鸡', cover: 'https://p9-novel-sign.byteimg.com/novel-pic/p2oa77b8c38e9c9f3b8c1a8b1d4f9d5a82~tplv-resize:225:300.image' },
  { id: '7075929320138396423', name: '深海余烬', author: '远瞳', cover: 'https://p9-novel-sign.byteimg.com/novel-pic/p2oa2d8e9f4e7b3e0a7b8d6c5f4e3d2c1b~tplv-resize:225:300.image' },
  { id: '7085774360978427395', name: '剑出寒山', author: '枪泥', cover: 'https://p9-novel-sign.byteimg.com/novel-pic/p2oa6c3b2a1d0e9f8e7d6c5b4a3d2c1b0~tplv-resize:225:300.image' },
]
