import { GoogleSheetsResponse, LeaderboardEntry, LeaderboardStats } from '@/types/leaderboard'

const SHEET_ID = '1yiTYrECahmLsYdayikSkTdJnbN-DFvq6rHbzNMqPiwA'
const SHEET_RANGE = 'Sheet1!A:D' // Adjust based on sheet structure
// For development, we'll use the public sheets API without authentication
const getPublicSheetUrl = (sheetId: string, range: string) => {
  return `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&range=${encodeURIComponent(range)}`
}

// Proper CSV parsing function to handle commas within quoted fields
function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  let i = 0

  while (i < line.length) {
    const char = line[i]
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        // Escaped quote
        current += '"'
        i += 2
      } else {
        // Toggle quote state
        inQuotes = !inQuotes
        i++
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(current.trim())
      current = ''
      i++
    } else {
      current += char
      i++
    }
  }
  
  // Add the last field
  result.push(current.trim())
  
  return result
}

export async function fetchLeaderboardData(): Promise<{
  entries: LeaderboardEntry[]
  stats: LeaderboardStats
}> {
  try {
    // First try the CSV export which is more reliable
    const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=1717839559`
    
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
      // Proper CSV parsing to handle commas within quoted fields
      const columns = parseCsvLine(line)
      
      if (columns.length < 7) return null
      
      // Correct column mapping based on your sheet structure:
      // Column 0: User Name
      // Column 1: User Email  
      // Column 2: Profile URL
      // Column 3: Profile URL Status
      // Column 4: Access Code Redemption Status
      // Column 5: All Skill Badges & Games Completed (Yes/No)
      // Column 6: # of Skill Badges Completed (THE SCORE!) (0-19)
      // Column 7: Names of Completed Skill Badges
      // Column 8: # of Arcade Games Completed (0-1)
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
        }
      }
      
      // Only return valid entries (allow score 0 since some participants have 0 badges)
      if (!name || name.length === 0) {
        return null
      }
      
      const result = {
        rank: index + 1,
        name: String(name),
        score: score + arcadeGamesCount, // Total score = skill badges + arcade games
        event: `${score} Skill Badges${arcadeGamesCount > 0 ? ` + ${arcadeGamesCount} Arcade Games` : ''}`,
        timestamp: email || undefined,
        badge: getBadgeForRank(index + 1),
        // Additional profile details
        email: email,
        profileUrl: profileUrl,
        profileStatus: profileStatus,
        accessCodeStatus: accessCodeStatus,
        allBadgesCompleted: allBadgesCompleted,
        // Keep skill badges and arcade games separate as per correct column structure
        skillBadgeNames: skillBadges,
        skillBadgeCount: score,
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
      completedParticipants: 0,
      highestScore: 0,
      averageScore: 0,
      lastUpdated: new Date().toISOString()
    }
  }
  
  const scores = entries.map(e => e.score)
  const totalScore = scores.reduce((sum, score) => sum + score, 0)
  const completedCount = entries.filter(e => e.score >= 20).length
  
  return {
    totalParticipants: entries.length,
    completedParticipants: completedCount,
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