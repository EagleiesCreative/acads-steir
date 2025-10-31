import { NextRequest, NextResponse } from "next/server"
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"

const s3 = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT, // R2 endpoint
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
  },
})

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get("file") as File
  if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 })

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const fileName = `${Date.now()}-${file.name}`

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: fileName,
    Body: buffer,
    ContentType: file.type,
    ACL: "public-read",
  })

  await s3.send(command)

  const url = `${process.env.S3_PUBLIC_URL}/${fileName}`
  return NextResponse.json({ url })
}
