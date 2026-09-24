import { NextResponse } from 'next/server'

interface GitHubAsset {
  name: string
  browser_download_url: string
}

interface GitHubRelease {
  tag_name: string
  published_at: string
  assets: GitHubAsset[]
}

const FALLBACK_URL = 'https://github.com/dreamaistudio/bujet-secure/releases'

export async function handleLatestRelease(platform: 'windows' | 'android') {
  try {
    const res = await fetch('https://api.github.com/repos/dreamaistudio/bujet-secure/releases', {
      headers: {
        'User-Agent': 'DreamAiStudio-Website',
        Accept: 'application/vnd.github.v3+json',
      },
      next: { revalidate: 300 },
    })

    if (!res.ok) {
      console.error(`Failed to fetch releases from GitHub: ${res.status} ${res.statusText}`)
      return NextResponse.redirect(FALLBACK_URL, 302)
    }

    const releases: GitHubRelease[] = await res.json()
    if (!Array.isArray(releases) || releases.length === 0) {
      return NextResponse.redirect(FALLBACK_URL, 302)
    }

    // Filter releases by platform
    const filtered = releases
      .filter((r) => {
        if (!r.tag_name || !r.published_at) return false
        if (platform === 'windows') {
          return !r.tag_name.startsWith('android-')
        } else {
          return r.tag_name.startsWith('android-')
        }
      })
      .sort(
        (a, b) =>
          new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
      )

    const latestRelease = filtered[0]
    if (!latestRelease || !Array.isArray(latestRelease.assets)) {
      return NextResponse.redirect(FALLBACK_URL, 302)
    }

    // Find the appropriate asset
    const asset = latestRelease.assets.find((a) => {
      if (!a.name || !a.browser_download_url) return false
      const name = a.name.toLowerCase()
      if (platform === 'windows') {
        return name.endsWith('.exe') || name.endsWith('.msi')
      } else {
        return name.endsWith('.apk')
      }
    })

    if (!asset || !asset.browser_download_url) {
      return NextResponse.redirect(FALLBACK_URL, 302)
    }

    return NextResponse.redirect(asset.browser_download_url, 302)
  } catch (error) {
    console.error('Error resolving latest release redirect:', error)
    return NextResponse.redirect(FALLBACK_URL, 302)
  }
}
