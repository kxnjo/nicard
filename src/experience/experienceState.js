import { CHAPTERS, REQUIRED_WISHES } from './experienceConfig.js'

// Progress through the birthday pages, kept in sessionStorage so a refresh resumes where Nic was (closing the tab
// starts over, like the passcode). Bump VERSION when the shape changes so old saved progress is ignored.
export const STORAGE_KEY = 'nicard:experience'
const VERSION = 1

export const initialState = {
  version: VERSION,
  currentChapterId: CHAPTERS[0],
  completedChapterIds: [], // pages she has continued past; always a prefix of CHAPTERS
  openedWishIds: [],
  videoCompleted: false,
  mahjongCompleted: false,
  muted: false,
}

// She can visit every page she has continued past, plus the next one.
export function isUnlocked(state, id) {
  const i = CHAPTERS.indexOf(id)
  return i !== -1 && i <= state.completedChapterIds.length
}

export const wishesDone = (openedWishIds, wishIds) =>
  wishIds.length >= REQUIRED_WISHES && wishIds.every((id) => openedWishIds.includes(id))

export function wishProgress(openedWishIds, wishIds) {
  return { opened: wishIds.filter((id) => openedWishIds.includes(id)).length, total: Math.max(REQUIRED_WISHES, wishIds.length) }
}

// What each page needs before its Continue button shows. The last page (closing) has none: it's the end.
const REQUIREMENTS = {
  welcome: () => true,
  'birthday-video': (state) => state.videoCompleted,
  'wrapped-wishes': () => true,
  'birthday-wishes': (state, wishIds) => wishesDone(state.openedWishIds, wishIds),
  'nic-wall': () => true,
  'thirteen-orphans': (state) => state.mahjongCompleted,
  'cat-gallery': () => true, // browse as many or as few cats as she likes
}

// A page she already continued past stays continuable even if the wishes change later, so nothing relocks.
export function canContinue(state, id, wishIds = []) {
  return Boolean(REQUIREMENTS[id]) && (state.completedChapterIds.includes(id) || REQUIREMENTS[id](state, wishIds))
}

// The video page plays its own soundtrack, so background music pauses there without touching her mute choice.
export const musicShouldPlay = (state) => !state.muted && state.currentChapterId !== 'birthday-video'

export function reducer(state, action) {
  switch (action.type) {
    case 'continue': {
      const i = CHAPTERS.indexOf(state.currentChapterId)
      if (!canContinue(state, state.currentChapterId, action.wishIds)) return state
      const done = Math.max(state.completedChapterIds.length, i + 1)
      return { ...state, completedChapterIds: CHAPTERS.slice(0, done), currentChapterId: CHAPTERS[i + 1] }
    }
    case 'goTo':
      return isUnlocked(state, action.id) ? { ...state, currentChapterId: action.id } : state
    case 'videoCompleted':
      return state.videoCompleted ? state : { ...state, videoCompleted: true }
    case 'mahjongCompleted':
      return state.mahjongCompleted ? state : { ...state, mahjongCompleted: true }
    case 'wishOpened':
      if (typeof action.id !== 'string' || state.openedWishIds.includes(action.id)) return state
      return { ...state, openedWishIds: [...state.openedWishIds, action.id] }
    case 'setMuted':
      return { ...state, muted: Boolean(action.muted) }
    case 'reset':
      return { ...initialState, muted: state.muted }
    default:
      return state
  }
}

// Saved progress is untrusted (old versions, hand edits, half-written JSON): keep only what is valid.
export function loadState(storage) {
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY))
    if (saved?.version !== VERSION) return initialState
    const ids = Array.isArray(saved.completedChapterIds) ? saved.completedChapterIds : []
    let done = 0
    while (done < CHAPTERS.length - 1 && ids.includes(CHAPTERS[done])) done++
    const state = {
      ...initialState,
      completedChapterIds: CHAPTERS.slice(0, done),
      openedWishIds: Array.isArray(saved.openedWishIds) ? [...new Set(saved.openedWishIds.filter((id) => typeof id === 'string'))] : [],
      videoCompleted: saved.videoCompleted === true,
      mahjongCompleted: saved.mahjongCompleted === true,
      muted: saved.muted === true,
    }
    state.currentChapterId = isUnlocked(state, saved.currentChapterId) ? saved.currentChapterId : CHAPTERS[done]
    return state
  } catch {
    return initialState
  }
}

export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // storage blocked or full: progress just won't survive a refresh
  }
}

// The polaroid stack: every wish, with the decorative photos spread evenly between them. Only 'wish' cards have a
// note to open, so only they count towards the wishes-opened progress.
export function buildDeck(wishes, photos = []) {
  const deck = wishes.map((wish) => ({ type: 'wish', id: wish.id, wish }))
  photos.forEach((photo, k) => {
    const at = Math.round(((k + 1) * wishes.length) / (photos.length + 1)) + k
    deck.splice(at, 0, { type: 'photo', id: `photo-${k}`, caption: '', ...(typeof photo === 'string' ? { image: photo } : photo) })
  })
  return deck
}
