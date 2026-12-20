import { test } from 'node:test'
import assert from 'node:assert/strict'
import { layoutCrossword, normalize } from './crossword.js'

// Rebuilds the grid and checks it is a real crossword: letters agree where words cross, and every run of 2+
// touching squares (across or down) is exactly one of the placed words, so no accidental words formed.
function assertValid({ words, rows, cols }) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(null))
  for (const w of words) {
    for (let i = 0; i < w.word.length; i++) {
      const [r, c] = w.across ? [w.row, w.col + i] : [w.row + i, w.col]
      assert.ok(grid[r][c] === null || grid[r][c] === w.word[i], `letters clash at ${r},${c}`)
      grid[r][c] = w.word[i]
    }
  }
  const runs = []
  for (const across of [true, false]) {
    const [outer, inner] = across ? [rows, cols] : [cols, rows]
    for (let a = 0; a < outer; a++) {
      let start = null
      for (let b = 0; b <= inner; b++) {
        const letter = b < inner ? (across ? grid[a][b] : grid[b][a]) : null
        if (letter && start === null) start = b
        if (!letter && start !== null) {
          if (b - start > 1) runs.push(`${across ? 'A' : 'D'}:${across ? `${a},${start}` : `${start},${a}`}:${b - start}`)
          start = null
        }
      }
    }
  }
  const expected = words.map((w) => `${w.across ? 'A' : 'D'}:${w.row},${w.col}:${w.word.length}`)
  assert.deepEqual(runs.sort(), expected.sort())
}

test('normalize keeps only letters and digits, uppercased', () => {
  assert.equal(normalize(' Jo-sh! '), 'JOSH')
  assert.equal(normalize('and2ble'), 'AND2BLE')
})

test('lays out a connected, valid crossword with standard numbering', () => {
  const answers = ['birthday', 'candles', 'presents', 'cake', 'party', 'Nic']
  const layout = layoutCrossword(answers.map((answer, id) => ({ id, answer })))
  assert.equal(layout.words.length, answers.length)
  assertValid(layout)
  // every word after the first crosses something, i.e. nothing ended up on the leftover rows
  assert.ok(layout.words.every((w) => layout.words.some((o) => o !== w && o.across !== w.across)))
  const numbers = layout.words.map((w) => w.number)
  assert.equal(numbers[0], 1)
  assert.ok(numbers.every((n, i) => i === 0 || n === numbers[i - 1] || n === numbers[i - 1] + 1))
})

test('answers that share no letters still get placed, apart from each other', () => {
  const layout = layoutCrossword([{ answer: 'abc' }, { answer: 'xyz' }, { answer: 'q' }])
  assert.equal(layout.words.length, 2) // single letters are skipped
  assertValid(layout)
})

test('empty input gives an empty grid', () => {
  assert.deepEqual(layoutCrossword([]).words, [])
})
