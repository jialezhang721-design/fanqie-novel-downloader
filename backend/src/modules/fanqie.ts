import { Router, type Request, type Response } from 'express'
import { z } from 'zod'
import { decryptContent } from './font-decrypt.js'

export const fanqieRouter: any = Router()

const FANQIE_BASE = 'https://fanqienovel.com'

const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

const HEADERS: Record<string, string> = {
  'User-Agent': UA,
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'zh-CN,zh;q=0.9',
  Referer: FANQIE_BASE,
  'Cache-Control': 'no-cache',
}

// ------------------------------------------------------------
// 工具函数
// ------------------------------------------------------------

function extractInitialState(html: string): any | null {
  const idx = html.indexOf('window.__INITIAL_STATE__=')
  if (idx < 0) return null
  const start = html.indexOf('{', idx)
  if (start < 0) return null
  let depth = 0
  let inStr = false
  let esc = false
  for (let i = start; i < html.length; i++) {
    const c = html[i]
    if (esc) { esc = false; continue }
    if (c === '\\') { esc = true; continue }
    if (c === '"') { inStr = !inStr; continue }
    if (inStr) continue
    if (c === '{') depth++
    else if (c === '}') {
      depth--
      if (depth === 0) {
        try { return JSON.parse(html.slice(start, i + 1)) }
        catch { return null }
      }
    }
  }
  return null
}

async function fetchWithRetry(url: string, retries = 2, timeoutMs = 15000): Promise<any> {
  let lastErr: any
  for (let i = 0; i <= retries; i++) {
    const ctrl: any = new (AbortController as any)()
    const t = setTimeout(() => (ctrl as any).abort(), timeoutMs)
    try {
      const resp = await fetch(url, { headers: HEADERS, signal: (ctrl as any).signal } as any)
      clearTimeout(t)
      if (resp.ok || resp.status === 404) return resp
      lastErr = new Error(`HTTP ${resp.status}`)
    } catch (e) {
      clearTimeout(t)
      lastErr = e
    }
  }
  throw lastErr
}

// ------------------------------------------------------------
// 1. 搜索书籍（直接返回 fallback）
// ------------------------------------------------------------
fanqieRouter.get('/search', async (_req: Request, res: Response) => {
  res.json({
    books: [],
    total: 0,
    fallback: true,
    message:
      '番茄搜索接口被反爬拦截。请改用书籍 ID、网页链接或分享链接直接打开，或从首页热门推荐中选择。',
  })
})

// ------------------------------------------------------------
// 2. 书籍详情 + 章节目录
// ------------------------------------------------------------
fanqieRouter.get('/book/:bookId', async (req: Request, res: Response) => {
  const bookId: string = req.params.bookId as any as string
  if (!/^\d+$/.test(bookId)) {
    res.status(400).json({ error: '书籍 ID 应为纯数字' })
    return
  }

  try {
    const url = `${FANQIE_BASE}/page/${bookId}`
    const resp: any = await fetchWithRetry(url)
    const html: string = await resp.text()
    const state: any = extractInitialState(html)
    if (!state) {
      res.status(404).json({ error: '未找到书籍信息，可能书籍 ID 无效或被下架' })
      return
    }

    const page = state?.page || {}
    const chapterList = page.chapterList || []
    const rawIds: any = page.itemIds || []
    const itemIds: string[] = (Array.isArray(rawIds) ? rawIds : [rawIds]).map((id: any) => String(id))

    const chapters = chapterList.map((c: any, i: number) => ({
      item_id: String(c.itemId || c.item_id || ''),
      title: c.title || `第${i + 1}章`,
      need_pay: c.needPay ? 1 : 0,
    }))

    res.json({
      book_id: bookId,
      book_name: page.bookName || '',
      author: page.author || '',
      abstract: page.abstract || '',
      cover: page.thumbUri || '',
      category: page.category || page.genre || '',
      word_count: page.wordNumber || 0,
      chapter_total: Number(page.chapterTotal) || itemIds.length || chapters.length,
      last_chapter_title: page.chapterList?.[0]?.title || '',
      chapters,
      item_ids: itemIds,
    })
  } catch (e: any) {
    res.status(502).json({ error: `获取书籍失败：${e.message || e}` })
  }
})

// ------------------------------------------------------------
// 3. 单章内容（含字体解密）
// ------------------------------------------------------------
fanqieRouter.get('/chapter/:itemId', async (req: Request, res: Response) => {
  const itemId: string = req.params.itemId as any as string
  if (!/^\d+$/.test(itemId)) {
    res.status(400).json({ error: '章节 ID 应为纯数字' })
    return
  }

  try {
    const url = `${FANQIE_BASE}/reader/${itemId}`
    const resp: any = await fetchWithRetry(url)
    const html: string = await resp.text()
    const state: any = extractInitialState(html)
    if (!state) {
      res.status(404).json({ error: '未找到章节内容' })
      return
    }

    const cd = state?.reader?.chapterData || {}
    const title = cd.title || ''
    const content = decryptContent(String(cd.content || ''))

    res.json({
      item_id: itemId,
      title,
      content,
      book_name: cd.bookName || '',
      author: cd.author || '',
    })
  } catch (e: any) {
    res.status(502).json({ error: `获取章节失败：${e.message || e}` })
  }
})

// ------------------------------------------------------------
// 4. 批量章节内容（一次最多 30 章）
// ------------------------------------------------------------
const BatchSchema = z.object({
  item_ids: z.array(z.string()).min(1).max(30),
})

fanqieRouter.post('/batch-chapters', async (req: Request, res: Response) => {
  const parsed = BatchSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: '请求参数无效' })
    return
  }
  const ids = (parsed as any).data.item_ids

  try {
    const results = await Promise.all(
      ids.map(async (id: string) => {
        try {
          const url = `${FANQIE_BASE}/reader/${id}`
          const resp: any = await fetchWithRetry(url)
          const html: string = await resp.text()
          const state: any = extractInitialState(html)
          const cd = state?.reader?.chapterData || {}
          const title = cd.title || ''
          const content = decryptContent(String(cd.content || ''))
          return { item_id: id, title, content, ok: true }
        } catch (e: any) {
          return { item_id: id, title: '', content: '', ok: false, error: e.message }
        }
      })
    )
    res.json({ results })
  } catch (e: any) {
    res.status(502).json({ error: `批量获取失败：${e.message || e}` })
  }
})
