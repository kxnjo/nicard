// Dev-only sample content, switched on with ?fixtures in the URL (the dev panel has a toggle): nine placeholder wishes
// and three decorative photos made from the bundled sample images, so the whole journey can be clicked through before
// the real notes and photos are in. Only referenced behind import.meta.env.DEV, so production builds drop it.
export const fixturesEnabled = () => new URLSearchParams(location.search).has('fixtures')

const LONG =
  'This placeholder is deliberately long, to check that longer birthday messages stay comfortable to read on a small phone screen. '.repeat(5)

export function withFixtures(wishes) {
  const samples = Array.from({ length: 9 }, (_, i) => ({
    id: `fixture-wish-${i + 1}`,
    name: `Sample friend ${i + 1}`,
    message: i === 2 ? LONG.trim() : `Placeholder wish number ${i + 1}. A friend's real note goes here.`,
    image: 'sample-photo.svg',
    images: [],
    style: 'polaroid',
  }))
  return {
    wishes: [...samples, ...wishes.filter((w) => w.style !== 'polaroid')],
    photos: ['sample-slide-1.svg', 'sample-slide-2.svg', { image: 'sample-slide-3.svg', caption: 'a sample memory' }],
  }
}
