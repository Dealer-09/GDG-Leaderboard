'use client'

import { useState, useEffect } from 'react'
import { X, Info } from 'lucide-react'

export default function RefreshNotification() {
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    // Check if user has already dismissed this notification today
    const today = new Date().toDateString()
    const dismissedDate = localStorage.getItem('refreshNotificationDismissed')
    
    if (dismissedDate !== today) {
      // Show notification after a short delay
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, 3000) // Show after 3 seconds

      return () => clearTimeout(timer)
    }
  }, [])

  const handleDismiss = () => {
    setIsVisible(false)
    setIsDismissed(true)
    // Remember dismissal for today
    const today = new Date().toDateString()
    localStorage.setItem('refreshNotificationDismissed', today)
  }

  if (isDismissed || !isVisible) return null

  return (
    <div 
      className={`fixed top-20 right-4 md:right-6 z-40 transform transition-all duration-500 ease-in-out ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-w-sm p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <Info className="w-5 h-5 text-blue-500 mt-0.5" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
              Refresh Schedule
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              The progress board does not update in real time. It will be refreshed once daily.
            </p>
          </div>
          
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
          </button>
        </div>
      </div>
    </div>
  )
}