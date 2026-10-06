import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { noteId, score } = await req.json()
  if (!noteId || !score || score < 1 || score > 5) {
    return NextResponse.json({ error: "Invalid rating" }, { status: 400 })
  }

  const userId = session.user.id
  const existing = await prisma.rating.findUnique({
    where: { userId_noteId: { userId, noteId } },
  })

  let rating
  if (existing) {
    rating = await prisma.rating.update({
      where: { userId_noteId: { userId, noteId } },
      data: { score },
    })
  } else {
    rating = await prisma.rating.create({
      data: { userId, noteId, score },
    })
  }

  const allRatings = await prisma.rating.findMany({ where: { noteId } })
  const avg = allRatings.reduce((a, r) => a + r.score, 0) / allRatings.length

  await prisma.note.update({
    where: { id: noteId },
    data: { avgRating: avg },
  })

  return NextResponse.json({ rating, avgRating: avg })
}
