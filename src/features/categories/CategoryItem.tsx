import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { categoryErrorMessage } from '@/features/categories/errors'
import { useDeleteCategory, useRenameCategory } from '@/features/categories/hooks'
import type { Category } from '@/types/transaction'

export function CategoryItem({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const rename = useRenameCategory()
  const remove = useDeleteCategory()
  const error = rename.error ?? remove.error

  function startEditing() {
    setName(category.name)
    rename.reset()
    setEditing(true)
  }

  function handleRename(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || trimmed === category.name) {
      setEditing(false)
      return
    }
    rename.mutate({ id: category.id, name: trimmed }, { onSuccess: () => setEditing(false) })
  }

  function handleDelete() {
    if (!window.confirm(`Delete category "${category.name}"?`)) return
    remove.mutate(category.id)
  }

  return (
    <li className="py-2">
      {editing ? (
        <form onSubmit={handleRename} className="flex items-center gap-2">
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
            className="py-1"
          />
          <Button type="submit" size="sm" disabled={rename.isPending}>
            Save
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </form>
      ) : (
        <div className="flex items-center gap-2">
          <span className="flex-1 truncate">{category.name}</span>
          <Button variant="ghost" size="sm" onClick={startEditing}>
            Rename
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={remove.isPending}>
            Delete
          </Button>
        </div>
      )}
      {error && <p className="mt-1 text-xs text-expense">{categoryErrorMessage(error)}</p>}
    </li>
  )
}
