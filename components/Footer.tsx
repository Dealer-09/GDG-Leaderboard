import { Code, ExternalLink } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-8 md:mt-16 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-4 md:py-8">
        <div className="text-center space-y-2 md:space-y-4">
          {/* Main attribution */}
          <div className="flex items-center justify-center gap-2 text-sm md:text-base text-gray-700 dark:text-gray-300">
            <span>Made by</span>
            <span className="font-semibold text-blue-600 dark:text-blue-400">Archisman Pal</span>
            <span className="text-xs md:text-sm text-gray-500 dark:text-gray-400">(Tech Team)</span>
          </div>

          {/* GDG branding */}
          <div className="text-xs md:text-sm text-gray-600 dark:text-gray-400">
            <span>For </span>
            <span className="font-medium text-blue-600 dark:text-blue-400">GDG On Campus Academy Of Technology</span>
          </div>

          {/* Tech stack info */}
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-500">
            <Code className="w-3 h-3" />
            <span className="hidden sm:inline">Built with Next.js • TypeScript • Tailwind CSS</span>
            <span className="sm:hidden">Next.js • TypeScript • Tailwind</span>
          </div>

          {/* Year and additional info */}
          <div className="pt-2 md:pt-4 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-500">
              © {new Date().getFullYear()} Cloud Study Jams Progressboard
              <span className="hidden sm:inline">
                <span className="mx-2">•</span>
                Real-time data from Google Sheets
              </span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}