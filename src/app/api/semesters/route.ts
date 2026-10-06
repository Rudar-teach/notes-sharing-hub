import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  const semesters = await prisma.semester.findMany({
    orderBy: { year: "desc" },
    include: { _count: { select: { notes: true } } },
  })
  return NextResponse.json(semesters)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { name, year } = await req.json()
  if (!name || !year) return NextResponse.json({ error: "Name and year required" }, { status: 400 })

  const semester = await prisma.semester.create({ data: { name, year } })
  return NextResponse.json(semester)
}
