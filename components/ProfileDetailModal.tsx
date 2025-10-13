'use client'

import { LeaderboardEntry } from '@/types/leaderboard'
import { X, User, Mail, ExternalLink, CheckCircle, AlertCircle, XCircle, Trophy } from 'lucide-react'

interface ProfileDetailModalProps {
  participant: LeaderboardEntry | null
  isOpen: boolean
  onClose: () => void
}

export function ProfileDetailModal({ participant, isOpen, onClose }: ProfileDetailModalProps) {
  if (!isOpen || !participant) return null

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const getStatusIcon = (status: string) => {
    const lowerStatus = status.toLowerCase()
    if (lowerStatus.includes('yes') || 
        lowerStatus.includes('completed') || 
        lowerStatus.includes('all good') || 
        lowerStatus.includes('good') || 
        lowerStatus.includes('success') || 
        lowerStatus.includes('valid') || 
        lowerStatus.includes('active') ||
        lowerStatus.includes('approved')) {
      return <CheckCircle className="w-4 h-4 text-green-500" />
    }
    return <XCircle className="w-4 h-4 text-red-500" />
  }

  const formatSkillBadges = (badges: string) => {
    if (!badges || badges.trim() === '') return []
    // Split by common separators and clean up
    return badges.split(/[,;|]/).map(badge => badge.trim()).filter(badge => badge.length > 0)
  }

  const formatArcadeGames = (games: string) => {
    if (!games || games.trim() === '') return []
    return games.split(/[,;|]/).map(game => game.trim()).filter(game => game.length > 0)
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">{participant.name}</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">Participant Profile</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 space-y-4 md:space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Email</span>
              </div>
              <p className="text-gray-900 dark:text-white break-all text-sm md:text-base">{participant.email || 'Not provided'}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Google Cloud Profile</span>
              </div>
              {participant.profileUrl ? (
                <a 
                  href={participant.profileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline break-all text-sm md:text-base"
                >
                  View Profile
                </a>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">Not provided</p>
              )}
            </div>
          </div>

          {/* Status Information */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 dark:text-white mb-3">Status Information</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Profile URL Status</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(participant.profileStatus || '')}
                  <span className="text-sm text-gray-900 dark:text-white">{participant.profileStatus || 'Unknown'}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Access Code Redemption</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(participant.accessCodeStatus || '')}
                  <span className="text-sm text-gray-900 dark:text-white">{participant.accessCodeStatus || 'Unknown'}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">All Badges & Games Completed</span>
                <div className="flex items-center gap-2">
                  {getStatusIcon(participant.allBadgesCompleted || '')}
                  <span className="text-sm text-gray-900 dark:text-white">{participant.allBadgesCompleted || 'Unknown'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Achievement Stats */}
          <div className={`grid grid-cols-1 ${(participant.arcadeGamesCount || 0) > 0 ? 'md:grid-cols-2' : ''} gap-4`}>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <h3 className="font-medium text-gray-900 dark:text-white">Skill Badges</h3>
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {participant.skillBadgeCount || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Badges Completed</p>
              </div>
            </div>
            
            {(participant.arcadeGamesCount || 0) > 0 && (
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Trophy className="w-5 h-5 text-purple-500" />
                  <h3 className="font-medium text-gray-900 dark:text-white">Arcade Games</h3>
                </div>
                <div className="space-y-2">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {participant.arcadeGamesCount || 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Games Completed</p>
                </div>
              </div>
            )}
          </div>

          {/* Completed Skill Badges */}
          {participant.skillBadgeNames && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 dark:text-white mb-3">Completed Skill Badges</h3>
              <div className="space-y-2">
                {(() => {
                  const badges = formatSkillBadges(participant.skillBadgeNames)
                  return badges.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {badges.map((badge, index) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs rounded-md"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No skill badges completed yet</p>
                  )
                })()}
              </div>
            </div>
          )}

          {/* Completed Arcade Games */}
          {participant.arcadeGameNames && (participant.arcadeGamesCount || 0) > 0 && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 dark:text-white mb-3">Completed Arcade Games</h3>
              <div className="space-y-2">
                {(() => {
                  const games = formatArcadeGames(participant.arcadeGameNames)
                  return games.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {games.map((game, index) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 text-xs rounded-md"
                        >
                          {game}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No arcade games completed yet</p>
                  )
                })()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}