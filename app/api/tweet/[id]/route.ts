import { NextResponse } from 'next/server'
import { getTweet } from 'react-tweet/api'

export async function GET(
  _req: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await props.params
    const tweet = await getTweet(id, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; react-tweet)',
      },
    })
    return NextResponse.json(
      { data: tweet ?? null },
      { status: tweet ? 200 : 404 },
    )
  } catch (error: unknown) {
    console.error(error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Bad request.' },
      { status: 400 },
    )
  }
}
