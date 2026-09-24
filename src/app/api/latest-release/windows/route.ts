import { handleLatestRelease } from '@/utils/latest-release'

export const dynamic = 'force-dynamic'

export async function GET() {
  return handleLatestRelease('windows')
}
