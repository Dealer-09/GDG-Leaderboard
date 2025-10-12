'use client'

import { useState } from 'react'
import { X, Settings, AlertCircle } from 'lucide-react'

interface SheetConfigModalProps {
  isOpen: boolean
  onClose: () => void
  onConfigUpdate: (config: { sheetId: string; gid: string; range: string }) => void
}

export function SheetConfigModal({ isOpen, onClose, onConfigUpdate }: SheetConfigModalProps) {
  const [sheetId, setSheetId] = useState('1rHYODo7rxrMovG-esntSro7bXzcdeBxXgnT01jFNsZ0')
  const [gid, setGid] = useState('1329894372')
  const [range, setRange] = useState('A:D')

  if (!isOpen) return null

  const handleSave = () => {
    onConfigUpdate({ sheetId, gid, range })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 md:p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
            <Settings className="w-5 h-5" />
            Configure Google Sheet
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-blue-500 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-700 dark:text-blue-200">
                <p className="font-medium mb-1">Make sure your sheet is public:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Open your Google Sheet</li>
                  <li>Click "Share" → "Change to anyone with the link"</li>
                  <li>Set permissions to "Viewer"</li>
                </ol>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sheet ID
            </label>
            <input
              type="text"
              value={sheetId}
              onChange={(e) => setSheetId(e.target.value)}
              className="input-field text-sm"
              placeholder="Copy from your sheet URL"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sheet GID (Tab ID)
            </label>
            <input
              type="text"
              value={gid}
              onChange={(e) => setGid(e.target.value)}
              className="input-field text-sm"
              placeholder="From URL after #gid="
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Data Range
            </label>
            <input
              type="text"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="input-field text-sm"
              placeholder="e.g., A:D or A1:D100"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Expected columns: Name, Score, Event (optional), Timestamp (optional)
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="btn-primary flex-1"
          >
            Save & Test
          </button>
        </div>
      </div>
    </div>
  )
}