"use client"

import { useEffect, useState } from "react"

export function useNotifications() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    const eventSource = new EventSource("/api/notifications")

    eventSource.onopen = () => {
      setIsConnected(true)
    }

    eventSource.onmessage = (event) => {
      try {
        const notification = JSON.parse(event.data)
        setNotifications((prev) => [notification, ...prev.slice(0, 49)]) // Keep last 50 notifications
      } catch (error) {
        console.error("Error parsing notification:", error)
      }
    }

    eventSource.onerror = () => {
      setIsConnected(false)
    }

    return () => {
      eventSource.close()
    }
  }, [])

  const clearNotifications = () => {
    setNotifications([])
  }

  return {
    notifications,
    isConnected,
    clearNotifications,
  }
}
