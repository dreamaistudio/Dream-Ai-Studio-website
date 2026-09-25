'use client'

import { useState } from 'react'
import { Music, Video, Code, LayoutGrid, Globe } from 'lucide-react'

export interface CreationItem {
  id: string
  title: string
  category: 'song' | 'video' | 'app' | 'website'
  media_url: string
  thumbnail_url: string | null
  description: string | null
  created_at: string
}

interface CreationsClientProps {
  initialCreations: CreationItem[]
}

type FilterCategory = 'all' | 'song' | 'video' | 'app' | 'website'

const FILTER_TABS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'song', label: 'Songs' },
  { id: 'video', label: 'Videos' },
  { id: 'app', label: 'Apps' },
  { id: 'website', label: 'Websites' },
]

export default function CreationsClient({ initialCreations }: CreationsClientProps) {
  const [filter, setFilter] = useState<FilterCategory>('all')

  const filtered = initialCreations.filter(
    (item) => filter === 'all' || item.category === filter
  )

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'song':
        return <Music className="w-3.5 h-3.5" />
      case 'video':
        return <Video className="w-3.5 h-3.5" />
      case 'app':
        return <Code className="w-3.5 h-3.5" />
      case 'website':
        return <Globe className="w-3.5 h-3.5" />
      default:
        return <LayoutGrid className="w-3.5 h-3.5" />
    }
  }

  return (
    <div>
      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-[4px] border transition-all duration-200 flex items-center gap-1.5 ${
              filter === tab.id
                ? 'bg-[#FAA405] text-[#2A1B0C] border-[#FAA405]'
                : 'bg-white/[0.03] text-[#9C958C] border-white/[0.08] hover:text-[#F1ECE4] hover:bg-white/[0.06]'
            }`}
          >
            {getCategoryIcon(tab.id)}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-12 text-center text-[#726C64]">
          No creations found for category "{filter}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((item) => {
            const isWebsite = item.category === 'website'
            const isGithubApp = item.media_url?.startsWith('github:')
            const displayImage = item.thumbnail_url || (!isGithubApp && !isWebsite ? item.media_url : null) || '/placeholder.png'

            return (
              <div
                key={item.id}
                className="bg-white/[0.035] border border-white/[0.08] rounded-[6px] overflow-hidden hover:border-white/[0.15] transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video bg-black/40 border-b border-white/[0.05] overflow-hidden flex items-center justify-center">
                    {isWebsite && !item.thumbnail_url ? (
                      <div className="w-full h-full flex items-center justify-center bg-white/[0.02] text-[#FAA405]/70 group-hover:text-[#FAA405] transition-colors">
                        <Globe className="w-12 h-12 stroke-[1.5] transition-transform duration-500 group-hover:scale-110" />
                      </div>
                    ) : (
                      <img
                        src={displayImage}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute top-2 left-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px] bg-[#141311]/80 backdrop-blur-sm text-[#FAA405] border border-white/[0.1] flex items-center gap-1">
                      {getCategoryIcon(item.category)}
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading text-lg font-bold text-[#F1ECE4] mb-1 line-clamp-1">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-[#9C958C] line-clamp-3 leading-relaxed mb-3">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-0">
                  {isWebsite ? (
                    <a
                      href={item.media_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-full text-center px-3 py-2 bg-[#FAA405] text-[#2A1B0C] hover:bg-[#FAA405]/90 text-xs font-semibold rounded-[4px] transition-colors"
                    >
                      Visit Website
                    </a>
                  ) : isGithubApp ? (
                    <div className="flex flex-col gap-2">
                      <a
                        href="/api/latest-release/windows"
                        className="inline-flex items-center justify-center w-full text-center px-3 py-2 bg-[#FAA405] text-[#2A1B0C] hover:bg-[#FAA405]/90 text-xs font-semibold rounded-[4px] transition-colors"
                      >
                        Download for Windows
                      </a>
                      <a
                        href="/api/latest-release/android"
                        className="inline-flex items-center justify-center w-full text-center px-3 py-2 bg-[#FAA405] text-[#2A1B0C] hover:bg-[#FAA405]/90 text-xs font-semibold rounded-[4px] transition-colors"
                      >
                        Download for Android
                      </a>
                    </div>
                  ) : (
                    <a
                      href={item.media_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block w-full text-center px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-[#F1ECE4] rounded-[4px] transition-colors"
                    >
                      View Media
                    </a>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
