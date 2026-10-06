import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import fs from "fs"
import path from "path"

const uploadDir = process.env.UPLOAD_DIR || "./public/uploads"

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const title = formData.get("title") as string
    const description = formData.get("description") as string
    const subjectId = formData.get("subjectId") as string
    const semesterId = formData.get("semesterId") as string

    if (!file || !title || !subjectId || !semesterId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true }) // turbopackIgnore: true

    const fileType = file.name.split(".").pop()?.toLowerCase() || "unknown"
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileType}`
    const filePath = path.join(uploadDir, uniqueName)

    const buffer = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(filePath, buffer)

    const note = await prisma.note.create({
      data: {
        title,
        description: description || "",
        fileUrl: `/uploads/${uniqueName}`,
        fileType,
        fileSize: buffer.length,
        subjectId,
        semesterId,
        uploadedBy: session.user.id,
      },
    })

    return NextResponse.json({ id: note.id })
  } catch (err) {
    console.error("Upload error:", err)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}

export async function GET() {
  const notes = await prisma.note.findMany({
    orderBy: { createdAt: "desc" },
    include: { subject: true, user: { select: { id: true, name: true } } },
  })
  return NextResponse.json(notes)
}
