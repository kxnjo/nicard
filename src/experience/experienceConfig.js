// Everything Nic sees in the guided birthday experience: chapter order, media and copy. Edit freely.
// Media paths are relative (like the photos in wishes.json) so they resolve under the /nicard/ base path. Files go in
// public/, e.g. 'music/birthday.mp3' is public/music/birthday.mp3. Never start a path with '/'.

// The order of the pages. The ids are also the keys used by the chapter components and the progress logic.
export const CHAPTERS = ['welcome', 'birthday-video', 'wrapped-wishes', 'birthday-wishes', 'nic-wall', 'thirteen-orphans', 'cat-gallery', 'closing']

// Wishes are the "Polaroid" style entries in src/data/wishes.json (managed in Admin). Nic must open all of them, and
// there must be at least this many, before the wishes page lets her continue.
export const REQUIRED_WISHES = 9

export const MEDIA = {
  birthdayVideo: 'videoplayback.mp4', // public/videoplayback.mp4; null shows a "video missing" note instead
  backgroundMusic: 'MICO - Your favorite flowers - bg music.mp3', // public/…mp3; null hides the music entirely
  musicVolume: 0.35,
  // Photos piled around the parcel on the "wrapped up" page and drifting across the Nic-wall (with the wish photos).
  // They're not in the wishes stack and never count as wishes. Each is a path, e.g. 'scrapbook/beach.jpg'.
  scrapbookPhotos: [
    'scrapbook/image 16.png',
    'scrapbook/image 19.png',
    'scrapbook/image 21.png',
    'scrapbook/photo_1_2026-12-19_23-15-09 1.png',
    'scrapbook/photo_2_2026-12-19_23-29-03 1.png',
    'scrapbook/photo_3_2026-12-19_23-29-03 1.png',
    'scrapbook/photo_10_2026-12-19_23-15-09 1.png',
    'scrapbook/photo_17_2026-12-19_23-15-09 1.png',
    'scrapbook/photo_18_2026-12-19_23-15-09 1.png',
    'scrapbook/photo_22_2026-12-19_23-15-10 1.png',
    'scrapbook/photo_23_2026-12-19_23-15-10 1.png',
    'scrapbook/photo_25_2026-12-19_23-15-10 1.png',
    'scrapbook/photo_26_2026-12-19_23-15-10 1.png',
  ],
}

export const COPY = {
  welcome: {
    eyebrow: 'ITS NIC DAYY',
    title: 'Happy Birthday, Nic!',
    body: "Wishing you the happiest of days, and a year ahead that's even better than the last.",
    teaser: "We've TRIED OUR BEST to put a little something together for you. Take your time with each page, and enjoy!!",
    button: 'Turn the page',
  },
  video: {
    caption: 'first, a very serious birthday message',
    hint: 'watch till the very end ✨',
    missing: "The birthday video is still on its way. Check back soon!",
    error: "Oh no, the video didn't load. Gyattdamn, my bad :/",
    button: 'Continue to the next page',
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
  // A wall of every wish photo and scrapbook photo, drifting by in rows.
  wall: {
    title: 'The Nic-Wall',
    caption:
      "Thank you for being such a fun, wholesome and entertaining presence around all of us. Here's a Nic-wall, truly worth our maximum appreciation :D",
    button: 'Turn the page',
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
    button: 'Turn the page',
  },
  // Cat photos are the "Photo slides" style entries in wishes.json (managed in Admin).
  cats: {
    title: 'Swipe for CATTO photo',
    subtitle: 'click to get ENLARGED funnier photo',
    empty: 'The cat photos are still being rounded up. Check back soon!',
    button: 'One last page',
  },
  // The last page. The final paragraph is written larger, by hand; the stamp sits at the bottom like a storybook ending.
  closing: {
    paragraphs: [
      'And that brings us to the end of your little birthday scrapbook.',
      'Hopefully this made you laugh a little, smile a lot, and made your birthday just a tiny bit more special.',
      "Now go enjoy your day. You've got a whole birthday to celebrate!",
      'Happy birthday again, Nic. ♡',
    ],
    stamp: 'the end',
  },
}
