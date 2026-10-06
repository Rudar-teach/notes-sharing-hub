"use client"
import { useState } from "react"
import { Send } from "lucide-react"

interface Comment {
  id: string
  text: string
  createdAt: Date
  user: { name: string }
}

export default function CommentSection({
  noteId,
  comments,
  userId,
}: {
  noteId: string
  comments: Comment[]
  userId: string
}) {
  const [text, setText] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/notes/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId, text: text.trim() }),
      })
      if (res.ok) {
        setText("")
        window.location.reload()
      }
    } catch (err) {
      console.error("Comment failed:", err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
          required
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          <Send size={18} />
        </button>
      </form>

      <div className="space-y-4">
        {comments.map((c) => (
          <div
            key={c.id}
            className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm text-gray-900 dark:text-white">
                {c.user.name}
              </span>
              <span className="text-xs text-gray-500">
                {new Date(c.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">{c.text}</p>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-gray-500 text-center py-6">
            No comments yet. Be the first to comment!
          </p>
        )}
      </div>
    </div>
  )
}
