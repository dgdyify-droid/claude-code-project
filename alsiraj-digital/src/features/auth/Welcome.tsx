import { useState } from 'react'
import seal from '../../assets/seal.png'
import { AvaCredit, ThemeBtn } from '../../components/Shell'
import { Art } from '../../components/Art'
import { Icon, type IconName } from '../../components/Icon'
import { Btn, Sheet } from '../../components/ui'
import { SWITCH_GROUPS } from '../../data/accounts'
import { signIn } from '../../store/actions'
import { Register } from './Register'
import type { Role } from '../../access/types'

const ROLE_ICON: Record<Role, IconName> = { guest: 'Eye', student: 'UserRound', senior: 'GraduationCap', faculty: 'Presentation', executive: 'LockKeyhole', service: 'ShoppingBasket' }

export function Welcome() {
  const [mode, setMode] = useState<'start' | 'register'>('start')
  const [demo, setDemo] = useState(false)
  return (
    <div className="welcome">
      <div className="amb" aria-hidden="true"><i /><i /><i /><i /></div>
      <header>
        <div className="row"><img src={seal} alt="شعار جامعة السراج الأهلية" width="46" height="46" /><b>جامعة السراج الأهلية</b></div>
        <ThemeBtn />
      </header>
      <div className="welcome-in">
        {mode === 'start' && (
          <section className="welcome-copy">
            <Art id="siraj" size={300} className="bob" />
            <h1>منظومة جامعة السراج الرقمية</h1>
            <p>هويتك وأقساطك وقروب قسمك وطلباتك من الحرم، في تطبيق واحد.</p>
          </section>
        )}
        {mode === 'register' ? (
          <Register onBack={() => setMode('start')} />
        ) : (
          <section className="welcome-panel">
            <Btn icon="UserPlus" className="wide" onClick={() => setMode('register')}>إنشاء حساب طالب</Btn>
            <Btn icon="Eye" kind="gold" className="wide" onClick={() => signIn('gu')}>الدخول كزائر</Btn>
            <Btn icon="UsersRound" kind="soft" className="wide" onClick={() => setDemo(true)} aria-haspopup="dialog">تجربة حساب جاهز</Btn>
            <p className="muted">نموذج أولي. الأسماء والأرقام تجريبية، ولا تُرسل بياناتك إلى أي خادم.</p>
          </section>
        )}
      </div>
      <footer><AvaCredit /></footer>
      {demo && (
        <Sheet title="اختر حسابًا تجريبيًا" onClose={() => setDemo(false)}>
          <div className="demo">
            {SWITCH_GROUPS.filter((g) => g.role !== 'guest').map((g) => (
              <div key={g.role} className="demo-row">
                <span className="ico"><Icon name={ROLE_ICON[g.role]} /></span>
                <div><b>{g.label}</b><small>{g.note}</small></div>
                <div className="chips">{g.options.map((o) => <button key={o.id} type="button" className="chip" onClick={() => signIn(o.id)}>{o.label}</button>)}</div>
              </div>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
