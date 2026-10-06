import { redirect } from "next/navigation"
import Link from "next/link"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import {
  BookOpen,
  Users,
  FileText,
  TrendingUp,
  ArrowRight,
  Star,
  Download,
} from "lucide-react"

async function getStats() {
  const [totalNotes, totalSubjects, totalSemesters, totalUsers] =
    await Promise.all([
      prisma.note.count(),
      prisma.subject.count(),
      prisma.semester.count(),
      prisma.user.count(),
    ])
  return { totalNotes, totalSubjects, totalSemesters, totalUsers }
}

async function getRecentNotes() {
  const notes = await prisma.note.findMany({
    take: 6,
    orderBy: { createdAt: "desc" },
    include: { subject: true, semester: true, user: true },
  })
  return notes
}

async function getTopNotes() {
  const notes = await prisma.note.findMany({
    take: 5,
    orderBy: { avgRating: "desc" },
    include: { subject: true, user: true },
  })
  return notes
}

export default async function Dashboard() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const [stats, recentNotes, topNotes] = await Promise.all([
    getStats(),
    getRecentNotes(),
    getTopNotes(),
  ])

  const statCards = [
    {
      label: "Total Notes",
      value: stats.totalNotes,
      icon: FileText,
      color: "from-blue-500 to-blue-600",
    },
    {
      label: "Subjects",
      value: stats.totalSubjects,
      icon: BookOpen,
      color: "from-emerald-500 to-emerald-600",
    },
    {
      label: "Semesters",
      value: stats.totalSemesters,
      icon: TrendingUp,
      color: "from-purple-500 to-purple-600",
    },
    {
      label: "Users",
      value: stats.totalUsers,
      icon: Users,
      color: "from-orange-500 to-orange-600",
    },
  ]

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome back, {session.user.name}! 👋
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Your academic notes sharing hub
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}
                >
                  <card.icon size={24} className="text-white" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {card.label}
                </p>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href="/notes/upload"
              className="flex items-center justify-between p-4 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition group"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Upload Notes
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Share your study materials
                </p>
              </div>
              <ArrowRight
                className="text-gray-400 group-hover:text-indigo-500 transition"
                size={20}
              />
            </Link>
            <Link
              href="/notes"
              className="flex items-center justify-between p-4 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition group"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Browse Notes
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Discover study materials
                </p>
              </div>
              <ArrowRight
                className="text-gray-400 group-hover:text-indigo-500 transition"
                size={20}
              />
            </Link>
            <Link
              href="/subjects"
              className="flex items-center justify-between p-4 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition group"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  Browse Subjects
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Explore by subject
                </p>
              </div>
              <ArrowRight
                className="text-gray-400 group-hover:text-indigo-500 transition"
                size={20}
              />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Notes
              </h3>
              <Link
                href="/notes"
                className="text-indigo-600 dark:text-indigo-400 text-sm hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {recentNotes.map((note) => (
                <Link
                  key={note.id}
                  href={`/notes/${note.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                    <FileText size={18} className="text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {note.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {note.subject.name} ·{" "}
                      {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              ))}
              {recentNotes.length === 0 && (
                <p className="text-gray-500 text-center py-8">
                  No notes yet. Be the first to upload!
                </p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Top Rated Notes
            </h3>
            <div className="space-y-3">
              {topNotes.map((note, i) => (
                <Link
                  key={note.id}
                  href={`/notes/${note.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0 font-bold text-amber-700 dark:text-amber-400">
                    #{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {note.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {note.subject.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-600">
                    <Star size={14} fill="currentColor" />
                    <span className="text-sm font-medium">
                      {note.avgRating > 0 ? note.avgRating.toFixed(1) : "N/A"}
                    </span>
                  </div>
                </Link>
              ))}
              {topNotes.length === 0 && (
                <p className="text-gray-500 text-center py-8">
                  No rated notes yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
