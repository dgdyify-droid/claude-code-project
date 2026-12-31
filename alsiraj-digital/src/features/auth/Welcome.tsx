import { useState } from 'react'
import seal from '../../assets/seal.png'
import { Emblem } from '../../components/Emblem'
import { AvaCredit, ThemeBtn } from '../../components/Shell'
import { Icon } from '../../components/Icon'
import { Btn } from '../../components/ui'
import { SWITCH_GROUPS } from '../../data/accounts'
import { signIn } from '../../store/actions'
import { Register } from './Register'
import type { Role } from '../../access/types'
import type { IconName } from '../../components/Icon'

const ROLE_ICON: Record<Role, IconName> = { student: 'UserRound', senior: 'GraduationCap', faculty: 'Presentation', executive: 'LockKeyhole', service: 'ShoppingBasket' }

export function Welcome() {
  const [mode, setMode] = useState<'start' | 'register'>('start')
  return (
    <div className="welcome">
      <div className="welcome-art" aria-hidden="true"><Emblem /></div>
      <header>
        <div className="row"><img src={seal} alt="شعار جامعة السراج الأهلية" width="64" height="64" /><b>جامعة السراج الأهلية</b></div>
        <ThemeBtn />
      </header>
      <div className="welcome-in">
        <section className="welcome-copy">
          <h1>منظومة جامعة السراج الرقمية</h1>
          <p>هويتك، أقساطك، طلباتك من شباك الحرم، وتنبيهات قسمك في تطبيق واحد. لكل حساب ما يخصه فقط.</p>
        </section>
        {mode === 'register' ? (
          <Register onBack={() => setMode('start')} />
        ) : (
          <section className="welcome-panel">
            <Btn icon="UserPlus" className="wide" onClick={() => setMode('register')}>إنشاء حساب طالب جديد</Btn>
            <p className="or"><span>أو عاين المنظومة بحساب تجريبي</span></p>
            <div className="demo">
              {SWITCH_GROUPS.map((g) => (
                <div key={g.role} className="demo-row">
                  <span className="ico"><Icon name={ROLE_ICON[g.role]} /></span>
                  <div><b>{g.label}</b><small>{g.note}</small></div>
                  <div className="chips">{g.options.map((o) => <button key={o.id} type="button" className="chip" onClick={() => signIn(o.id)}>{o.label}</button>)}</div>
                </div>
              ))}
            </div>
            <p className="muted">نموذج أولي. الأسماء والأرقام تجريبية، ولا تُرسل بياناتك إلى أي خادم.</p>
          </section>
        )}
      </div>
      <footer><AvaCredit /></footer>
    </div>
  )
}
