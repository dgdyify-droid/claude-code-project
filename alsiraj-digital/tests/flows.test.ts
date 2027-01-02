import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../src/store'
import { auditIntact, seed } from '../src/store/state'
import * as act from '../src/store/actions'
import { postReaches } from '../src/data/community'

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
    act.register({ name: 'طالب جديد هنا', phone: '07705550100', dept: 'المحاسبة', stage: 1, shift: 'صباحي', code })
    const id = st().sessionId!
    expect(st().onboarded[id]).toBe(false)
    expect(st().installments[id].reduce((a, i) => a + i.amount, 0)).toBe(2_500_000 * 0.96)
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

describe('department group', () => {
  it('reaches the department only and tells its students', () => {
    as('fc')
    expect(act.addPost({ kind: 'announce', body: 'المحاضرة في القاعة الكبرى', stage: 1 })).toBe(true)
    const post = st().posts.at(-1)!
    expect(postReaches(post, st().accounts.s1)).toBe(true)
    expect([postReaches(post, st().accounts.g4), postReaches(post, st().accounts.s2)]).toEqual([false, false])
    expect(st().inbox.filter((n) => n.to === '/group').map((n) => n.accountId)).toContain('s1')
    expect(st().inbox.some((n) => n.to === '/group' && n.accountId === 's2')).toBe(false)
  })
  it('refuses a post from a student and toggles one reaction each', () => {
    as('s1'); const n = st().posts.length
    expect(act.addPost({ kind: 'announce', body: 'x' })).toBe(false)
    expect(st().posts).toHaveLength(n)
    act.reactPost('g3', 'f-ok'); act.reactPost('g3', 'f-love')
    expect(st().posts.find((p) => p.id === 'g3')!.reacts).toEqual({ s1: 'f-love' })
    act.reactPost('g3', 'f-love')
    expect(st().posts.find((p) => p.id === 'g3')!.reacts).toEqual({})
  })
})

describe('lost and found', () => {
  it('returns an item only after its finder confirms the mark', () => {
    as('s2'); const it1 = act.reportItem({ type: 'found', title: 'محفظة سوداء', cat: 'bag', place: 'المكتبة', note: '' })!
    act.claimItem(it1.id, 'علامتي')
    expect(st().lost[0].status).toBe('open')
    as('s3'); act.claimItem(it1.id, 'خياطة حمراء من الداخل')
    expect(st().lost[0].status).toBe('claimed')
    expect(st().inbox[0]).toMatchObject({ accountId: 's2', to: '/lost' })
    act.settleItem(it1.id, true)
    expect(st().lost[0].status).toBe('claimed')
    as('s2'); act.settleItem(it1.id, false)
    expect(st().lost[0]).toMatchObject({ status: 'open', claim: undefined })
  })
})

describe('notice to one student', () => {
  it('reaches that student alone and reports when it was shown and confirmed', () => {
    const to = { id: 's2', name: 'زينب', dept: 'x', stage: 2 as const, uid: 'u' }
    as('fc'); expect(act.sendDirect(to, { kind: 'urgent', title: 'ت', body: 'ن' })).toBe(false)
    as('ex'); expect(act.sendDirect(to, { kind: 'urgent', title: 'ت', body: 'ن' })).toBe(true)
    const id = st().direct[0].id
    expect(st().inbox.filter((n) => n.directId === id).map((n) => n.accountId)).toEqual(['s2'])
    as('s1'); act.directShown(id); act.ackDirect(id)
    expect(st().direct[0].ackAt).toBeUndefined()
    as('s2'); act.directShown(id); act.ackDirect(id)
    expect(st().direct[0].shownAt && st().direct[0].ackAt).toBeTruthy()
    expect(st().inbox.find((n) => n.directId === id)!.read).toBe(true)
  })
})

describe('offers and instructions', () => {
  it('lets the administration alone add an ad, and a student save it', () => {
    const ad = { sponsorId: 'sp1', title: 'حقيبة', line: '', price: 10, image: 'watch', place: 'home' as const }
    as('s1'); expect(act.addOffer(ad)).toBe(false)
    as('ex'); expect(act.addOffer(ad)).toBe(true)
    const id = st().offers[0].id
    as('s1'); act.saveOffer(id)
    expect(st().savedOffers).toContain(`s1:${id}`)
    act.saveOffer(id)
    expect(st().savedOffers).not.toContain(`s1:${id}`)
  })
  it('starts with one sample ad that a student can hide for good', () => {
    expect(seed().offers).toHaveLength(1)
    const id = st().offers[0].id
    as('fc'); act.hideOffer(id)
    expect(st().hiddenOffers).toEqual([])
    as('s1'); act.hideOffer(id)
    expect(st().hiddenOffers).toEqual([`s1:${id}`])
  })
  it('finds an account by phone or university number, never the visitor', () => {
    expect(act.findAccount(' sj25-20288 ')?.id).toBe('s2')
    expect(act.findAccount('٠٧٨٠٥٥٥٠١٢٨')?.id).toBe('s2')
    for (const x of ['', 'guest', '0770']) expect(act.findAccount(x)).toBeUndefined()
  })
  it('skips every instruction with one press, and brings them back on request', () => {
    as('s1'); useStore.setState({ guided: [], onboarded: { s1: false } })
    act.finishOnboarding(true)
    expect(st().onboarded.s1).toBe(true)
    expect(st().guided).toContain('*')
    act.replayGuide()
    expect(st().guided).toEqual([])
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
