"use client"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import { supabase } from "@/lib/supabaseClient"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Input as SearchInput } from "@/components/ui/input"

// Custom Sidebar for CMS admin
function DashboardSidebar({ onSearch }: { onSearch: (q: string) => void }) {
  const [search, setSearch] = useState("")
  return (
    <div className="flex flex-col h-full p-4 gap-6 bg-card dark:bg-card/80">
      <div className="flex items-center gap-2 mb-4">
        <span className="font-bold text-xl">CMS Admin</span>
      </div>
      <SearchInput
        placeholder="Search materials..."
        value={search}
        onChange={e => {
          setSearch(e.target.value)
          onSearch(e.target.value)
        }}
        className="mb-4"
      />
      <nav className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-muted-foreground mb-2">Content Management</span>
        <Link href="/dash" className="font-medium text-muted-foreground hover:text-primary transition">Academic Materials</Link>
        <Link href="/dashboard" className="font-medium text-muted-foreground hover:text-primary transition">Dashboard Analytics</Link>
        <Link href="/dash?type=campus" className="font-medium text-muted-foreground hover:text-primary transition">Campus Info</Link>
        <Link href="/dash?type=users" className="font-medium text-muted-foreground hover:text-primary transition">User Management</Link>
      </nav>
      <div className="mt-auto text-xs text-muted-foreground">STEI-R CMS Admin &copy; 2025</div>
    </div>
  )
}

type Resource = {
  id: number
  title: string
  desc: string
  image: string
  link: string
}

export default function DashPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [form, setForm] = useState({ title: "", desc: "", image: "", link: "" })
  const [error, setError] = useState("")
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // Fetch resources from Supabase on mount
  useEffect(() => {
    const fetchResources = async () => {
      setLoading(true)
      const { data, error } = await supabase.from("resources").select("*")
      if (!error && data) setResources(data)
      setLoading(false)
    }
    fetchResources()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  // Add new resource to Supabase
  const handleAdd = async () => {
    if (!form.title || !form.desc || !form.link || !file) {
      setError("All fields are required, including image upload.")
      return
    }
    setLoading(true)
    // Upload image to R2 via API
    const data = new FormData()
    data.append("file", file)
    const res = await fetch("/api/upload", { method: "POST", body: data })
    const result = await res.json()
    if (!result.url) {
      setError("Image upload failed.")
      setLoading(false)
      return
    }
    // Insert resource with image URL
    const { data: supaData, error: supaError } = await supabase.from("resources").insert([
      { ...form, image: result.url }
    ]).select()
    if (supaError) {
      setError("Failed to add resource.")
    } else if (supaData) {
      setResources([...resources, ...supaData])
      setForm({ title: "", desc: "", image: "", link: "" })
      setFile(null)
      setError("")
    }
    setLoading(false)
  }

  // Edit resource
  const handleEdit = async (idx: number) => {
    setEditingIdx(idx)
    setForm({
      title: resources[idx].title,
      desc: resources[idx].desc,
      image: resources[idx].image,
      link: resources[idx].link,
    })
  }

  // Save edited resource
  const handleSave = async () => {
    if (editingIdx === null) return
    const id = resources[editingIdx].id
    setLoading(true)
    const { data, error: supaError } = await supabase.from("resources").update(form).eq("id", id).select()
    if (supaError) {
      setError("Failed to update resource.")
    } else if (data) {
      const updated = [...resources]
      updated[editingIdx] = data[0]
      setResources(updated)
      setEditingIdx(null)
      setForm({ title: "", desc: "", image: "", link: "" })
      setError("")
    }
    setLoading(false)
  }

  // Delete resource
  const handleDelete = async (idx: number) => {
    const id = resources[idx].id
    setLoading(true)
    const { error: supaError } = await supabase.from("resources").delete().eq("id", id)
    if (supaError) {
      setError("Failed to delete resource.")
    } else {
      setResources(resources.filter((_, i) => i !== idx))
      setError("")
    }
    setLoading(false)
  }

  // Filtered resources
  const filteredResources = resources.filter(
    r =>
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.desc.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-background flex flex-col">
        <div className="flex flex-1">
          <aside className="hidden md:block w-64 border-r bg-card dark:bg-card/80">
            <DashboardSidebar onSearch={setSearchQuery} />
          </aside>
          <main className="flex-1 p-6">
            <div className="max-w-4xl mx-auto">
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>{editingIdx === null ? "Add New Academic Material" : "Edit Academic Material"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input name="title" placeholder="Title" value={form.title} onChange={handleChange} />
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                    <textarea name="desc" placeholder="Description" value={form.desc} onChange={handleChange} className="md:col-span-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md p-2" />
                    <Input name="link" placeholder="Resource Link" value={form.link} onChange={handleChange} className="md:col-span-2" />
                  </div>
                  {error && <div className="text-red-500 mt-2">{error}</div>}
                </CardContent>
                <CardFooter>
                  {editingIdx === null ? (
                    <Button className="w-full" onClick={handleAdd} disabled={loading}>Add Material</Button>
                  ) : (
                    <Button className="w-full" onClick={handleSave} disabled={loading}>Save Changes</Button>
                  )}
                </CardFooter>
              </Card>
              <Separator className="mb-8" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {filteredResources.length === 0 ? (
                  <div className="col-span-3 text-center text-muted-foreground py-12">
                    <span>No academic materials found. Try a different search or add your first resource above!</span>
                  </div>
                ) : (
                  filteredResources.map((res, idx) => (
                    <Card key={res.id || idx} className="hover:shadow-lg transition-shadow duration-300 border border-muted">
                      <CardHeader className="flex flex-col items-center">
                        <Image src={res.image} alt={res.title} width={80} height={80} className="object-contain mb-4 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
                        <CardTitle className="text-center text-lg font-semibold">{res.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-zinc-600 dark:text-zinc-400 mb-4 text-center line-clamp-3">{res.desc}</p>
                        <Link href={res.link} target="_blank" rel="noopener noreferrer" passHref>
                          <Button className="w-full" variant="secondary">View Resource</Button>
                        </Link>
                      </CardContent>
                      <CardFooter className="flex gap-2 justify-center">
                        <Button variant="outline" onClick={() => handleEdit(idx)} disabled={loading}>Edit</Button>
                        <Button variant="destructive" onClick={() => handleDelete(idx)} disabled={loading}>Delete</Button>
                      </CardFooter>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
