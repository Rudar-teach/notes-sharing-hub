import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"

async function main() {
  const subjects = [
    { name: "Mathematics", description: "Calculus, Algebra, Statistics and more" },
    { name: "Physics", description: "Mechanics, Thermodynamics, Optics and more" },
    { name: "Computer Science", description: "Programming, Algorithms, Data Structures" },
    { name: "English Literature", description: "Poetry, Drama, Prose analysis" },
    { name: "Chemistry", description: "Organic, Inorganic, Physical Chemistry" },
    { name: "Biology", description: "Cell biology, Genetics, Ecology" },
  ]

  const semesters = [
    { name: "Fall", year: 2025 },
    { name: "Spring", year: 2025 },
    { name: "Summer", year: 2025 },
    { name: "Fall", year: 2024 },
    { name: "Spring", year: 2024 },
  ]

  for (const s of subjects) {
    const exists = await prisma.subject.findUnique({ where: { name: s.name } })
    if (!exists) await prisma.subject.create({ data: s })
  }

  for (const s of semesters) {
    const exists = await prisma.semester.findFirst({ where: { name: s.name, year: s.year } })
    if (!exists) await prisma.semester.create({ data: s })
  }

  const hash = await bcrypt.hash("admin123", 10)
  const exists = await prisma.user.findUnique({ where: { email: "admin@noteshub.com" } })
  if (!exists) {
    await prisma.user.create({
      data: { email: "admin@noteshub.com", name: "Admin User", passwordHash: hash },
    })
  }

  console.log("Database seeded successfully!")
  console.log("Login: admin@noteshub.com / admin123")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
