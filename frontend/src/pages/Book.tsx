import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  Check,
  AlertCircle,
  X,
} from 'lucide-react'
import { FadeIn, Stagger } from '@/components/MotionPrimitives'
import { getBook, exportFullTxt, downloadTxt } from '@/lib/fanqie-api'

export default function BookPage() {
  const { bookId = '' } = useParams()
  const navigate = useNavigate()
  const [abstractOpen, setAbstractOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [exportError, setExportError] = useState<string | null>(null)
  const [exportDone, setExportDone] = useState(false)

  const { data: book, isLoading, error } = useQuery({
    queryKey: ['book', bookId],
    queryFn: () => getBook(bookId),
    enabled: !!bookId,
  })

  const handleExport = async () => {
    if (!book || !book.item_ids?.length || exporting) return
    setExporting(true)
    setExportError(null)
    setExportDone(false)
    setProgress({ done: 0, total: book.item_ids.length })
    try {
      const txt = await exportFullTxt(
        book.book_name,
        book.author,
        book.item_ids,
        (done, total) => setProgress({ done, total })
      )
      downloadTxt(`${book.book_name} - ${book.author || '佚名'}`, txt)
      setExportDone(true)
      setTimeout(() => {
        setExporting(false)
        setExportDone(false)
      }, 2000)
    } catch (e: any) {
      setExportError(e.message || '导出失败')
      setExporting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ color: 'var(--muted-foreground)' }}>
        <Loader2 size={32} className="animate-spin mb-3" style={{ color: 'var(--primary)' }} />
        <p style={{ fontSize: 'var(--font-size-label)' }}>加载中...</p>
      </div>
    )
  }

  if (error || !book) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ color: 'var(--muted-foreground)' }}>
        <AlertCircle size={32} className="mb-3" style={{ color: 'var(--destructive)' }} />
        <p style={{ fontSize: 'var(--font-size-label)', textAlign: 'center' }}>
          {(error as Error)?.message || '书籍加载失败'}
        </p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 font-medium"
          style={{
            height: '40px',
            padding: '0 20px',
            background: 'var(--primary)',
            color: 'var(--primary-foreground)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--font-size-label)',
          }}
        >
          返回首页
        </button>
      </div>
    )
  }

  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <div className="min-h-screen flex flex-col" style={{ paddingBottom: '88px' }}>
      {/* 顶部栏 */}
      <FadeIn>
        <header
          className="sticky top-0 z-10 px-4 py-3 flex items-center"
          style={{ background: 'var(--background)', borderBottom: '1px solid var(--border)' }}
        >
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center"
            style={{ width: '40px', height: '40px', color: 'var(--foreground)' }}
            aria-label="返回"
          >
            <ArrowLeft size={20} />
          </button>
          <h1
            className="font-semibold truncate ml-2"
            style={{ fontSize: 'var(--font-size-title)', color: 'var(--foreground)' }}
          >
            {book.book_name}
          </h1>
        </header>
      </FadeIn>

      {/* 书籍信息 */}
      <FadeIn delay={0.05}>
        <section className="px-5 py-5 flex gap-4">
          <div
            style={{
              width: '110px',
              height: '154px',
              background: 'var(--muted)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              flexShrink: 0,
              boxShadow: 'var(--ds-shadow-md)',
            }}
          >
            {book.cover ? (
              <img
                src={book.cover}
                alt={book.book_name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--muted-foreground)' }}>
                <BookOpen size={32} />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
            <div>
              <h2
                className="font-bold leading-tight"
                style={{ fontSize: 'var(--font-size-headline)', color: 'var(--foreground)' }}
              >
                {book.book_name}
              </h2>
              <p
                className="mt-2"
                style={{ fontSize: 'var(--font-size-label)', color: 'var(--muted-foreground)' }}
              >
                {book.author || '佚名'}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {book.category ? (
                  <span
                    className="px-2 py-0.5"
                    style={{
                      fontSize: 'var(--font-size-small)',
                      background: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {book.category}
                  </span>
                ) : null}
                {book.word_count > 0 ? (
                  <span
                    className="px-2 py-0.5"
                    style={{
                      fontSize: 'var(--font-size-small)',
                      background: 'var(--muted)',
                      color: 'var(--muted-foreground)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {(book.word_count / 10000).toFixed(1)} 万字
                  </span>
                ) : null}
                <span
                  className="px-2 py-0.5"
                  style={{
                    fontSize: 'var(--font-size-small)',
                    background: 'var(--muted)',
                    color: 'var(--muted-foreground)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  {book.chapter_total || book.item_ids?.length || 0} 章
                </span>
              </div>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* 简介 */}
      {book.abstract ? (
        <FadeIn delay={0.1}>
          <section className="px-5 mb-5">
            <div
              className="p-4"
              style={{
                background: 'var(--card)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
              }}
            >
              <p
                style={{
                  fontSize: 'var(--font-size-label)',
                  color: 'var(--foreground)',
                  lineHeight: 1.7,
                  display: abstractOpen ? 'block' : '-webkit-box',
                  WebkitLineClamp: abstractOpen ? 'unset' : 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {book.abstract}
              </p>
              <button
                onClick={() => setAbstractOpen(!abstractOpen)}
                className="mt-2 flex items-center gap-1 font-medium"
                style={{ fontSize: 'var(--font-size-small)', color: 'var(--primary)' }}
              >
                {abstractOpen ? (
                  <>收起 <ChevronUp size={14} /></>
                ) : (
                  <>展开全部 <ChevronDown size={14} /></>
                )}
              </button>
            </div>
          </section>
        </FadeIn>
      ) : null}

      {/* 章节目录 */}
      <FadeIn delay={0.15}>
        <section className="px-5 flex-1">
          <div className="flex items-center justify-between mb-3">
            <h3
              className="font-semibold"
              style={{ fontSize: 'var(--font-size-title)', color: 'var(--foreground)' }}
            >
              章节目录
            </h3>
            <span style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
              最新 {book.chapters?.length || 0} 章 · 共 {book.chapter_total || book.item_ids?.length || 0} 章
            </span>
          </div>
          {book.chapters?.length ? (
            <Stagger>
              <div
                className="py-1"
                style={{
                  background: 'var(--card)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                }}
              >
                {book.chapters.map((ch, i) => (
                  <div
                    key={ch.item_id || i}
                    className="px-4 py-3 flex items-center gap-3"
                    style={{
                      borderBottom: i < book.chapters.length - 1 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <span
                      style={{
                        fontSize: 'var(--font-size-small)',
                        color: 'var(--muted-foreground)',
                        width: '32px',
                        flexShrink: 0,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="flex-1 truncate"
                      style={{ fontSize: 'var(--font-size-label)', color: 'var(--foreground)' }}
                    >
                      {ch.title}
                    </span>
                    {ch.need_pay ? (
                      <span style={{ fontSize: '10px', color: 'var(--warning)' }}>付费</span>
                    ) : null}
                  </div>
                ))}
              </div>
            </Stagger>
          ) : (
            <p style={{ fontSize: 'var(--font-size-label)', color: 'var(--muted-foreground)' }}>
              暂无章节目录
            </p>
          )}
        </section>
      </FadeIn>

      {/* 底部固定导出栏 */}
      <div
        className="fixed left-0 right-0 px-4 py-3"
        style={{
          bottom: 0,
          background: 'var(--background)',
          borderTop: '1px solid var(--border)',
          zIndex: 20,
        }}
      >
        <div className="mx-auto" style={{ maxWidth: '480px' }}>
          <button
            onClick={handleExport}
            disabled={exporting || !book.item_ids?.length}
            className="w-full flex items-center justify-center gap-2 font-semibold"
            style={{
              height: '52px',
              background: exporting ? 'var(--muted)' : 'var(--primary)',
              color: exporting ? 'var(--muted-foreground)' : 'var(--primary-foreground)',
              borderRadius: 'var(--radius-lg)',
              fontSize: 'var(--font-size-body)',
              boxShadow: 'var(--ds-shadow-md)',
              cursor: exporting ? 'not-allowed' : 'pointer',
              opacity: !book.item_ids?.length ? 0.5 : 1,
            }}
          >
            {exporting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                导出中 {percent}% ({progress.done}/{progress.total})
              </>
            ) : exportDone ? (
              <>
                <Check size={18} />
                导出成功
              </>
            ) : (
              <>
                <Download size={18} />
                一键导出全本 TXT
              </>
            )}
          </button>
          {!book.item_ids?.length ? (
            <p
              className="text-center mt-1.5"
              style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}
            >
              未获取到章节列表，无法导出
            </p>
          ) : null}
        </div>
      </div>

      {/* 导出进度弹窗 */}
      {exporting ? (
        <div
          className="fixed inset-0 flex items-center justify-center px-8"
          style={{ background: 'oklch(0 0 0 / 0.5)', zIndex: 50 }}
        >
          <div
            className="w-full p-5"
            style={{
              background: 'var(--card)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--ds-shadow-xl)',
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Loader2 size={18} className="animate-spin" style={{ color: 'var(--primary)' }} />
              <span className="font-semibold" style={{ fontSize: 'var(--font-size-body)', color: 'var(--foreground)' }}>
                正在下载章节
              </span>
            </div>
            <div
              style={{
                height: '8px',
                background: 'var(--muted)',
                borderRadius: '999px',
                overflow: 'hidden',
                marginBottom: '8px',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${percent}%`,
                  background: 'var(--primary)',
                  borderRadius: '999px',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <p style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)' }}>
              {progress.done} / {progress.total} 章 · {percent}%
            </p>
          </div>
        </div>
      ) : null}

      {/* 导出错误弹窗 */}
      {exportError ? (
        <div
          className="fixed inset-0 flex items-center justify-center px-8"
          style={{ background: 'oklch(0 0 0 / 0.5)', zIndex: 50 }}
          onClick={() => setExportError(null)}
        >
          <div
            className="w-full p-5"
            style={{ background: 'var(--card)', borderRadius: 'var(--radius-lg)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <AlertCircle size={20} style={{ color: 'var(--destructive)', flexShrink: 0, marginTop: 2 }} />
              <div className="flex-1">
                <p className="font-semibold mb-1" style={{ fontSize: 'var(--font-size-body)', color: 'var(--foreground)' }}>
                  导出失败
                </p>
                <p style={{ fontSize: 'var(--font-size-small)', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                  {exportError}
                </p>
              </div>
              <button
                onClick={() => setExportError(null)}
                style={{ color: 'var(--muted-foreground)' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
