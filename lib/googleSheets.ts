import { GoogleSheetsResponse, LeaderboardEntry, LeaderboardStats } from '@/types/leaderboard'

const SHEET_ID = '1rHYODo7rxrMovG-esntSro7bXzcdeBxXgnT01jFNsZ0'
const SHEET_RANGE = 'Sheet1!A:D' // Adjust based on your sheet structure

// For development, we'll use the public sheets API without authentication
// In production, you'd want to use an API key
const getPublicSheetUrl = (sheetId: string, range: string) => {
  return `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&range=${encodeURIComponent(range)}`
}

export async function fetchLeaderboardData(): Promise<{
  entries: LeaderboardEntry[]
  stats: LeaderboardStats
}> {
  try {
    // First try the CSV export which is more reliable
    const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=1329894372`
    
    const response = await fetch(csvUrl)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const csvText = await response.text()
    
    // Process CSV data
    const entries = processCsvData(csvText)
    const stats = calculateStats(entries)
    
    return { entries, stats }
  } catch (error) {
    console.error('Error fetching from Google Sheets:', error)
    
    // Fallback to demo data if API fails
    return getDemoData()
  }
}

function processCsvData(csvText: string): LeaderboardEntry[] {
  const lines = csvText.trim().split('\n')
  
  if (lines.length < 2) {
    console.warn('CSV has no data rows')
    return []
  }
  
  // Skip header row, process data rows
  const dataRows = lines.slice(1)
  
  const entries = dataRows
    .map((line, index) => {
      // Simple CSV parsing (handles basic cases)
      const columns = line.split(',').map(col => col.replace(/"/g, '').trim())
      
      if (columns.length < 7) return null
      
      // Correct column mapping based on your sheet structure:
      // Column 0: User Name
      // Column 1: User Email  
      // Column 2: Profile URL
      // Column 3: Profile URL Status
      // Column 4: Access Code Redemption Status
      // Column 5: All Skill Badges & Games Completed
      // Column 6: # of Skill Badges Completed (THE SCORE!)
      // Column 7: Names of Completed Skill Badges
      // Column 8: # of Arcade Games Completed
      // Column 9: Names of Completed Arcade Games
      
      const name = columns[0] || `Participant ${index + 1}`
      const email = columns[1] || ''
      const profileUrl = columns[2] || ''
      const profileStatus = columns[3] || ''
      const accessCodeStatus = columns[4] || ''
      const allBadgesCompleted = columns[5] || ''
      const scoreText = columns[6] || '0'  // This is the actual score column!
      const skillBadges = columns[7] || ''
      const arcadeGamesText = columns[8] || '0'
      const arcadeGameNames = columns[9] || ''
      
      // Parse score 
      let score = 0
      if (scoreText) {
        const numericValue = parseInt(scoreText.trim(), 10)
        if (!isNaN(numericValue)) {
          score = numericValue
        }
      }
      
      // Parse arcade games count
      let arcadeGamesCount = 0
      if (arcadeGamesText) {
        // Clean the text first - remove quotes and trim
        const cleanText = arcadeGamesText.replace(/['"]/g, '').trim()
        const numericValue = parseInt(cleanText, 10)
        if (!isNaN(numericValue)) {
          arcadeGamesCount = numericValue
        } else {
          // If it's not a number, try to count from the arcade games names
          if (arcadeGameNames) {
            const gamesList = arcadeGameNames.split('|').filter(game => game.trim().length > 0)
            arcadeGamesCount = gamesList.length
          }
        }
      }
      
      // Only return valid entries (allow score 0 since some participants have 0 badges)
      if (!name || name.length === 0) {
        return null
      }
      
      const result = {
        rank: index + 1,
        name: String(name),
        score: score,
        event: skillBadges ? `${score} Skill Badges` : undefined,
        timestamp: email || undefined,
        badge: getBadgeForRank(index + 1),
        // Additional profile details
        email: email,
        profileUrl: profileUrl,
        profileStatus: profileStatus,
        accessCodeStatus: accessCodeStatus,
        allBadgesCompleted: allBadgesCompleted,
        // Combine skill badges from both columns 7 and 9 since they seem to be split
        skillBadgeNames: [skillBadges, arcadeGameNames].filter(Boolean).join(' | '),
        arcadeGamesCount: arcadeGamesCount,
        arcadeGameNames: arcadeGameNames
      }
      
      return result
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort((a, b) => b.score - a.score)
    .map((entry, index) => ({ 
      ...entry, 
      rank: index + 1, 
      badge: getBadgeForRank(index + 1) 
    }))

  return entries
}

function getBadgeForRank(rank: number): string {
  // Return empty string to remove all badges/emojis
  return ''
}

function calculateStats(entries: LeaderboardEntry[]): LeaderboardStats {
  if (entries.length === 0) {
    return {
      totalParticipants: 0,
      highestScore: 0,
      averageScore: 0,
      lastUpdated: new Date().toISOString()
    }
  }
  
  const scores = entries.map(e => e.score)
  const totalScore = scores.reduce((sum, score) => sum + score, 0)
  
  return {
    totalParticipants: entries.length,
    highestScore: Math.max(...scores),
    averageScore: Math.round(totalScore / entries.length),
    lastUpdated: new Date().toISOString()
  }
}

// Fallback demo data
function getDemoData() {
  const entries: LeaderboardEntry[] = [
    { rank: 1, name: 'Alice Johnson', score: 1250, badge: '🥇' },
    { rank: 2, name: 'Bob Smith', score: 1180, badge: '🥈' },
    { rank: 3, name: 'Carol Davis', score: 1120, badge: '🥉' },
    { rank: 4, name: 'David Wilson', score: 1050, badge: '⭐' },
    { rank: 5, name: 'Eve Brown', score: 980, badge: '⭐' },
    { rank: 6, name: 'Frank Miller', score: 920, badge: '🎯' },
    { rank: 7, name: 'Grace Lee', score: 890, badge: '🎯' },
    { rank: 8, name: 'Henry Chen', score: 850, badge: '🎯' },
  ]
  
  const stats = calculateStats(entries)
  
  return { entries, stats }
}

// Export the configuration for easy updates
export const SHEETS_CONFIG = {
  SHEET_ID,
  SHEET_RANGE,
}