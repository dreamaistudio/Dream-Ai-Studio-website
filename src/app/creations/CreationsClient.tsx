'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Music,
  Music2,
  Video,
  Code,
  LayoutGrid,
  Globe,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat1,
  X,
} from 'lucide-react'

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

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

export default function CreationsClient({ initialCreations }: CreationsClientProps) {
  const [filter, setFilter] = useState<FilterCategory>('all')

  // Audio player & modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [currentSong, setCurrentSong] = useState<CreationItem | null>(null)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [duration, setDuration] = useState<number>(0)
  const [isShuffle, setIsShuffle] = useState<boolean>(false)
  const [isRepeatOne, setIsRepeatOne] = useState<boolean>(false)
  const [isSeeking, setIsSeeking] = useState<boolean>(false)

  // Audio element reference (persists across renders)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const seekingRef = useRef<boolean>(false)
  seekingRef.current = isSeeking

  const filtered = initialCreations.filter(
    (item) => filter === 'all' || item.category === filter
  )

  // Song queue: songs in currently visible list, or fallback to all songs
  const songsQueue = (
    filtered.filter((item) => item.category === 'song').length > 0
      ? filtered.filter((item) => item.category === 'song')
      : initialCreations.filter((item) => item.category === 'song')
  )

  // State snapshot ref for event callbacks to avoid stale closures
  const stateRef = useRef({
    currentSong,
    isShuffle,
    isRepeatOne,
    queue: songsQueue,
    isPlaying,
  })
  stateRef.current = {
    currentSong,
    isShuffle,
    isRepeatOne,
    queue: songsQueue,
    isPlaying,
  }

  // Load and play a specific song
  const loadAndPlay = useCallback((song: CreationItem) => {
    if (!audioRef.current) return
    setCurrentSong(song)
    setCurrentTime(0)
    setDuration(0)
    audioRef.current.src = song.media_url
    audioRef.current.currentTime = 0
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch((err) => {
        console.warn('Playback error:', err)
        setIsPlaying(false)
      })
  }, [])

  // Play next song in queue
  const playNext = useCallback((isAuto = false) => {
    const { currentSong: activeSong, isShuffle: shuffleOn, queue } = stateRef.current
    if (!queue || queue.length === 0) return

    if (shuffleOn) {
      if (queue.length === 1) {
        if (audioRef.current) {
          audioRef.current.currentTime = 0
          audioRef.current.play().catch(console.error)
        }
        return
      }
      const candidates = queue.filter((s) => s.id !== activeSong?.id)
      const randomSong = candidates[Math.floor(Math.random() * candidates.length)]
      loadAndPlay(randomSong)
      return
    }

    const currentIndex = queue.findIndex((s) => s.id === activeSong?.id)
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % queue.length
    loadAndPlay(queue[nextIndex])
  }, [loadAndPlay])

  const playNextRef = useRef(playNext)
  playNextRef.current = playNext

  // Play previous song in queue
  const playPrevious = useCallback(() => {
    const { currentSong: activeSong, isShuffle: shuffleOn, queue } = stateRef.current
    if (!queue || queue.length === 0) return

    // Rewind to beginning if more than 3 seconds in
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0
      setCurrentTime(0)
      if (!stateRef.current.isPlaying) {
        audioRef.current.play().catch(console.error)
      }
      return
    }

    if (shuffleOn) {
      if (queue.length === 1) {
        if (audioRef.current) {
          audioRef.current.currentTime = 0
          audioRef.current.play().catch(console.error)
        }
        return
      }
      const candidates = queue.filter((s) => s.id !== activeSong?.id)
      const randomSong = candidates[Math.floor(Math.random() * candidates.length)]
      loadAndPlay(randomSong)
      return
    }

    const currentIndex = queue.findIndex((s) => s.id === activeSong?.id)
    const prevIndex =
      currentIndex === -1 ? queue.length - 1 : (currentIndex - 1 + queue.length) % queue.length
    loadAndPlay(queue[prevIndex])
  }, [loadAndPlay])

  // Initialize HTML5 Audio instance on client mount
  useEffect(() => {
    const audio = new Audio()
    audioRef.current = audio

    const handleTimeUpdate = () => {
      if (!seekingRef.current) {
        setCurrentTime(audio.currentTime)
      }
    }

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0)
    }

    const handleDurationChange = () => {
      setDuration(audio.duration || 0)
    }

    const handlePlay = () => {
      setIsPlaying(true)
    }

    const handlePause = () => {
      setIsPlaying(false)
    }

    const handleEnded = () => {
      if (stateRef.current.isRepeatOne) {
        audio.currentTime = 0
        audio.play().catch(console.error)
      } else {
        playNextRef.current(true)
      }
    }

    const handleError = (e: Event) => {
      console.warn('Audio playback error', e)
      setIsPlaying(false)
    }

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('durationchange', handleDurationChange)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)

    return () => {
      audio.pause()
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('durationchange', handleDurationChange)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      audio.src = ''
    }
  }, [])

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Prevent background scrolling while modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isModalOpen])

  // Open modal and play selected song
  const handleOpenSongModal = (song: CreationItem) => {
    setIsModalOpen(true)
    if (currentSong?.id === song.id) {
      if (!isPlaying && audioRef.current) {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(console.error)
      }
      return
    }
    loadAndPlay(song)
  }

  // Toggle play/pause inside modal
  const togglePlayPause = () => {
    if (!audioRef.current || !currentSong) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(console.error)
    }
  }

  // Seek bar events
  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value)
    setCurrentTime(val)
    if (!isSeeking && audioRef.current) {
      audioRef.current.currentTime = val
    }
  }

  const handleSeekCommit = (e: React.SyntheticEvent<HTMLInputElement>) => {
    setIsSeeking(false)
    seekingRef.current = false
    const val = parseFloat((e.target as HTMLInputElement).value)
    if (audioRef.current) {
      audioRef.current.currentTime = val
    }
  }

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

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div>
      {/* Styles for equalizers and range sliders */}
      <style>{`
        @keyframes eqBar1 {
          0%, 100% { height: 3px; }
          50% { height: 12px; }
        }
        @keyframes eqBar2 {
          0%, 100% { height: 12px; }
          50% { height: 4px; }
        }
        @keyframes eqBar3 {
          0%, 100% { height: 5px; }
          50% { height: 13px; }
        }
        @keyframes eqBar4 {
          0%, 100% { height: 10px; }
          50% { height: 3px; }
        }
        .animate-equalizer-1 { animation: eqBar1 0.7s ease-in-out infinite; }
        .animate-equalizer-2 { animation: eqBar2 0.55s ease-in-out infinite; }
        .animate-equalizer-3 { animation: eqBar3 0.8s ease-in-out infinite; }
        .animate-equalizer-4 { animation: eqBar4 0.65s ease-in-out infinite; }

        .audio-seek-slider {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          outline: none;
        }
        .audio-seek-slider::-webkit-slider-runnable-track {
          height: 5px;
          border-radius: 2.5px;
        }
        .audio-seek-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #FAA405;
          margin-top: -3.5px;
          transition: transform 0.15s ease;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
        }
        .audio-seek-slider:hover::-webkit-slider-thumb {
          transform: scale(1.2);
        }
        .audio-seek-slider::-moz-range-track {
          height: 5px;
          border-radius: 2.5px;
        }
        .audio-seek-slider::-moz-range-thumb {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #FAA405;
          border: none;
          transition: transform 0.15s ease;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
        }
        .audio-seek-slider:hover::-moz-range-thumb {
          transform: scale(1.2);
        }
      `}</style>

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
            const isSong = item.category === 'song'
            const isWebsite = item.category === 'website'
            const isGithubApp = item.media_url?.startsWith('github:')
            const isCurrentSong = currentSong?.id === item.id
            const displayImage =
              item.thumbnail_url ||
              (!isGithubApp && !isWebsite && !isSong ? item.media_url : null) ||
              '/placeholder.png'

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (isSong) {
                    handleOpenSongModal(item)
                  }
                }}
                className={`bg-white/[0.035] border rounded-[6px] overflow-hidden transition-all duration-300 group flex flex-col justify-between ${
                  isCurrentSong
                    ? 'border-[#FAA405] shadow-[0_0_20px_rgba(250,164,5,0.15)] ring-1 ring-[#FAA405]/30'
                    : 'border-white/[0.08] hover:border-white/[0.15]'
                } ${isSong ? 'cursor-pointer' : ''}`}
              >
                <div>
                  <div className="relative aspect-video bg-black/40 border-b border-white/[0.05] overflow-hidden flex items-center justify-center">
                    {isWebsite && !item.thumbnail_url ? (
                      <div className="w-full h-full flex items-center justify-center bg-white/[0.02] text-[#FAA405]/70 group-hover:text-[#FAA405] transition-colors">
                        <Globe className="w-12 h-12 stroke-[1.5] transition-transform duration-500 group-hover:scale-110" />
                      </div>
                    ) : isSong && !item.thumbnail_url ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-white/[0.02] text-[#FAA405]/70 group-hover:text-[#FAA405] transition-colors">
                        <Music2 className="w-12 h-12 stroke-[1.5] transition-transform duration-500 group-hover:scale-110" />
                      </div>
                    ) : (
                      <img
                        src={displayImage}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}

                    {/* Category badge */}
                    <span className="absolute top-2 left-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px] bg-[#141311]/80 backdrop-blur-sm text-[#FAA405] border border-white/[0.1] flex items-center gap-1 z-10">
                      {getCategoryIcon(item.category)}
                      {item.category}
                    </span>

                    {/* Animated Now Playing indicator for active song */}
                    {isSong && isCurrentSong && (
                      <span className="absolute top-2 right-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px] bg-[#FAA405] text-[#2A1B0C] flex items-center gap-1.5 shadow-md z-10">
                        <span className="flex items-end gap-[2px] h-3">
                          <span
                            className={`w-[2px] bg-[#2A1B0C] rounded-[1px] ${
                              isPlaying ? 'animate-equalizer-1' : 'h-1'
                            }`}
                          />
                          <span
                            className={`w-[2px] bg-[#2A1B0C] rounded-[1px] ${
                              isPlaying ? 'animate-equalizer-2' : 'h-2.5'
                            }`}
                          />
                          <span
                            className={`w-[2px] bg-[#2A1B0C] rounded-[1px] ${
                              isPlaying ? 'animate-equalizer-3' : 'h-1.5'
                            }`}
                          />
                          <span
                            className={`w-[2px] bg-[#2A1B0C] rounded-[1px] ${
                              isPlaying ? 'animate-equalizer-4' : 'h-2'
                            }`}
                          />
                        </span>
                        <span>{isPlaying ? 'Now Playing' : 'Paused'}</span>
                      </span>
                    )}

                    {/* Song Hover/Active Play Overlay */}
                    {isSong && (
                      <div
                        className={`absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] transition-opacity duration-200 z-10 ${
                          isCurrentSong ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-[4px] bg-[#FAA405] text-[#2A1B0C] flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                          {isCurrentSong && isPlaying ? (
                            <Pause className="w-5 h-5 fill-current" />
                          ) : (
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          )}
                        </div>
                      </div>
                    )}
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
                  ) : isSong ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleOpenSongModal(item)
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 w-full text-center px-3 py-1.5 border text-xs font-semibold rounded-[4px] transition-colors ${
                        isCurrentSong
                          ? 'bg-[#FAA405] text-[#2A1B0C] border-[#FAA405]'
                          : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-[#F1ECE4]'
                      }`}
                    >
                      {isCurrentSong && isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>Now Playing</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isCurrentSong ? 'Resume Track' : 'Play Track'}</span>
                        </>
                      )}
                    </button>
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

      {/* Full-Screen Popup Modal Audio Player */}
      {isModalOpen && currentSong && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-md"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="min-h-full flex items-center justify-center p-4 pt-20 sm:pt-4">
            <div
              className="bg-[#1a1814] border border-white/[0.08] rounded-[6px] max-w-[420px] w-full p-6 relative shadow-2xl flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
            {/* Close Button top-right */}
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[#9C958C] hover:text-[#F1ECE4] hover:bg-white/[0.05] rounded-[4px] transition-colors z-20"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* 1. Album Art (Square 1:1, full width of modal content) */}
            <div className="w-full aspect-square rounded-[4px] overflow-hidden mb-5 relative flex items-center justify-center border border-white/[0.08] bg-white/[0.05]">
              {currentSong.thumbnail_url ? (
                <img
                  src={currentSong.thumbnail_url}
                  alt={currentSong.title}
                  className="w-full h-full object-cover rounded-[4px]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#FAA405]">
                  <Music2 className="w-20 h-20 stroke-[1.5]" />
                </div>
              )}
            </div>

            {/* 2. Song Info (Centered) */}
            <div className="text-center w-full mb-5 px-2">
              <h3 className="font-heading text-lg font-bold text-[#F1ECE4] truncate mb-1">
                {currentSong.title}
              </h3>
              {currentSong.description && (
                <p className="text-xs text-[#9C958C] line-clamp-2 leading-relaxed">
                  {currentSong.description}
                </p>
              )}
            </div>

            {/* 3. Progress Bar */}
            <div className="w-full mb-6">
              <div className="relative flex items-center h-4 group">
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 100}
                  step="0.1"
                  value={currentTime}
                  onMouseDown={() => {
                    setIsSeeking(true)
                    seekingRef.current = true
                  }}
                  onTouchStart={() => {
                    setIsSeeking(true)
                    seekingRef.current = true
                  }}
                  onChange={handleSeekChange}
                  onMouseUp={handleSeekCommit}
                  onTouchEnd={handleSeekCommit}
                  onKeyUp={handleSeekCommit}
                  className="audio-seek-slider w-full h-1.5 bg-white/[0.12] rounded-[2px] cursor-pointer appearance-none transition-all"
                  style={{
                    background: `linear-gradient(to right, #FAA405 ${progressPercent}%, rgba(255, 255, 255, 0.12) ${progressPercent}%)`,
                  }}
                  aria-label="Seek track"
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#726C64] font-mono mt-1 px-0.5">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* 4. Controls */}
            <div className="flex items-center justify-center gap-4 sm:gap-6 w-full">
              {/* Shuffle button */}
              <button
                type="button"
                onClick={() => setIsShuffle((prev) => !prev)}
                title={isShuffle ? 'Shuffle: Enabled' : 'Shuffle: Disabled'}
                className={`w-9 h-9 flex items-center justify-center rounded-[4px] transition-colors ${
                  isShuffle
                    ? 'text-[#FAA405]'
                    : 'text-[#9C958C] hover:text-[#F1ECE4]'
                }`}
                aria-label="Toggle shuffle"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              {/* Previous button */}
              <button
                type="button"
                onClick={playPrevious}
                title="Previous track"
                className="w-9 h-9 flex items-center justify-center text-[#9C958C] hover:text-[#F1ECE4] rounded-[4px] transition-colors"
                aria-label="Previous track"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>

              {/* Play / Pause button */}
              <button
                type="button"
                onClick={togglePlayPause}
                title={isPlaying ? 'Pause' : 'Play'}
                className="w-12 h-12 rounded-full bg-[#FAA405] text-[#2A1B0C] hover:bg-[#FAA405]/90 flex items-center justify-center transition-all shadow-md active:scale-95"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              {/* Next button */}
              <button
                type="button"
                onClick={() => playNext(false)}
                title="Next track"
                className="w-9 h-9 flex items-center justify-center text-[#9C958C] hover:text-[#F1ECE4] rounded-[4px] transition-colors"
                aria-label="Next track"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>

              {/* Repeat One button */}
              <button
                type="button"
                onClick={() => setIsRepeatOne((prev) => !prev)}
                title={isRepeatOne ? 'Repeat One: Enabled' : 'Repeat One: Disabled'}
                className={`w-9 h-9 flex items-center justify-center rounded-[4px] transition-colors ${
                  isRepeatOne
                    ? 'text-[#FAA405]'
                    : 'text-[#9C958C] hover:text-[#F1ECE4]'
                }`}
                aria-label="Toggle repeat one"
              >
                <Repeat1 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  )
}
