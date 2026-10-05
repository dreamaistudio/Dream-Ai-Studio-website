import { createClient } from '@/utils/supabase/server'
import StudioClient, { ServiceItem } from './StudioClient'

export const revalidate = 0

export default async function StudioPage() {
  const supabase = await createClient()

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .order('order_index', { ascending: true })

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-10">
      {/* Page Header */}
      <div className="border-b border-white/[0.08] pb-6">
        <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
          Production & Services
        </span>
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-[#F1ECE4]">
          Studio Services
        </h1>
        <p className="text-sm text-[#9C958C] max-w-2xl mt-2 leading-relaxed">
          From full AI song composition and audio engineering to cinematic video commercials and custom web apps.
        </p>
      </div>

      {/* Services Grid & Request Flow */}
      <StudioClient services={(services as ServiceItem[]) || []} />
    </div>
  )
}
