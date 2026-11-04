'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageSquare, Send } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import ReportButton from './ReportButton'

export interface CommentItem {
  id: string
  text: string
  user_id: string
  created_at: string
  is_hidden?: boolean
}

interface CommentSectionProps {
  postId: string
  initialComments: CommentItem[]
  userId: string | null
}

const BAD_WORDS = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'crap',
  'scam',
  'spam',
  'hate',
  'abuse',
  'nigger',
  'retard',
]

function containsBadWords(text: string): boolean {
  const lower = text.toLowerCase()
  return BAD_WORDS.some((word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'i')
    return regex.test(lower) || lower.includes(word)
  })
}

export default function CommentSection({
  postId,
  initialComments,
  userId,
}: CommentSectionProps) {
  const [comments, setComments] = useState<CommentItem[]>(initialComments)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showComments, setShowComments] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) {
      router.push('/login')
      return
    }

    const trimmed = newComment.trim()
    if (!trimmed || submitting) return

    setSubmitting(true)

    // Bad-word check
    const isBad = containsBadWords(trimmed)

    const { data, error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: userId,
        text: trimmed,
        is_hidden: isBad,
      })
      .select()
      .single()

    setSubmitting(false)

    if (!error && data) {
      setNewComment('')
      if (!isBad) {
        setComments([data, ...comments])
      }
    }
  }

  return (
    <div
      className="mt-4 pt-4 border-t border-white/[0.08]"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={(e) => {
            e.stopPropagation()
            setShowComments(!showComments)
          }}
          className="flex items-center gap-2 text-xs font-medium text-[#9C958C] hover:text-[#F1ECE4] transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>
            {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
          </span>
        </button>
      </div>

      {showComments && (
        <div className="space-y-3">
          {/* Add comment form */}
          <form
            onSubmit={handleAddComment}
            onClick={(e) => e.stopPropagation()}
            className="flex gap-2 items-center"
          >
            <input
              type="text"
              placeholder={userId ? 'Write a comment...' : 'Log in to comment'}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onClick={(e) => {
                e.stopPropagation()
                if (!userId) router.push('/login')
              }}
              className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-[4px] px-3 py-1.5 text-xs text-[#F1ECE4] placeholder-[#726C64] focus:outline-none focus:border-[#FAA405]/50 transition-colors"
            />
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="px-3 py-1.5 bg-[#FAA405] text-[#2A1B0C] text-xs font-semibold rounded-[4px] hover:bg-[#FAA405]/90 disabled:opacity-40 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Comment list */}
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="bg-white/[0.02] border border-white/[0.05] rounded-[4px] p-2.5 flex items-start justify-between text-xs"
              >
                <div className="flex-1 pr-2">
                  <p className="text-[#F1ECE4] leading-relaxed break-words">{comment.text}</p>
                  <span className="text-[10px] text-[#726C64] mt-1 block">
                    {new Date(comment.created_at).toLocaleDateString()}
                  </span>
                </div>
                <ReportButton targetType="comment" targetId={comment.id} userId={userId} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
