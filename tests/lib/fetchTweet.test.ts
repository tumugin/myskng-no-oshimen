import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchTweet,
  getSignature,
  getToken,
  TwitterApiError,
} from '@/lib/fetchTweet'

describe('fetchTweet', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('同じツイートIDに対して決定的なトークンと署名パラメータを生成する', () => {
    const id = '2081326395565981731'
    expect(getToken(id)).toBe(getToken(id))
    expect(getSignature(id)).toEqual(getSignature(id))
    expect(Object.keys(getSignature(id)).length).toBeGreaterThan(0)
  })

  it('不正なツイートIDの場合はエラーを投げる', async () => {
    await expect(fetchTweet('not-a-number')).rejects.toThrow(
      'Invalid tweet id: not-a-number',
    )
  })

  it('Originヘッダーと署名パラメータを付与してリクエストする', async () => {
    const id = '2081326395565981731'
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ __typename: 'Tweet', id_str: id }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const result = await fetchTweet(id)
    expect(result.data).toMatchObject({ __typename: 'Tweet', id_str: id })

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const [calledUrl, calledInit] = fetchSpy.mock.calls[0]
    const parsedUrl = new URL(String(calledUrl))
    expect(parsedUrl.searchParams.get('id')).toBe(id)
    expect(parsedUrl.searchParams.get('token')).toBe(getToken(id))
    for (const [key, value] of Object.entries(getSignature(id))) {
      expect(parsedUrl.searchParams.get(key)).toBe(value)
    }

    const headers = new Headers(calledInit?.headers)
    expect(headers.get('origin')).toBe('https://platform.twitter.com')
  })

  it('404レスポンスの場合はnotFoundを返す', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('', { status: 404 }),
    )

    await expect(fetchTweet('2081326395565981731')).resolves.toEqual({
      notFound: true,
    })
  })

  it('非JSONエラーレスポンスでもTwitterApiErrorを投げる', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Forbidden', {
        status: 403,
        headers: { 'content-type': 'text/plain' },
      }),
    )

    await expect(fetchTweet('2081326395565981731')).rejects.toBeInstanceOf(
      TwitterApiError,
    )
  })
})
