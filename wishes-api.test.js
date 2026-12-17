import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { saveWishes } from './wishes-api.js'

const tmp = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wishes-'))
  return { dataFile: path.join(dir, 'wishes.json'), uploadsDir: path.join(dir, 'uploads') }
}

test('writes uploaded photos to disk and keeps existing photo paths', () => {
  const paths = tmp()
  const saved = saveWishes(
    [
      { id: '1', name: 'A', message: 'hi', image: '/sample-photo.svg' },
      { id: '2', name: 'B', message: 'yo', image: `data:image/png;base64,${Buffer.from('png-bytes').toString('base64')}` },
    ],
    paths,
  )
  assert.equal(saved[0].image, '/sample-photo.svg')
  assert.match(saved[1].image, /^\/uploads\/[\w-]+\.png$/)
  assert.equal(fs.readFileSync(path.join(paths.uploadsDir, path.basename(saved[1].image)), 'utf8'), 'png-bytes')
  assert.deepEqual(JSON.parse(fs.readFileSync(paths.dataFile, 'utf8')), saved)
})

test('defaults old wishes to polaroid and lets mahjong wishes skip the photo', () => {
  const saved = saveWishes(
    [
      { id: '1', name: 'A', message: 'hi', image: '/a.png' },
      { id: '2', name: 'B', message: 'yo', style: 'mahjong' },
    ],
    tmp(),
  )
  assert.deepEqual(
    saved.map((w) => [w.style, w.image]),
    [
      ['polaroid', '/a.png'],
      ['mahjong', ''],
    ],
  )
})

test('stores every uploaded slide photo and keeps their order', () => {
  const png = `data:image/png;base64,${Buffer.from('x').toString('base64')}`
  const [wish] = saveWishes([{ id: '1', name: 'A', message: 'cats', style: 'slides', images: ['/old.jpg', png, png] }], tmp())
  assert.equal(wish.images[0], '/old.jpg')
  assert.match(wish.images[1], /^\/uploads\/.+\.png$/)
  assert.notEqual(wish.images[1], wish.images[2])
})

test('rejects bad input without touching the data file', () => {
  const paths = tmp()
  assert.throws(() => saveWishes({}, paths), /list/)
  assert.throws(() => saveWishes([{ id: '1', name: 'A', message: '', image: '/x.png' }], paths), /note/)
  assert.throws(() => saveWishes([{ id: '1', name: 'A', message: 'hi', image: 'data:image/svg+xml;base64,PHN2Zz4=' }], paths), /PNG/)
  assert.throws(() => saveWishes([{ id: '1', name: 'A', message: 'hi' }], paths), /photo/)
  assert.throws(() => saveWishes([{ id: '1', name: 'A', message: 'hi', style: 'slides' }], paths), /at least one/)
  assert.throws(() => saveWishes([{ id: '1', name: 'A', message: 'hi', style: 'slides', images: [42] }], paths), /photo list/)
  assert.throws(() => saveWishes([{ id: '1', name: 'A', message: 'hi', image: '/x.png', style: 'toString' }], paths), /style/)
  assert.equal(fs.existsSync(paths.dataFile), false)
})
