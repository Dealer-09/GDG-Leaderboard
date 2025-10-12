'use client'

import { Trophy, Users, TrendingUp, RefreshCw, AlertCircle, Loader2, Settings } from 'lucide-react'
import { useLeaderboard } from '@/hooks/useLeaderboard'
import { SheetConfigModal } from '@/components/SheetConfigModal'
import { useState, useEffect } from 'react'

export default function HomePage() {
  const { entries, stats, loading, error, refreshData } = useLeaderboard()
  const [mounted, setMounted] = useState(false)
  const [showConfig, setShowConfig] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <main className="flex-1 p-6">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                GDG Competition Leaderboard
              </h1>
              <p className="text-gray-600">
                Real-time rankings and competition stats
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={refreshData}
              disabled={loading}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Refresh
            </button>
            <button 
              onClick={() => setShowConfig(true)}
              className="btn-secondary flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Configure
            </button>
          </div>
        </div>
        
        {mounted && stats.lastUpdated && (
          <p className="text-sm text-gray-500 mt-2">
            Last updated: {new Date(stats.lastUpdated).toLocaleString()}
          </p>
        )}
      </header>

      {/* Error State */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-red-900 mb-1">
                Error Loading Data
              </h3>
              <p className="text-red-700 text-sm">
                {error}
              </p>
              <p className="text-red-600 text-sm mt-1">
                Showing demo data as fallback. Check that your Google Sheet is publicly accessible.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? '...' : stats.totalParticipants.toLocaleString()}
              </p>
              <p className="text-gray-600">Total Participants</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? '...' : stats.highestScore.toLocaleString()}
              </p>
              <p className="text-gray-600">Highest Score</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? '...' : stats.averageScore.toLocaleString()}
              </p>
              <p className="text-gray-600">Average Score</p>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="card">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            🏆 Competition Rankings
          </h2>
          <p className="text-gray-600">
            {error ? 'Demo data (Google Sheets connection failed)' : 'Live data from Google Sheets'}
          </p>
        </div>

        {loading && entries.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
              <p className="text-gray-600">Loading leaderboard...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {entries.slice(0, 10).map((participant) => (
              <div
                key={`${participant.rank}-${participant.name}`}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors animate-fade-in"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                    participant.rank <= 3 
                      ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white' 
                      : 'bg-white'
                  }`}>
                    {participant.rank}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{participant.name}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>Score: {participant.score.toLocaleString()}</span>
                      {participant.event && (
                        <span className="text-blue-600">• {participant.event}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-2xl">{participant.badge}</div>
              </div>
            ))}
            
            {entries.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-500">
                No leaderboard data available
              </div>
            )}
            
            {entries.length > 10 && (
              <div className="text-center text-sm text-gray-600 pt-4">
                Showing top 10 of {entries.length} participants
              </div>
            )}
          </div>
        )}
      </div>

      {/* Setup Notice */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-sm font-bold">ℹ</span>
          </div>
          <div>
            <h3 className="font-medium text-blue-900 mb-1">
              Google Sheets Integration Active
            </h3>
            <p className="text-blue-700 text-sm">
              Sheet ID: <code className="bg-white px-1 rounded">1rHYODo7rxrMovG-esntSro7bXzcdeBxXgnT01jFNsZ0</code>
            </p>
            <p className="text-blue-700 text-sm mt-1">
              The leaderboard automatically updates with data from your Google Sheet. 
              Make sure your sheet is publicly viewable for the best experience.
            </p>
          </div>
        </div>
      </div>

      {/* Debug Info (only show if there are issues) */}
      {error && (
        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <details className="text-sm">
            <summary className="cursor-pointer font-medium text-gray-700 mb-2">
              🔍 Debug Information (Click to expand)
            </summary>
            <div className="space-y-2 text-gray-600">
              <p><strong>Error:</strong> {error}</p>
              <p><strong>Current Sheet ID:</strong> 1rHYODo7rxrMovG-esntSro7bXzcdeBxXgnT01jFNsZ0</p>
              <p><strong>Current GID:</strong> 1329894372</p>
              <p><strong>Fetching from:</strong> CSV export</p>
              <p className="text-xs bg-white p-2 rounded border">
                Open your browser's developer console (F12) to see detailed logs about data parsing.
              </p>
            </div>
          </details>
        </div>
      )}

      <SheetConfigModal
        isOpen={showConfig}
        onClose={() => setShowConfig(false)}
        onConfigUpdate={(config) => {
          console.log('New config:', config)
          // For now just refresh, later we can update the actual config
          refreshData()
        }}
      />
    </main>
  )
}