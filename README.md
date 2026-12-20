# nicard

Birthday scrapbook for Nic: a passcode page, then eight pages in order (birthday card → meme video → "all the wishes,
wrapped up" → nine polaroid wishes → the Nic-wall of photos → thirteen-orphans mahjong → cat photos → closing note).

```sh
npm install
npm run dev     # http://localhost:5173/nicard/
npm test        # tests for the save logic and the page/progress rules
npm run build   # static site in dist/
```

Live at <https://kxnjo.github.io/nicard/>. Every push to `main` rebuilds and republishes it through
`.github/workflows/deploy.yml` (GitHub Pages source: "GitHub Actions"). Progress shows in the repo's Actions tab.

- Viewer passcode: `6967`
- Admin passcode: `1111`. Open it from the dev panel (bottom-left "dev" button, only under `npm run dev`) or by
  adding `#admin` to the URL. Admin's "View cards" shows every card style in tabs.

## Editing the scrapbook

- **All page text** (headings, notes, button labels, the mahjong message, the closing note):
  `src/experience/experienceConfig.js`, in `COPY`.
- **Media**: same file, in `MEDIA`. Files go in `public/` and are written without a leading `/`.
  - `birthdayVideo`: currently `public/videoplayback.mp4`.
  - `backgroundMusic`: currently the MICO mp3 in `public/`. Set it to `null` to turn music off.
  - `scrapbookPhotos`: photos piled around the parcel on the "wrapped up" page and on the Nic-wall, along with the
    wish photos (files in `public/scrapbook/`).
- **The nine wishes**: in Admin, wishes with the *Polaroid* style. All of them must be opened, and there must be at
  least `REQUIRED_WISHES` (9), before the wishes page lets Nic continue.
- **Cat photos**: in Admin, wishes with the *Photo slides* style. Their note is shown under the photos.
- The *Mahjong* card style is only used in Admin's preview and tabs. The mahjong page's message lives in `COPY.mahjong`.

Progress is saved per browser tab (sessionStorage), so a refresh resumes where you were and closing the tab starts over.

### Testing shortcuts (dev only)

Under `npm run dev`, the red "dev" button (bottom-left) can jump to any page, finish the current page (e.g. stand in
for the video), reset progress, open Admin, and switch on sample content (`?fixtures`: nine placeholder wishes and
three decorative photos). None of it is included in the production build.

## How wishes are stored

Wishes live in `src/data/wishes.json`, and their photos in `public/uploads/`. The admin page writes to both through a
small API that only exists while `npm run dev` runs on your machine. To publish: add or edit wishes locally, then
commit and push. The deployed site is read-only.

The passcodes are in the JavaScript bundle, so they only keep out casual visitors.
