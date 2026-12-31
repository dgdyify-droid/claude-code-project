import { lazy, Suspense, useEffect, type ReactNode } from 'react'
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
import { AccountPage, AlumniCardPage, ClearancePage, IdPage, ReferralPage } from './features/account/Identity'
import { AuditPage } from './features/account/Audit'
import { AlertsPage, ComposePage, ExamsPage, SchedulePage } from './features/academics/Academics'
import { GrowthPage, PartnersPage } from './features/growth/Growth'

const TourPage = lazy(() => import('./features/tour/Tour'))

function Home() {
  const me = useMe()
  if (me.alumni) return <AlumniHome />
  if (me.role === 'faculty') return <FacultyHome />
  if (me.role === 'executive') return <ExecutiveHome />
  if (me.role === 'service') return <DeskHome />
  return <StudentHome />
}

export const SCREENS: Record<string, () => ReactNode> = {
  '/': () => <Home />,
  '/id': () => <IdPage />,
  '/tour': () => <Suspense fallback={<Page title="جولة الحرم"><Card><Empty icon="Building2" title="يُحمَّل نموذج الحرم" /></Card></Page>}><TourPage /></Suspense>,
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
  '/account': () => <AccountPage />,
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

export function App() {
  const theme = useTheme()
  const path = usePath()
  const me = useStore((s) => getMe(s))
  const onboarded = useStore((s) => !!me && s.onboarded[me.id])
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
        <Shell key={me!.id}>{r.kind === 'page' ? SCREENS[r.route.path]() : <Refused path={path} denied={r.kind === 'denied'} />}</Shell>
      )}
      <Toasts />
    </>
  )
}
