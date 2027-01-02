import { run, type Job } from './runner'

self.onmessage = async ({ data }: MessageEvent<Job>) => {
  try {
    await run(data, (result) => self.postMessage({ result }))
    self.postMessage({ done: true })
  } catch (error) {
    self.postMessage({ error: String(error).slice(0, 1000) })
  }
}
