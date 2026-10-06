"use client"
import Link from "next/link"
import { FileText, Star, Download, Clock } from "lucide-react"

interface Note {
  id: string
  title: string
  description: string
  fileType: string
  avgRating: number
  downloadCount: number
  createdAt: Date
  subject: { name: string }
  user: { name: string }
  aiSummary?: string | null
}

const typeColors: Record<string, string> = {
  pdf: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  docx:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  txt: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  pptx:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  xlsx:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
}

export default function NoteCard({ note }: { note: Note }) {
  const colorClass = typeColors[note.fileType] || typeColors.txt

  return (
    <Link href={`/notes/${note.id}`}>
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-200 h-full flex flex-col group">
        <div className="flex items-start justify-between mb-3">
          <span
            className={`text-xs font-semibold uppercase px-2 py-1 rounded-md ${colorClass}`}
          >
            {note.fileType}
          </span>
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-md ${
              note.aiSummary
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {note.aiSummary ? "Summarized" : "No Summary"}
          </span>
        </div>

        <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
          {note.title}
        </h3>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 flex-1">
          {note.description}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
            <FileText size={14} />
            <span>{note.subject.name}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
            <Star size={14} />
            <span>
              {note.avgRating > 0 ? note.avgRating.toFixed(1) : "No rating"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
            <Download size={14} />
            <span>{note.downloadCount} downloads</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
            <Clock size={14} />
            <span>
              {new Date(note.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="text-xs text-gray-400 dark:text-gray-500 pt-3 border-t border-gray-100 dark:border-gray-800">
          By {note.user.name}
        </div>
      </div>
    </Link>
  )
}
