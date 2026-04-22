import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppWindow from '../components/ui/AppWindow'
import ArkoLogo from '../components/ui/ArkoLogo'
import styles from './LoginPage.module.css'

/* ───────────────────────────────────────────────────────────
   HELPERS
─────────────────────────────────────────────────────────── */
const passwordStrength = (p = '') => {
  let s = 0
  if (p.length >= 8)              s++
  if (p.length >= 12)             s++
  if (/[A-Z]/.test(p))            s++
  if (/[0-9]/.test(p))            s++
  if (/[^A-Za-z0-9]/.test(p))     s++
  return s // 0..5
}
const strengthLabel = (s) => ['—', 'muito fraca', 'fraca', 'ok', 'forte', 'sólida'][s]

/* ───────────────────────────────────────────────────────────
   BOOT SEQUENCE — overlay BIOS na primeira carga
─────────────────────────────────────────────────────────── */
const BOOT_LINES = [
  { delay: 0,    text: 'ARKO BIOS v2.0 · copyright (c) 2025 ARKO INC.' },
  { delay: 120,  text: '' },
  { delay: 200,  text: 'checking memory .............................. 2048K OK' },
  { delay: 340,  text: 'detecting network interface ................... OK' },
  { delay: 480,  text: 'loading kernel /boot/arko_core_v2.0 ........... OK' },
  { delay: 640,  text: 'establishing quantum handshake ................ OK' },
  { delay: 780,  text: 'mounting /user ................................ OK' },
  { delay: 900,  text: '' },
  { delay: 980,  text: '> welcome to arko. the spark between us.' },
]

