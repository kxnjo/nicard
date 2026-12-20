import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CHAPTERS, REQUIRED_WISHES } from './experienceConfig.js'
import {
  STORAGE_KEY,
  buildDeck,
  canContinue,
  initialState,
  isUnlocked,
  loadState,
  musicShouldPlay,
  reducer,
  saveState,
  wishProgress,
} from './experienceState.js'

const wishIds = Array.from({ length: REQUIRED_WISHES }, (_, i) => `w${i}`)
const run = (state, ...actions) => actions.reduce(reducer, state)
const next = { type: 'continue', wishIds }
const memory = (value) => {
  const data = new Map(value === undefined ? [] : [[STORAGE_KEY, value]])
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
}
// walks to a chapter the legitimate way: meet each requirement, then continue
const reach = (id) => {
  let s = run(initialState, { type: 'videoCompleted' }, { type: 'mahjongCompleted' }, ...wishIds.map((w) => ({ type: 'wishOpened', id: w })))
  while (s.currentChapterId !== id) s = reducer(s, next)
  return s
}

test('eight chapters in the story order, starting at the welcome page', () => {
  assert.deepEqual(CHAPTERS, ['welcome', 'birthday-video', 'wrapped-wishes', 'birthday-wishes', 'nic-wall', 'thirteen-orphans', 'cat-gallery', 'closing'])
  assert.equal(initialState.currentChapterId, 'welcome')
  assert.deepEqual(CHAPTERS.filter((id) => isUnlocked(initialState, id)), ['welcome'])
})

test('continue is only allowed once the page requirement is met', () => {
  let s = reducer(initialState, next)
  assert.equal(s.currentChapterId, 'birthday-video')

  assert.equal(reducer(s, next), s, 'video not watched yet')
  s = run(s, { type: 'videoCompleted' }, next)
  assert.equal(s.currentChapterId, 'wrapped-wishes')

  s = reducer(s, next)
  assert.equal(s.currentChapterId, 'birthday-wishes')
  s = run(s, ...wishIds.slice(1).map((id) => ({ type: 'wishOpened', id })))
  assert.equal(reducer(s, next), s, 'one wish still unopened')
  s = run(s, { type: 'wishOpened', id: 'w0' }, next)
  assert.equal(s.currentChapterId, 'nic-wall')
  assert.ok(canContinue(s, 'nic-wall', wishIds), 'nothing to finish on the wall')
  s = reducer(s, next)
  assert.equal(s.currentChapterId, 'thirteen-orphans')

  assert.equal(reducer(s, next), s, 'mahjong still playing')
  s = run(s, { type: 'mahjongCompleted' }, next)
  assert.equal(s.currentChapterId, 'cat-gallery')
  assert.ok(canContinue(s, 'cat-gallery', wishIds), 'no need to view every cat')
  s = reducer(s, next)
  assert.equal(s.currentChapterId, 'closing')
  assert.equal(reducer(s, next), s, 'the closing note is the last page')
  assert.equal(canContinue(s, 'closing', wishIds), false)
  assert.deepEqual(s.completedChapterIds, CHAPTERS.slice(0, 7))
})

test('locked chapters cannot be reached early', () => {
  const s = reducer(initialState, next)
  for (const id of ['wrapped-wishes', 'closing', 'nope']) assert.equal(reducer(s, { type: 'goTo', id }), s)
  assert.equal(reducer(s, { type: 'goTo', id: 'welcome' }).currentChapterId, 'welcome')
})

test('revisiting a finished page keeps progress and keeps continue available', () => {
  const s = reach('closing')
  const back = reducer(s, { type: 'goTo', id: 'birthday-video' })
  assert.equal(back.currentChapterId, 'birthday-video')
  assert.deepEqual(back.completedChapterIds, s.completedChapterIds)
  assert.ok(canContinue(back, 'birthday-video', wishIds))
  assert.ok(CHAPTERS.every((id) => isUnlocked(back, id)), 'nothing relocks')
  // continuing from an earlier page moves one page on, not back to the frontier
  assert.equal(reducer(back, next).currentChapterId, 'wrapped-wishes')
  assert.deepEqual(reducer(back, next).completedChapterIds, s.completedChapterIds)
})

test('a finished wishes page stays continuable even if the wish list changes later', () => {
  const s = reducer(reach('thirteen-orphans'), { type: 'goTo', id: 'birthday-wishes' })
  assert.ok(canContinue(s, 'birthday-wishes', [...wishIds, 'brand-new-wish']))
})

