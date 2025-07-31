import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
    }

    // In a real application, you would upload to a cloud storage service
    // For now, we'll simulate the upload and return a placeholder URL
    const fileName = `menu-${Date.now()}-${file.name}`
    const photoUrl = `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(fileName)}`

    return NextResponse.json({
      success: true,
      photoUrl,
      message: "Photo uploaded successfully",
    })
  } catch (error) {
    console.error("Error uploading photo:", error)
    return NextResponse.json({ error: "Failed to upload photo" }, { status: 500 })
  }
}
