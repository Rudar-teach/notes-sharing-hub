import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export default async function SubjectsPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")
  const subjects = await prisma.subject.findMany({
    include: { _count: { select: { notes: true } } },
    orderBy: { name: "asc" },
  })
  return (
    <div className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Subjects
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Browse notes by subject
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((s) => (
            <a
              key={s.id}
              href={`/notes?subject=${s.id}`}
              className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-lg transition group"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                {s.name}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {s._count.notes} note{s._count.notes !== 1 ? "s" : ""}
              </p>
            </a>
          ))}
          {subjects.length === 0 && (
            <p className="text-gray-500 col-span-full text-center py-12">
              No subjects yet. Add one when uploading notes.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
