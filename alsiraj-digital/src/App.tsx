import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { resolveRoute } from './access/routes'
import { Shell, useTheme } from './components/Shell'
import { Toasts } from './components/Toasts'
import { Btn, Card, Empty, Page } from './components/ui'
import { navigate, usePath } from './lib/router'
import { getMe, useMe, useStore } from './store'
import { denyRoute } from './store/actions'
import { Welcome } from './features/auth/Welcome'
import { Onboarding } from './features/onboarding/Onboarding'
import { AlumniHome, StudentHome } from './features/home/StudentHome'
import { DeskHome, ExecutiveHome, FacultyHome } from './features/home/StaffHome'
import { ActivationPage, GradPhotoPage, InstallmentsPage } from './features/finance/Student'
import { CollectionsPage, ReceiptsPage } from './features/finance/Finance'
import { VaultPage } from './features/finance/Vault'
import { OrdersPage, Shop, StockPage } from './features/campus/Shop'
import { CareerPage, OpsPage, RatingsPage, TicketsPage } from './features/campus/Optional'
import { AlumniCardPage, ClearancePage, IdPage, ReferralPage } from './features/account/Identity'
import { SettingsPage } from './features/account/Settings'
import { AuditPage } from './features/account/Audit'
import { AlertsPage, ComposePage, ExamsPage, SchedulePage } from './features/academics/Academics'
import { GrowthPage, PartnersPage } from './features/growth/Growth'
import { OffersPage } from './features/growth/Offers'
import { DepartmentsPage, GuestHome } from './features/guest/Guest'
import { GroupPage } from './features/community/Group'
import { LostPage } from './features/community/Lost'
import { NotifyPage } from './features/community/Notify'
import { TourLoading } from './features/tour/Loading'

const TourPage = lazy(() => import('./features/tour/Tour'))

function Home() {
  const me = useMe()
  if (me.role === 'guest') return <GuestHome />
  if (me.alumni) return <AlumniHome />
  if (me.role === 'faculty') return <FacultyHome />
  if (me.role === 'executive') return <ExecutiveHome />
  if (me.role === 'service') return <DeskHome />
  return <StudentHome />
}

export const SCREENS: Record<string, () => ReactNode> = {
  '/': () => <Home />,
  '/id': () => <IdPage />,
  '/tour': () => <Suspense fallback={<div className="tour"><TourLoading /></div>}><TourPage /></Suspense>,
  '/departments': () => <DepartmentsPage />,
  '/group': () => <GroupPage />,
  '/notify': () => <NotifyPage />,
  '/offers': () => <OffersPage />,
  '/lost': () => <LostPage />,
  '/activation': () => <ActivationPage />,
  '/installments': () => <InstallmentsPage />,
  '/grad-photo': () => <GradPhotoPage />,
  '/alumni-card': () => <AlumniCardPage />,
  '/referral': () => <ReferralPage />,
  '/market': () => <Shop key="market" desk="market" />,
  '/library': () => <Shop key="library" desk="library" />,
  '/cafeteria': () => <Shop key="cafeteria" desk="cafeteria" />,
  '/orders': () => <OrdersPage />,
  '/stock': () => <StockPage />,
  '/receipts': () => <ReceiptsPage />,
  '/collections': () => <CollectionsPage />,
  '/vault': () => <VaultPage />,
  '/audit': () => <AuditPage />,
  '/alerts': () => <AlertsPage />,
  '/compose': () => <ComposePage />,
  '/schedule': () => <SchedulePage />,
  '/exams': () => <ExamsPage />,
  '/clearance': () => <ClearancePage />,
  '/career': () => <CareerPage />,
  '/ratings': () => <RatingsPage />,
  '/tickets': () => <TicketsPage />,
  '/partners': () => <PartnersPage />,
  '/ops': () => <OpsPage />,
  '/growth': () => <GrowthPage />,
  '/account': () => <SettingsPage />,
}

function Refused({ path, denied }: { path: string; denied: boolean }) {
  useEffect(() => denyRoute(path), [path])
  return (
    <Page title={denied ? 'الصفحة ليست ضمن حسابك' : 'لم نجد هذه الصفحة'}>
      <Card>
        <Empty icon={denied ? 'LockKeyhole' : 'Search'} title={denied ? 'هذه الصفحة مخصصة لدور أو مرحلة أخرى' : 'قد يكون الرابط قديمًا أو غير مكتمل'}>
          <Btn icon="House" onClick={() => navigate('/')}>العودة إلى الرئيسية</Btn>
        </Empty>
      </Card>
    </Page>
  )
}

/**
 * The glass page transition. A frosted pane covers the page, the content is exchanged behind it, then it clears.
 * Bars stay above the pane, so a tab answers the finger at once. Changing account skips the first half:
 * the old account's page is never drawn with the new account's rights.
 */
function useGlass(path: string, who: string) {
  const [cur, setCur] = useState({ path, who })
  const [phase, setPhase] = useState<'' | 'in' | 'out'>('')
  const swapped = cur.who !== who
  useEffect(() => {
    if (cur.path === path && !swapped) return
    if (swapped || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCur({ path, who }); setPhase('out'); return }
    setPhase('in')
    const t = setTimeout(() => { setCur({ path, who }); setPhase('out') }, 140)
    return () => clearTimeout(t)
  }, [path, who])
  useEffect(() => {
    if (phase !== 'out') return
    const t = setTimeout(() => setPhase(''), 480)
    return () => clearTimeout(t)
  }, [phase, cur])
  const shown = swapped ? path : cur.path
  const first = useRef(true)
  useLayoutEffect(() => { if (first.current) first.current = false; else window.scrollTo(0, 0) }, [shown, who])
  return { shown, veil: <div className={`veil ${phase}`} aria-hidden="true" /> }
}

export function App() {
  const theme = useTheme()
  const live = usePath()
  const me = useStore((s) => getMe(s))
  const onboarded = useStore((s) => !!me && s.onboarded[me.id])
  const { shown: path, veil } = useGlass(live, `${me?.id}:${onboarded}:${me?.alumni}`)
  // A host page may also set data-theme on the root, so the toggle follows what is on screen.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const seen = new MutationObserver(() => {
      const now = root.dataset.theme
      if (now === 'dark' || now === 'light') { if (now !== theme) useStore.setState({ theme: now }) }
      else root.dataset.theme = theme
    })
    seen.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => seen.disconnect()
  }, [theme])
  const r = resolveRoute(path, me, onboarded)
  return (
    <>
      {r.kind === 'guest' ? <Welcome /> : r.kind === 'onboarding' ? <Onboarding key={me!.id} /> : (
        <Shell key={me!.id}><Fragment key={path}>{r.kind === 'page' ? SCREENS[r.route.path]() : <Refused path={path} denied={r.kind === 'denied'} />}</Fragment></Shell>
      )}
      {veil}
      <Toasts />
    </>
  )
}
