import test from 'node:test'
import assert from 'node:assert/strict'

import { resolveVerifyEmailOutcome } from './verify-email-outcome.ts'

test('the page waits while the sign-in has not answered', () => {
  assert.deepEqual(resolveVerifyEmailOutcome(undefined, false), { kind: 'pending' })
})

test('a refused sign-in still ends on the verified page', () => {
  assert.deepEqual(resolveVerifyEmailOutcome(undefined, true), { kind: 'verified' })
})

test('a resumed sign-in follows its redirect url', () => {
  assert.deepEqual(
    resolveVerifyEmailOutcome({ status: 'Success', url: 'https://rp/cb?code=1' }, false),
    { kind: 'redirect', url: 'https://rp/cb?code=1' }
  )
})

test('a sign-in with a pending action opens the first one', () => {
  assert.deepEqual(
    resolveVerifyEmailOutcome(
      { status: 'RequiresActions', required_actions: ['configure_otp', 'update_password'] },
      false
    ),
    { kind: 'required-action', action: 'configure_otp' }
  )
})

test('a sign-in with nothing left to do ends on the verified page', () => {
  assert.deepEqual(
    resolveVerifyEmailOutcome({ status: 'RequiresActions', required_actions: [] }, false),
    { kind: 'verified' }
  )
  assert.deepEqual(resolveVerifyEmailOutcome({ status: 'Failed' }, false), { kind: 'verified' })
})
