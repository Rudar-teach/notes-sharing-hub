import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import fs from "fs"
import path from "path"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { noteId } = await req.json()
  if (!noteId) return NextResponse.json({ error: "Missing noteId" }, { status: 400 })

  const note = await prisma.note.findUnique({ where: { id: noteId } })
  if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 })

  await prisma.note.update({
    where: { id: noteId },
    data: { downloadCount: { increment: 1 } },
  })

  const filePath = path.join(process.cwd(), "public", note.fileUrl)
  if (!fs.existsSync(filePath)) return NextResponse.json({ error: "File not found" }, { status: 404 })

  const fileBuffer = fs.readFileSync(filePath)
  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": note.fileType === "pdf" ? "application/pdf" : "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(note.title)}.${note.fileType}"`,
    },
  })
}
