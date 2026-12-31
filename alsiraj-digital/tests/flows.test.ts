import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../src/store'
import { auditIntact, seed } from '../src/store/state'
import * as act from '../src/store/actions'

const as = (id: string) => useStore.setState({ sessionId: id })
const st = () => useStore.getState()
beforeEach(() => { vi.useFakeTimers(); useStore.setState(seed()) })

describe('vault', () => {
  it('moves money only after two different accounts sign', () => {
    const before = act.vaultTotals(st())
    expect(before.collected).toBe(204 * 30_000)
    as('fi')
    expect(act.requestRelease({ title: 'طباعة إضافية', beneficiary: 'مطبعة', kind: 'طباعة', amount: 500_000, invoice: 'X1' })).toBe(true)
    const id = st().releases[0].id
    act.signRelease(id)
    act.signRelease(id)
    expect(act.vaultTotals(st()).balance).toBe(before.balance)
    as('ex')
    act.signRelease(id)
    expect(act.vaultTotals(st()).balance).toBe(before.balance - 500_000)
  })
  it('refuses a request above what is free, counting pending requests', () => {
    as('fi')
    const { free, balance } = act.vaultTotals(st())
    expect(free).toBeLessThan(balance)
    expect(act.requestRelease({ title: 'كبير', beneficiary: 'x', kind: 'طباعة', amount: free + 1, invoice: 'X' })).toBe(false)
  })
  it('refuses and logs a student who calls it directly', () => {
    as('s1')
    act.signRelease('v3')
    expect(st().releases.find((r) => r.id === 'v3')!.executive).toBeUndefined()
    expect(st().audit[0]).toMatchObject({ ok: false, actorId: 's1' })
  })
})

describe('receipts', () => {
  it('activates an account only when finance matches the receipt', () => {
    as('s1')
    expect(act.submitActivation('118300')).toBe(true)
    expect(st().activation.s1.status).toBe('review')
    const id = st().receipts[0].id
    as('ex'); act.resolveReceipt(id, true)
    expect(st().activation.s1.status).toBe('review')
    as('fi'); act.resolveReceipt(id, true)
    expect(st().activation.s1.status).toBe('active')
  })
  it('rejects a reused receipt number', () => {
    as('s1')
    expect(act.submitActivation('118204')).toBe(false)
  })
  it('adds a confirmed photo fee to the vault', () => {
    const n = act.vaultTotals(st()).payers
    as('g4'); act.submitPhotoFee('118400')
    as('fi'); act.resolveReceipt(st().receipts[0].id, true)
    expect(act.vaultTotals(st()).payers).toBe(n + 1)
    expect(st().photo.g4.status).toBe('paid')
  })
})

describe('orders', () => {
  it('runs cart to cash pickup and notifies when the bag is ready', () => {
    as('s2')
    act.setQty('m-water', 2)
    const o = act.placeOrder('market', 'زينب', 'الآن', '')!
    expect(o.total).toBe(500)
    as('lb'); act.advanceOrder(o.id)
    expect(st().orders[0].status).toBe(0)
    as('mk'); act.advanceOrder(o.id); act.advanceOrder(o.id)
    expect(st().inbox[0]).toMatchObject({ accountId: 's2', to: '/orders' })
    act.advanceOrder(o.id); act.advanceOrder(o.id)
    expect(st().orders[0].status).toBe(3)
  })
  it('drops items that ran out', () => {
    as('s2'); act.setQty('m-calc', 1)
    expect(act.placeOrder('market', 'زينب', 'الآن', '')).toBeNull()
  })
})

describe('growth and graduation', () => {
  it('applies a referral code to a new student and credits its owner', () => {
    const code = st().referrals.s3.code
    act.register({ name: 'طالب جديد هنا', phone: '07705550100', dept: 'القانون', stage: 1, shift: 'صباحي', code })
    const id = st().sessionId!
    expect(st().onboarded[id]).toBe(false)
    expect(st().installments[id].reduce((a, i) => a + i.amount, 0)).toBe(3_000_000 * 0.96)
    expect(st().referrals.s3.uses).toHaveLength(2)
  })
  it('issues the alumni card and 5% code only when clearance is complete', () => {
    as('g4'); act.graduate()
    expect(st().accounts.g4.alumni).toBeUndefined()
    act.requestClearance('finance')
    expect(st().clearance.g4.finance).toBe('open')
    as('fi'); act.recordInstallment('g4', 4)
    as('g4')
    for (const k of ['finance', 'docs', 'head'] as const) act.requestClearance(k)
    vi.runAllTimers()
    act.graduate()
    expect(st().accounts.g4.alumni).toBe(true)
    expect(st().referrals.g4.code).toMatch(/^SJ5-/)
  })
})

describe('audit chain', () => {
  it('detects an edited entry', () => {
    as('s1'); act.gateScan()
    expect(auditIntact(st().audit)).toBe(true)
    const log = st().audit.map((e, i) => (i === 2 ? { ...e, detail: 'تعديل' } : e))
    expect(auditIntact(log)).toBe(false)
  })
  it('never records a rating', () => {
    as('s1'); const n = st().audit.length
    act.submitRating('hvac', 2)
    expect(st().audit).toHaveLength(n)
  })
})
