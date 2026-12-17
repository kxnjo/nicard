# nicard

Birthday e-card site: passcode page, then each wish shown as a polaroid photo with its note beside it.

```sh
npm install
npm run dev     # http://localhost:5173/nicard/
npm test        # tests for the save logic
npm run build   # static site in dist/
npm run deploy  # build, then publish dist/ to the gh-pages branch
```

Live at <https://kxnjo.github.io/nicard/> (GitHub Pages source: `gh-pages` branch, `/ (root)` folder).

- Viewer passcode: `1234`
- Admin passcode: `1111` (the "Admin" link at the bottom of the cards page)

## How wishes are stored

Wishes live in `src/data/wishes.json`, and their photos in `public/uploads/`. The admin page writes to both through a
small API that only exists while `npm run dev` runs on your machine. To publish: add or edit wishes locally, then
`npm run deploy`. The deployed site is read-only.

The passcodes are in the JavaScript bundle, so they only keep out casual visitors.