const BootSequence = ({ onDone }) => {
  const [visibleLines, setVisibleLines] = useState(0)
  const [fadingOut, setFadingOut] = useState(false)
  const [cursorOn, setCursorOn] = useState(true)

  useEffect(() => {
    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => setVisibleLines(n => Math.max(n, i + 1)), line.delay)
    })
    // após a última linha, aguarda, faz fade e termina
    setTimeout(() => setFadingOut(true), 1350)
    setTimeout(() => onDone?.(), 1850)
  }, [onDone])

  useEffect(() => {
    const id = setInterval(() => setCursorOn(c => !c), 450)
    return () => clearInterval(id)
  }, [])

  return (
    <div className={`${styles.boot} ${fadingOut ? styles.bootFade : ''}`}>
      <div className={styles.bootScanlines} aria-hidden="true" />
      <div className={styles.bootInner}>
        {BOOT_LINES.slice(0, visibleLines).map((l, i) => (
          <div key={i} className={styles.bootLine}>
            {l.text || '\u00A0'}
          </div>
        ))}
        <div className={styles.bootLine}>
          <span className={styles.bootCaret}>{cursorOn ? '▮' : '\u00A0'}</span>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────────────────────────────────────────
   SPARK EFFECT — raio que cruza do logo até o botão submit
─────────────────────────────────────────────────────────── */
const SparkEffect = ({ active }) => {
  if (!active) return null
  return (
    <div className={styles.sparkOverlay} aria-hidden="true">
      {/* linha principal que dispara */}
      <div className={styles.sparkLine} />
      {/* cabeça brilhante do raio */}
      <div className={styles.sparkHead} />
      {/* flash final no ponto de chegada */}
      <div className={styles.sparkFlash} />
    </div>
  )
}

/* ───────────────────────────────────────────────────────────
   PIXEL BIT — mascote companion
─────────────────────────────────────────────────────────── */
const PixelBit = ({ mood = 'hi' }) => {
  const bubbles = {
    hi:    'oi, dev!',
    email: 'vê o @ aí...',
    pass:  'tá seguro?',
    err:   'xii, erro :/',
    ok:    'bora!'
  }
  return (
    <div className={styles.companion} aria-hidden="true">
      <div className={styles.bitBubble}>
        {bubbles[mood] || bubbles.hi}
        <span className={styles.bitBubbleTail} />
      </div>
      <svg
        width="56" height="56" viewBox="0 0 13 13"
        style={{ imageRendering: 'pixelated', display: 'block' }}
      >
        <rect x="2"  y="2"  width="9" height="9" fill="#d0ff41" />
        <rect x="1"  y="3"  width="1" height="7" fill="#d0ff41" />
        <rect x="11" y="3"  width="1" height="7" fill="#d0ff41" />
        <rect x="3"  y="1"  width="7" height="1" fill="#d0ff41" />
        <rect x="3"  y="11" width="7" height="1" fill="#d0ff41" />
        <g className={styles.bitEyes}>
          <rect x="4" y="5" width="1" height="2" fill="#06060f" />
          <rect x="8" y="5" width="1" height="2" fill="#06060f" />
        </g>
        <rect x="5" y="8" width="3" height="1" fill="#06060f" />
        <rect x="4" y="7" width="1" height="1" fill="#06060f" />
        <rect x="8" y="7" width="1" height="1" fill="#06060f" />
      </svg>
    </div>
  )
}

/* ───────────────────────────────────────────────────────────
   PAINEL ESQUERDO  (recebe email/password para reagir)
─────────────────────────────────────────────────────────── */
const LeftPanel = ({ email, password, msg }) => {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('pt-BR', { hour12: false })
  )
  useEffect(() => {
    const id = setInterval(() =>
      setClock(new Date().toLocaleTimeString('pt-BR', { hour12: false })), 1000
    )
    return () => clearInterval(id)
  }, [])

  const baseLines = [
    { tag: 'SYS',  txt: 'initialising arko_core_v2.0...', status: 'OK' },
    { tag: 'ENC',  txt: 'quantum_handshake',              status: 'OK' },
    { tag: 'SRV',  txt: 'online_session_secured',         status: 'OK' },
  ]
  let lastLine = { tag: 'ARKO', txt: 'aguardando_credenciais_v3.2', status: '...' }

  if (msg?.text) {
    if (msg.ok && msg.text.includes('conectando'))
      lastLine = { tag: 'AUTH', txt: 'handshake_em_progresso', status: '...' }
    else if (msg.ok && msg.text.includes('autenticado'))
      lastLine = { tag: 'AUTH', txt: 'credenciais_validadas → /setup', status: 'OK' }
    else if (!msg.ok)
      lastLine = { tag: 'ERR!', txt: 'credenciais_inválidas', status: 'FAIL' }
  } else if (password.length > 2) {
    lastLine = { tag: 'AUTH', txt: 'checking_credentials :: ████████', status: '...' }
  } else if (email.length > 3 && email.includes('@')) {
    const safe = email.length > 22 ? email.slice(0, 19) + '...' : email
    lastLine = { tag: 'AUTH', txt: `validating_email :: ${safe}`, status: '...' }
  } else if (email.length > 0) {
    lastLine = { tag: 'AUTH', txt: 'parsing_input...', status: '...' }
  }

  const lines = [...baseLines, lastLine]
  const mood = msg?.text && !msg.ok ? 'err'
             : msg?.text && msg.ok  ? 'ok'
             : password.length > 0   ? 'pass'
             : email.length > 0      ? 'email'
             : 'hi'

  return (
    <div className={styles.left}>
      <div className={styles.scanlines} aria-hidden="true" />

      <div className={styles.leftTop}>
        <div className={styles.topBadges}>
          <span className={styles.badge}><span className={styles.badgeDot} />ENCRYPTED</span>
          <span className={styles.badge}><span className={styles.badgeDot} />ONLINE</span>
          <span className={styles.badge}><span className={styles.badgeDot} />SECURE</span>
        </div>
        <span className={styles.topVersion}>
          ARKO v1.0 · BUILD 042025 · <span className={styles.clock}>{clock}</span>
        </span>
      </div>

      <div className={styles.leftDividerH} />

      <div className={styles.leftCenter}>
        <div className={styles.logoWrap}>
          <div className={styles.logoGlow} />
          <div className={styles.logoBox}>
            <ArkoLogo size={220} color="#d0ff41" bgColor="#060610" />
          </div>
        </div>
        <span className={styles.wordmark}>ARKO</span>
        <div className={styles.taglineDivider} />
        <p className={styles.tagline}>THE SPARK<br />BETWEEN US</p>
        <p className={styles.subTagline}><em>where friendships compile.</em></p>
      </div>

      <PixelBit mood={mood} />

      <div className={styles.leftDividerH} />

      <div className={styles.leftBottom}>
        <div className={styles.terminal}>
          {lines.map((l, i) => (
            <div key={i} className={styles.termLine}>
              <span className={styles.tKey}>{l.tag}</span>
              <span className={styles.tSep}>&gt;</span>
              <span className={styles.tTxt}>{l.txt}</span>
              <span
                className={
                  l.status === 'OK'   ? styles.tOk   :
                  l.status === 'FAIL' ? styles.tFail :
                                        styles.tWait
                }
              >
                {l.status}
              </span>
            </div>
          ))}
          <div className={styles.termPrompt}>
            <span className={styles.tSep}>$</span>
            <span className={styles.cursor}>▮</span>
          </div>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <span className={styles.statVal}>99.0%</span>
            <span className={styles.statLbl}>UPTIME</span>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.stat}>
            <span className={styles.statVal}>E2E</span>
            <span className={styles.statLbl}>CIFRADO</span>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.stat}>
            <span className={styles.statVal}>&lt;12ms</span>
            <span className={styles.statLbl}>LATÊNCIA</span>
          </div>
        </div>
      </div>

      <div className={styles.signal}>
        {[5, 8, 12, 16, 20].map((h, i) => (
          <div key={i} className={styles.sigBar}
            style={{ height: h, opacity: i < 4 ? 0.4 + i * 0.15 : 0.15 }} />
        ))}
      </div>
    </div>
  )
}

