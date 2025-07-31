import { type NextRequest, NextResponse } from "next/server"

// Simple in-memory store for notifications (in production, use Redis or similar)
const notifications: any[] = []
const subscribers: any[] = []

export async function GET(request: NextRequest) {
  // Server-Sent Events for real-time notifications
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      // Add subscriber
      const subscriber = {
        id: Date.now(),
        controller,
        send: (data: any) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
        },
      }

      subscribers.push(subscriber)

      // Send initial connection message
      subscriber.send({ type: "connected", message: "Connected to notifications" })

      // Clean up on close
      request.signal.addEventListener("abort", () => {
        const index = subscribers.indexOf(subscriber)
        if (index > -1) {
          subscribers.splice(index, 1)
        }
      })
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

export async function POST(request: NextRequest) {
  const notification = await request.json()

  // Store notification
  notifications.push({
    ...notification,
    id: Date.now(),
    timestamp: new Date().toISOString(),
  })

  // Send to all subscribers
  subscribers.forEach((subscriber) => {
    try {
      subscriber.send(notification)
    } catch (error) {
      console.error("Error sending notification:", error)
    }
  })

  return NextResponse.json({ success: true })
}

// Helper function to send notifications
export function sendNotification(type: string, message: string, data?: any) {
  const notification = {
    type,
    message,
    data,
    timestamp: new Date().toISOString(),
  }

  notifications.push(notification)

  subscribers.forEach((subscriber) => {
    try {
      subscriber.send(notification)
    } catch (error) {
      console.error("Error sending notification:", error)
    }
  })
}
