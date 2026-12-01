import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import test from 'node:test'

// Run the production export path with a scripted macOS FFmpeg child on every CI platform.
const compiled = new URL('../.cache/test/src/main/recording/ffmpeg.js', import.meta.url)
const source = await readFile(compiled, 'utf8')
const require = createRequire(compiled)

function macEncoder(failures) {
  const exports = {}
  const calls = []
  function spawn(_bin, args) {
    const child = new EventEmitter()
    child.stdout = new EventEmitter()
    child.stderr = new EventEmitter()
    queueMicrotask(() => {
      if (args.includes('-encoders')) {
        child.stdout.emit('data', ' V..... h264_videotoolbox VideoToolbox H.264')
        child.emit('close', 0)
        return
      }
      calls.push(args)
      const error = failures.shift()
      if (error) child.stderr.emit('data', error)
      child.emit('close', error ? 1 : 0)
    })
    return child
  }
  const load = (name) => {
    if (name === 'electron') return { app: { getAppPath: () => '/test' } }
    if (name === 'node:fs') return { existsSync: () => true }
    if (name === 'node:child_process') return { spawn }
    if (name === '../store/paths') return {}
    return require(name.replace('@shared/', '../../shared/'))
  }
  new Function('exports', 'require', 'process', source)(exports, load, { platform: 'darwin' })
  const save = () =>
    exports.toMp4(
      'raw.webm',
      'output.mp4',
      { format: 'mp4', quality: 'high', startMs: 0, endMs: 1466000, fps: 30 },
      1466000
    )
  return { save, calls }
}

test('Best MP4 preserves framing, duration, audio and frame rate on a bitrate-only Mac encoder', async () => {
  const { save, calls } = macEncoder([
    '[h264_videotoolbox @ 0x0] Error setting bitrate property: -12900\n' + 'x'.repeat(2000)
  ])
  assert.equal(await save(), 'output.mp4')
  assert.equal(calls.length, 2)
  assert.equal(calls[0][calls[0].indexOf('-q:v') + 1], '65')
  assert.deepEqual(
    calls[1],
    calls[0].map((arg) => (arg === '-q:v' ? '-b:v' : arg === '65' ? '24M' : arg))
  )
  assert.equal(calls[1][calls[1].indexOf('-to') + 1], '1466.000')
})

test('a full disk does not trigger another encode and a retry uses the original quality', async () => {
  const { save, calls } = macEncoder(['No space left on device'])
  await assert.rejects(save(), /enough free space/)
  assert.equal(calls.length, 1)
  assert.equal(await save(), 'output.mp4')
  assert.deepEqual(calls[1], calls[0])
})
