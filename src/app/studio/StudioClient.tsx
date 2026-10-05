'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, Check, Clock, CheckCircle2, Loader2, X } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

export interface ServiceItem {
  id: string
  title: string
  description?: string | null
  price_note?: string | null
  image_url?: string | null
  features?: string[] | null
  turnaround_time?: string | null
  order_index?: number | null
  created_at?: string
}

interface StudioClientProps {
  services: ServiceItem[]
}

function parseFeatures(features: unknown): string[] {
  if (!features) return []
  if (Array.isArray(features)) {
    return features.map((f) => String(f).trim()).filter(Boolean)
  }
  if (typeof features === 'string') {
    try {
      const parsed = JSON.parse(features)
      if (Array.isArray(parsed)) {
        return parsed.map((f) => String(f).trim()).filter(Boolean)
      }
    } catch {
      return features.split(',').map((f) => f.trim()).filter(Boolean)
    }
  }
  return []
}

export default function StudioClient({ services }: StudioClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const showToast = (message: string) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current)
    }
    setToastMessage(message)
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null)
    }, 4000)
  }

  const handleRequestService = async (service: ServiceItem) => {
    setSubmittingId(service.id)

    try {
      // Check if user is logged in
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login?next=/studio')
        return
      }

      // Build WhatsApp link
      const whatsappUrl = `https://wa.me/94776422108?text=${encodeURIComponent(
        `Hi Dream AI Studio! I'm interested in your "${service.title}" service.`
      )}`

      // 1. Insert a row into service_requests
      try {
        const { error } = await supabase.from('service_requests').insert({
          user_id: user.id,
          service_title: service.title,
          status: 'pending',
        })
        if (error) {
          console.error('Failed to create service request in Supabase:', error)
        }
      } catch (insertError) {
        console.error('Error inserting service request:', insertError)
      }

      // 3. Open WhatsApp link in a new tab
      window.open(whatsappUrl, '_blank')

      // 4. Show a brief success toast/message
      showToast('Request sent! Opening WhatsApp...')
    } catch (err) {
      console.error('Unexpected error while requesting service:', err)
    } finally {
      setSubmittingId(null)
    }
  }

  if (!services || services.length === 0) {
    return (
      <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-12 text-center text-[#726C64]">
        Services coming soon
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => {
          const featuresList = parseFeatures(service.features)

          return (
            <div
              key={service.id}
              className="bg-[#141311] bg-white/[0.035] border border-white/[0.08] rounded-[6px] p-6 hover:border-white/[0.15] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Icon or Thumbnail */}
                <div className="w-12 h-12 rounded-[4px] bg-[#FAA405]/10 border border-[#FAA405]/20 flex items-center justify-center text-[#FAA405] mb-5 shrink-0 overflow-hidden">
                  {service.image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={service.image_url}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Sparkles className="w-6 h-6" />
                  )}
                </div>

                {/* Title */}
                <h2 className="font-heading text-xl font-bold text-[#F1ECE4] mb-2">
                  {service.title}
                </h2>

                {/* Description */}
                <p className="text-xs text-[#9C958C] leading-relaxed mb-4">
                  {service.description || 'Professional AI studio workflow tailored to your vision.'}
                </p>

                {/* Turnaround Time (if present) */}
                {service.turnaround_time && (
                  <div className="flex items-center gap-1.5 text-xs text-[#9C958C] mb-4 bg-white/[0.02] border border-white/[0.04] px-3 py-1.5 rounded-[4px]">
                    <Clock className="w-3.5 h-3.5 text-[#FAA405] shrink-0" />
                    <span>Turnaround: {service.turnaround_time}</span>
                  </div>
                )}

                {/* Features bullet list (if present) */}
                {featuresList.length > 0 && (
                  <div className="mb-5 pt-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#726C64] block mb-2">
                      Key Features
                    </span>
                    <ul className="space-y-2">
                      {featuresList.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#F1ECE4]/90">
                          <Check className="w-3.5 h-3.5 text-[#FAA405] shrink-0 mt-0.5" />
                          <span className="leading-snug">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Bottom: Pricing & Action Button */}
              <div className="mt-6 pt-4 border-t border-white/[0.05] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#726C64] uppercase tracking-wider block">
                      Pricing
                    </span>
                    <span className="text-xs font-semibold text-[#FAA405]">
                      {service.price_note || 'Custom quote'}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#726C64]">
                    <CheckCircle2 className="w-3 h-3 text-[#FAA405]" /> Studio Guaranteed
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleRequestService(service)}
                  disabled={submittingId === service.id}
                  className="w-full py-2.5 px-4 bg-[#FAA405] hover:bg-[#FAA405]/90 text-[#2A1B0C] font-semibold text-xs rounded-[4px] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm active:scale-[0.99]"
                >
                  {submittingId === service.id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Request This Service</span>
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Floating Success Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-[#1F1D1A] border border-[#FAA405]/40 text-[#F1ECE4] rounded-[6px] shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-300">
          <CheckCircle2 className="w-4 h-4 text-[#FAA405] shrink-0" />
          <span className="text-xs font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-[#726C64] hover:text-[#F1ECE4] transition-colors cursor-pointer"
            aria-label="Close notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  )
}
