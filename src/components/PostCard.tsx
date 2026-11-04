'use client'

import Image from 'next/image'
import LikeButton from './LikeButton'
import CommentSection, { CommentItem } from './CommentSection'
import ReportButton from './ReportButton'

export interface PostItem {
  id: string
  type: 'ad' | 'reel' | 'photo'
  title: string | null
  caption: string | null
  media_url: string
  created_at: string
  likesCount?: number
  userLiked?: boolean
  comments?: CommentItem[]
}

interface PostCardProps {
  post: PostItem
  userId: string | null
  className?: string
}

export default function PostCard({ post, userId, className }: PostCardProps) {
  const isVideo =
    post.media_url.endsWith('.mp4') ||
    post.media_url.endsWith('.webm') ||
    post.type === 'reel'

  return (
    <div
      className={`bg-[#141311] bg-opacity-[0.035] bg-white/[0.035] border border-white/[0.08] rounded-[6px] p-4 flex flex-col justify-between transition-all duration-300 h-full ${
        className || 'hover:border-white/[0.15]'
      }`}
    >
      {/* Header / Type Badge */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-[4px] bg-[#FAA405]/10 text-[#FAA405] border border-[#FAA405]/20">
          {post.type}
        </span>
        <div onClick={(e) => e.stopPropagation()}>
          <ReportButton targetType="post" targetId={post.id} userId={userId} />
        </div>
      </div>

      {/* Media Content */}
      <div className="relative w-full aspect-square rounded-[6px] overflow-hidden bg-black/40 mb-3 border border-white/[0.05]">
        {isVideo ? (
          <div className="w-full h-full" onClick={(e) => e.stopPropagation()}>
            <video
              src={post.media_url}
              controls
              preload="metadata"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <img
            src={post.media_url || '/placeholder.png'}
            alt={post.title || 'Studio post'}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Title & Caption */}
      <div className="mb-3">
        {post.title && (
          <h3 className="font-heading text-lg font-semibold text-[#F1ECE4] mb-1">
            {post.title}
          </h3>
        )}
        {post.caption && (
          <p className="text-xs text-[#9C958C] leading-relaxed line-clamp-3">
            {post.caption}
          </p>
        )}
        <span className="text-[10px] text-[#726C64] mt-2 block">
          {new Date(post.created_at).toLocaleDateString()}
        </span>
      </div>

      {/* Actions (Like + Comments) */}
      <div onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <LikeButton
            postId={post.id}
            initialLikeCount={post.likesCount || 0}
            initialUserLiked={!!post.userLiked}
            userId={userId}
          />
        </div>

        <CommentSection
          postId={post.id}
          initialComments={post.comments || []}
          userId={userId}
        />
      </div>
    </div>
  )
}
