"use client"

import { useFormStatus } from "react-dom"
import { Trash2 } from "lucide-react"

export function DeleteProductButton({ name }: { name: string }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(`Delete “${name}”? This cannot be undone.`)) {
          event.preventDefault()
        }
      }}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
      title={`Delete ${name}`}
      aria-label={`Delete ${name}`}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  )
}
