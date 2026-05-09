import * as core from '@actions/core'

export const retry = async <T>(
  fn: (...args: unknown[]) => Promise<T>,
  args: unknown[],
  times: number
): Promise<T> => {
  for (let i = 0; i < times; i++) {
    try {
      return await fn(...args)
    } catch (error) {
      if (i === times - 1) {
        throw error
      }
      core.warning(`Function failed on try ${i + 1}, retrying...`)
      continue
    }
  }
  throw new Error('retry: exhausted all attempts without success')
}
