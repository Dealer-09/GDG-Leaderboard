'use client'

import { useTheme } from '@/hooks/useTheme'
import { Moon, Sun } from 'lucide-react'

interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button 
      onClick={toggleTheme}
      className={`
        relative overflow-hidden
        bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700
        dark:from-yellow-400 dark:to-orange-500 dark:hover:from-yellow-500 dark:hover:to-orange-600
        text-white shadow-lg hover:shadow-xl
        rounded-full
        p-2
        transition-all duration-300 ease-in-out
        transform hover:scale-105 active:scale-95
        flex items-center justify-center
        w-10 h-10
        ${className}
      `}
      aria-label="Toggle theme"
    >
      <div className="relative z-10 flex items-center justify-center">
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 animate-pulse" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
      </div>
      
      {/* Animated background effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
    </button>
  )
}