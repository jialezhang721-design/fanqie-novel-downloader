// 番茄小说相关类型定义

export interface Book {
  book_id: string
  book_name: string
  author: string
  abstract: string
  cover: string
  category: string
  word_count: number
  score: string
}

export interface SearchResult {
  books: Book[]
  total: number
  fallback?: boolean
  message?: string
}

export interface Chapter {
  item_id: string
  title: string
  need_pay?: number
}

export interface BookDetail {
  book_id: string
  book_name: string
  author: string
  abstract: string
  cover: string
  category: string
  word_count: number
  chapter_total: number
  last_chapter_title: string
  chapters: Chapter[]
  item_ids: string[]
}

export interface ChapterContent {
  item_id: string
  title: string
  content: string
  book_name?: string
  author?: string
  ok?: boolean
  error?: string
}

export interface RecommendBook {
  id: string
  name: string
  author: string
  cover: string
}
