import { NextResponse } from 'next/server'
import { getTweet, TwitterApiError } from '@/lib/fetchTweet'

export async function GET(
  _req: Request,
  props: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await props.params
    const tweet = await getTweet(id)

    if (!tweet) {
      return NextResponse.json({ data: null }, { status: 404 })
    }

    return NextResponse.json(
      { data: tweet },
      {
        status: 200,
        headers: {
          'Cache-Control':
            'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
        },
      },
    )
  } catch (error: unknown) {
    console.error(error)
    const message = error instanceof Error ? error.message : 'Bad request.'
    const status =
      error instanceof TwitterApiError && error.status >= 400
        ? error.status
        : 400
    return NextResponse.json({ error: message }, { status })
  }
}
