import { createClient } from '@/utils/supabase/server'
import PostCard from '@/components/PostCard'

export const revalidate = 0

export default async function ReelsPage() {
  const supabase = await createClient()

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const userId = user?.id || null

  // Fetch all Reels & Photos posts
  const { data: posts } = await supabase
    .from('posts')
    .select('*, likes(user_id), comments(*)')
    .in('type', ['reel', 'photo'])
    .order('created_at', { ascending: false })

  const formattedPosts = (posts || []).map((post: any) => {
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
  })

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Page Header */}
      <div className="border-b border-white/[0.08] pb-6">
        <span className="text-xs text-[#FAA405] font-semibold tracking-wider uppercase block mb-1">
          Visual Feed
        </span>
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-[#F1ECE4]">
          Reels & Photos
        </h1>
        <p className="text-sm text-[#9C958C] max-w-2xl mt-2 leading-relaxed">
          Short-form video clips, AI motion graphics, and high-resolution creative photography.
        </p>
      </div>

      {formattedPosts.length === 0 ? (
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-[6px] p-12 text-center text-[#726C64]">
          Nothing posted yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {formattedPosts.map((post) => (
            <PostCard key={post.id} post={post} userId={userId} />
          ))}
        </div>
      )}
    </div>
  )
}
