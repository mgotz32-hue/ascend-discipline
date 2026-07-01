import BottomNav from './BottomNav'

export default function PageLayout({ title, children }) {
  return (
    <div className="min-h-screen bg-black text-white pb-24">
      <div className="max-w-md mx-auto px-5 pt-6">
        {title && (
          <h1 className="text-sm text-muted mb-4 tracking-wide">{title}</h1>
        )}
        {children}
      </div>
      <BottomNav />
    </div>
  )
}
