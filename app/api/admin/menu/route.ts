import { NextResponse } from 'next/server'
import { loadMenuConfig, saveMenuConfig } from '@/lib/menu/loadMenuConfig'
import { MenuLabelConfig } from '@/types/menu'

export async function GET() {
  const config = await loadMenuConfig()
  return NextResponse.json(config)
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as MenuLabelConfig[]
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }
    await saveMenuConfig(body)
    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to save menu' }, { status: 500 })
  }
}


