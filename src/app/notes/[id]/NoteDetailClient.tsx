"use client"
import { useState } from "react"
import {
  Download,
  Star,
  FileText,
  Calendar,
  User,
  BookOpen,
  Send,
  Loader2,
  CheckCircle2,
} from "lucide-react"
import Link from "next/link"
import RatingStars from "./RatingStars"
import CommentSection from "./CommentSection"

interface Note {
  id: string
  title: string
  description: string
  fileUrl: string
  fileType: string
  fileSize: number
  createdAt: Date
  subject: { name: string }
  semester: { name: string; year: number }
  user: { name: string; email: string }
  avgRating: number
  downloadCount: number
  aiSummary?: string | null
  ratings: { score: number }[]
  comments: {
    id: string
    text: string
    createdAt: Date
    user: { name: string }
  }[]
}

export default function NoteDetailClient({
  note,
  userId,
}: {
  note: Note
  userId: string
}) {
  const [generating, setGenerating] = useState(false)
  const [summary, setSummary] = useState(note.aiSummary || "")
  const [downloaded, setDownloaded] = useState(false)

  const handleGenerateSummary = async () => {
    setGenerating(true)
    try {
      const res = await fetch("/api/notes/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId: note.id }),
      })
      const data = await res.json()
      if (data.summary) {
        setSummary(data.summary)
      }
    } catch (err) {
      console.error("Summary generation failed:", err)
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async () => {
    try {
      const res = await fetch("/api/notes/download")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = note.title + "." + note.fileType
      a.click()
      URL.revokeObjectURL(url)
      setDownloaded(true)
      setTimeout(() => setDownloaded(false), 3000)
    } catch {
      window.open(`/api/notes/download`, "_blank")
    }
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/notes"
          className="inline-flex items-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline mb-6"
        >
          ← Back to Notes
        </Link>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase px-2 py-1 rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                  {note.fileType.toUpperCase()}
                </span>
                <span className="text-xs font-semibold uppercase px-2 py-1 rounded-md bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {note.subject.name}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {note.title}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">{note.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 dark:text-gray-400 mb-6">
            <span className="flex items-center gap-1.5">
              <User size={16} />
              {note.user.name}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar size={16} />
              {new Date(note.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen size={16} />
              {note.semester.name} {note.semester.year}
            </span>
            <span className="flex items-center gap-1.5">
              <Download size={16} />
              {note.downloadCount} downloads
            </span>
            <span>{(note.fileSize / 1024).toFixed(0)} KB</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/20"
            >
              {downloaded ? (
                <>
                  <CheckCircle2 size={18} />
                  Downloaded!
                </>
              ) : (
                <>
                  <Download size={18} />
                  Download Note
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              AI Summary
            </h2>
            {!summary && (
              <button
                onClick={handleGenerateSummary}
                disabled={generating}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition"
              >
                {generating ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Summary"
                )}
              </button>
            )}
          </div>
          {summary ? (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                {summary}
              </p>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Click "Generate Summary" to create an AI-powered summary of this note.
            </p>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Rate this Note
          </h2>
          <RatingStars noteId={note.id} userId={userId} />
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Comments ({note.comments.length})
          </h2>
          <CommentSection
            noteId={note.id}
            comments={note.comments}
            userId={userId}
          />
        </div>
      </div>
    </div>
  )
}
