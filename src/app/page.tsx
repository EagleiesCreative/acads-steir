'use client'

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

function useTheme() {
  const [theme, setTheme] = useState<string>(
    (typeof window !== "undefined" && window.localStorage.getItem("theme")) || "light"
  )
  useEffect(() => {
    if (typeof window !== "undefined") {
      document.documentElement.classList.remove("light", "dark")
      document.documentElement.classList.add(theme)
      window.localStorage.setItem("theme", theme)
    }
  }, [theme])
  return [theme, setTheme] as const
}

export default function HomePage() {
  const [theme, setTheme] = useTheme()

  return (
    <div className="min-h-screen w-full bg-linear-to-br from-zinc-50 to-zinc-200 dark:from-black dark:to-zinc-900 flex flex-col items-center justify-center transition-colors duration-300">
      <div className="absolute top-4 right-4">
        <Button
          type="button"
          variant="outline"
          className="border-zinc-300 dark:border-zinc-700"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? "🌞 Light Mode" : "🌙 Dark Mode"}
        </Button>
      </div>

      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Welcome to Acads STEI-R</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mt-2">
          Your one-stop portal for academic materials and campus information.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle>Academic Materials</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Access notes, past exams, and other study materials from seniors.
            </p>
            <Link href="/academics" passHref>
              <Button className="w-full">Acads STEI-R</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle>Campus Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Find general information about campus life, events, and facilities.
            </p>
            <Button variant="secondary" className="w-full" disabled>
              Coming Soon
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle>GPA Calculator</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Calculate your semester and cumulative GPA with our easy-to-use tool.
            </p>
            <Link href="/calculator" passHref>
              <Button className="w-full">Go to Calculator</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}