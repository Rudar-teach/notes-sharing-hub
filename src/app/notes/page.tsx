import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import SearchBar from "@/components/SearchBar"
import NoteCard from "@/components/NoteCard"
import { SubjectFilter, SemesterFilter } from "@/components/Filters"

interface SearchPageProps {
  searchParams: Promise<{ q?: string; subject?: string; semester?: string; sort?: string }>
}

export default async function NotesPage({ searchParams }: SearchPageProps) {
  const session = await auth()
  if (!session?.user) redirect("/login")
  const params = await searchParams

  const [subjects, semesters] = await Promise.all([
    prisma.subject.findMany({ orderBy: { name: "asc" } }),
    prisma.semester.findMany({ orderBy: { year: "desc" } }),
  ])

  const query = params.q || ""
  const subjectFilter = params.subject || ""
  const semesterFilter = params.semester || ""
  const sort = params.sort || "newest"

  const where: any = {}
  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
    ]
  }
  if (subjectFilter) where.subjectId = subjectFilter
  if (semesterFilter) where.semesterId = semesterFilter

  const orderBy: any = {}
  switch (sort) {
    case "rating":
      orderBy.avgRating = "desc"
      break
    case "popular":
      orderBy.downloadCount = "desc"
      break
    default:
      orderBy.createdAt = "desc"
  }

  const notes = await prisma.note.findMany({
    where,
    orderBy,
    take: 50,
    include: { subject: true, semester: true, user: true },
  })

  const formattedNotes = notes.map(n => ({
    ...n,
    createdAt: n.createdAt.toISOString(),
  }))

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Browse Notes
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Discover and download study materials
          </p>
        </div>

        <SearchBar defaultValue={query} />

        <div className="flex flex-wrap gap-3">
          <SubjectFilter
            subjects={subjects}
            selected={subjectFilter}
          />
          <SemesterFilter
            semesters={semesters}
            selected={semesterFilter}
          />
        </div>

        {formattedNotes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">
              No notes found matching your criteria.
            </p>
            <p className="text-gray-400 text-sm mt-2">
              Try adjusting your filters or search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {formattedNotes.map((note) => (
              <NoteCard key={note.id} note={note as any} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
