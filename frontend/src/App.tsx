import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route } from 'react-router-dom';
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatedRoutes } from "@/components/AnimatedRoutes";
import { PageTransition } from "@/components/PageTransition";
import Index from "./pages/Index";
import Search from "./pages/Search";
import Book from "./pages/Book";
import NotFound from "./pages/NotFound";

/**
 * Configure TanStack Query client with optimized defaults
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          {/* 移动端容器：最大宽度 480px，居中 */}
          <div className="min-h-screen" style={{ background: 'var(--background)' }}>
            <div className="mx-auto" style={{ maxWidth: '480px', minHeight: '100vh', background: 'var(--background)', boxShadow: 'var(--ds-shadow-lg)' }}>
              <AnimatedRoutes>
                <Route path="/" data-genie-title="首页" data-genie-key="Home" element={<PageTransition transition="slide-up"><Index /></PageTransition>} />
                <Route path="/search" data-genie-title="搜索结果" data-genie-key="Search" element={<PageTransition transition="slide-fade"><Search /></PageTransition>} />
                <Route path="/book/:bookId" data-genie-title="书籍详情" data-genie-key="Book" element={<PageTransition transition="slide-fade"><Book /></PageTransition>} />
                <Route path="*" data-genie-key="NotFound" data-genie-title="Not Found" element={<PageTransition transition="fade"><NotFound /></PageTransition>} />
              </AnimatedRoutes>
            </div>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App
