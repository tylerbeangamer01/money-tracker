import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">404</h1>
      <Link to="/" className="mt-2 inline-block text-sm text-slate-500 underline">
        Back to home
      </Link>
    </div>
  )
}
