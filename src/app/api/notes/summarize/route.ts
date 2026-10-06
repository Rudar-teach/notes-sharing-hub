import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { noteId } = await req.json()
  if (!noteId) return NextResponse.json({ error: "Missing noteId" }, { status: 400 })

  const { execSync } = await import("child_process")
  let result: string | null = null
  try {
    result = execSync(
      `python3 "${process.cwd()}/src/ai/summarize.py" "${noteId}"`,
      { encoding: "utf8", timeout: 30000 }
    )
  } catch {
    // python failed
  }

  if (result) {
    const summary = result.trim()
    await prisma.note.update({
      where: { id: noteId },
      data: { aiSummary: summary },
    })
    return NextResponse.json({ summary })
  }

  return NextResponse.json({ error: "Summary generation failed" }, { status: 500 })
}
