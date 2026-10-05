import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Clock, MessageSquare, ArrowLeft } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'

export const revalidate = 0

export interface ServiceRequest {
  id: string
  user_id: string
  service_title: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  notes?: string | null
  created_at: string
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'in_progress':
      return {
        label: 'In Progress',
        className: 'text-[#FAA405] bg-[#FAA405]/10 border-[#FAA405]/20',
      }
    case 'completed':
      return {
        label: 'Completed',
        className: 'text-green-400 bg-green-500/10 border-green-500/20',
      }
    case 'cancelled':
      return {
        label: 'Cancelled',
        className: 'text-red-400 bg-red-500/10 border-red-500/20',
      }
    case 'pending':
    default:
      return {
        label: 'Pending',
        className: 'text-[#9C958C] bg-white/[0.05] border-white/[0.08]',
      }
  }
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default async function MyRequestsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?next=/my-requests')
  }

  const { data: requests, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching service requests:', error)
  }

  const requestList = (requests as ServiceRequest[]) || []

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-white/[0.08] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
            Account & Orders
          </span>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-[#F1ECE4]">
            My Requests
          </h1>
          <p className="text-sm text-[#9C958C] max-w-2xl mt-2 leading-relaxed">
            Track the status of your requested studio productions, audio services, and custom projects.
          </p>
        </div>
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2A1B0C] bg-[#FAA405] hover:bg-[#FAA405]/90 rounded-[4px] transition-all self-start sm:self-auto shrink-0 shadow-sm"
        >
          <span>Browse Services</span>
        </Link>
      </div>

      {/* Requests List */}
      {requestList.length === 0 ? (
        <div className="bg-white/[0.035] border border-white/[0.08] rounded-[6px] p-12 text-center">
          <Clock className="w-10 h-10 text-[#726C64] mx-auto mb-3" />
          <h3 className="font-heading text-base font-semibold text-[#F1ECE4] mb-1">
            No Requests Found
          </h3>
          <p className="text-xs text-[#9C958C] mb-6 max-w-md mx-auto">
            You haven&apos;t requested any services yet
          </p>
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2A1B0C] bg-[#FAA405] hover:bg-[#FAA405]/90 rounded-[4px] transition-all shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Explore Studio Services</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requestList.map((req) => {
            const badge = getStatusBadge(req.status)

            return (
              <div
                key={req.id}
                className="bg-white/[0.035] border border-white/[0.08] rounded-[6px] p-5 sm:p-6 hover:border-white/[0.15] transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <h2 className="font-heading text-lg sm:text-xl font-bold text-[#F1ECE4]">
                      {req.service_title}
                    </h2>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-[4px] border ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <span className="text-xs text-[#726C64] shrink-0">
                    Requested on {formatDate(req.created_at)}
                  </span>
                </div>

                {/* Notes (if present) */}
                {req.notes && (
                  <div className="mt-3 pt-3 border-t border-white/[0.05] bg-white/[0.02] border border-white/[0.04] p-3.5 rounded-[4px]">
                    <span className="text-[10px] uppercase font-semibold text-[#726C64] tracking-wider block mb-1">
                      Studio Notes
                    </span>
                    <p className="text-xs text-[#F1ECE4]/80 leading-relaxed">{req.notes}</p>
                  </div>
                )}

                {/* WhatsApp Follow-up action */}
                <div className="mt-4 pt-3 border-t border-white/[0.05] flex items-center justify-end">
                  <a
                    href={`https://wa.me/94776422108?text=${encodeURIComponent(
                      `Hi Dream AI Studio! I'm following up on my "${req.service_title}" request.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#FAA405] hover:text-[#FAA405]/90 bg-[#FAA405]/10 hover:bg-[#FAA405]/15 border border-[#FAA405]/20 rounded-[4px] transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Follow up on WhatsApp</span>
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
