// Types for leaderboard data
export interface LeaderboardEntry {
  rank: number
  name: string
  score: number
  event?: string
  timestamp?: string
  badge?: string
  // Additional profile details
  email?: string
  profileUrl?: string
  profileStatus?: string
  accessCodeStatus?: string
  allBadgesCompleted?: string
  skillBadgeNames?: string
  skillBadgeCount?: number
  arcadeGamesCount?: number
  arcadeGameNames?: string
}

export interface LeaderboardStats {
  totalParticipants: number
  completedParticipants: number
  highestScore: number
  averageScore: number
  lastUpdated: string
}

export interface GoogleSheetsConfig {
  spreadsheetId: string
  range: string
  apiKey?: string
}

// API Response types
export interface GoogleSheetsResponse {
  range: string
  majorDimension: string
  values: string[][]
}

export interface ApiError {
  message: string
  code?: number
}