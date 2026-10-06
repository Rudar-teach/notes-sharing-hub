"use client"
import { useState } from "react"
import { Star } from "lucide-react"

export default function RatingStars({
  noteId,
  userId,
}: {
  noteId: string
  userId: string
}) {
  const [hover, setHover] = useState(0)
  const [rating, setRating] = useState(0)
  const [submitted, setSubmitted] = useState(false)

  const handleRate = async (score: number) => {
    try {
      const res = await fetch("/api/notes/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId, score }),
      })
      if (res.ok) {
        setRating(score)
        setSubmitted(true)
        setTimeout(() => setSubmitted(false), 2000)
      }
    } catch (err) {
      console.error("Rating failed:", err)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRate(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="p-1 transition-transform hover:scale-110"
          >
            <Star
              size={28}
              className={
                star <= (hover || rating)
                  ? "fill-amber-400 text-amber-400"
                  : "text-gray-300 dark:text-gray-600"
              }
            />
          </button>
        ))}
      </div>
      {submitted && (
        <p className="text-green-600 dark:text-green-400 text-sm mt-2">
          Thanks for rating!
        </p>
      )}
    </div>
  )
}
