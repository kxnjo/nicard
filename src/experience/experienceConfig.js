// Everything Nic sees in the guided birthday experience: chapter order, media and copy. Edit freely.
// Media paths are relative (like the photos in wishes.json) so they resolve under the /nicard/ base path. Files go in
// public/, e.g. 'music/birthday.mp3' is public/music/birthday.mp3. Never start a path with '/'.

// The order of the pages. The ids are also the keys used by the chapter components and the progress logic.
export const CHAPTERS = ['welcome', 'birthday-video', 'wrapped-wishes', 'birthday-wishes', 'thirteen-orphans', 'cat-gallery']

// Wishes are the "Polaroid" style entries in src/data/wishes.json (managed in Admin). Nic must open all of them, and
// there must be at least this many, before the wishes page lets her continue.
export const REQUIRED_WISHES = 9

export const MEDIA = {
  birthdayVideo: 'videoplayback.mp4', // public/videoplayback.mp4; null shows a "video missing" note instead
  backgroundMusic: 'MICO - Your favorite flowers - bg music.mp3', // public/…mp3; null hides the music entirely
  musicVolume: 0.35,
  // Extra photos shuffled evenly between the wishes in the polaroid stack. They have no note and never count as wishes.
  // Each is a path, or { image, caption } for a handwritten caption: 'scrapbook/beach.jpg' or { image: 'scrapbook/beach.jpg', caption: 'beach day' }
  scrapbookPhotos: [],
}

export const COPY = {
  welcome: {
    eyebrow: 'psst… today is all about you',
    title: 'Happy Birthday, Nic!',
    body: "Wishing you the happiest of days, and a year ahead that's even better than the last.",
    teaser: "We've put a little something together for you. Take your time with each page… there might be a surprise or two along the way.",
    button: 'Turn the page',
  },
  video: {
    caption: 'first, a very serious birthday message',
    hint: 'watch till the very end ✨',
    missing: "The birthday video is still on its way. Check back soon!",
    error: "Oh no, the video didn't load.",
    button: 'Okay, okay… next page',
  },
  wrapped: {
    title: 'All the wishes, wrapped up',
    paragraphs: [
      "Since we couldn't all be there in person to celebrate and wish you a happy birthday, we thought we'd bring a little bit of everyone to you.",
      "So we gathered up all the wishes, memories and love we could find, and wrapped them up just for you. :D",
    ],
    tag: 'for Nic',
    button: 'Unwrap them',
  },
  wishes: {
    title: 'From all of us',
    instructions: 'tap a photo to read its note',
    hint: 'open every wish to turn the page ♡',
    button: 'Keep going',
  },
  mahjong: {
    before: ["You know what's pretty rare in Mahjong? Getting thirteen orphans.", "Let's see if we can make it happen…"],
    after: [
      'What a rare hand!',
      "But you know what's even rarer? Finding people who make life a little brighter just by being in it.",
      "We might not have been able to celebrate with you in person, but we hope you know that you're loved, appreciated, and never alone.",
      'These nine wishes are just a little glimpse of that. There are so many more people cheering you on, too.',
      "You're our rare win, Nic. Happy birthday! ♡",
    ],
    hint: 'waiting for the tiles…',
    button: 'One last thing',
  },
  // Cat photos are the "Photo slides" style entries in wishes.json (managed in Admin).
  cats: {
    title: 'swipe for catto photo',
    subtitle: 'click to get ENLARGED funnier photo',
    empty: 'The cat photos are still being rounded up. Check back soon!',
  },
  // The closing note at the very end of the cat page. The last line is written larger, by hand.
  closing: [
    'And that brings us to the end of your little birthday scrapbook.',
    'Hopefully this made you laugh a little, smile a lot, and made your birthday just a tiny bit more special.',
    "Now go enjoy your day. You've got a whole birthday to celebrate!",
    'Happy birthday again, Nic. ♡',
  ],
}
