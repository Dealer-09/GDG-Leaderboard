'use client'

import { useState, useEffect, useCallback } from 'react'
import { LeaderboardEntry, LeaderboardStats } from '@/types/leaderboard'
import { fetchLeaderboardData } from '@/lib/googleSheets'

export function useLeaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [stats, setStats] = useState<LeaderboardStats>({
    totalParticipants: 0,
    completedParticipants: 0,
    highestScore: 0,
    averageScore: 0,
    lastUpdated: new Date().toISOString()
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await fetchLeaderboardData()
      setEntries(data.entries)
      setStats(data.stats)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard data')
      console.error('Error loading leaderboard:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const refreshData = useCallback(() => {
    loadData()
  }, [loadData])

  return {
    entries,
    stats,
    loading,
    error,
    refreshData
  }
}