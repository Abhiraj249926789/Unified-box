"use client"

import { useState, useEffect } from "react"

interface User {
  id: string
  email: string
  name?: string
  teamId: string
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In a real app, you'd fetch the current user from an API
    // For now, we'll get it from localStorage or session
    const fetchUser = async () => {
      try {
        // This would typically call an API route to get the current user
        // For development, check localStorage
        const userData = localStorage.getItem("user")
        if (userData) {
          setUser(JSON.parse(userData))
        }
      } catch (error) {
        console.error("[v0] Failed to fetch user:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  return {
    user,
    loading,
  }
}
