import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { CategoryItem } from '@/features/categories/CategoryItem'
import { categoryErrorMessage } from '@/features/categories/errors'
import { useCreateCategory } from '@/features/categories/hooks'
import { cn } from '@/lib/cn'
import type { Category, TransactionType } from '@/types/transaction'

const titles: Record<TransactionType, string> = {
  income: 'Income',
  expense: 'Expense',
}

interface CategoryListProps {
  type: TransactionType
  categories: Category[]
}

export function CategoryList({ type, categories }: CategoryListProps) {
  const [name, setName] = useState('')
  const create = useCreateCategory()

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    create.mutate({ name: trimmed, type }, { onSuccess: () => setName('') })
  }

  return (
    <Card className="space-y-3">
      <h2 className={cn('font-semibold', type === 'income' ? 'text-income' : 'text-expense')}>
        {titles[type]}
      </h2>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          placeholder={`New ${titles[type].toLowerCase()} category`}
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (create.error) create.reset()
          }}
        />
        <Button type="submit" disabled={create.isPending || !name.trim()}>
          Add
        </Button>
      </form>
      {create.error && <p className="text-xs text-expense">{categoryErrorMessage(create.error)}</p>}

      {categories.length === 0 ? (
        <p className="text-sm text-slate-500">No categories yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {categories.map((category) => (
            <CategoryItem key={category.id} category={category} />
          ))}
        </ul>
      )}
    </Card>
  )
}
