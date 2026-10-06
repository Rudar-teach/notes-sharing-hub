import { redirect, notFound } from "next/navigation"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import NoteDetailClient from "./NoteDetailClient"

interface NotePageProps {
  params: Promise<{ id: string }>
}

export default async function NotePage({ params }: NotePageProps) {
  const session = await auth()
  if (!session?.user) redirect("/login")
  const { id } = await params

  const note = await prisma.note.findUnique({
    where: { id },
    include: {
      subject: true,
      semester: true,
      user: { select: { id: true, name: true, email: true } },
      ratings: true,
      comments: { include: { user: true }, orderBy: { createdAt: "desc" } },
    },
  })

  if (!note) notFound()

  await prisma.note.update({
    where: { id },
    data: { downloadCount: { increment: 1 } },
  })

  return <NoteDetailClient note={note as any} userId={session.user.id || ""} />
}
