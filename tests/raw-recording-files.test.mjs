import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { load } from './helpers.mjs'

const { RecordingRecoveryStore } = await load('src/main/recording/recovery-store.js')
const { DEFAULT_RECORDING } = await load('src/shared/defaults.js')
const idle = { state: 'idle', elapsedMs: 0 }

async function fixture(t) {
  const parent = await fs.mkdtemp(join(tmpdir(), 'clipthat-raw-files-'))
  t.after(() => fs.rm(parent, { recursive: true, force: true }))
  const dir = join(parent, 'recording-sessions')
  const store = new RecordingRecoveryStore(dir)
  assert.deepEqual(await store.rawFiles(idle), [])
  await store.initialize()
  return { parent, dir, store }
}

test('raw file inventory uses file metadata across recording, recovery and cleanup', async (t) => {
  const { dir, store } = await fixture(t)
  const session = await store.create(DEFAULT_RECORDING)
  const current = { ...idle, sessionId: session.id }
  const list = (state) => store.rawFiles({ ...current, state })
  assert.equal((await list('countdown'))[0].state, 'starting')
  assert.equal((await list('countdown'))[0].byteSize, 0)
  await store.append(session.id, 0, Uint8Array.of(1, 2, 3), 'video/webm')
  await fs.writeFile(join(dir, session.id + '.play.webm'), 'preview')
  const before = await fs.stat(session.rawPath)
  const metadataOnly = t.mock.method(fs, 'readFile', () => assert.fail('inventory read a file'))
  const [row] = await list('recording')
  assert.deepEqual(row, {
    id: session.id,
    fileName: session.id + '.webm',
    state: 'recording',
    byteSize: before.size,
    modifiedAt: before.mtimeMs
  })
  assert.equal((await list('paused'))[0].state, 'paused')
  assert.equal((await list('encoding'))[0].state, 'stopped')
  assert.equal((await store.rawFiles(idle))[0].state, 'interrupted')
  await store.update(session.id, { state: 'ready' })
  assert.equal((await list('encoding'))[0].state, 'ready')
  await store.update(session.id, { state: 'failed' })
  assert.equal((await list('encoding'))[0].state, 'failed')
  assert.equal(await store.rawFileToReveal(row.id), session.rawPath)
  assert.equal((await fs.stat(session.rawPath)).mtimeMs, before.mtimeMs)
  metadataOnly.mock.restore()
  assert.deepEqual([...(await fs.readFile(session.rawPath))], [1, 2, 3])
  await store.remove(session.id)
  assert.deepEqual(await store.rawFiles(idle), [])
  assert.equal(await store.rawFileToReveal(row.id), null)
})

test('orphaned originals can be revealed without a manifest and preview or export files are excluded', async (t) => {
  const { parent, dir, store } = await fixture(t)
  const id = randomUUID()
  const name = id + '.webm'
  await fs.writeFile(join(dir, name), 'original')
  await fs.writeFile(join(dir, id + '.json'), 'interrupted manifest')
  await fs.writeFile(join(dir, id + '.play.webm'), 'preview')
  await fs.writeFile(join(dir, id + '.mp4'), 'export')
  await fs.mkdir(join(dir, randomUUID() + '.webm'))
  const other = join(parent, 'recordings', name)
  await fs.mkdir(join(parent, 'recordings'))
  await fs.writeFile(other, 'saved export')
  const [row, ...rest] = await store.rawFiles(idle)
  assert.equal(rest.length, 0)
  assert.equal(row.state, 'unknown')
  assert.equal(row.fileName, name)
  assert.equal(await store.rawFileToReveal(id), join(dir, name))
  for (const invalid of [other, '../recordings/' + id, name, id + '.play', '']) {
    assert.equal(await store.rawFileToReveal(invalid), null)
  }
})

test('reveal rechecks the original and rejects file and directory symlinks', async (t) => {
  const { parent, dir, store } = await fixture(t)
  const id = randomUUID()
  const file = join(dir, id + '.webm')
  const elsewhere = join(parent, 'elsewhere')
  await fs.mkdir(elsewhere)
  const target = join(elsewhere, id + '.webm')
  await fs.writeFile(target, 'outside')
  await fs.writeFile(file, 'original')
  assert.equal((await store.rawFiles(idle)).length, 1)
  await fs.unlink(file)
  await fs.symlink(target, file)
  assert.deepEqual(await store.rawFiles(idle), [])
  assert.equal(await store.rawFileToReveal(id), null)
  await fs.rename(dir, dir + '-old')
  await fs.symlink(elsewhere, dir, 'dir')
  await assert.rejects(store.rawFiles(idle), /folder is unavailable/)
  await assert.rejects(store.rawFileToReveal(id), /folder is unavailable/)
})
