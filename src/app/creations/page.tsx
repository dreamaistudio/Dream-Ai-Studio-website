import { createClient } from '@/utils/supabase/server'
import CreationsClient from './CreationsClient'

export const revalidate = 0

export default async function CreationsPage() {
  const supabase = await createClient()

  const { data: creations } = await supabase
    .from('creations')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Page Header */}
      <div className="border-b border-white/[0.08] pb-6">
        <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
          Showcase
        </span>
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-[#F1ECE4]">
          Studio Creations
        </h1>
        <p className="text-sm text-[#9C958C] max-w-2xl mt-2 leading-relaxed">
          Explore our collection of AI-generated music tracks, cinematic videos, and web applications.
        </p>
      </div>

      <CreationsClient initialCreations={creations || []} />
    </div>
  )
}