/* ───────────────────────────────────────────────────────────
   SOCIAL BUTTON
─────────────────────────────────────────────────────────── */
const SocialBtn = ({ kind, label }) => {
  const ICONS = {
    google: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 10v4h6c-.3 1.7-2 5-6 5-3.6 0-6.5-3-6.5-6.5S8.4 6 12 6c2 0 3.4.8 4.2 1.5l2.9-2.8C17.3 3 14.9 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.4-.2-2H12z" />
      </svg>
    ),
    discord: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 4.4A19 19 0 0 0 15.5 3l-.2.4a17 17 0 0 0-6.7 0L8.5 3A19 19 0 0 0 4 4.4C1.3 8.3.5 12 .8 15.7A19 19 0 0 0 6.6 19l.5-.8a13 13 0 0 1-2-1l.5-.4a13 13 0 0 0 12.8 0l.5.4a13 13 0 0 1-2 1l.5.8a19 19 0 0 0 5.8-3.3c.4-4.3-.6-8-3.7-11.3zM8.5 14c-1.2 0-2.2-1.1-2.2-2.5S7.3 9 8.5 9c1.3 0 2.3 1.1 2.3 2.5S9.8 14 8.5 14zm7 0c-1.2 0-2.2-1.1-2.2-2.5S14.3 9 15.5 9c1.3 0 2.3 1.1 2.2 2.5 0 1.4-1 2.5-2.2 2.5z" />
      </svg>
    ),
    github: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 .5C5.7.5.5 5.7.5 12c0 5 3.3 9.3 7.9 10.8.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.4-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.8C23.5 5.7 18.3.5 12 .5z" />
      </svg>
    ),
  }
  return (
    <button type="button" className={styles.socialBtn}>
      {ICONS[kind]}
      <span>{label}</span>
    </button>
  )
}

