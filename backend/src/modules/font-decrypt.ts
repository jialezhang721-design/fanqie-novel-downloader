import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// ============================================================
// 番茄小说字体解密
// 番茄 web 端正文字符使用 Unicode 私有区（U+E000-U+F8FF），
// 需通过固定映射表还原为真实汉字。
//
// 映射表来源：番茄字体文件 dc027189e0ba4cd.woff2 的 glyph name
// 与真实字符的对应关系（社区已逆向）。
// ============================================================

const MAP_PATH = join(process.cwd(), 'src', 'modules', 'fanqie-font-map.json')

let _map: Record<string, string> | null = null

function loadMap(): Record<string, string> {
  if (_map) return _map
  try {
    const raw = readFileSync(MAP_PATH, 'utf8')
    _map = JSON.parse(raw) as Record<string, string>
    return _map!
  } catch {
    _map = {}
    return _map
  }
}

/**
 * 解密番茄小说章节内容
 * @param content 原始 HTML 内容（含私有区字符）
 * @returns 解密后的纯文本（段落用 \n\n 分隔）
 */
export function decryptContent(content: string): string {
  const map = loadMap()
  if (!content) return ''

  let out = ''
  for (const ch of content) {
    const cp = ch.codePointAt(0)!
    if (cp >= 0xe000 && cp <= 0xf8ff) {
      out += map[ch] ?? '□'
    } else {
      out += ch
    }
  }

  // 清理 HTML 标签 + 实体
  return out
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .join('\n\n')
}

/**
 * 检查映射表是否已加载
 */
export function hasFontMap(): boolean {
  return Object.keys(loadMap()).length > 0
}
