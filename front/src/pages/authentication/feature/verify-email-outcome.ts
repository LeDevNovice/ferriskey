export type VerifyEmailOutcome =
  | { kind: 'pending' }
  | { kind: 'redirect'; url: string }
  | { kind: 'required-action'; action: string }
  | { kind: 'verified' }

interface SignInResponse {
  status?: string
  url?: string | null
  required_actions?: readonly string[] | null
}

/**
 * Where to send the user once the sign-in chained after the verification has answered.
 *
 * The email is confirmed before that sign-in starts, so a refused sign-in is not a failed
 * verification: it ends on the verified page like a sign-in with nothing left to do.
 */
export function resolveVerifyEmailOutcome(
  response: SignInResponse | undefined,
  refused: boolean
): VerifyEmailOutcome {
  if (refused) return { kind: 'verified' }
  if (!response) return { kind: 'pending' }
  if (response.url) return { kind: 'redirect', url: response.url }
  const [action] = response.required_actions ?? []
  if (response.status === 'RequiresActions' && action) return { kind: 'required-action', action }
  return { kind: 'verified' }
}
