import { describe, test, expect } from 'vitest'
import { fetchTweet } from 'react-tweet/api'
import { oshimens } from '@/oshimen/oshimens'

describe.each(oshimens)('Test oshimen', (oshimen) => {
  test(`[${oshimen.name}] X post id is alive`, async () => {
    const { data, notFound, tombstone } = await fetchTweet(oshimen.tweetId)
    expect(notFound).toBeUndefined()
    expect(tombstone).toBeUndefined()
    expect(data).toHaveProperty('__typename', 'Tweet')
  })
})
