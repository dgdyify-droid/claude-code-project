import { describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS } from '../src/data/accounts'
import { resolveRoute, ROUTES, routesFor, tabsFor } from '../src/access/routes'
import { can, referralRate } from '../src/access/permissions'

const by = (id: string) => DEMO_ACCOUNTS.find((a) => a.id === id)!
const paths = (id: string) => routesFor(by(id)).map((r) => r.path)
const staffOnly = ['/receipts', '/collections', '/vault', '/audit', '/ops', '/growth']

describe('role isolation', () => {
  it('hides the vault from everyone but executive and finance, and never admits it exists', () => {
    for (const a of DEMO_ACCOUNTS) {
      const r = resolveRoute('/vault', a, true)
      expect(r.kind, a.id).toBe(a.role === 'executive' ? 'page' : 'missing')
      if (a.role !== 'executive') expect(r).toEqual(resolveRoute('/no-such-page', a, true))
    }
  })
  it('keeps finance and governance pages away from students, faculty and desks', () => {
    for (const a of DEMO_ACCOUNTS.filter((x) => x.role !== 'executive')) expect(paths(a.id).filter((p) => staffOnly.includes(p)), a.id).toEqual([])
  })
  it('shows graduation photo and clearance to the final stage only', () => {
    for (const a of DEMO_ACCOUNTS) for (const p of ['/grad-photo', '/clearance']) expect(paths(a.id).includes(p), `${a.id} ${p}`).toBe(a.id === 'g4')
  })
  it('shows the alumni card to final stage and alumni only', () => {
    expect(DEMO_ACCOUNTS.filter((a) => paths(a.id).includes('/alumni-card')).map((a) => a.id)).toEqual(['g4', 'al'])
  })
  it('opens the career portal from stage 3 and referral from stage 2', () => {
    expect(['s1', 's2', 's3', 'g4', 'al', 'fc'].filter((i) => paths(i).includes('/career'))).toEqual(['s3', 'g4', 'al'])
    expect(['s1', 's2', 's3', 'g4', 'al', 'fc'].filter((i) => paths(i).includes('/referral'))).toEqual(['s2', 's3', 'g4', 'al'])
  })
  it('forces login, then onboarding, before any page', () => {
    expect(resolveRoute('/market', null, false).kind).toBe('guest')
    expect(resolveRoute('/market', by('s1'), false).kind).toBe('onboarding')
  })
  it('only offers shortcuts the account can open', () => {
    for (const a of DEMO_ACCOUNTS) for (const t of tabsFor(a)) expect(paths(a.id), `${a.id} ${t.path}`).toContain(t.path)
  })
  it('has unique paths', () => expect(new Set(ROUTES.map((r) => r.path)).size).toBe(ROUTES.length))
})

describe('visitor and campus', () => {
  it('shows a visitor the campus, the departments and the university features only', () => {
    expect(paths('gu')).toEqual(['/', '/tour', '/departments'])
    expect(resolveRoute('/market', by('gu'), true).kind).toBe('denied')
  })
  it('opens the campus to enrolled students and visitors only', () => {
    expect(DEMO_ACCOUNTS.filter((a) => paths(a.id).includes('/tour')).map((a) => a.id)).toEqual(['s1', 's2', 's3', 'g4', 'gu'])
  })
  it('lets only lecturers post, only students react and only the administration notify one student', () => {
    const who = (p: Parameters<typeof can>[1]) => DEMO_ACCOUNTS.filter((a) => can(a, p)).map((a) => a.id)
    expect(who('group.post')).toEqual(['fc'])
    expect(who('group.react')).toEqual(['s1', 's2', 's3', 'g4'])
    expect(who('direct.send')).toEqual(['ex', 'fi'])
    expect(who('offer.view')).toEqual(['s1', 's2', 's3', 'g4'])
  })
})

describe('separation of duties', () => {
  it('gives each signature to one unit', () => {
    expect([can(by('fi'), 'vault.sign.finance'), can(by('fi'), 'vault.sign.executive')]).toEqual([true, false])
    expect([can(by('ex'), 'vault.sign.finance'), can(by('ex'), 'vault.sign.executive')]).toEqual([false, true])
  })
  it('sets referral tiers', () => expect(['s1', 's2', 's3', 'g4', 'al', 'fc'].map((i) => referralRate(by(i)))).toEqual([0, 2, 4, 4, 5, 0]))
})
