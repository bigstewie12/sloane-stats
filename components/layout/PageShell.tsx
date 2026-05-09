import Header from './Header'
import BottomNav from './BottomNav'

export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-4 pb-28">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
