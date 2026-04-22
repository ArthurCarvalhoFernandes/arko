import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppWindow from '../components/ui/AppWindow'
import ArkoLogo from '../components/ui/ArkoLogo'
import styles from './HomePage.module.css'
import modalStyles from './Modals.module.css'

/* ── DADOS MOCK ── */
const FRIENDS = [
  { id:1, name:'n3on_ghost',  ava:'👻', status:'online',  activity:'jogando Cyberpunk 2077' },
  { id:2, name:'pixel_mage',  ava:'🧙', status:'online',  activity:'ARKO · #geral' },
  { id:3, name:'r3tr0_h4ck',  ava:'🤖', status:'away',    activity:'há 22 min' },
  { id:4, name:'void_walker', ava:'🌑', status:'offline', activity:'há 3 horas' },
]

const ACTIVE_NOW = [
  { id:1, name:'n3on_ghost', ava:'👻', detail:'#geral — ARKO INC.' },
  { id:2, name:'pixel_mage', ava:'🧙', detail:'#links — ARKO INC.' },
]

const STATUS_COLOR = { online:'#5cc444', away:'#f0a832', offline:'rgba(0,0,0,0.2)' }

/* ── MODAL DE PERFIL ── */
const ProfileModal = ({ onClose }) => {
  const [name, setName]  = useState('Jogador_01')
  const [bio, setBio]    = useState('retro gamer · arko early adopter')
  const [status, setStatus] = useState('online')
  const [saved, setSaved] = useState(false)

  const save = () => { setSaved(true); setTimeout(() => { setSaved(false); onClose() }, 800) }

  return (
    <div className={modalStyles.overlay} onClick={onClose}>
      <div className={modalStyles.modal} onClick={e => e.stopPropagation()}>
        <div className={modalStyles.modalHdr}>
          <span className={modalStyles.modalTitle}>PERFIL</span>
          <button className={modalStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={modalStyles.modalBody}>
          {/* Avatar preview */}
          <div className={modalStyles.profileTop}>
            <div className={modalStyles.bigAva}>⚡</div>
            <div className={modalStyles.profileInfo}>
              <div className={modalStyles.profileName}>{name}</div>
              <div className={modalStyles.profileBio}>{bio}</div>
            </div>
          </div>

          <div className={modalStyles.field}>
            <label className={modalStyles.fieldLabel}>CALLSIGN</label>
            <input className={modalStyles.input} value={name} onChange={e=>setName(e.target.value)} placeholder="seu_callsign" />
          </div>

          <div className={modalStyles.field}>
            <label className={modalStyles.fieldLabel}>BIO</label>
            <input className={modalStyles.input} value={bio} onChange={e=>setBio(e.target.value)} placeholder="conte algo sobre você..." />
          </div>

          <div className={modalStyles.field}>
            <label className={modalStyles.fieldLabel}>STATUS</label>
            <div className={modalStyles.statusRow}>
              {['online','away','dnd','offline'].map(s => (
                <button
                  key={s}
                  className={`${modalStyles.statusOpt} ${status===s ? modalStyles.statusSel : ''}`}
                  onClick={() => setStatus(s)}
                >
                  <span className={modalStyles.statusDot} style={{ background: STATUS_COLOR[s] || '#e05555' }} />
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button className={modalStyles.primaryBtn} onClick={save}>
            {saved ? '✔ SALVO' : '▶ SALVAR PERFIL'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── MODAL DE CONVITE ── */
const InviteModal = ({ onClose }) => {
  const code = 'arko-f9c3b1'
  const link = `arko.app/invite/${code}`
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard?.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={modalStyles.overlay} onClick={onClose}>
      <div className={modalStyles.modal} onClick={e => e.stopPropagation()}>
        <div className={modalStyles.modalHdr}>
          <span className={modalStyles.modalTitle}>CONVIDAR AMIGOS</span>
          <button className={modalStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={modalStyles.modalBody}>
          <p className={modalStyles.modalDesc}>
            Compartilhe o link abaixo com seus amigos para que entrem no servidor.
          </p>

          <div className={modalStyles.field}>
            <label className={modalStyles.fieldLabel}>LINK DE CONVITE</label>
            <div className={modalStyles.inviteRow}>
              <div className={modalStyles.inviteLink}>{link}</div>
              <button className={modalStyles.copyBtn} onClick={copy}>
                {copied ? '✔ COPIADO' : '⧉ COPIAR'}
              </button>
            </div>
          </div>

          <div className={modalStyles.field}>
            <label className={modalStyles.fieldLabel}>CÓDIGO</label>
            <div className={modalStyles.codeBox}>{code}</div>
          </div>

          <div className={modalStyles.infoBox}>
            <span className={modalStyles.infoIcon}>ℹ</span>
            <span className={modalStyles.infoTxt}>Este link expira em 7 dias · máximo 50 usos</span>
          </div>

          <button className={modalStyles.primaryBtn} onClick={onClose}>FECHAR</button>
        </div>
      </div>
    </div>
  )
}

/* ── MODAL CONFIGURAÇÕES ── */
const SettingsModal = ({ onClose }) => {
  const [tab, setTab] = useState('geral')
  const [srvName, setSrvName] = useState('ARKO INC.')

  return (
    <div className={modalStyles.overlay} onClick={onClose}>
      <div className={`${modalStyles.modal} ${modalStyles.modalWide}`} onClick={e => e.stopPropagation()}>
        <div className={modalStyles.modalHdr}>
          <span className={modalStyles.modalTitle}>CONFIGURAÇÕES DO SERVIDOR</span>
          <button className={modalStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={modalStyles.settingsLayout}>
          {/* Sidebar */}
          <div className={modalStyles.settingsSide}>
            {['geral','membros','convites','perigo'].map(t => (
              <button
                key={t}
                className={`${modalStyles.settingsTab} ${tab===t ? modalStyles.settingsTabOn : ''}`}
                onClick={() => setTab(t)}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className={modalStyles.settingsContent}>
            {tab === 'geral' && (
              <div className={modalStyles.settingsSection}>
                <div className={modalStyles.field}>
                  <label className={modalStyles.fieldLabel}>NOME DO SERVIDOR</label>
                  <input className={modalStyles.input} value={srvName} onChange={e=>setSrvName(e.target.value)} />
                </div>
                <div className={modalStyles.field}>
                  <label className={modalStyles.fieldLabel}>ÍCONE</label>
                  <div className={modalStyles.iconGrid}>
                    {['★','⚡','🔥','💀','🎮','🌑','👾','🛸'].map(ic => (
                      <button key={ic} className={modalStyles.iconOpt}>{ic}</button>
                    ))}
                  </div>
                </div>
                <button className={modalStyles.primaryBtn}>▶ SALVAR ALTERAÇÕES</button>
              </div>
            )}
            {tab === 'membros' && (
              <div className={modalStyles.settingsSection}>
                {['n3on_ghost','pixel_mage','r3tr0_h4ck','void_walker'].map(m => (
                  <div key={m} className={modalStyles.memberRow}>
                    <span className={modalStyles.memberName}>{m}</span>
                    <span className={modalStyles.memberRole}>membro</span>
                    <button className={modalStyles.dangerBtnSm}>EXPULSAR</button>
                  </div>
                ))}
              </div>
            )}
            {tab === 'convites' && (
              <div className={modalStyles.settingsSection}>
                <div className={modalStyles.inviteItem}>
                  <span className={modalStyles.inviteCode}>arko-f9c3b1</span>
                  <span className={modalStyles.inviteUses}>12/50 usos</span>
                  <button className={modalStyles.dangerBtnSm}>REVOGAR</button>
                </div>
              </div>
            )}
            {tab === 'perigo' && (
              <div className={modalStyles.settingsSection}>
                <div className={modalStyles.dangerZone}>
                  <p className={modalStyles.dangerText}>Ações irreversíveis. Prossiga com cautela.</p>
                  <button className={modalStyles.dangerBtn}>⚠ DELETAR SERVIDOR</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── HOME PAGE ── */
const HomePage = () => {
  const navigate = useNavigate()
  const [tab, setTab]         = useState('online')
  const [showProfile, setShowProfile]   = useState(false)
  const [showInvite, setShowInvite]     = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const visible = FRIENDS.filter(f =>
    tab === 'todos' ? true :
    tab === 'online' ? f.status !== 'offline' :
    f.status === 'offline'
  )

  return (
    <div className={styles.root}>
      <AppWindow title="ARKO · início" className={styles.window}>
        <div className={styles.layout}>

          {/* Servers */}
          <div className={styles.servers}>
            <div className={`${styles.srvIcon} ${styles.srvActive}`}><ArkoLogo size={18} color="#d0ff41" bgColor="transparent" /></div>
            <div className={styles.srvSep} />
            <div className={styles.srvIcon} onClick={() => navigate('/chat')}>★</div>
            <div className={styles.srvIcon}>🎮</div>
            <div className={styles.srvSep} />
            <div className={styles.srvAdd}>+</div>
          </div>

          {/* Sidebar */}
          <div className={styles.sidebar}>
            <div className={styles.sideSearch}>
              <input className={styles.searchInp} placeholder="Buscar amigos..." />
            </div>

            <div className={styles.sideSep} />
            <div className={styles.sideLabel}>AMIGOS</div>
            {FRIENDS.filter(f=>f.status!=='offline').map(f => (
              <div key={f.id} className={styles.sideItem} onClick={() => navigate('/chat')}>
                <div className={styles.sideAva}>{f.ava}</div>
                <div className={styles.sideInfo}>
                  <div className={styles.sideName}>{f.name}</div>
                </div>
              </div>
            ))}

            <div className={styles.sideSep} />
            <div className={styles.sideLabel}>SERVIDORES</div>
            <div className={`${styles.sideItem} ${styles.sideItemOn}`}>
              <div className={styles.sideAva}>★</div>
              <div className={styles.sideInfo}><div className={styles.sideItemName}>ARKO INC.</div></div>
            </div>

            <div className={styles.userPanel}>
              <div className={styles.userAva} onClick={() => setShowProfile(true)}>⚡</div>
              <div>
                <div className={styles.userName}>Jogador_01</div>
                <div className={styles.userStatus}>● online</div>
              </div>
            </div>
          </div>

          {/* Main */}
          <div className={styles.main}>
            <div className={styles.topNav}>
              <button className={`${styles.navTab} ${tab==='online'?styles.navTabOn:''}`} onClick={()=>setTab('online')}>ONLINE</button>
              <button className={`${styles.navTab} ${tab==='todos'?styles.navTabOn:''}`} onClick={()=>setTab('todos')}>TODOS</button>
              <button className={`${styles.navTab} ${tab==='offline'?styles.navTabOn:''}`} onClick={()=>setTab('offline')}>OFFLINE</button>
              <div className={styles.navSep} />
              <button className={styles.navAdd} onClick={() => setShowInvite(true)}>+ CONVIDAR</button>
              <button className={styles.navAdd} style={{marginLeft:4}} onClick={() => setShowSettings(true)}>⚙ CONFIG.</button>
              <button className={styles.navAdd} style={{marginLeft:4}} onClick={() => setShowProfile(true)}>👤 PERFIL</button>
            </div>

            <div className={styles.friendsList}>
              <div className={styles.sectionLabel}>{tab.toUpperCase()} — {visible.length}</div>
              {visible.map(f => (
                <div key={f.id} className={styles.friendRow}>
                  <div className={styles.fAva}>
                    {f.ava}
                    <span className={styles.fDot} style={{ background: STATUS_COLOR[f.status] }} />
                  </div>
                  <div className={styles.fInfo}>
                    <div className={styles.fName}>{f.name}</div>
                    <div className={styles.fActivity}>{f.activity}</div>
                  </div>
                  <div className={styles.fActions}>
                    <button className={styles.fBtn} onClick={() => navigate('/chat')} title="Mensagem">💬</button>
                    <button className={styles.fBtn} title="Perfil">👤</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Now */}
          <div className={styles.activeNow}>
            <div className={styles.activeHdr}>ATIVO AGORA</div>
            {ACTIVE_NOW.map(a => (
              <div key={a.id} className={styles.activeItem} onClick={() => navigate('/chat')}>
                <div className={styles.activeName}>{a.name}</div>
                <div className={styles.activeDetail}>{a.detail}</div>
              </div>
            ))}
          </div>

        </div>
      </AppWindow>

      {showProfile  && <ProfileModal  onClose={() => setShowProfile(false)} />}
      {showInvite   && <InviteModal   onClose={() => setShowInvite(false)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  )
}

export default HomePage
