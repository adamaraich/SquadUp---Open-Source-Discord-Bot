import test from 'node:test'
import assert from 'node:assert/strict'
import { card, command, createSquad, readSquad, change, queueEdit } from './squad.js'
const fresh = () => createSquad('Game', 2, 15, '1')
const reload = s => readSquad(card(s).embeds[0].toJSON())
test('command and card serialize', () => {
  assert.equal(command.toJSON().options.length, 3)
  const s = fresh()
  assert.deepEqual(reload(s), s)
  assert.equal(card(s).components[0].toJSON().components.length, 3)
})
test('full squads reopen on leave', () => {
  const s = fresh()
  assert.ok(change(s, 'join', '1'))
  assert.ok(change(s, 'leave', '1'))
  assert.equal(change(s, 'join', '2'), undefined)
  assert.ok(card(s).components[0].toJSON().components[0].disabled)
  assert.ok(change(s, 'join', '3'))
  change(s, 'leave', '2')
  assert.deepEqual(s.players, ['1'])
})
test('only host can close and closure persists', () => {
  const s = fresh()
  assert.ok(change(s, 'close', '2'))
  assert.equal(s.closed, false)
  change(s, 'close', '1')
  assert.ok(change(reload(s), 'join', '2'))
})
test('kickoff locks sign-ups', () => {
  const s = fresh()
  s.start = 1
  assert.ok(change(s, 'join', '2'))
  assert.equal(change(s, 'close', '1'), undefined)
})
test('racing joins cannot overbook the final spot', async () => {
  let stored = fresh()
  const join = id => queueEdit('post', async () => {
    const s = reload(stored)
    await new Promise(resolve => setTimeout(resolve, 5))
    const warning = change(s, 'join', id)
    if (!warning) stored = s
    return warning
  })
  const results = await Promise.all([join('2'), join('3')])
  assert.equal(results.filter(Boolean).length, 1)
  assert.deepEqual(stored.players, ['1','2'])
})
test('game text cannot add roster entries', () => {
  const s = createSquad('<@123> @everyone', 5, 2, '1')
  assert.deepEqual(reload(s).players, ['1'])
  assert.ok(!s.title.includes('@'))
})
