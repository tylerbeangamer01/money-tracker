import { CategoryList } from '@/features/categories/CategoryList'
import { useCategories } from '@/features/categories/hooks'

export function CategoriesPage() {
  const { data: categories = [], isPending, error } = useCategories()

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Categories</h1>
      {isPending ? (
        <p className="text-slate-500">Loading…</p>
      ) : error ? (
        <p className="text-expense">Failed to load categories: {error.message}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <CategoryList type="income" categories={categories.filter((c) => c.type === 'income')} />
          <CategoryList
            type="expense"
            categories={categories.filter((c) => c.type === 'expense')}
          />
        </div>
      )}
    </div>
  )
}
