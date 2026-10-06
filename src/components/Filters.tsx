"use client"
import { useRouter, useSearchParams } from "next/navigation"
import { BookOpen } from "lucide-react"

export function SubjectFilter({
  subjects,
  selected,
}: {
  subjects: { id: string; name: string }[]
  selected: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString())
    const val = e.target.value
    if (val) params.set("subject", val)
    else params.delete("subject")
    router.push(`/notes?${params.toString()}`)
  }

  return (
    <div className="relative">
      <BookOpen
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <select
        value={selected}
        onChange={handleChange}
        className="pl-10 pr-8 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 appearance-none cursor-pointer"
      >
        <option value="">All Subjects</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export function SemesterFilter({
  semesters,
  selected,
}: {
  semesters: { id: string; name: string; year: number }[]
  selected: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString())
    const val = e.target.value
    if (val) params.set("semester", val)
    else params.delete("semester")
    router.push(`/notes?${params.toString()}`)
  }

  return (
    <div className="relative">
      <select
        value={selected}
        onChange={handleChange}
        className="pl-3 pr-8 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 appearance-none cursor-pointer"
      >
        <option value="">All Semesters</option>
        {semesters.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} {s.year}
          </option>
        ))}
      </select>
    </div>
  )
}
