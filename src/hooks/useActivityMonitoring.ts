import { useState, useEffect, useRef, useCallback } from 'react'
import { dbHelpers } from '../lib/supabase'

interface ActivityMonitoringOptions {
  sessionId?: string
  userId?: string
  inactivityThreshold?: number // in minutes, default 5
  onUpdate?: (score: number, isActive: boolean) => void
  onInactivity?: () => void
}

interface ActivityData {
  keyboardEvents: number
  mouseEvents: number
  appFocusScore: number
  totalScore: number
}

export function useActivityMonitoring(options: ActivityMonitoringOptions = {}) {
  const {
    sessionId,
    userId,
    inactivityThreshold = 5,
    onUpdate,
    onInactivity,
  } = options

  const [activityScore, setActivityScore] = useState<number>(100)
  const [isActive, setIsActive] = useState<boolean>(true)
  const [activityData, setActivityData] = useState<ActivityData>({
    keyboardEvents: 0,
    mouseEvents: 0,
    appFocusScore: 100,
    totalScore: 100,
  })

  const keyboardCountRef = useRef<number>(0)
  const mouseCountRef = useRef<number>(0)
  const isDocumentVisibleRef = useRef<boolean>(true)
  const lastActivityTimeRef = useRef<number>(Date.now())
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Reset activity counters
  const resetCounters = useCallback(() => {
    keyboardCountRef.current = 0
    mouseCountRef.current = 0
    lastActivityTimeRef.current = Date.now()
  }, [])

  // Calculate activity score
  const calculateScore = useCallback((): ActivityData => {
    const keyboardScore = Math.min(keyboardCountRef.current * 5, 100) // Cap at 100
    const mouseScore = Math.min(mouseCountRef.current * 3, 100) // Cap at 100
    const appFocusScore = isDocumentVisibleRef.current ? 100 : 0

    // Formula: (Keyboard × 30%) + (Mouse × 30%) + (App Focus × 40%)
    const totalScore = (keyboardScore * 0.3) + (mouseScore * 0.3) + (appFocusScore * 0.4)

    return {
      keyboardEvents: keyboardCountRef.current,
      mouseEvents: mouseCountRef.current,
      appFocusScore,
      totalScore: Math.round(totalScore),
    }
  }, [])

  // Handle keyboard events
  const handleKeyboardEvent = useCallback(() => {
    keyboardCountRef.current++
    lastActivityTimeRef.current = Date.now()
  }, [])

  // Handle mouse events
  const handleMouseEvent = useCallback(() => {
    mouseCountRef.current++
    lastActivityTimeRef.current = Date.now()
  }, [])

  // Handle visibility change
  const handleVisibilityChange = useCallback(() => {
    isDocumentVisibleRef.current = !document.hidden
  }, [])

  // Check for inactivity
  const checkInactivity = useCallback(() => {
    const now = Date.now()
    const timeSinceLastActivity = (now - lastActivityTimeRef.current) / 1000 / 60 // in minutes

    if (timeSinceLastActivity >= inactivityThreshold) {
      setIsActive(false)
      if (onInactivity) {
        onInactivity()
      }
    } else {
      setIsActive(true)
    }
  }, [inactivityThreshold, onInactivity])

  // Log activity data to database
  const logActivityToDatabase = useCallback(async (data: ActivityData) => {
    if (!sessionId || !userId) return

    await dbHelpers.logActivityData({
      user_id: userId,
      session_id: sessionId,
      keyboard_events: data.keyboardEvents,
      mouse_events: data.mouseEvents,
      app_focus_score: data.appFocusScore,
      total_score: data.totalScore,
    })
  }, [sessionId, userId])

  // Update activity score periodically
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const data = calculateScore()
      setActivityData(data)
      setActivityScore(data.totalScore)
      setIsActive(data.totalScore >= 60)

      if (onUpdate) {
        onUpdate(data.totalScore, data.totalScore >= 60)
      }

      // Log to database if session is active
      logActivityToDatabase(data)

      // Check for inactivity
      checkInactivity()

      // Reset counters for next interval
      resetCounters()
    }, 10000) // Update every 10 seconds

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [calculateScore, onUpdate, checkInactivity, resetCounters, logActivityToDatabase])

  // Set up event listeners
  useEffect(() => {
    // Keyboard events
    window.addEventListener('keydown', handleKeyboardEvent, { passive: true })

    // Mouse events
    window.addEventListener('mousemove', handleMouseEvent, { passive: true })
    window.addEventListener('click', handleMouseEvent, { passive: true })
    window.addEventListener('mousedown', handleMouseEvent, { passive: true })

    // Visibility API
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('keydown', handleKeyboardEvent)
      window.removeEventListener('mousemove', handleMouseEvent)
      window.removeEventListener('click', handleMouseEvent)
      window.removeEventListener('mousedown', handleMouseEvent)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [handleKeyboardEvent, handleMouseEvent, handleVisibilityChange])

  // Manual activity trigger (for when user explicitly interacts)
  const triggerActivity = useCallback(() => {
    lastActivityTimeRef.current = Date.now()
    setIsActive(true)
  }, [])

  return {
    activityScore,
    isActive,
    activityData,
    triggerActivity,
  }
}
