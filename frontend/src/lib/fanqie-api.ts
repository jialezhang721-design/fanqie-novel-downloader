import type { SearchResult, BookDetail, ChapterContent } from '@/types/fanqie'

const BASE = '/api/fanqie'

/** 搜索书籍 */
export async function searchBooks(q: string): Promise<SearchResult> {
  const r = await fetch(`${BASE}/search?q=${encodeURIComponent(q)}`)
  if (!r.ok) throw new Error(`搜索请求失败 (HTTP ${r.status})`)
  return r.json()
}

/** 获取书籍详情 + 章节目录 */
export async function getBook(bookId: string): Promise<BookDetail> {
  const r = await fetch(`${BASE}/book/${bookId}`)
  if (!r.ok) throw new Error(`获取书籍失败 (HTTP ${r.status})`)
  const data = await r.json()
  if (data.error) throw new Error(data.error)
  return data
}

/** 获取单章内容 */
export async function getChapter(itemId: string): Promise<ChapterContent> {
  const r = await fetch(`${BASE}/chapter/${itemId}`)
  if (!r.ok) throw new Error(`获取章节失败 (HTTP ${r.status})`)
  const data = await r.json()
  if (data.error) throw new Error(data.error)
  return data
}

/** 批量获取章节内容（一次最多 30 章） */
export async function batchChapters(
  itemIds: string[]
): Promise<{ results: Array<ChapterContent & { ok: boolean; error?: string }> }> {
  const r = await fetch(`${BASE}/batch-chapters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item_ids: itemIds }),
  })
  if (!r.ok) throw new Error(`批量获取失败 (HTTP ${r.status})`)
  return r.json()
}

/**
 * 解析用户输入，识别类型：
 * - 书籍 ID（纯数字 ≥ 6 位）
 * - 网页链接 fanqienovel.com/page/xxx
 * - 分享链接 changdunovel.com/...book_id=xxx
 * - 关键词（书名/作者）
 */
export function parseInput(input: string): { type: 'id' | 'search'; value: string } {
  const trimmed = input.trim()
  // fanqienovel.com/page/123
  const m1 = trimmed.match(/fanqienovel\.com\/page\/(\d+)/)
  if (m1) return { type: 'id', value: m1[1] }
  // changdunovel.com/...book_id=123 或任意 book_id=123
  const m2 = trimmed.match(/book_id=(\d+)/)
  if (m2) return { type: 'id', value: m2[1] }
  // 纯数字 ≥ 6 位
  if (/^\d{6,}$/.test(trimmed)) return { type: 'id', value: trimmed }
  // 其他：关键词搜索
  return { type: 'search', value: trimmed }
}

/**
 * 一键导出全本 TXT
 * - 按 item_ids 顺序逐批抓取（每批 30 章，并发 3 批）
 * - 通过 onProgress 回调上报进度
 * - 返回 TXT 字符串
 */
export async function exportFullTxt(
  bookName: string,
  author: string,
  itemIds: string[],
  onProgress: (done: number, total: number) => void
): Promise<string> {
  // item_ids 是倒序（最新在前），反转得到正序（第1章在前）
  const ordered = [...itemIds].reverse()
  const total = ordered.length
  const BATCH = 30
  const CONCURRENCY = 3
  const contents: Array<ChapterContent & { ok: boolean }> = new Array(total)

  let done = 0
  // 分批，每批 BATCH 个
  const batches: string[][] = []
  for (let i = 0; i < ordered.length; i += BATCH) {
    batches.push(ordered.slice(i, i + BATCH))
  }

  // 并发处理批次（每 CONCURRENCY 个批次并发）
  for (let i = 0; i < batches.length; i += CONCURRENCY) {
    const window = batches.slice(i, i + CONCURRENCY)
    const startIdx = i * BATCH
    await Promise.all(
      window.map(async (batch, w) => {
        try {
          const { results } = await batchChapters(batch)
          const offset = startIdx + w * BATCH
          results.forEach((r, j) => {
            contents[offset + j] = r
            done++
            onProgress(done, total)
          })
        } catch {
          // 整批失败，标记为空
          const offset = startIdx + w * BATCH
          batch.forEach((id, j) => {
            contents[offset + j] = { item_id: id, title: '', content: '', ok: false }
            done++
            onProgress(done, total)
          })
        }
      })
    )
  }

  // 组装 TXT
  const lines: string[] = []
  lines.push(bookName)
  if (author) lines.push(`作者：${author}`)
  lines.push('')
  lines.push('————————————')
  lines.push('')
  for (let i = 0; i < contents.length; i++) {
    const c = contents[i]
    if (!c) continue
    const title = c.title || `第${i + 1}章`
    lines.push(title)
    lines.push('')
    if (c.content) {
      lines.push(c.content)
    } else {
      lines.push('（本章内容获取失败）')
    }
    lines.push('')
    lines.push('')
  }
  return lines.join('\n')
}

/** 触发浏览器下载 TXT 文件 */
export function downloadTxt(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.txt') ? filename : `${filename}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