/* ───────────────────────────────────────────────────────────
   LOGIN FORM
─────────────────────────────────────────────────────────── */
const LoginForm = ({ email, setEmail, password, setPassword, onSwitch, onStatusChange, onSpark }) => {
  const navigate = useNavigate()
  const [showPw, setShowPw]     = useState(false)
  const [remember, setRemember] = useState(true)
  const [msg, setMsg]           = useState({ text: '', ok: false })
  const [loading, setLoading]   = useState(false)

  useEffect(() => { onStatusChange?.(msg) }, [msg, onStatusChange])

  const handleSubmit = () => {
    if (!email || !password) { setMsg({ text: '⚠ preencha todos os campos.', ok: false }); return }
    setMsg({ text: '› conectando...', ok: true }); setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (password.length >= 3) {
        setMsg({ text: '✔ autenticado — redirecionando...', ok: true })
        onSpark?.()               // dispara o raio
        setTimeout(() => navigate('/setup'), 1400)
      } else {
        setMsg({ text: '✖ credenciais inválidas.', ok: false })
      }
    }, 900)
  }

  const emailValid = email.includes('@') && email.includes('.')

  return (
    <div className={styles.formWrap}>
      <div className={styles.formCard}>
        <span className={`${styles.ch} ${styles.chTL}`} />
        <span className={`${styles.ch} ${styles.chTR}`} />
        <span className={`${styles.ch} ${styles.chBL}`} />
        <span className={`${styles.ch} ${styles.chBR}`} />

        <h1 className={styles.formTitle}>
          Bem-vindo ao ARKO
          <span className={styles.titleCursor}>▮</span>
        </h1>

        <div className={styles.field}>
          <div className={styles.fieldHead}>
            <label className={styles.fieldLabel}>✉ E-MAIL</label>
            {email.length > 0 && (
              <span className={emailValid ? styles.fieldHint : styles.fieldHintWarn}>
                {emailValid ? '✓ válido' : '⋯ digitando'}
              </span>
            )}
          </div>
          <input
            type="email" className={styles.input}
            placeholder="voce@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />
        </div>

        <div className={styles.field}>
          <div className={styles.fieldHead}>
            <label className={styles.fieldLabel}>⚷ SENHA</label>
            <button className={styles.pwToggleInline} onClick={() => setShowPw(v => !v)} type="button">
              {showPw ? 'ocultar' : 'mostrar'}
            </button>
          </div>
          <input
            type={showPw ? 'text' : 'password'}
            className={styles.input}
            placeholder="sua senha"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />
        </div>

        <div className={styles.rowBetween}>
          <label className={styles.checkLabel}>
            <input
              type="checkbox" className={styles.checkboxHidden}
              checked={remember}
              onChange={() => setRemember(r => !r)}
            />
            <span className={styles.checkBox}>{remember && '×'}</span>
            <span>lembrar de mim</span>
          </label>
          <button type="button" className={styles.linkBtn}>
            esqueci a senha?
          </button>
        </div>

        <button className={styles.submitBtn} onClick={handleSubmit} disabled={loading}>
          <span>→]</span>
          <span>{loading ? 'CONECTANDO...' : 'ENTRAR NO SISTEMA'}</span>
          <span className={styles.submitArrow}>↗</span>
        </button>

        {msg.text && (
          <p className={`${styles.msg} ${msg.ok ? styles.msgOk : styles.msgErr}`}>{msg.text}</p>
        )}

        <div className={styles.orDiv}>
          <div className={styles.orLine} />
          <span className={styles.orTxt}>OU CONTINUE COM</span>
          <div className={styles.orLine} />
        </div>

        <div className={styles.socialRow}>
          <SocialBtn kind="google"  label="google" />
          <SocialBtn kind="discord" label="discord" />
          <SocialBtn kind="github"  label="github" />
        </div>
      </div>

      <p className={styles.switchHint}>
        primeira vez por aqui?{' '}
        <button className={styles.linkBtnStrong} onClick={onSwitch}>
          cria sua conta →
        </button>
      </p>

      <div className={styles.footer}>
        © 2025 ARKO INC. &nbsp;·&nbsp;
        <button className={styles.footLink}>Termos de Uso</button>
        &nbsp;·&nbsp;
        <button className={styles.footLink}>Privacidade</button>
      </div>
    </div>
  )
}

