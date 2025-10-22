'use client'

import { Trophy, Users, AlertCircle, Loader2, Info, Search, ArrowUp, X, Filter } from 'lucide-react'
import { useLeaderboard } from '@/hooks/useLeaderboard'
import { ProfileDetailModal } from '@/components/ProfileDetailModal'
import { ThemeToggle } from '@/components/ThemeToggle'
import Footer from '@/components/Footer'
import LoadingScreen from '@/components/LoadingScreen'
import RefreshNotification from '@/components/RefreshNotification'
import { useState, useEffect, useRef } from 'react'
import { LeaderboardEntry } from '@/types/leaderboard'
import Image from 'next/image'
import { gsap } from 'gsap'

// Register GSAP plugins
if (typeof window !== 'undefined') {
  // Register ScrollTo plugin if available
  try {
    const { ScrollToPlugin } = require('gsap/ScrollToPlugin')
    gsap.registerPlugin(ScrollToPlugin)
  } catch (e) {
    // ScrollTo plugin not available, will use window.scrollTo
  }
}

export default function HomePage() {
  const { entries, stats, loading, error } = useLeaderboard()
  const [mounted, setMounted] = useState(false)
  const [selectedParticipant, setSelectedParticipant] = useState<LeaderboardEntry | null>(null)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [displayCount, setDisplayCount] = useState(10)
  const [showLoadingScreen, setShowLoadingScreen] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightedParticipant, setHighlightedParticipant] = useState<string | null>(null)
  const [searchResultFound, setSearchResultFound] = useState<boolean | null>(null)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [scoreFilter, setScoreFilter] = useState<string>('all')
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)

  // GSAP Refs
  const headerRef = useRef<HTMLDivElement>(null)
  const statsCardsRef = useRef<HTMLDivElement>(null)
  const searchBarRef = useRef<HTMLDivElement>(null)
  const leaderboardRef = useRef<HTMLDivElement>(null)
  const participantRefs = useRef<HTMLDivElement[]>([])
  const backToTopRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Clear participant refs when entries change
  useEffect(() => {
    participantRefs.current = []
  }, [entries, displayCount])

  const handleShowProfile = (participant: LeaderboardEntry) => {
    setSelectedParticipant(participant)
    setShowProfileModal(true)
  }

  const handleCloseProfile = () => {
    setShowProfileModal(false)
    setSelectedParticipant(null)
  }

  const handleLoadingComplete = () => {
    setShowLoadingScreen(false)
    
    // Trigger GSAP animations after loading screen
    setTimeout(() => {
      animatePageEntrance()
    }, 200)
  }

  const animatePageEntrance = () => {
    const ctx = gsap.context(() => {
      // Set initial states
      gsap.set([headerRef.current, statsCardsRef.current, searchBarRef.current, leaderboardRef.current], {
        opacity: 0,
        y: 30
      })

      // Animate page entrance
      const tl = gsap.timeline()
      
      tl.to(headerRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out"
      })
      
      tl.to(statsCardsRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power2.out"
      }, "-=0.4")
      
      tl.to(searchBarRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power2.out"
      }, "-=0.3")
      
      tl.to(leaderboardRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power2.out"
      }, "-=0.2")

      // Animate participants with stagger
      if (participantRefs.current.length > 0) {
        gsap.fromTo(participantRefs.current, 
          {
            opacity: 0,
            x: -20,
            scale: 0.95
          },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            duration: 0.4,
            ease: "power2.out",
            stagger: 0.1,
            delay: 0.3
          }
        )
      }
    })

    return () => ctx.revert()
  }

  const executeSearch = (query: string) => {
    if (query.trim()) {
      const foundParticipant = entries.find(participant => 
        participant.name.toLowerCase().includes(query.toLowerCase())
      )
      
      if (foundParticipant) {
        // Mark as found
        setSearchResultFound(true)
        
        // Expand display count to show the found participant
        const participantIndex = entries.indexOf(foundParticipant)
        if (participantIndex >= displayCount) {
          setDisplayCount(participantIndex + 1)
        }
        
        // Highlight the participant
        setHighlightedParticipant(foundParticipant.name)
        
        // Scroll to the participant with smooth animation
        setTimeout(() => {
          const element = document.getElementById(`participant-${foundParticipant.name.replace(/\s+/g, '-')}`)
          if (element) {
            // Use native smooth scroll as fallback
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
            
            // Add pulse animation to highlight
            gsap.fromTo(element, 
              { scale: 1 },
              { 
                scale: 1.02, 
                duration: 0.3, 
                yoyo: true, 
                repeat: 3,
                ease: "power2.inOut"
              }
            )
          }
        }, 100)
        
        // Remove highlight after 3 seconds (but keep searchResultFound as true)
        setTimeout(() => {
          setHighlightedParticipant(null)
        }, 3000)
      } else {
        // Mark as not found
        setSearchResultFound(false)
        
        // Shake search bar if no results found
        if (searchBarRef.current) {
          gsap.timeline()
            .to(searchBarRef.current, { x: -10, duration: 0.1 })
            .to(searchBarRef.current, { x: 10, duration: 0.1 })
            .to(searchBarRef.current, { x: -8, duration: 0.1 })
            .to(searchBarRef.current, { x: 8, duration: 0.1 })
            .to(searchBarRef.current, { x: 0, duration: 0.1 })
        }
      }
    } else {
      setHighlightedParticipant(null)
      setSearchResultFound(null)
    }
  }

  const handleSearchSubmit = () => {
    executeSearch(searchQuery)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      executeSearch(searchQuery)
    }
  }

  const clearSearch = () => {
    setSearchQuery('')
    setHighlightedParticipant(null)
    setSearchResultFound(null)
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showFilterDropdown) {
        const target = event.target as HTMLElement
        if (!target.closest('.filter-dropdown-container')) {
          setShowFilterDropdown(false)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showFilterDropdown])

  // Handle scroll for back-to-top button with GSAP animations
  useEffect(() => {
    const handleScroll = () => {
      const shouldShow = window.scrollY > 400
      
      if (shouldShow !== showBackToTop) {
        setShowBackToTop(shouldShow)
        
        if (backToTopRef.current) {
          if (shouldShow) {
            gsap.fromTo(backToTopRef.current,
              { scale: 0, opacity: 0, rotation: -180 },
              { scale: 1, opacity: 1, rotation: 0, duration: 0.4, ease: "back.out(1.7)" }
            )
          } else {
            gsap.to(backToTopRef.current, {
              scale: 0, opacity: 0, rotation: 180, duration: 0.3, ease: "power2.in"
            })
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [showBackToTop])

  // Filter entries based on score range
  const filteredEntries = entries.filter(entry => {
    if (scoreFilter === 'all') return true
    if (scoreFilter === '0-5') return entry.score >= 0 && entry.score <= 5
    if (scoreFilter === '6-10') return entry.score >= 6 && entry.score <= 10
    if (scoreFilter === '11-15') return entry.score >= 11 && entry.score <= 15
    if (scoreFilter === '16-20') return entry.score >= 16 && entry.score <= 20
    return true
  })

  const displayedEntries = filteredEntries.slice(0, displayCount)

  const handleLoadMore = () => {
    setDisplayCount(prev => Math.min(prev + 10, filteredEntries.length))
  }

  const hasMoreEntries = displayCount < filteredEntries.length

  return (
    <>
      {/* Loading Screen */}
      {showLoadingScreen && <LoadingScreen onLoadingComplete={handleLoadingComplete} />}
      
      {/* Refresh Notification */}
      <RefreshNotification />
      
      <main className="flex-1 p-4 md:p-6 transition-colors duration-300">
      {/* Header */}
      <header ref={headerRef} className="mb-6 md:mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center justify-between md:justify-start gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 relative flex-shrink-0">
                <Image
                  src="/res/GDG oc AOT.png"
                  alt="GDG On Campus Academy Of Technology Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                  <span className="md:hidden">GDG oc AOT</span>
                  <span className="hidden md:inline">GDG On Campus Academy Of Technology</span>
                </h1>
                <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base">
                  Cloud Study Jams Progressboard
                </p>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1">
                  If your name is not on the list, contact Aditya Ghosh (GDGocAOT Lead){' '}
                  <a 
                    href="tel:+919163902992" 
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                  >
                    +91 9163902992
                  </a>
                </p>
              </div>
            </div>
            <div className="md:hidden">
              <ThemeToggle />
            </div>
          </div>
          <div className="hidden md:flex gap-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Error State */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-red-900 dark:text-red-100 mb-1">
                Error Loading Data
              </h3>
              <p className="text-red-700 dark:text-red-200 text-sm">
                {error}
              </p>
              <p className="text-red-600 dark:text-red-300 text-sm mt-1">
                Showing demo data as fallback. Check that your Google Sheet is publicly accessible.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div ref={statsCardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {loading ? '...' : stats.totalParticipants.toLocaleString()}
              </p>
              <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base">Total Participants</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {loading ? '...' : stats.completedParticipants.toLocaleString()}
              </p>
              <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base">Completed</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {loading ? '...' : stats.highestScore.toLocaleString()}
              </p>
              <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base">Highest Score</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div ref={searchBarRef} className="mb-6 md:mb-8">
        <div className="relative max-w-md mx-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search participant by name (Press Enter)..."
            className="block w-full pl-10 pr-20 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
          />
          <div className="absolute inset-y-0 right-0 flex items-center">
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={handleSearchSubmit}
              className="p-2 mr-1 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              disabled={!searchQuery.trim()}
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>
        {searchQuery && searchResultFound === true && (
          <p className="text-center text-sm text-green-600 dark:text-green-400 mt-2">
            Found: {highlightedParticipant || searchQuery}
          </p>
        )}
        {searchQuery && searchResultFound === false && (
          <p className="text-center text-sm text-red-500 dark:text-red-400 mt-2">
            No participant found with name "{searchQuery}"
          </p>
        )}
      </div>

      {/* Progressboard */}
      <div ref={leaderboardRef} className="card">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Cloud Study Jams Rankings
            </h2>
            <div className="relative filter-dropdown-container">
              <button
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                <Filter className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {scoreFilter === 'all' ? 'All Scores' : `Score: ${scoreFilter}`}
                </span>
              </button>
              
              {showFilterDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                  <div className="py-1">
                    <button
                      onClick={() => { setScoreFilter('all'); setShowFilterDropdown(false); setDisplayCount(10) }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${scoreFilter === 'all' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      All Scores
                    </button>
                    <button
                      onClick={() => { setScoreFilter('0-5'); setShowFilterDropdown(false); setDisplayCount(10) }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${scoreFilter === '0-5' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      Score: 0-5
                    </button>
                    <button
                      onClick={() => { setScoreFilter('6-10'); setShowFilterDropdown(false); setDisplayCount(10) }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${scoreFilter === '6-10' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      Score: 6-10
                    </button>
                    <button
                      onClick={() => { setScoreFilter('11-15'); setShowFilterDropdown(false); setDisplayCount(10) }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${scoreFilter === '11-15' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      Score: 11-15
                    </button>
                    <button
                      onClick={() => { setScoreFilter('16-20'); setShowFilterDropdown(false); setDisplayCount(10) }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${scoreFilter === '16-20' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      Score: 16-20
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base">
            {error ? 'Demo data (Google Sheets connection failed)' : 'Live data from Google Sheets'}
          </p>
        </div>

        {loading && entries.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
              <p className="text-gray-600 dark:text-gray-300">Loading progressboard...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 md:space-y-4">
            {displayedEntries.map((participant) => {
              const isHighlighted = highlightedParticipant === participant.name
              return (
                <div
                  key={`${participant.rank}-${participant.name}`}
                  ref={(el) => {
                    if (el && !participantRefs.current.includes(el)) {
                      participantRefs.current.push(el)
                    }
                  }}
                  id={`participant-${participant.name.replace(/\s+/g, '-')}`}
                  className={`flex items-center justify-between p-3 md:p-4 rounded-lg transition-all duration-300 animate-fade-in ${
                    isHighlighted 
                      ? 'bg-blue-100 dark:bg-blue-900/30 ring-2 ring-blue-500 shadow-lg transform scale-105' 
                      : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
                    <div className="min-w-0 flex-1">
                      <p className={`font-medium truncate ${isHighlighted ? 'text-blue-900 dark:text-blue-100' : 'text-gray-900 dark:text-white'}`}>
                        {participant.name}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <span>Score: {participant.score.toLocaleString()}</span>
                        {participant.event && (
                          <span className="text-blue-600 dark:text-blue-400 hidden sm:inline">• {participant.event}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleShowProfile(participant)}
                    className="flex items-center justify-center w-8 h-8 md:w-auto md:h-auto md:px-3 md:py-1.5 text-xs md:text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-full md:rounded-lg transition-colors flex-shrink-0"
                  >
                    <Info className="w-4 h-4" />
                    <span className="hidden md:inline md:ml-2">More Details</span>
                  </button>
                </div>
              )
            })}

            {/* Load More Button */}
            {hasMoreEntries && (
              <div className="pt-4 text-center">
                <button
                  onClick={handleLoadMore}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Load Next 10 Participants
                </button>
              </div>
            )}
            
            {entries.length === 0 && !loading && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No progressboard data available
              </div>
            )}
            
            {entries.length > 0 && (
              <div className="text-center text-sm text-gray-600 dark:text-gray-400 pt-4">
                Showing {displayCount} of {entries.length} participants
                {hasMoreEntries && (
                  <span className="block mt-1 text-blue-600 dark:text-blue-400">
                    {entries.length - displayCount} more participants available
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Debug Info (only show if there are issues) */}
      {error && (
        <div className="mt-6 md:mt-8 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
          <details className="text-sm">
            <summary className="cursor-pointer font-medium text-gray-700 dark:text-gray-300 mb-2">
              🔍 Debug Information (Click to expand)
            </summary>
            <div className="space-y-2 text-gray-600 dark:text-gray-400">
              <p><strong>Error:</strong> {error}</p>
              <p><strong>Current Sheet ID:</strong> 1rHYODo7rxrMovG-esntSro7bXzcdeBxXgnT01jFNsZ0</p>
              <p><strong>Current GID:</strong> 1329894372</p>
              <p><strong>Fetching from:</strong> CSV export</p>
              <p className="text-xs bg-white dark:bg-gray-900 p-2 rounded border dark:border-gray-600">
                Open your browser's developer console (F12) to see detailed logs about data parsing.
              </p>
            </div>
          </details>
        </div>
      )}

      <ProfileDetailModal
        participant={selectedParticipant}
        isOpen={showProfileModal}
        onClose={handleCloseProfile}
      />

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          ref={backToTopRef}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110"
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Footer */}
      <Footer />
    </main>
    </>
  )
}