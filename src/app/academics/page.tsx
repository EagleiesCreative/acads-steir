"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"

type Resource = {
  id: number
  title: string
  desc: string
  image: string
  link: string
}

function isSafeImageUrl(url: string): boolean {
  // Basic check: must be a non-empty string and start with http/https
  return typeof url === "string" && /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
}

export default function AcademicMaterialsPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchResources = async () => {
      setLoading(true)
      const { data } = await supabase.from("resources").select("*")
      if (data) setResources(data)
      setLoading(false)
    }
    fetchResources()
  }, [])

  return (
    <div className="min-h-screen w-full bg-linear-to-br from-zinc-50 to-zinc-200 dark:from-black dark:to-zinc-900 flex flex-col items-center justify-center transition-colors duration-300">
      <div className=" w-full mx-auto p-6">
        <Card className="shadow-lg">
          <CardHeader className="p-2 mt-4">
            <CardTitle className="text-center text-4xl">Academic Materials</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center text-zinc-500">Loading...</div>
            ) : resources.length === 0 ? (
              <Button variant="secondary" className="w-full" disabled>
                No resources yet
              </Button>
            ) : (
              <div className="grid grid-cols-3 gap-4 mt-4">
                {resources.map(res => {
                  const showImage = isSafeImageUrl(res.image);
                  return (
                    <Card key={res.id} className="border w-full">
                      {showImage ? (
                        <Image
                          src={res.image}
                          alt={res.title}
                          width={400}
                          height={96}
                          className="w-full h-24 object-contain rounded mb-2"
                          style={{ objectFit: "contain" }}
                          unoptimized
                        />
                      ) : (
                        <div className="h-36 w-full flex items-center justify-center bg-muted rounded mb-2 text-xs text-muted-foreground">No image</div>
                      )}
                      <CardHeader>
                        <CardTitle>{res.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="mb-4">{res.desc}</p>
                        <a href={res.link} target="_blank" rel="noopener noreferrer">
                          <Button className="w-full">View Resource</Button>
                        </a>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
            <div className="mt-6 text-center">
              <Link href="/" passHref>
                <Button variant="outline">Back to Home</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