/* ───────────────────────────────────────────────────────────
   REGISTER FORM
─────────────────────────────────────────────────────────── */
const RegisterForm = ({ email, setEmail, password, setPassword, onSwitch, onStatusChange, onSpark }) => {
  const navigate = useNavigate()
  const [user, setUser]       = useState('')
  const [showPw, setShowPw]   = useState(false)
  const [msg, setMsg]         = useState({ text: '', ok: false })
  const [loading, setLoading] = useState(false)

  useEffect(() => { onStatusChange?.(msg) }, [msg, onStatusChange])

  const strength = passwordStrength(password)

  const handleSubmit = () => {
    if (!user || !email || !password) { setMsg({ text: '⚠ preencha todos os campos.', ok: false }); return }
    if (user.length < 3)     { setMsg({ text: '⚠ callsign muito curto (mín. 3).', ok: false }); return }
    if (password.length < 8) { setMsg({ text: '⚠ senha muito curta (mín. 8).', ok: false }); return }
    setMsg({ text: '› criando conta...', ok: true }); setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setMsg({ text: `✔ bem-vindo à rede, ${user.toUpperCase()}.`, ok: true })
      onSpark?.()
      setTimeout(() => navigate('/setup'), 1500)
    }, 900)
  }

  return (
    <div className={styles.formWrap}>
      <div className={styles.formCard}>
        <span className={`${styles.ch} ${styles.chTL}`} />
        <span className={`${styles.ch} ${styles.chTR}`} />
        <span className={`${styles.ch} ${styles.chBL}`} />
        <span className={`${styles.ch} ${styles.chBR}`} />

        <h1 className={styles.formTitle}>
          Cria sua conta
          <span className={styles.titleCursor}>▮</span>
        </h1>

        <div className={styles.field}>
          <div className={styles.fieldHead}>
            <label className={styles.fieldLabel}>◆ CALLSIGN</label>
            {user.length > 0 && (
              <span className={user.length >= 3 ? styles.fieldHint : styles.fieldHintWarn}>
                {user.length >= 3 ? '✓ disponível' : `mín. 3 (${user.length})`}
              </span>
            )}
          </div>
          <input
            type="text" className={styles.input}
            placeholder="seu_callsign"
            maxLength={20}
            value={user}
            onChange={e => setUser(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel}>✉ E-MAIL</label>
          <input
            type="email" className={styles.input}
            placeholder="voce@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <div className={styles.fieldHead}>
            <label className={styles.fieldLabel}>⚷ SENHA</label>
            <button className={styles.pwToggleInline} onClick={() => setShowPw(v => !v)} type="button">
              {showPw ? 'ocultar' : 'mostrar'}
            </button>
          </div>
          <input
            type={showPw ? 'text' : 'password'}
            className={styles.input}
            placeholder="mín. 8 caracteres"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />
          {password.length > 0 && (
            <div className={styles.strengthWrap}>
              <div className={styles.strengthBars}>
                {[0, 1, 2, 3, 4].map(i => (
                  <span
                    key={i}
                    className={`${styles.strengthBar} ${
                      i < strength
                        ? strength <= 2 ? styles.sLow
                        : strength === 3 ? styles.sMid
                        : styles.sHigh
                        : ''
                    }`}
                  />
                ))}
              </div>
              <span className={styles.strengthTxt}>{strengthLabel(strength)}</span>
            </div>
          )}
        </div>

        <button className={styles.submitBtn} onClick={handleSubmit} disabled={loading}>
          <span>◆</span>
          <span>{loading ? 'CRIANDO...' : 'CRIAR MINHA CONTA'}</span>
          <span className={styles.submitArrow}>↗</span>
        </button>

        {msg.text && (
          <p className={`${styles.msg} ${msg.ok ? styles.msgOk : styles.msgErr}`}>{msg.text}</p>
        )}
      </div>

      <p className={styles.switchHint}>
        já tem conta?{' '}
        <button className={styles.linkBtnStrong} onClick={onSwitch}>
          entrar →
        </button>
      </p>

      <div className={styles.footer}>
        © 2025 ARKO INC. &nbsp;·&nbsp;
        <button className={styles.footLink}>Termos de Uso</button>
      </div>
    </div>
  )
}

/* ───────────────────────────────────────────────────────────
   DECORAÇÕES: changelog window + sticky note
─────────────────────────────────────────────────────────── */
const FloatingWindow = () => (
  <div className={styles.floatWin} aria-hidden="true">
    <div className={styles.floatWinBar}>
      <span>◆ changelog.txt</span>
      <div className={styles.floatWinDots}>
        <span /><span /><span className={styles.floatWinClose} />
      </div>
    </div>
    <div className={styles.floatWinBody}>
      <div className={styles.floatWinLine}><strong>{'>'} v1.0.2</strong></div>
      <div className={styles.floatWinDim}>— salas de voz adicionadas</div>
      <div className={styles.floatWinDim}>— tema "noite dos 90"</div>
      <div className={styles.floatWinDim}>— emojis pixel remasterizados</div>
    </div>
  </div>
)

