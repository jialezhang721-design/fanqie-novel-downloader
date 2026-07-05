import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, BookOpen, Sparkles, Link2, Hash } from 'lucide-react'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { parseInput } from '@/lib/fanqie-api'
import { RECOMMEND_BOOKS } from '@/lib/recommend'

export default function Index() {
  const navigate = useNavigate()
  const [input, setInput] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    const { type, value } = parseInput(trimmed)
    if (type === 'id') {
      navigate(`/book/${value}`)
    } else {
      navigate(`/search?q=${encodeURIComponent(value)}`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部品牌区 */}
      <FadeIn>
        <header
          className="pt-12 pb-6 px-6 text-center"
          style={{ background: 'linear-gradient(180deg, var(--accent) 0%, transparent 100%)' }}
        >
          <div
            className="inline-flex items-center justify-center mb-3"
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'var(--primary)',
              color: 'var(--primary-foreground)',
            }}
          >
            <BookOpen size={28} />
          </div>
          <h1
            className="font-bold tracking-tight"
            style={{ fontSize: 'var(--font-size-headline)', color: 'var(--foreground)' }}
          >
            番茄小说下载
          </h1>
          <p
            className="mt-2"
            style={{ fontSize: 'var(--font-size-label)', color: 'var(--muted-foreground)' }}
          >
            输入书名 / 作者 / 书籍 ID / 链接
          </p>
        </header>
      </FadeIn>

      {/* 搜索框 */}
      <FadeIn delay={0.1}>
        <form onSubmit={handleSubmit} className="px-5 mb-6">
          <div
            className="flex items-center gap-2 px-4"
            style={{
              height: '52px',
              background: 'var(--card)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--ds-shadow-md)',
              border: '1px solid var(--border)',
            }}
          >
            <Search size={20} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="搜索书名 / 作者，或粘贴链接"
              className="flex-1 bg-transparent outline-none border-none"
              style={{
                fontSize: 'var(--font-size-body)',
                color: 'var(--foreground)',
                height: '100%',
                minWidth: 0,
              }}
              autoFocus
            />
            <button
              type="submit"
              className="font-medium"
              style={{
                height: '36px',
                padding: '0 16px',
                background: 'var(--primary)',
                color: 'var(--primary-foreground)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-label)',
                flexShrink: 0,
              }}
            >
              搜索
            </button>
          </div>
        </form>
      </FadeIn>

      {/* 输入示例 */}
      <FadeIn delay={0.15}>
        <div className="px-5 mb-8">
          <div
            className="p-4"
            style={{
              background: 'var(--muted)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--font-size-small)',
              color: 'var(--muted-foreground)',
              lineHeight: 1.7,
            }}
          >
            <div className="flex items-center gap-1.5 mb-2" style={{ color: 'var(--accent-foreground)', fontWeight: 600 }}>
              <Sparkles size={14} />
              <span>支持的输入格式</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-start gap-2">
                <Hash size={13} style={{ marginTop: 3, flexShrink: 0, color: 'var(--primary)' }} />
                <span>书籍 ID：<code style={{ color: 'var(--foreground)' }}>1145141919810</code></span>
              </div>
              <div className="flex items-start gap-2">
                <Link2 size={13} style={{ marginTop: 3, flexShrink: 0, color: 'var(--primary)' }} />
                <span style={{ wordBreak: 'break-all' }}>网页链接：fanqienovel.com/page/...</span>
              </div>
              <div className="flex items-start gap-2">
                <Link2 size={13} style={{ marginTop: 3, flexShrink: 0, color: 'var(--primary)' }} />
                <span style={{ wordBreak: 'break-all' }}>分享链接：changdunovel.com/...book_id=...</span>
              </div>
              <div className="flex items-start gap-2">
                <Search size={13} style={{ marginTop: 3, flexShrink: 0, color: 'var(--primary)' }} />
                <span>关键词：穿越 / 天蚕土豆 / 都市...</span>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* 热门推荐 */}
      <div className="px-5 flex-1 pb-8">
        <FadeIn delay={0.2}>
          <h2
            className="font-semibold mb-3 flex items-center gap-1.5"
            style={{ fontSize: 'var(--font-size-title)', color: 'var(--foreground)' }}
          >
            <Sparkles size={16} style={{ color: 'var(--primary)' }} />
            热门推荐
          </h2>
        </FadeIn>
        <Stagger>
          <div className="grid grid-cols-3 gap-3">
            {RECOMMEND_BOOKS.map((book) => (
              <button
                key={book.id}
                onClick={() => navigate(`/book/${book.id}`)}
                className="text-left"
                style={{
                  background: 'var(--card)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  boxShadow: 'var(--ds-shadow-sm)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ aspectRatio: '3/4', background: 'var(--muted)' }}>
                  {book.cover ? (
                    <img
                      src={book.cover}
                      alt={book.name}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  ) : null}
                </div>
                <div className="p-2">
                  <div
                    className="font-medium truncate"
                    style={{ fontSize: 'var(--font-size-small)', color: 'var(--foreground)' }}
                  >
                    {book.name}
                  </div>
                  <div
                    className="truncate"
                    style={{ fontSize: '11px', color: 'var(--muted-foreground)', marginTop: '2px' }}
                  >
                    {book.author}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Stagger>
      </div>

      {/* 底部说明 */}
      <FadeIn delay={0.3}>
        <footer
          className="text-center py-4 px-6"
          style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}
        >
          仅供个人学习使用 · 请支持正版
        </footer>
      </FadeIn>
    </div>
  )
}
