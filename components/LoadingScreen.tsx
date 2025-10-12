'use client'

import { useEffect } from 'react'

interface LoadingScreenProps {
  onLoadingComplete: () => void
}

export default function LoadingScreen({ onLoadingComplete }: LoadingScreenProps) {
  
  useEffect(() => {
    // Simulate loading time - you can adjust this duration
    const timer = setTimeout(() => {
      onLoadingComplete()
    }, 2000) // 2 seconds - change this to your preferred duration

    return () => clearTimeout(timer)
  }, [onLoadingComplete])

  return (
    <div className="fixed inset-0 bg-white dark:bg-gray-900 flex items-center justify-center z-50">
      {/* 
        Add your custom loading screen design here!
        You can include:
        - Your logo/branding
        - Custom animations
        - Progress bars
        - Loading text
        - Background patterns
        - etc.
      */}
      
      {/* Simple placeholder - replace with your design */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Your Custom Loading Screen
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Design this however you want!
        </p>
      </div>
    </div>
  )
}