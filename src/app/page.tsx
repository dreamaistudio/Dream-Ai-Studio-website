import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Sparkles, Music, Video, LayoutGrid, Globe } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import PostCard from '@/components/PostCard'

export const revalidate = 0

export default async function HomePage() {
  const supabase = await createClient()

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const userId = user?.id || null

  // 1. Fetch Services
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .order('order_index', { ascending: true })

  // 2. Fetch recent Creations (4 most recent)
  const { data: creations } = await supabase
    .from('creations')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(4)

  // 3. Fetch recent Ads (3 most recent)
  const { data: adsPosts } = await supabase
    .from('posts')
    .select('*, likes(user_id), comments(*)')
    .eq('type', 'ad')
    .order('created_at', { ascending: false })
    .limit(3)

  // 4. Fetch recent Reels & Photos (6 most recent)
  const { data: reelsPhotosPosts } = await supabase
    .from('posts')
    .select('*, likes(user_id), comments(*)')
    .in('type', ['reel', 'photo'])
    .order('created_at', { ascending: false })
    .limit(6)

  // Helper to format posts with likes & comments
  const formatPost = (post: any) => {
    const likesCount = post.likes ? post.likes.length : 0
    const userLiked = userId
      ? post.likes?.some((l: any) => l.user_id === userId)
      : false
    const validComments = post.comments
      ? post.comments
          .filter((c: any) => !c.is_hidden)
          .sort(
            (a: any, b: any) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
      : []

    return {
      ...post,
      likesCount,
      userLiked,
      comments: validComments,
    }
  }

  const formattedAds = (adsPosts || []).map(formatPost)
  const formattedReels = (reelsPhotosPosts || []).map(formatPost)

  return (
    <div className="w-full">
      {/* 1. Contained Video Hero Section */}
        {/* 1. Contained Video Hero Section */}
        <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-4 md:pt-8 pb-4 md:pb-8">
          {/* Contained Video Panel Card */}
          <div className="relative w-full h-[65vh] min-h-[480px] max-h-[660px] rounded-[12px] overflow-hidden border border-white/[0.1] shadow-2xl flex items-end">
            {/* Autoplay Video Background (Full clarity/brightness) */}
            <video
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover z-0"
            >
              <source src="/hero-video.mp4" type="video/mp4" />
            </video>

            {/* Soft Gradient Overlay confined ONLY behind bottom-left text block */}
            <div className="absolute bottom-0 left-0 w-full md:w-[65%] h-[75%] bg-gradient-to-tr from-[#141311]/90 via-[#141311]/45 to-transparent z-10 pointer-events-none" />

            {/* Hero Content Overlapping Bottom-Left of Video Panel */}
            <div className="relative z-20 w-full p-6 sm:p-10 md:p-12 flex flex-col items-start max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-[#141311]/70 backdrop-blur-md border border-[#FAA405]/30 text-[#FAA405] text-xs font-semibold uppercase tracking-wider mb-5 shadow-lg">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Generation AI Media Studio</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#F1ECE4] leading-[1.1] mb-5 drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
                Where AI Innovation Meets Unbound Creative Expression.
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-[#F1ECE4]/90 max-w-2xl leading-relaxed mb-7 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                Dream AI Studio produces high-impact songs, cinematic video ads, immersive web applications, and stunning visual media tailored for visionaries.
              </p>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#FAA405] text-[#2A1B0C] font-semibold text-sm rounded-[4px] hover:bg-[#FAA405]/90 transition-all duration-200 shadow-xl group"
              >
                <span>Explore Studio Services</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

      {/* Main Page Content Container */}
      <div className="max-w-7xl mx-auto px-6 py-16 space-y-24">
        {/* 2. Studio Services */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-white/[0.08] gap-4">
            <div>
              <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
                Core Offerings
              </span>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#F1ECE4]">
                Studio Services
              </h2>
              <p className="text-xs md:text-sm text-[#9C958C] mt-1">
                Professional AI music, video and creative work, tailored to your vision.
              </p>
            </div>
            <Link href="/studio" className="text-xs text-[#9C958C] hover:text-[#FAA405] transition-colors shrink-0">
              View all services →
            </Link>
          </div>

          {!services || services.length === 0 ? (
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-8 text-center text-[#726C64]">
              Services coming soon
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href="/studio"
                  className="group bg-white/[0.035] border border-white/[0.08] hover:border-[#FAA405]/50 rounded-[6px] overflow-hidden hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between h-full"
                >
                  <div className="relative w-full aspect-video bg-white/[0.05] border-b border-white/[0.05] overflow-hidden flex items-center justify-center rounded-t-[6px]">
                    {service.image_url ? (
                      <img
                        src={service.image_url}
                        alt={service.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/[0.05] text-[#FAA405]/70">
                        <Sparkles className="w-8 h-8 stroke-[1.5]" />
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div className="flex-1 flex flex-col">
                      <h3 className="font-heading text-xl font-semibold text-[#F1ECE4] mb-2">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[#9C958C] leading-relaxed line-clamp-3 mb-4">
                        {service.description || 'Custom AI production designed for your brand.'}
                      </p>
                      {service.price_note && (
                        <div className="text-xs font-medium text-[#FAA405] mt-auto mb-1">
                          {service.price_note}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 mt-5 border-t border-white/[0.05] flex items-center gap-2 text-xs font-semibold text-[#FAA405]">
                      <span>Explore Service</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 3. Recent Creations */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-white/[0.08]">
            <div>
              <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
                Portfolio
              </span>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#F1ECE4]">
                Recent Creations
              </h2>
            </div>
            <Link href="/creations" className="text-xs text-[#9C958C] hover:text-[#FAA405] transition-colors mt-2 md:mt-0">
              View all creations →
            </Link>
          </div>

          {!creations || creations.length === 0 ? (
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-8 text-center text-[#726C64]">
              No creations yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {creations.map((item) => {
                const isWebsite = item.category === 'website'
                const isGithubApp = item.media_url?.startsWith('github:')
                const displayImage = item.thumbnail_url || (!isGithubApp && !isWebsite ? item.media_url : null) || '/placeholder.png'

                return (
                  <Link
                    key={item.id}
                    href="/creations"
                    className="bg-white/[0.035] border border-white/[0.08] hover:border-[#FAA405]/50 rounded-[6px] overflow-hidden hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-video bg-black/40 border-b border-white/[0.05] overflow-hidden flex items-center justify-center">
                        {isWebsite && !item.thumbnail_url ? (
                          <div className="w-full h-full flex items-center justify-center bg-white/[0.02] text-[#FAA405]/70 group-hover:text-[#FAA405] transition-colors">
                            <Globe className="w-12 h-12 stroke-[1.5] transition-transform duration-500 group-hover:scale-110" />
                          </div>
                        ) : (
                          <img
                            src={displayImage}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                        <span className="absolute top-2 left-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded-[4px] bg-[#141311]/80 backdrop-blur-sm text-[#FAA405] border border-white/[0.1]">
                          {item.category}
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-heading text-base font-semibold text-[#F1ECE4] mb-1 line-clamp-1">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-xs text-[#9C958C] line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {isWebsite ? (
                      <div className="p-4 pt-0">
                        <span
                          className="inline-flex items-center justify-center w-full text-center px-3 py-2 bg-[#FAA405] text-[#2A1B0C] group-hover:bg-[#FAA405]/90 text-xs font-semibold rounded-[4px] transition-colors"
                        >
                          Visit Website
                        </span>
                      </div>
                    ) : isGithubApp ? (
                      <div className="p-4 pt-0 flex flex-col gap-2">
                        <span
                          className="inline-flex items-center justify-center w-full text-center px-3 py-2 bg-[#FAA405] text-[#2A1B0C] group-hover:bg-[#FAA405]/90 text-xs font-semibold rounded-[4px] transition-colors"
                        >
                          Download for Windows
                        </span>
                        <span
                          className="inline-flex items-center justify-center w-full text-center px-3 py-2 bg-[#FAA405] text-[#2A1B0C] group-hover:bg-[#FAA405]/90 text-xs font-semibold rounded-[4px] transition-colors"
                        >
                          Download for Android
                        </span>
                      </div>
                    ) : null}
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        {/* 4. Ads Feed */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-white/[0.08]">
            <div>
              <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
                Campaigns
              </span>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#F1ECE4]">
                Ads Feed
              </h2>
            </div>
            <Link href="/ads" className="text-xs text-[#9C958C] hover:text-[#FAA405] transition-colors mt-2 md:mt-0">
              See all ads →
            </Link>
          </div>

          {formattedAds.length === 0 ? (
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-8 text-center text-[#726C64]">
              No ads yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {formattedAds.map((post) => (
                <Link
                  key={post.id}
                  href="/ads"
                  className="group block hover:border-[#FAA405]/50 hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full"
                >
                  <PostCard
                    post={post}
                    userId={userId}
                    className="group-hover:border-[#FAA405]/50 hover:border-[#FAA405]/50"
                  />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 5. Reels & Photos */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-white/[0.08]">
            <div>
              <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
                Gallery
              </span>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#F1ECE4]">
                Reels & Photos
              </h2>
            </div>
            <Link href="/reels" className="text-xs text-[#9C958C] hover:text-[#FAA405] transition-colors mt-2 md:mt-0">
              See all reels & photos →
            </Link>
          </div>

          {formattedReels.length === 0 ? (
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-8 text-center text-[#726C64]">
              Nothing posted yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {formattedReels.map((post) => (
                <Link
                  key={post.id}
                  href="/reels"
                  className="group block hover:border-[#FAA405]/50 hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full"
                >
                  <PostCard
                    post={post}
                    userId={userId}
                    className="group-hover:border-[#FAA405]/50 hover:border-[#FAA405]/50"
                  />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
