// Answers only use letters and digits; spaces, punctuation and case are ignored.
export const normalize = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '')

const key = (r, c) => `${r},${c}`

// Lays out entries ({ answer, ...anything }) as a crossword. Longest answers go first; each next one crosses an
// already-placed word where letters match, without touching other words (so no accidental words form). Answers that
// can't cross anything go on their own rows underneath.
// Returns { words: [{ ...entry, word, row, col, across, number }], rows, cols } with rows/cols starting at 0.
export function layoutCrossword(entries) {
  const cells = new Map() // "r,c" -> { letter, across, down }
  const placed = []
  let [minR, maxR, minC, maxC] = [0, 0, 0, 0]

  // number of crossings if `word` fits here, or -1 if it clashes or touches another word
  function fits(word, row, col, across) {
    const [dr, dc] = across ? [0, 1] : [1, 0]
    if (cells.has(key(row - dr, col - dc)) || cells.has(key(row + dr * word.length, col + dc * word.length))) return -1
    let crossings = 0
    for (let i = 0; i < word.length; i++) {
      const [r, c] = [row + dr * i, col + dc * i]
      const cell = cells.get(key(r, c))
      if (cell) {
        if (cell.letter !== word[i] || cell[across ? 'across' : 'down']) return -1
        crossings++
      } else if (cells.has(key(r + dc, c + dr)) || cells.has(key(r - dc, c - dr))) {
        return -1
      }
    }
    return crossings
  }

  function place(entry, row, col, across) {
    for (let i = 0; i < entry.word.length; i++) {
      const [r, c] = across ? [row, col + i] : [row + i, col]
      const cell = cells.get(key(r, c)) ?? { letter: entry.word[i] }
      cell[across ? 'across' : 'down'] = true
      cells.set(key(r, c), cell)
      ;[minR, maxR, minC, maxC] = [Math.min(minR, r), Math.max(maxR, r), Math.min(minC, c), Math.max(maxC, c)]
    }
    placed.push({ ...entry, row, col, across })
  }

  // the crossing with the most shared letters, then the one that keeps the grid smallest
  function bestSpot(word) {
    let best = null
    for (const p of placed) {
      for (let j = 0; j < p.word.length; j++) {
        for (let i = 0; i < word.length; i++) {
          if (word[i] !== p.word[j]) continue
          const across = !p.across
          const [row, col] = p.across ? [p.row - i, p.col + j] : [p.row + j, p.col - i]
          const crossings = fits(word, row, col, across)
          if (crossings < 1) continue
          const [endR, endC] = across ? [row, col + word.length - 1] : [row + word.length - 1, col]
          const area = (Math.max(maxR, endR) - Math.min(minR, row) + 1) * (Math.max(maxC, endC) - Math.min(minC, col) + 1)
          if (!best || crossings > best.crossings || (crossings === best.crossings && area < best.area)) {
            best = { row, col, across, crossings, area }
          }
        }
      }
    }
    return best
  }

  const pending = entries
    .map((entry) => ({ ...entry, word: normalize(entry.answer) }))
    .filter((entry) => entry.word.length > 1)
    .sort((a, b) => b.word.length - a.word.length)
  if (pending.length) place(pending.shift(), 0, 0, true)
  // a word that crosses nothing yet may cross a word placed later, so keep sweeping while anything gets placed
  for (let progress = true; progress && pending.length; ) {
    progress = false
    for (const entry of [...pending]) {
      const spot = bestSpot(entry.word)
      if (!spot) continue
      place(entry, spot.row, spot.col, spot.across)
      pending.splice(pending.indexOf(entry), 1)
      progress = true
    }
  }
  for (const entry of pending) place(entry, maxR + 2, minC, true)

  // standard numbering: start squares in reading order, shared by an across and a down word starting together
  placed.sort((a, b) => a.row - b.row || a.col - b.col || (a.across ? -1 : 1))
  let number = 0
  placed.forEach((w, i) => {
    if (i === 0 || key(w.row, w.col) !== key(placed[i - 1].row, placed[i - 1].col)) number++
    Object.assign(w, { number, row: w.row - minR, col: w.col - minC })
  })
  return { words: placed, rows: maxR - minR + 1, cols: maxC - minC + 1 }
}
