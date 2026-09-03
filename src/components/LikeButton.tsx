'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

interface LikeButtonProps {
  postId: string
  initialLikeCount: number
  initialUserLiked: boolean
  userId: string | null
}

export default function LikeButton({
  postId,
  initialLikeCount,
  initialUserLiked,
  userId,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialUserLiked)
  const [likeCount, setLikeCount] = useState(initialLikeCount)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleToggleLike = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!userId) {
      router.push('/login')
      return
    }

    if (loading) return

    // Optimistic UI update
    const previousLiked = liked
    const previousCount = likeCount

    setLiked(!previousLiked)
    setLikeCount(previousLiked ? previousCount - 1 : previousCount + 1)
    setLoading(true)

    if (previousLiked) {
      // Remove like
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId)

      if (error) {
        // Revert on error
        setLiked(previousLiked)
        setLikeCount(previousCount)
      }
    } else {
      // Add like
      const { error } = await supabase.from('likes').insert({
        post_id: postId,
        user_id: userId,
      })

      if (error) {
        // Revert on error
        setLiked(previousLiked)
        setLikeCount(previousCount)
      }
    }
    setLoading(false)
  }

  return (
    <button
      onClick={handleToggleLike}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-white/[0.08] text-xs font-medium transition-all duration-200 ${
        liked
          ? 'bg-[#FAA405]/10 text-[#FAA405] border-[#FAA405]/30'
          : 'bg-white/[0.03] text-[#9C958C] hover:text-[#F1ECE4] hover:bg-white/[0.06]'
      }`}
    >
      <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-[#FAA405]' : ''}`} />
      <span>{likeCount}</span>
    </button>
  )
}
