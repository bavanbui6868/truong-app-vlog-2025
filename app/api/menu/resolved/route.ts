import { NextResponse } from 'next/server'
import { loadMenuConfig } from '@/lib/menu/loadMenuConfig'
import { resolveMenuLabels } from '@/lib/menu/resolveMenu'

export async function GET() {
  try {
    const config = await loadMenuConfig()
    const resolved = await resolveMenuLabels(config)
    return NextResponse.json(resolved)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to load menu' }, { status: 500 })
  }
}


