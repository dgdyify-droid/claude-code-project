import { useState, type FormEvent, type ReactNode } from 'react'
import seal from '../../assets/seal.png'
import { AvaCredit, ThemeBtn } from '../../components/Shell'
import { Siraj } from '../../components/Siraj'
import { Btn, IconBtn, Pill, Sheet } from '../../components/ui'
import { SWITCH_GROUPS } from '../../data/accounts'
import { findAccount, signIn } from '../../store/actions'
import { Register } from './Register'

function DemoSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="الوضع التجريبي لغرض العرض" onClose={onClose}>
      <p className="sheet-note">اختر دورًا لتشاهد التطبيق كما يراه صاحبه. الأسماء والأرقام هنا غير حقيقية.</p>
      <div className="demo">
        {SWITCH_GROUPS.filter((g) => g.role !== 'guest').map((g) => (
          <div key={g.role} className="demo-row">
            <div><b>{g.label}</b><small>{g.note}</small></div>
            <div className="chips">{g.options.map((o) => <button key={o.id} type="button" className="chip" onClick={() => signIn(o.id)}>{o.label}</button>)}</div>
          </div>
        ))}
      </div>
    </Sheet>
  )
}

const Or = ({ children }: { children: ReactNode }) => <div className="or"><span>{children}</span></div>

function Start({ go, demo }: { go: (m: Mode) => void; demo: () => void }) {
  return (
    <section className="entry" aria-labelledby="hi">
      <div>
        <Siraj pose="peek" className="peek" />
        <div className="dome">
          <h1 id="hi">منظومة جامعة السراج</h1>
          <p className="lead">هويتك ومحاضراتك وطلباتك في مكان واحد.</p>
          <Btn go className="wide" onClick={() => go('register')}>إنشاء حساب</Btn>
          <Btn kind="soft" className="wide" onClick={() => go('login')}>تسجيل الدخول</Btn>
          <Or>أو</Or>
          <button type="button" className="text-btn guest" onClick={() => signIn('gu')}>الدخول كزائر</button>
        </div>
      </div>
      <button type="button" className="text-btn demo-link" aria-haspopup="dialog" onClick={demo}>الوضع التجريبي لغرض العرض</button>
    </section>
  )
}

function Login({ go, demo }: { go: (m: Mode) => void; demo: () => void }) {
  const [id, setId] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState<{ id?: string; pass?: string }>({})
  const [forgot, setForgot] = useState(false)
  const send = (e: FormEvent) => {
    e.preventDefault()
    const a = findAccount(id)
    const x = { id: a ? undefined : id.trim() ? 'لا حساب بهذا الرقم. للتجربة اكتب SJ25-20288.' : 'اكتب رقمك الجامعي أو رقم هاتفك.', pass: pass.length < 4 ? 'كلمة المرور 4 أحرف على الأقل.' : undefined }
    setErr(x)
    if (a && !x.pass) signIn(a.id)
  }
  return (
    <form className="entry" onSubmit={send} noValidate>
      <div className="glass-tile"><img src={seal} alt="شعار جامعة السراج الأهلية" width="82" height="82" /></div>
      <h1>أهلًا بعودتك</h1>
      <p className="sub">سجّل الدخول إلى حسابك</p>
      <Pill icon="UserRound" label="الرقم الجامعي أو الهاتف" value={id} error={err.id} onChange={(e) => { setId(e.target.value); setErr({ ...err, id: undefined }) }} />
      <Pill icon="LockKeyhole" label="كلمة المرور" secret value={pass} error={err.pass} onChange={(e) => { setPass(e.target.value); setErr({ ...err, pass: undefined }) }} />
      <button type="button" className="text-btn forgot" aria-expanded={forgot} onClick={() => setForgot(!forgot)}>نسيت كلمة المرور؟</button>
      {forgot && <p className="note">راجع شعبة التسجيل بهويتك لإعادة تعيينها. في هذه النسخة تكفي أي كلمة من 4 أحرف.</p>}
      <Btn go type="submit" className="wide">تسجيل الدخول</Btn>
      <Or>أو</Or>
      <Btn kind="soft" className="wide" onClick={demo}>الوضع التجريبي لغرض العرض</Btn>
      <p className="note">نسخة عرض، لا تكتب كلمة مرور حقيقية.</p>
      <p className="swap">ليس لديك حساب؟ <button type="button" className="text-btn" onClick={() => go('register')}>إنشاء حساب</button></p>
    </form>
  )
}

type Mode = 'start' | 'login' | 'register'
export function Welcome() {
  const [mode, setMode] = useState<Mode>('start')
  const [demo, setDemo] = useState(false)
  const to = (m: Mode) => { setMode(m); scrollTo(0, 0) }
  return (
    <div className={`welcome w-${mode}`}>
      <div className="discs" aria-hidden="true"><i /><i /><i /><i /></div>
      <header>
        {mode === 'start' ? <img src={seal} alt="شعار جامعة السراج الأهلية" width="48" height="48" /> : mode === 'login' ? <IconBtn icon="ArrowRight" label="رجوع" onClick={() => to('start')} /> : <b>إنشاء حساب</b>}
        <ThemeBtn />
      </header>
      <div className="welcome-in" key={mode}>
        {mode === 'start' ? <Start go={to} demo={() => setDemo(true)} /> : mode === 'login' ? <Login go={to} demo={() => setDemo(true)} /> : <Register onBack={() => to('start')} onLogin={() => to('login')} />}
      </div>
      <footer><AvaCredit /></footer>
      {demo && <DemoSheet onClose={() => setDemo(false)} />}
    </div>
  )
}