test('wishes count once each, and only real wish ids count', () => {
  let s = run(initialState, { type: 'wishOpened', id: 'w0' }, { type: 'wishOpened', id: 'w0' }, { type: 'wishOpened', id: 'photo-0' })
  assert.deepEqual(s.openedWishIds, ['w0', 'photo-0'])
  assert.deepEqual(wishProgress(s.openedWishIds, wishIds), { opened: 1, total: REQUIRED_WISHES })
  s = reducer(s, { type: 'wishOpened', id: 42 })
  assert.deepEqual(s.openedWishIds, ['w0', 'photo-0'])
})

test('fewer wishes than required can never complete the page', () => {
  const few = wishIds.slice(0, 2)
  const s = { ...reach('birthday-wishes'), openedWishIds: few }
  assert.equal(canContinue(s, 'birthday-wishes', few), false)
  assert.equal(reducer(s, { type: 'continue', wishIds: few }), s)
  assert.deepEqual(wishProgress(few, few), { opened: 2, total: REQUIRED_WISHES })
})

test('decorative photos spread between wishes and are never wishes', () => {
  const wishes = wishIds.map((id) => ({ id, name: id, message: 'hi', image: 'a.jpg' }))
  const deck = buildDeck(wishes, ['p1.jpg', { image: 'p2.jpg', caption: 'beach' }, 'p3.jpg'])
  assert.equal(deck.length, 12)
  assert.deepEqual(
    deck.filter((c) => c.type === 'wish').map((c) => c.id),
    wishIds,
  )
  assert.deepEqual(
    deck.map((c) => c.type[0]).join(''),
    'wwpwwwpwwpww',
  )
  assert.deepEqual(deck[6], { type: 'photo', id: 'photo-1', image: 'p2.jpg', caption: 'beach' })
  assert.deepEqual(buildDeck(wishes).map((c) => c.id), wishIds)
  // opening every card, photos included, only counts the wishes
  const s = run(initialState, ...deck.map((c) => ({ type: 'wishOpened', id: c.id })))
  assert.deepEqual(wishProgress(s.openedWishIds, wishIds), { opened: 9, total: 9 })
})

test('progress survives a save and reload', () => {
  const storage = memory()
  const s = reducer(reducer(reach('thirteen-orphans'), { type: 'setMuted', muted: true }), { type: 'goTo', id: 'birthday-wishes' })
  saveState(storage, s)
  assert.deepEqual(loadState(storage), s)
})

test('missing, malformed or outdated saved progress starts fresh', () => {
  for (const raw of [undefined, '{oops', 'null', '42', JSON.stringify({ ...initialState, version: 0 })]) {
    assert.deepEqual(loadState(memory(raw)), initialState, String(raw))
  }
  assert.deepEqual(loadState({ getItem: () => { throw new Error('blocked') } }), initialState)
  assert.doesNotThrow(() => saveState({ setItem: () => { throw new Error('full') } }, initialState))
})

test('invalid saved fields are dropped and the page is clamped to what is unlocked', () => {
  const s = loadState(
    memory(
      JSON.stringify({
        version: 1,
        currentChapterId: 'cat-gallery',
        completedChapterIds: ['welcome', 'wrapped-wishes', 'made-up'], // gap after welcome: only welcome counts
        openedWishIds: ['w1', 'w1', 7, null],
        videoCompleted: 'yes',
        mahjongCompleted: true,
        muted: 1,
      }),
    ),
  )
  assert.deepEqual(s, {
    ...initialState,
    currentChapterId: 'birthday-video',
    completedChapterIds: ['welcome'],
    openedWishIds: ['w1'],
    mahjongCompleted: true,
  })
  const unknown = loadState(memory(JSON.stringify({ version: 1, currentChapterId: 'nope', completedChapterIds: CHAPTERS })))
  assert.deepEqual(unknown.completedChapterIds, CHAPTERS.slice(0, 7), 'the last page is never "completed"')
  assert.equal(unknown.currentChapterId, 'closing')
})

test('mute is a saved preference that survives reset', () => {
  const s = run(initialState, { type: 'setMuted', muted: true }, next, { type: 'reset' })
  assert.deepEqual(s, { ...initialState, muted: true })
})

test('background music pauses on the video page and stays off when muted', () => {
  assert.equal(musicShouldPlay(initialState), true)
  const video = reducer(initialState, next)
  assert.equal(musicShouldPlay(video), false, 'video audio plays alone')
  const after = run(video, { type: 'videoCompleted' }, next)
  assert.equal(musicShouldPlay(after), true, 'resumes after leaving the video')
  assert.equal(musicShouldPlay({ ...after, muted: true }), false, 'leaving the video never unmutes')
})
