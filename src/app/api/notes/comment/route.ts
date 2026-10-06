import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { noteId, text } = await req.json()
  if (!noteId || !text) return NextResponse.json({ error: "Missing fields" }, { status: 400 })

  const comment = await prisma.comment.create({
    data: { userId: session.user.id, noteId, text },
    include: { user: { select: { name: true } } },
  })

  return NextResponse.json(comment)
}
