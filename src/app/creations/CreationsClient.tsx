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
  Volume2,
  VolumeX,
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

  // Audio player states
  const [currentSong, setCurrentSong] = useState<CreationItem | null>(null)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [duration, setDuration] = useState<number>(0)
  const [isShuffle, setIsShuffle] = useState<boolean>(false)
  const [isRepeatOne, setIsRepeatOne] = useState<boolean>(false)
  const [isSeeking, setIsSeeking] = useState<boolean>(false)
  const [volume, setVolume] = useState<number>(1)
  const [isMuted, setIsMuted] = useState<boolean>(false)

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

  // Ref to hold current state snapshot for audio event callbacks without stale closures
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

    // If more than 3 seconds in, restart current track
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

  // Initialize Audio instance on client mount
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

  // Toggle playback or select new song
  const handlePlaySong = (song: CreationItem) => {
    if (!audioRef.current) return

    if (currentSong?.id === song.id) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      } else {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(console.error)
      }
      return
    }

    loadAndPlay(song)
  }

  // Play / Pause toggle from player bar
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

  // Seek bar handling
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

  // Volume control
  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol)
    if (audioRef.current) {
      audioRef.current.volume = newVol
      audioRef.current.muted = newVol === 0
    }
    setIsMuted(newVol === 0)
  }

  const toggleMute = () => {
    if (!audioRef.current) return
    if (isMuted) {
      audioRef.current.muted = false
      audioRef.current.volume = volume || 0.8
      setIsMuted(false)
    } else {
      audioRef.current.muted = true
      setIsMuted(true)
    }
  }

  // Close player bar
  const handleClosePlayer = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
    }
    setCurrentSong(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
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
    <div className={currentSong ? 'pb-28 sm:pb-24' : ''}>
      {/* Styles for equalizers and range sliders with minimal 2-4px radius */}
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
          height: 4px;
          border-radius: 2px;
        }
        .audio-seek-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 10px;
          height: 10px;
          border-radius: 2px;
          background: #FAA405;
          margin-top: -3px;
          transition: transform 0.15s ease;
        }
        .audio-seek-slider:hover::-webkit-slider-thumb {
          transform: scale(1.25);
        }
        .audio-seek-slider::-moz-range-track {
          height: 4px;
          border-radius: 2px;
        }
        .audio-seek-slider::-moz-range-thumb {
          width: 10px;
          height: 10px;
          border-radius: 2px;
          background: #FAA405;
          border: none;
          transition: transform 0.15s ease;
        }
        .audio-seek-slider:hover::-moz-range-thumb {
          transform: scale(1.25);
        }

        .audio-volume-slider {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          outline: none;
        }
        .audio-volume-slider::-webkit-slider-runnable-track {
          height: 3px;
          border-radius: 2px;
        }
        .audio-volume-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 8px;
          height: 8px;
          border-radius: 2px;
          background: #F1ECE4;
          margin-top: -2.5px;
          transition: transform 0.15s ease;
        }
        .audio-volume-slider:hover::-webkit-slider-thumb {
          transform: scale(1.25);
        }
        .audio-volume-slider::-moz-range-track {
          height: 3px;
          border-radius: 2px;
        }
        .audio-volume-slider::-moz-range-thumb {
          width: 8px;
          height: 8px;
          border-radius: 2px;
          background: #F1ECE4;
          border: none;
          transition: transform 0.15s ease;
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
                    handlePlaySong(item)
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
                        handlePlaySong(item)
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
                          <span>Pause Track</span>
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

      {/* Persistent Audio Player Bar */}
      {currentSong && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#1a1814] border-t border-white/[0.08] shadow-[0_-8px_30px_rgba(0,0,0,0.6)]">
          <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-6">
            {/* Left: Current Song Info */}
            <div className="flex items-center justify-between w-full md:w-auto md:min-w-[220px] md:max-w-[300px]">
              <div className="flex items-center gap-3 overflow-hidden">
                {currentSong.thumbnail_url ? (
                  <img
                    src={currentSong.thumbnail_url}
                    alt={currentSong.title}
                    className="w-10 h-10 object-cover rounded-[4px] border border-white/[0.08] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-[4px] bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#FAA405] shrink-0">
                    <Music2 className="w-5 h-5 stroke-[1.5]" />
                  </div>
                )}
                <div className="overflow-hidden min-w-0">
                  <h4
                    className="text-xs sm:text-sm font-semibold text-[#F1ECE4] truncate leading-tight"
                    title={currentSong.title}
                  >
                    {currentSong.title}
                  </h4>
                  <div className="text-[10px] sm:text-[11px] text-[#9C958C] flex items-center gap-1.5 mt-0.5">
                    <span className="text-[#FAA405] font-semibold">Track</span>
                    <span className="text-white/20">•</span>
                    <span className="font-mono tabular-nums">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Close Button on Mobile */}
              <button
                type="button"
                onClick={handleClosePlayer}
                title="Close audio player"
                className="md:hidden p-1.5 text-[#9C958C] hover:text-[#F1ECE4] hover:bg-white/[0.05] rounded-[4px] transition-colors shrink-0 ml-2"
                aria-label="Close audio player"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Center: Playback Controls and Seek Bar */}
            <div className="flex flex-col items-center w-full max-w-xl">
              {/* Controls Row */}
              <div className="flex items-center gap-4 sm:gap-6 mb-1.5">
                {/* Shuffle Button */}
                <button
                  type="button"
                  onClick={() => setIsShuffle((prev) => !prev)}
                  title={isShuffle ? 'Shuffle: Enabled' : 'Shuffle: Disabled'}
                  className={`p-1.5 rounded-[4px] transition-colors ${
                    isShuffle
                      ? 'text-[#FAA405] bg-[#FAA405]/10'
                      : 'text-[#9C958C] hover:text-[#F1ECE4] hover:bg-white/[0.04]'
                  }`}
                  aria-label="Toggle shuffle"
                >
                  <Shuffle className="w-4 h-4" />
                </button>

                {/* Previous Song Button */}
                <button
                  type="button"
                  onClick={playPrevious}
                  title="Previous track"
                  className="p-1.5 text-[#F1ECE4] hover:text-[#FAA405] hover:bg-white/[0.04] rounded-[4px] transition-colors"
                  aria-label="Previous track"
                >
                  <SkipBack className="w-4 h-4 fill-current" />
                </button>

                {/* Play / Pause Button */}
                <button
                  type="button"
                  onClick={togglePlayPause}
                  title={isPlaying ? 'Pause' : 'Play'}
                  className="w-8 h-8 rounded-[4px] bg-[#FAA405] text-[#2A1B0C] hover:bg-[#FAA405]/90 flex items-center justify-center transition-all shadow-sm active:scale-95"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                {/* Next Song Button */}
                <button
                  type="button"
                  onClick={() => playNext(false)}
                  title="Next track"
                  className="p-1.5 text-[#F1ECE4] hover:text-[#FAA405] hover:bg-white/[0.04] rounded-[4px] transition-colors"
                  aria-label="Next track"
                >
                  <SkipForward className="w-4 h-4 fill-current" />
                </button>

                {/* Repeat One Button */}
                <button
                  type="button"
                  onClick={() => setIsRepeatOne((prev) => !prev)}
                  title={isRepeatOne ? 'Repeat One: Enabled' : 'Repeat One: Disabled'}
                  className={`p-1.5 rounded-[4px] transition-colors ${
                    isRepeatOne
                      ? 'text-[#FAA405] bg-[#FAA405]/10'
                      : 'text-[#9C958C] hover:text-[#F1ECE4] hover:bg-white/[0.04]'
                  }`}
                  aria-label="Toggle repeat one"
                >
                  <Repeat1 className="w-4 h-4" />
                </button>
              </div>

              {/* Seek Bar and Times Display */}
              <div className="w-full flex items-center gap-2.5">
                <span className="text-[11px] text-[#9C958C] font-mono tabular-nums shrink-0 min-w-[34px] text-right">
                  {formatTime(currentTime)}
                </span>
                <div className="relative flex-1 flex items-center h-4 group">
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
                    className="audio-seek-slider w-full h-1 bg-white/[0.12] rounded-[2px] cursor-pointer appearance-none transition-all"
                    style={{
                      background: `linear-gradient(to right, #FAA405 ${progressPercent}%, rgba(255, 255, 255, 0.12) ${progressPercent}%)`,
                    }}
                    aria-label="Seek track position"
                  />
                </div>
                <span className="text-[11px] text-[#9C958C] font-mono tabular-nums shrink-0 min-w-[34px]">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* Right: Volume & Dismiss Controls (Desktop) */}
            <div className="hidden md:flex items-center justify-end gap-3 min-w-[180px]">
              <button
                type="button"
                onClick={toggleMute}
                title={isMuted ? 'Unmute' : 'Mute'}
                className="p-1.5 text-[#9C958C] hover:text-[#F1ECE4] rounded-[4px] transition-colors"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <div className="relative w-20 flex items-center h-4">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step="0.02"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="audio-volume-slider w-full h-1 bg-white/[0.12] rounded-[2px] cursor-pointer appearance-none"
                  style={{
                    background: `linear-gradient(to right, #F1ECE4 ${
                      (isMuted ? 0 : volume) * 100
                    }%, rgba(255, 255, 255, 0.12) ${(isMuted ? 0 : volume) * 100}%)`,
                  }}
                  aria-label="Volume level"
                />
              </div>

              <button
                type="button"
                onClick={handleClosePlayer}
                title="Close audio player"
                className="p-1.5 ml-2 text-[#9C958C] hover:text-[#F1ECE4] hover:bg-white/[0.05] rounded-[4px] transition-colors"
                aria-label="Close audio player"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
