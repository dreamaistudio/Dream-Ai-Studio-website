'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Flag, Check } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

interface ReportButtonProps {
  targetType: 'post' | 'comment'
  targetId: string
  userId: string | null
}

export default function ReportButton({ targetType, targetId, userId }: ReportButtonProps) {
  const [reported, setReported] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleReport = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!userId) {
      router.push('/login')
      return
    }

    if (reported || loading) return

    setLoading(true)
    const { error } = await supabase.from('reports').insert({
      reporter_id: userId,
      target_type: targetType,
      target_id: targetId,
      reason: 'User flagged content',
      status: 'pending',
    })

    setLoading(false)

    if (!error) {
      setReported(true)
    }
  }

  return (
    <button
      onClick={handleReport}
      disabled={reported || loading}
      title={reported ? 'Reported' : 'Report this content'}
      className={`inline-flex items-center gap-1.5 text-xs transition-colors duration-200 ${
        reported
          ? 'text-[#FAA405] cursor-default'
          : 'text-[#726C64] hover:text-[#9C958C]'
      }`}
    >
      {reported ? <Check className="w-3.5 h-3.5" /> : <Flag className="w-3.5 h-3.5" />}
      <span>{reported ? 'Reported' : 'Report'}</span>
    </button>
  )
}
