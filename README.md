# NotesHub - Notes & Resource Sharing Hub

A full-stack web application for students to upload, share, rate, and discover academic notes by subject and semester. Includes AI-powered extractive summaries using TextRank.

## Features

- **User Authentication** — Register, login, and session management with NextAuth.js
- **Upload Notes** — Drag-and-drop file upload for PDF, DOCX, and TXT files
- **Browse & Search** — Full-text search across titles and descriptions
- **Filter by Subject & Semester** — Dynamic filters to narrow down results
- **Rate Notes** — 1-5 star rating system with average calculation
- **Comments** — Discuss and comment on notes
- **AI Summaries** — ExtractTextRank (TextRank) generates concise summaries
- **Download Tracking** — Tracks how many times each note is downloaded
- **Dark/Light Mode** — Toggle between themes with persistent preference
- **Responsive UI** — Fully responsive with mobile sidebar navigation
- **Interactive Animations** — Smooth transitions and hover effects

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Prisma ORM + SQLite
- **Auth**: NextAuth.js v5
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **AI Summaries**: Python TextRank (extractive, no API calls)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js >= 18
- Python 3.8+ (for AI summaries)

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your settings

# Generate Prisma client and create database
npx prisma generate
npx prisma db push

# Seed initial data (subjects, semesters, admin user)
node -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const p = new PrismaClient();
(async () => {
  const hash = await bcrypt.hash('admin123', 10);
  await p.user.upsert({
    where: { email: 'admin@noteshub.com' },
    update: {},
    create: { email: 'admin@noteshub.com', name: 'Admin User', passwordHash: hash },
  });
  const subjects = ['Mathematics','Physics','Computer Science','English Literature','Chemistry','Biology'];
  const semesters = [{name:'Fall',year:2025},{name:'Spring',year:2025}];
  for (const s of subjects) {
    const e = await p.subject.findUnique({ where: { name: s } });
    if (!e) await p.subject.create({ data: { name: s, description: '' } });
  }
  for (const s of semesters) {
    const e = await p.semester.findFirst({ where: { name: s.name, year: s.year } });
    if (!e) await p.semester.create({ data: s });
  }
  console.log('Seeded! Login: admin@noteshub.com / admin123');
  await p.\$disconnect();
})();
"

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## AI Summary Feature

The AI summary feature uses an extractive TextRank algorithm written in Python. When a user clicks "Generate Summary" on a note, the server runs the summarizer which:

1. Reads the uploaded text file
2. Splits text into sentences
3. Computes sentence importance using TextRank
4. Selects top N sentences
5. Stores the result in the database

No external API calls or internet connection required.

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with sidebar and theme
│   ├── page.tsx            # Dashboard with stats and recent notes
│   ├── login/page.tsx      # Login page
│   ├── register/page.tsx   # Registration page
│   ├── notes/
│   │   ├── page.tsx        # Browse/search notes
│   │   ├── upload/page.tsx # Upload notes
│   │   └── [id]/page.tsx   # Note detail with ratings/comments
│   ├── subjects/page.tsx   # Browse by subject
│   └── semesters/page.tsx  # Browse by semester
├── components/
│   ├── Sidebar.tsx         # Navigation sidebar
│   ├── ThemeProvider.tsx   # Dark/light mode
│   ├── SearchBar.tsx       # Debounced search
│   ├── NoteCard.tsx        # Note preview card
│   ├── Filters.tsx         # Subject/semester filters
│   └── RatingStars.tsx     # Interactive star rating
├── lib/
│   ├── prisma.ts           # Prisma client
│   ├── auth.ts             # NextAuth configuration
│   └── utils.ts            # Utility functions
└── ai/
    └── summarize.py        # TextRank summarizer
prisma/
├── schema.prisma           # Database schema
└── seed.ts                 # Initial data seed
```

## Environment Variables

See `.env.example` for required variables. Key ones:

- `DATABASE_URL` — SQLite database path
- `NEXTAUTH_URL` — Your app URL
- `NEXTAUTH_SECRET` — Random secret for session encryption
- `UPLOAD_DIR` — Path for file uploads (default: `./public/uploads`)

## License

MIT
