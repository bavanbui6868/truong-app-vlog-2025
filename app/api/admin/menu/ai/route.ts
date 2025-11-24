import { NextResponse } from 'next/server'
import { MenuLabelConfig } from '@/types/menu'

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json()
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Missing prompt' }, { status: 400 })
    }
const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'OPENAI_API_KEY not configured' }, { status: 400 })
    }

    const system = `You generate JSON only. JSON must be an array of menu labels.
Each item has shape: {"id": string, "label": string, "items": (MenuItem)[] }.
MenuItem is either {"type":"category","slugs":string[],"basePath"?:string} or {"type":"link","title":string,"href":string}.
Respond with JSON only, no markdown, no comments.`

    const resp = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    })

    if (!resp.ok) {
      const text = await resp.text()
      return NextResponse.json({ error: 'AI request failed', details: text }, { status: 500 })
    }

    const data = await resp.json()
    const content = data.choices?.[0]?.message?.content
    const parsed = typeof content === 'string' ? JSON.parse(content) : content

    // Accept both array or object with root array under "menu"
    const menu: MenuLabelConfig[] = Array.isArray(parsed) ? parsed : parsed?.menu
    if (!Array.isArray(menu)) {
      return NextResponse.json({ error: 'Invalid JSON from AI' }, { status: 400 })
    }

    return NextResponse.json(menu)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to generate menu' }, { status: 500 })
  }
}


