"use client"
import React, { useState, useEffect } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Card, CardHeader, CardTitle, CardContent, CardFooter} from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { supabase } from "@/lib/supabaseClient"
import Image from "next/image"

// Helper to validate image URL
function isValidImageUrl(url: string) {
  try {
    // Only allow http/https URLs
    const u = new URL(url)
    return u.protocol === "http:" || u.protocol === "https:"
  } catch {
    return false
  }
}

const allowedImageDomains = ["localhost", "images.unsplash.com", "cdn.cloudflare.steamstatic.com","www.google.com"];
function isAllowedDomain(url: string) {
  try {
    const u = new URL(url);
    return allowedImageDomains.includes(u.hostname);
  } catch {
    return false;
  }
}

const safeImageDomains = ["localhost", "images.unsplash.com", "cdn.cloudflare.steamstatic.com"];
function isSafeImageUrl(url: string) {
  if (typeof url !== "string") return false;
  if (url.startsWith("/")) return true; // local static image
  try {
    const u = new URL(url);
    return safeImageDomains.includes(u.hostname);
  } catch {
    return false;
  }
}

export default function AcademicsDatabasePage() {
  const [form, setForm] = useState({ title: "", desc: "", image: "", link: "" })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [materials, setMaterials] = useState<Array<{id:number,title:string,desc:string,image:string,link:string}>>([])
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: "", desc: "", image: "", link: "" })

  // Fetch materials from Supabase on mount
  useEffect(() => {
    const fetchMaterials = async () => {
      const { data } = await supabase.from("resources_academics").select("*")
      if (data) setMaterials(data)
    }
    fetchMaterials()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleAdd = async () => {
    if (!form.title || !form.desc || !form.link || !form.image) {
      setError("All fields are required, including thumbnail URL.")
      return
    }
    setLoading(true)
    // Insert resource with image URL
    const { data: supaData, error: supaError } = await supabase.from("resources_academics").insert([
      { title: form.title, desc: form.desc, image: form.image, link: form.link }
    ]).select()
    if (supaError) {
      setError("Failed to add material.")
    } else if (supaData) {
      setMaterials([...materials, ...supaData])
      setForm({ title: "", desc: "", image: "", link: "" })
      setError("")
    }
    setLoading(false)
  }

  return (
    <SidebarProvider style={{
      "--sidebar-width": "calc(var(--spacing) * 72)",
      "--header-height": "calc(var(--spacing) * 12)",
    } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <div className="p-8">
          <h1 className="text-2xl font-bold mb-4">Academics Database</h1>
          <p className="text-muted-foreground mb-8">This is the Academics Database subpage. Add your academic resources, notes, and materials here.</p>
          <Card className="p-8">
            <FieldSet>
              <FieldLegend>Academic Material</FieldLegend>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="title">Title</FieldLabel>
                  <Input id="title" name="title" autoComplete="off" placeholder="Evil Rabbit" value={form.title} onChange={handleChange} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="desc">Description</FieldLabel>
                  <Textarea id="desc" name="desc" autoComplete="off" value={form.desc} onChange={handleChange} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="link">Material (PDF, Drive Link, etc.)</FieldLabel>
                  <Input id="link" name="link" autoComplete="off" value={form.link} onChange={handleChange} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="image">Thumbnail URL</FieldLabel>
                  <Input id="image" name="image" type="text" value={form.image} onChange={handleChange} placeholder="https://..." />
                </Field>
                <Field orientation="horizontal">
                  <Button size="sm" variant="outline" onClick={handleAdd} disabled={loading}>
                    {loading ? <Spinner /> : "Upload"}
                  </Button>
                  {error && <span className="text-red-500 ml-4">{error}</span>}
                </Field>
              </FieldGroup>
            </FieldSet>
          </Card>
          <div className="p-2 mt-4">
            <h1 className="text-2xl font-bold mb-4">Preview Section</h1>
            <p className="text-muted-foreground mb-8">All materials added will be displayed here for review before submission.</p>
              <CardContent>
                {materials.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">No materials found.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 w-full">
                    {materials.map((mat) => {
                      const showImage = isSafeImageUrl(mat.image);
                      const isEditing = editingId === mat.id;
                      // Delete handler
                      const handleDelete = async () => {
                        await supabase.from("resources_academics").delete().eq("id", mat.id);
                        setMaterials(materials.filter((m) => m.id !== mat.id));
                        if (editingId === mat.id) setEditingId(null);
                      };
                      // Start edit
                      const startEdit = () => {
                        setEditingId(mat.id);
                        setEditForm({ title: mat.title, desc: mat.desc, image: mat.image, link: mat.link });
                      };
                      // Save edit
                      const handleEdit = async () => {
                        await supabase.from("resources_academics").update(editForm).eq("id", mat.id);
                        const updated = materials.map((m) => m.id === mat.id ? { ...m, ...editForm } : m);
                        setMaterials(updated);
                        setEditingId(null);
                      };
                      return (
                        <Card key={mat.id} className="border w-full">
                          <CardContent>
                            {showImage ? (
                              <Image src={mat.image} alt={mat.title} className="w-full h-24 object-contain rounded mb-2" />
                            ) : (
                              <div className="h-36 w-full flex items-center justify-center bg-muted rounded mb-2 text-xs text-muted-foreground">No image</div>
                            )}
                          </CardContent>
                          <CardHeader>
                            {isEditing ? (
                              <FieldGroup className="flex flex-col gap-2">
                                <Field>
                                  <FieldLabel>Title</FieldLabel>
                                    <Input className="border rounded px-2 py-1" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} />

                                </Field>
                                <Field>
                                  <FieldLabel>Description</FieldLabel>
                                  <Textarea className="border rounded px-2 py-1" value={editForm.desc} onChange={e => setEditForm({ ...editForm, desc: e.target.value })} />
                                </Field>
                                <Field>
                                  <FieldLabel>Image URL</FieldLabel>
                                  <Input className="border rounded px-2 py-1" value={editForm.image} onChange={e => setEditForm({ ...editForm, image: e.target.value })} />
                                </Field>
                                <Field>
                                  <FieldLabel>Material Link</FieldLabel>
                                  <Input className="border rounded px-2 py-1" value={editForm.link} onChange={e => setEditForm({ ...editForm, link: e.target.value })} />
                                </Field>
                                <div className="flex gap-2 mt-2">
                                  <Button size="sm" variant="outline" onClick={handleEdit}>Save</Button>
                                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                                </div>
                              </FieldGroup>
                            ) : (
                              <>
                                <CardTitle>{mat.title}</CardTitle>
                                <div className="text-sm text-muted-foreground mb-2">{mat.desc}</div>
                                <a href={mat.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View Material</a>
                                <div className="flex gap-2 mt-2">
                                  <Button size="sm" variant="outline" onClick={startEdit}>Edit</Button>
                                  <Button size="sm" variant="destructive" onClick={handleDelete}>Delete</Button>
                                </div>
                              </>
                            )}
                          </CardHeader>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
