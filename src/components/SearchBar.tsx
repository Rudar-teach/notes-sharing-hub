"use client"
import { useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"
import { useState, useEffect } from "react"

export default function SearchBar({ defaultValue }: { defaultValue: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const subject = searchParams.get("subject") || ""
  const semester = searchParams.get("semester") || ""
  const sort = searchParams.get("sort") || "newest"
  const [value, setValue] = useState(defaultValue)
  const [debouncedValue, setDebouncedValue] = useState(defaultValue)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, 300)
    return () => clearTimeout(timer)
  }, [value])

  useEffect(() => {
    const params = new URLSearchParams()
    if (debouncedValue) params.set("q", debouncedValue)
    if (subject) params.set("subject", subject)
    if (semester) params.set("semester", semester)
    if (sort !== "newest") params.set("sort", sort)
    router.push(`/notes${params.toString() ? `?${params.toString()}` : ""}`)
  }, [debouncedValue, subject, semester, sort, router])

  return (
    <div className="relative max-w-2xl">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search notes by title or description..."
        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition shadow-sm"
      />
    </div>
  )
}
