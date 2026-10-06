"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useDropzone } from "react-dropzone"
import { Upload, FileText, X, Loader2, CheckCircle2 } from "lucide-react"

export default function UploadPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [subjectId, setSubjectId] = useState("")
  const [semesterId, setSemesterId] = useState("")
  const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([])
  const [semesters, setSemesters] = useState<{ id: string; name: string; year: number }[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [newSubject, setNewSubject] = useState("")
  const [newSemester, setNewSemester] = useState("")
  const [newSemesterYear, setNewSemesterYear] = useState("")

  useEffect(() => {
    fetch("/api/subjects").then(r => r.json()).then(setSubjects)
    fetch("/api/semesters").then(r => r.json()).then(setSemesters)
  }, [])

  const onDrop = (accepted: File[]) => {
    if (accepted.length > 0) {
      setFile(accepted[0])
      if (!title) setTitle(accepted[0].name.replace(/\.[^/.]+$/, ""))
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"], "text/plain": [".txt"] },
    maxSize: 10 * 1024 * 1024,
  })

  const handleAddSubject = async () => {
    if (!newSubject.trim()) return
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newSubject.trim(), description: "" }),
    })
    if (res.ok) {
      const subj = await res.json()
      setSubjects([...subjects, subj])
      setSubjectId(subj.id)
      setNewSubject("")
    }
  }

  const handleAddSemester = async () => {
    if (!newSemester.trim() || !newSemesterYear) return
    const res = await fetch("/api/semesters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newSemester.trim(), year: parseInt(newSemesterYear) }),
    })
    if (res.ok) {
      const sem = await res.json()
      setSemesters([...semesters, sem])
      setSemesterId(sem.id)
      setNewSemester("")
      setNewSemesterYear("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !title || !subjectId || !semesterId) {
      setError("Please fill all required fields and upload a file")
      return
    }
    setSubmitting(true)
    setError("")
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("title", title)
      formData.append("description", description)
      formData.append("subjectId", subjectId)
      formData.append("semesterId", semesterId)
      const res = await fetch("/api/notes/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Upload failed")
      } else {
        setSuccess(true)
        setTimeout(() => router.push("/notes"), 1500)
      }
    } catch {
      setError("Upload failed. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Upload Successful!</h2>
          <p className="text-gray-600 dark:text-gray-400">Redirecting to notes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Upload Notes</h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">Share your study materials with other students</p>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Upload File (PDF, DOCX, TXT)</label>
            <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition ${isDragActive ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10" : "border-gray-300 dark:border-gray-700 hover:border-indigo-400"}`}>
              <input {...getInputProps()} />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText size={24} className="text-indigo-600" />
                  <div className="text-left">
                    <p className="font-medium text-gray-900 dark:text-white">{file.name}</p>
                    <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button type="button" onClick={() => setFile(null)} className="ml-4 p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"><X size={18} className="text-gray-500" /></button>
                </div>
              ) : (
                <>
                  <Upload size={40} className="mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-600 dark:text-gray-400 font-medium">{isDragActive ? "Drop the file here" : "Drag & drop a file here"}</p>
                  <p className="text-sm text-gray-400 mt-1">or click to browse (max 10MB)</p>
                </>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500" placeholder="e.g., Linear Algebra Chapter 3 Notes" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="Brief description of the notes..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Subject *</label>
            <div className="flex gap-2">
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500" required>
                <option value="">Select subject</option>
                {subjects.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
              </select>
              <div className="flex gap-1">
                <input type="text" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="New subject" className="w-40 px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm" />
                <button type="button" onClick={handleAddSubject} className="px-3 py-2.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-200">Add</button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Semester *</label>
            <div className="flex gap-2">
              <select value={semesterId} onChange={(e) => setSemesterId(e.target.value)} className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500" required>
                <option value="">Select semester</option>
                {semesters.map((s) => (<option key={s.id} value={s.id}>{s.name} {s.year}</option>))}
              </select>
            </div>
            <div className="flex gap-2 mt-2">
              <input type="text" value={newSemester} onChange={(e) => setNewSemester(e.target.value)} placeholder="Semester name" className="w-40 px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm" />
              <input type="number" value={newSemesterYear} onChange={(e) => setNewSemesterYear(e.target.value)} placeholder="Year" className="w-24 px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm" />
              <button type="button" onClick={handleAddSemester} className="px-3 py-2.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-200">Add</button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="w-full py-3 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 transition shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2">
            {submitting ? <><Loader2 size={20} className="animate-spin" />Uploading...</> : "Upload Note"}
          </button>
        </form>
      </div>
    </div>
  )
}
