import test from 'node:test'
import assert from 'node:assert/strict'

import { mouseButtonToKeyStruct } from './keybindEvents.ts'

test('browser mouse buttons become keybind key structs', () => {
  const expected = [
    { name: 'Mouse 1', code: 'Mouse0' },
    { name: 'Mouse 2', code: 'Mouse1' },
    { name: 'Mouse 3', code: 'Mouse2' },
    { name: 'Mouse 4', code: 'Mouse3' },
    { name: 'Mouse 5', code: 'Mouse4' },
  ]

  for (const [button, keyStruct] of expected.entries()) {
    assert.deepEqual(mouseButtonToKeyStruct(button), keyStruct)
  }
})

test('unsupported mouse buttons are ignored', () => {
  assert.equal(mouseButtonToKeyStruct(-1), undefined)
  assert.equal(mouseButtonToKeyStruct(5), undefined)
})
