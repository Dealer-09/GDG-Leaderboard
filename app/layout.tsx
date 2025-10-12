import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/hooks/useTheme'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'GDG On Campus Academy Of Technology - Cloud Study Jams',
  description: 'Cloud Study Jams Leaderboard for GDG On Campus Academy Of Technology',
  keywords: ['GDG', 'Google Developer Groups', 'Cloud Study Jams', 'leaderboard', 'Academy of Technology'],
  authors: [{ name: 'GDG On Campus AOT' }],
  icons: {
    icon: '/res/Fav Icon.png',
    shortcut: '/res/Fav Icon.png',
    apple: '/res/Fav Icon.png',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen transition-colors duration-300`}>
        <ThemeProvider>
          <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}