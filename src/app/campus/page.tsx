"use client"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function CampusInfoPage() {
  return (
    <div className="min-h-screen w-full bg-linear-to-br from-zinc-50 to-zinc-200 dark:from-black dark:to-zinc-900 flex flex-col items-center justify-center transition-colors duration-300">
      <div className="max-w-2xl w-full mx-auto p-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Campus Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Find general information about campus life, events, and facilities. This section will be updated soon with guides, maps, and event details.
            </p>
            <Button variant="secondary" className="w-full" disabled>
              Coming Soon
            </Button>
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