const StickyNote = null // removido da tela — mantido como placeholder caso queira reativar


/* ───────────────────────────────────────────────────────────
   TICKER LIVE
─────────────────────────────────────────────────────────── */
const LiveTicker = () => {
  const [count, setCount] = useState(23491)
  useEffect(() => {
    const id = setInterval(() =>
      setCount(c => c + Math.floor(Math.random() * 5) - 2), 2500)
    return () => clearInterval(id)
  }, [])

  const items = [
    `${count.toLocaleString('pt-BR')} sparks conectados agora`,
    'novo: salas de voz com efeito VHS',
    '@jupiter criou o grupo "madrugada dos 2000"',
    '1.2M mensagens trocadas hoje',
    '@nina entrou pela primeira vez ♡',
    'the spark between us',
  ]

  return (
    <div className={styles.ticker} aria-hidden="true">
      <div className={styles.tickerBadge}>◉ LIVE</div>
      <div className={styles.tickerTrack}>
        <div className={styles.tickerScroll}>
          {[...items, ...items].map((t, i) => (
            <span key={i} className={styles.tickerItem}>
              <span className={styles.tickerDot}>◆</span>{t}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────────────────────────────────────────
   PAINEL DIREITO
─────────────────────────────────────────────────────────── */
const RightPanel = ({
  tab, setTab,
  email, setEmail, password, setPassword,
  onStatusChange, onSpark,
}) => (
  <div className={styles.right}>
    <div className={styles.rightGrid} />
    <div className={styles.watermark}>ARKO</div>

    <FloatingWindow />

    <span className={`${styles.deco} ${styles.deco1}`}>✦</span>
    <span className={`${styles.deco} ${styles.deco3}`}>✧</span>

    <div className={styles.rightContent}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${tab === 'login' ? styles.tabOn : ''}`}
          onClick={() => setTab('login')}
        >
          → ENTRAR
        </button>
        <button
          className={`${styles.tab} ${tab === 'register' ? styles.tabOn : ''}`}
          onClick={() => setTab('register')}
        >
          + REGISTRAR
        </button>
      </div>

      {tab === 'login' ? (
        <LoginForm
          email={email} setEmail={setEmail}
          password={password} setPassword={setPassword}
          onSwitch={() => setTab('register')}
          onStatusChange={onStatusChange}
          onSpark={onSpark}
        />
      ) : (
        <RegisterForm
          email={email} setEmail={setEmail}
          password={password} setPassword={setPassword}
          onSwitch={() => setTab('login')}
          onStatusChange={onStatusChange}
          onSpark={onSpark}
        />
      )}
    </div>

    <LiveTicker />
  </div>
)

/* ───────────────────────────────────────────────────────────
   PÁGINA PRINCIPAL
─────────────────────────────────────────────────────────── */
const LoginPage = () => {
  const [tab, setTab]           = useState('login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [formMsg, setFormMsg]   = useState({ text: '', ok: false })

  // Boot: mostra só na primeira visita da sessão
  const [booting, setBooting] = useState(() => {
    if (typeof window === 'undefined') return false
    return sessionStorage.getItem('arko_booted') !== '1'
  })

  // Spark: dispara no submit bem-sucedido
  const [sparking, setSparking] = useState(false)

  const handleBootDone = () => {
    try { sessionStorage.setItem('arko_booted', '1') } catch {}
    setBooting(false)
  }

  const triggerSpark = () => {
    setSparking(true)
    // reset pra não ficar preso caso o usuário volte — cobre animação inteira
    setTimeout(() => setSparking(false), 1500)
  }

  return (
    <div className={styles.root}>
      {booting && <BootSequence onDone={handleBootDone} />}
      <SparkEffect active={sparking} />

      <AppWindow title="ARKO INC." className={styles.windowOverride}>
        <div className={styles.split}>
          <LeftPanel email={email} password={password} msg={formMsg} />
          <RightPanel
            tab={tab} setTab={setTab}
            email={email} setEmail={setEmail}
            password={password} setPassword={setPassword}
            onStatusChange={setFormMsg}
            onSpark={triggerSpark}
          />
        </div>
      </AppWindow>
    </div>
  )
}

export default LoginPage
