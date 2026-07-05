import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { searchBooks, parseInput } from '@/lib/fanqie-api'

export default function SearchPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const [input, setInput] = useState(q)

  const { data, isLoading, error } = useQuery({
    queryKey: ['search', q],
    queryFn: () => searchBooks(q),
    enabled: !!q,
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    const { type, value } = parseInput(trimmed)
    if (type === 'id') {
      navigate(`/book/${value}`)
    } else {
      setParams({ q: value })
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部搜索框 */}
      <FadeIn>
        <header
          className="sticky top-0 z-10 px-4 py-3 flex items-center gap-2"
          style={{ background: 'var(--background)', borderBottom: '1px solid var(--border)' }}
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center"
            style={{
              width: '40px',
              height: '40px',
              color: 'var(--foreground)',
              flexShrink: 0,
            }}
            aria-label="返回"
          >
            <ArrowLeft size={20} />
          </button>
          <form onSubmit={handleSubmit} className="flex-1">
            <div
              className="flex items-center gap-2 px-3"
              style={{
                height: '40px',
                background: 'var(--muted)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <Search size={16} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="搜索书名 / 作者"
                className="flex-1 bg-transparent outline-none border-none"
                style={{ fontSize: 'var(--font-size-label)', color: 'var(--foreground)', minWidth: 0 }}
              />
            </div>
          </form>
        </header>
      </FadeIn>

      <div className="flex-1 px-4 py-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16" style={{ color: 'var(--muted-foreground)' }}>
            <Loader2 size={32} className="animate-spin mb-3" style={{ color: 'var(--primary)' }} />
            <p style={{ fontSize: 'var(--font-size-label)' }}>正在搜索「{q}」...</p>
          </div>
        ) : error ? (
          <div
            className="flex flex-col items-center justify-center py-16"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <AlertCircle size={32} className="mb-3" style={{ color: 'var(--destructive)' }} />
            <p style={{ fontSize: 'var(--font-size-label)' }}>搜索失败，请稍后重试</p>
          </div>
        ) : data?.fallback ? (
          <FadeIn>
            <div
              className="p-4 mb-4 flex items-start gap-3"
              style={{
                background: 'var(--accent)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--accent-foreground)',
              }}
            >
              <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontSize: 'var(--font-size-label)', fontWeight: 600, marginBottom: '4px' }}>
                  搜索受限
                </p>
                <p style={{ fontSize: 'var(--font-size-small)', lineHeight: 1.6 }}>
                  {data.message || '番茄搜索接口被反爬拦截。请改用书籍 ID 或分享链接直接打开书籍详情页。'}
                </p>
              </div>
            </div>
            <div className="text-center py-8">
              <button
                onClick={() => navigate('/')}
                className="font-medium"
                style={{
                  height: '44px',
                  padding: '0 24px',
                  background: 'var(--primary)',
                  color: 'var(--primary-foreground)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--font-size-label)',
                }}
              >
                返回首页用 ID 打开
              </button>
            </div>
          </FadeIn>
        ) : data && data.books.length > 0 ? (
          <>
            <p
              className="mb-3"
              style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}
            >
              共 {data.total} 本相关书籍
            </p>
            <Stagger>
              <div className="space-y-3">
                {data.books.map((book) => (
                  <button
                    key={book.book_id}
                    onClick={() => navigate(`/book/${book.book_id}`)}
                    className="w-full text-left flex gap-3 p-3"
                    style={{
                      background: 'var(--card)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--ds-shadow-sm)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div
                      style={{
                        width: '64px',
                        height: '88px',
                        background: 'var(--muted)',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      {book.cover ? (
                        <img
                          src={book.cover}
                          alt={book.book_name}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                        />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3
                        className="font-semibold truncate"
                        style={{ fontSize: 'var(--font-size-body)', color: 'var(--foreground)' }}
                      >
                        {book.book_name}
                      </h3>
                      <p
                        className="mt-1"
                        style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}
                      >
                        {book.author}
                        {book.category ? ` · ${book.category}` : ''}
                      </p>
                      <p
                        className="mt-1.5 line-clamp-2"
                        style={{
                          fontSize: 'var(--font-size-small)',
                          color: 'var(--muted-foreground)',
                          lineHeight: 1.5,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {book.abstract}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </Stagger>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16" style={{ color: 'var(--muted-foreground)' }}>
            <Search size={32} className="mb-3" />
            <p style={{ fontSize: 'var(--font-size-label)' }}>未找到「{q}」相关书籍</p>
          </div>
        )}
      </div>
    </div>
  )
}
