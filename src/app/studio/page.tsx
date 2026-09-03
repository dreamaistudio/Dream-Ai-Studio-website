import { Sparkles, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'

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

      {/* Services Grid */}
      {!services || services.length === 0 ? (
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-12 text-center text-[#726C64]">
          Services coming soon
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-[#141311] bg-white/[0.035] border border-white/[0.08] rounded-[6px] p-6 hover:border-white/[0.15] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-[4px] bg-[#FAA405]/10 border border-[#FAA405]/20 flex items-center justify-center text-[#FAA405] mb-5 shrink-0 overflow-hidden">
                  {service.image_url ? (
                    <img
                      src={service.image_url}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Sparkles className="w-6 h-6" />
                  )}
                </div>
                <h2 className="font-heading text-xl font-bold text-[#F1ECE4] mb-3">
                  {service.title}
                </h2>
                <p className="text-xs text-[#9C958C] leading-relaxed mb-6">
                  {service.description || 'Professional AI studio workflow tailored to your vision.'}
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.05] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#FAA405]">
                  {service.price_note || 'Custom quote'}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#726C64]">
                  <CheckCircle2 className="w-3 h-3 text-[#FAA405]" /> Studio Guaranteed
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
