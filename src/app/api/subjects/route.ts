import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { notes: true } } },
  })
  return NextResponse.json(subjects)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { name, description } = await req.json()
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 })

  const subject = await prisma.subject.create({
    data: { name, description: description || "" },
  })
  return NextResponse.json(subject)
}
