import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import AppWindow from '../components/ui/AppWindow'
import styles from './SetupPage.module.css'

/* ═══════════════════════════════════════════════════════════
   ARKO SETUP WIZARD v2
   ─────────────────────────────────────────────────────────
   Diferencial conceitual vs. Discord:
   · Profile Card remixável (frente/verso com flip 3D)
   · Status dinâmico por período do dia (manhã/tarde/noite)
   · Playlist pessoal ("sua vibe em 5 faixas")
   · Material do card (papel, vinil, cassete, floppy)
   ═══════════════════════════════════════════════════════ */

const STEPS = [
  { id: 1, code: 'ID',    title: 'Identidade',       sub: 'quem é você por aqui' },
  { id: 2, code: 'CARD',  title: 'Cara & Card',      sub: 'sua aparência + o material do seu card' },
  { id: 3, code: 'DECO',  title: 'Decoração',        sub: 'o visual do seu card por dentro' },
  { id: 4, code: 'VIBE',  title: 'Vibe & Tempo',     sub: 'como você muda ao longo do dia' },
  { id: 5, code: 'SIG',   title: 'Sua Assinatura',   sub: '5 faixas que te definem agora' },
  { id: 6, code: 'THEME', title: 'Tema',             sub: 'a cara do seu chat' },
]

/* ─── Wallpapers do card (padrões pixel pros fundos) ─── */
const CARD_WALLPAPERS = [
  { id: 'none',  label: 'nenhum',  sub: 'limpo, só material' },
  { id: 'noise', label: 'ruído',   sub: 'CRT textura' },
  { id: 'stars', label: 'estrelas', sub: 'pixel glitter' },
  { id: 'grid',  label: 'grid',    sub: 'engenharia' },
  { id: 'waves', label: 'ondas',   sub: 'vaporwave' },
]

/* ─── Cor de destaque do nome (complementar à cor principal) ─── */
const NAME_STYLES = [
  { id: 'solid',  label: 'sólido',    sub: 'cor chapada'             },
  { id: 'spark',  label: 'faísca',    sub: 'glow neon'                },
  { id: 'shadow', label: 'sombra',    sub: 'hard drop-shadow 90s'     },
  { id: 'chrome', label: 'cromado',   sub: 'brilho metálico'          },
]

/* ─── Avatares pixel (12 opções) ─── */
const PIXEL_AVATARS = [
  { id: 'bit', label: 'bit', r: (c) => (
    <>
      <rect x="2" y="2" width="9" height="9" fill={c} />
      <rect x="1" y="3" width="1" height="7" fill={c} />
      <rect x="11" y="3" width="1" height="7" fill={c} />
      <rect x="3" y="1" width="7" height="1" fill={c} />
      <rect x="3" y="11" width="7" height="1" fill={c} />
      <rect x="4" y="5" width="1" height="2" fill="#06060f" />
      <rect x="8" y="5" width="1" height="2" fill="#06060f" />
      <rect x="5" y="8" width="3" height="1" fill="#06060f" />
      <rect x="4" y="7" width="1" height="1" fill="#06060f" />
      <rect x="8" y="7" width="1" height="1" fill="#06060f" />
    </>
  )},
  { id: 'floppy', label: 'disquete', r: (c) => (
    <>
      <rect x="1" y="1" width="11" height="11" fill={c} />
      <rect x="3" y="1" width="7" height="4" fill="#06060f" />
      <rect x="4" y="2" width="1" height="2" fill={c} />
      <rect x="2" y="6" width="9" height="5" fill="#f0ece0" />
      <rect x="4" y="7" width="1" height="1" fill="#06060f" />
      <rect x="8" y="7" width="1" height="1" fill="#06060f" />
      <rect x="5" y="9" width="3" height="1" fill="#06060f" />
    </>
  )},
  { id: 'crt', label: 'crt tv', r: (c) => (
    <>
      <rect x="1" y="2" width="11" height="8" fill="#1a1610" />
      <rect x="2" y="3" width="9" height="6" fill={c} />
      <rect x="3" y="4" width="1" height="1" fill="#06060f" />
      <rect x="5" y="4" width="1" height="1" fill="#06060f" />
      <rect x="4" y="7" width="3" height="1" fill="#06060f" />
      <rect x="3" y="10" width="7" height="1" fill="#1a1610" />
      <rect x="5" y="11" width="3" height="1" fill="#1a1610" />
    </>
  )},
  { id: 'cassette', label: 'fita k7', r: (c) => (
    <>
      <rect x="1" y="3" width="11" height="7" fill={c} />
      <rect x="3" y="5" width="2" height="2" fill="#06060f" />
      <rect x="8" y="5" width="2" height="2" fill="#06060f" />
      <rect x="2" y="4" width="9" height="1" fill="#06060f" opacity="0.4" />
      <rect x="5" y="8" width="3" height="1" fill="#06060f" />
      <rect x="2" y="10" width="1" height="2" fill="#1a1610" />
      <rect x="10" y="10" width="1" height="2" fill="#1a1610" />
    </>
  )},
  { id: 'duck', label: 'pato', r: (c) => (
    <>
      <rect x="4" y="2" width="5" height="5" fill={c} />
      <rect x="3" y="3" width="1" height="3" fill={c} />
      <rect x="9" y="3" width="1" height="3" fill={c} />
      <rect x="6" y="4" width="1" height="1" fill="#06060f" />
      <rect x="10" y="5" width="2" height="1" fill="#ff9900" />
      <rect x="2" y="7" width="9" height="4" fill={c} />
      <rect x="1" y="8" width="1" height="2" fill={c} />
      <rect x="11" y="8" width="1" height="2" fill={c} />
    </>
  )},
  { id: 'cd', label: 'cd', r: (c) => (
    <>
      <rect x="4" y="1" width="5" height="1" fill={c} />
      <rect x="2" y="2" width="9" height="1" fill={c} />
      <rect x="1" y="3" width="11" height="7" fill={c} />
      <rect x="2" y="10" width="9" height="1" fill={c} />
      <rect x="4" y="11" width="5" height="1" fill={c} />
      <rect x="5" y="5" width="3" height="3" fill="#06060f" />
      <rect x="6" y="6" width="1" height="1" fill={c} />
      <rect x="3" y="4" width="2" height="1" fill="#ffffff" opacity="0.5" />
    </>
  )},
  { id: 'ghost', label: 'ghost', r: (c) => (
    <>
      <rect x="3" y="1" width="7" height="1" fill={c} />
      <rect x="2" y="2" width="9" height="8" fill={c} />
      <rect x="4" y="4" width="1" height="2" fill="#06060f" />
      <rect x="8" y="4" width="1" height="2" fill="#06060f" />
      <rect x="5" y="7" width="3" height="1" fill="#06060f" />
      <rect x="2" y="10" width="2" height="2" fill={c} />
      <rect x="5" y="10" width="1" height="2" fill={c} />
      <rect x="7" y="10" width="1" height="2" fill={c} />
      <rect x="9" y="10" width="2" height="2" fill={c} />
    </>
  )},
  { id: 'alien', label: 'alien', r: (c) => (
    <>
      <rect x="3" y="2" width="7" height="1" fill={c} />
      <rect x="2" y="3" width="9" height="5" fill={c} />
      <rect x="3" y="8" width="7" height="1" fill={c} />
      <rect x="4" y="9" width="5" height="1" fill={c} />
      <rect x="3" y="4" width="2" height="2" fill="#06060f" />
      <rect x="8" y="4" width="2" height="2" fill="#06060f" />
      <rect x="5" y="6" width="1" height="1" fill="#06060f" />
      <rect x="7" y="6" width="1" height="1" fill="#06060f" />
      <rect x="5" y="10" width="1" height="2" fill={c} />
      <rect x="7" y="10" width="1" height="2" fill={c} />
    </>
  )},
  { id: 'joystick', label: 'joystick', r: (c) => (
    <>
      <rect x="6" y="1" width="1" height="4" fill="#1a1610" />
      <rect x="5" y="1" width="3" height="1" fill={c} />
      <rect x="2" y="5" width="9" height="6" fill={c} />
      <rect x="1" y="6" width="1" height="4" fill={c} />
      <rect x="11" y="6" width="1" height="4" fill={c} />
      <rect x="3" y="7" width="2" height="2" fill="#ff4444" />
      <rect x="8" y="7" width="2" height="2" fill="#ff9900" />
    </>
  )},
  { id: 'mail', label: 'envelope', r: (c) => (
    <>
      <rect x="1" y="3" width="11" height="7" fill={c} />
      <rect x="1" y="3" width="11" height="1" fill="#06060f" opacity="0.4" />
      <rect x="2" y="4" width="1" height="1" fill="#06060f" />
      <rect x="10" y="4" width="1" height="1" fill="#06060f" />
      <rect x="3" y="5" width="1" height="1" fill="#06060f" />
      <rect x="9" y="5" width="1" height="1" fill="#06060f" />
      <rect x="4" y="6" width="5" height="1" fill="#06060f" />
      <rect x="5" y="7" width="3" height="1" fill="#06060f" />
      <rect x="6" y="8" width="1" height="1" fill="#06060f" />
    </>
  )},
  { id: 'mushroom', label: 'cogumelo', r: (c) => (
    <>
      <rect x="3" y="2" width="7" height="1" fill={c} />
      <rect x="2" y="3" width="9" height="3" fill={c} />
      <rect x="4" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="8" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="6" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="3" y="6" width="7" height="1" fill="#f0ece0" />
      <rect x="4" y="7" width="5" height="4" fill="#f0ece0" />
      <rect x="5" y="8" width="1" height="1" fill="#06060f" />
      <rect x="7" y="8" width="1" height="1" fill="#06060f" />
    </>
  )},
  { id: 'diskman', label: 'walkman', r: (c) => (
    <>
      <rect x="1" y="3" width="11" height="8" fill={c} />
      <rect x="2" y="4" width="4" height="4" fill="#06060f" />
      <rect x="3" y="5" width="2" height="2" fill={c} />
      <rect x="7" y="4" width="4" height="2" fill="#06060f" />
      <rect x="7" y="7" width="1" height="1" fill="#ff4444" />
      <rect x="9" y="7" width="1" height="1" fill="#44dd44" />
      <rect x="2" y="9" width="9" height="1" fill="#06060f" />
      <rect x="3" y="1" width="3" height="2" fill="#1a1610" />
      <rect x="7" y="1" width="3" height="2" fill="#1a1610" />
    </>
  )},
]

/* ─── Materiais do card (4) ─── */
const CARD_MATERIALS = [
  { id: 'paper',    label: 'papel',    sub: 'yearbook clássico',    preview: '▒' },
  { id: 'vinyl',    label: 'vinil',    sub: 'cantos pretos, ranhuras', preview: '◉' },
  { id: 'cassette', label: 'cassete',  sub: 'textura de fita k7',      preview: '▓' },
  { id: 'floppy',   label: 'disquete', sub: 'plástico 3½"',            preview: '■' },
]

/* ─── Cores do card ─── */
const CARD_COLORS = [
  { id: 'arc',     label: 'neon',     value: '#d0ff41' },
  { id: 'ember',   label: 'ember',    value: '#ff9900' },
  { id: 'rose',    label: 'rose',     value: '#ff5d8f' },
  { id: 'cyan',    label: 'cyan',     value: '#44dde0' },
  { id: 'violet',  label: 'violet',   value: '#b57bff' },
  { id: 'cream',   label: 'cream',    value: '#f5deb3' },
]

/* ─── Moods ─── */
const MOODS = [
  { id: 'sleepy',   label: 'sleepy',   glyph: '☕' },
  { id: 'focused',  label: 'focused',  glyph: '🎧' },
  { id: 'night',    label: 'night',    glyph: '🌙' },
  { id: 'online',   label: 'online',   glyph: '⚡' },
  { id: 'chill',    label: 'chill',    glyph: '🪐' },
  { id: 'thinking', label: 'thinking', glyph: '💭' },
  { id: 'gaming',   label: 'gaming',   glyph: '🎮' },
  { id: 'creative', label: 'creative', glyph: '🎨' },
  { id: 'afk',      label: 'afk',      glyph: '🌿' },
]

const STATUS_PLACEHOLDERS = [
  'ouvindo algo bom', 'brb, fazendo café', 'disponível pra chat',
  'debugando em paz', 'procrastinando produtivamente', 'só de passagem',
  'finalmente sexta', 'em modo foco', 'só respondo emoji hoje',
]

/* ─── Temas ─── */
const THEMES = [
  { id: 'arko',  label: 'ARKO Default', sub: 'verde-neon clássico',
    accent: '#d0ff41', bg: '#06060f', surface: '#0d0d18', text: '#d0ff41', mood: 'hacker / cyber' },
  { id: 'y2k',   label: 'Noite dos 90', sub: 'rosa/roxo Y2K',
    accent: '#ff44ff', bg: '#15061a', surface: '#220a2c', text: '#ff99ff', mood: 'MSN 2am' },
  { id: 'amber', label: 'Âmbar CRT',    sub: 'monocromático retro',
    accent: '#ff9900', bg: '#0a0805', surface: '#14100a', text: '#ffaa33', mood: 'terminal vintage' },
]

/* ═══════════════════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════════════ */

const PixelAvatar = ({ id, color = '#d0ff41', size = 48 }) => {
  const av = PIXEL_AVATARS.find(a => a.id === id) || PIXEL_AVATARS[0]
  return (
    <svg width={size} height={size} viewBox="0 0 13 13"
      style={{ imageRendering: 'pixelated', display: 'block' }}>
      {av.r(color)}
    </svg>
  )
}

// retorna qual preset temporal está ativo agora
const getActivePeriod = (timeSettings) => {
  const h = new Date().getHours()
  if (!timeSettings?.enabled) return 'default'
  if (h >= 5  && h < 12) return 'morning'
  if (h >= 12 && h < 18) return 'afternoon'
  return 'night'
}

const PERIODS = [
  { id: 'morning',   label: 'manhã',    range: '5h — 12h', icon: '🌅', defaultMood: 'focused',  defaultLine: 'começando o dia' },
  { id: 'afternoon', label: 'tarde',    range: '12h — 18h', icon: '☀️', defaultMood: 'online',   defaultLine: 'disponível pra chat' },
  { id: 'night',     label: 'noite',    range: '18h — 5h',  icon: '🌙', defaultMood: 'chill',    defaultLine: 'ouvindo lofi' },
]

/* ═══════════════════════════════════════════════════════════
   PROFILE CARD (a estrela do show)
   Frente e verso com flip 3D.
   ═══════════════════════════════════════════════════════ */

const ProfileCard = ({ form, flipped, onFlipToggle, currentStep }) => {
  const color    = CARD_COLORS.find(c => c.id === form.cardColor)?.value  || CARD_COLORS[0].value
  const material = form.cardMaterial || 'paper'
  const wallpaper = form.cardWallpaper || 'none'
  const nameStyle = form.nameStyle || 'solid'
  const theme    = THEMES.find(t => t.id === form.theme) || THEMES[0]
  const mood     = MOODS.find(m => m.id === form.mood) || MOODS[3]
  const displayName = form.displayName || form.callsign || '—'

  const activePeriod = getActivePeriod(form.timeSettings)
  const isDynamicActive = form.timeSettings?.enabled && activePeriod !== 'default'
  const activePreset = isDynamicActive
    ? form.timeSettings.presets?.[activePeriod]
    : null

  const currentMood = activePreset?.mood
    ? (MOODS.find(m => m.id === activePreset.mood) || mood)
    : mood
  const currentStatusLine = activePreset?.line || form.statusLine

  // Estilo do nome baseado no nameStyle
  const getNameStyle = () => {
    switch (nameStyle) {
      case 'spark':
        return {
          color,
          textShadow: `0 0 8px ${color}, 0 0 16px ${color}80`,
        }
      case 'shadow':
        return {
          color: '#1a1610',
          textShadow: `3px 3px 0 ${color}`,
        }
      case 'chrome':
        return {
          background: `linear-gradient(180deg, #fff 0%, ${color} 50%, #666 100%)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          filter: `drop-shadow(1px 1px 0 rgba(0,0,0,0.4))`,
        }
      default: // solid
        return {}
    }
  }

  return (
    <div
      className={`${styles.cardWrap} ${flipped ? styles.cardFlipped : ''}`}
      onClick={onFlipToggle}
    >
      <div className={styles.cardInner}>
        {/* FRENTE */}
        <div
          className={`${styles.cardFace} ${styles.cardFront} ${styles[`mat_${material}`]}`}
          style={{ '--card-accent': color }}
        >
          <div className={styles.cardTextureOverlay} />
          {wallpaper !== 'none' && (
            <div className={`${styles.cardWallpaper} ${styles[`wp_${wallpaper}`]}`} />
          )}

          <div className={styles.cardFrontTop}>
            <div className={styles.cardKicker}>◆ ARKO · PROFILE</div>
            <div className={styles.cardSerial}>Nº {form.callsign ? form.callsign.length.toString().padStart(2,'0') + '/12' : '00/12'}</div>
          </div>

          <div className={styles.cardAvatarWrap}>
            {form.avatarMode === 'upload' && form.avatarUrl ? (
              <img src={form.avatarUrl} alt="avatar" className={styles.cardAvatarImg} />
            ) : (
              <div className={styles.cardAvatarPixel} style={{ borderColor: color }}>
                <PixelAvatar id={form.avatarPixelId} color={color} size={140} />
              </div>
            )}
            <span className={styles.cardMoodBadge} style={{ background: color }}>
              {currentMood.glyph}
            </span>
            {isDynamicActive && (
              <span className={styles.cardTimeBadge} title={`Período: ${activePeriod}`}>
                {PERIODS.find(p => p.id === activePeriod)?.icon}
              </span>
            )}
          </div>

          <div className={styles.cardName} style={getNameStyle()}>
            {displayName}
          </div>
          <div className={styles.cardCallsign} style={{ color }}>
            @{form.callsign || 'seu_callsign'}
          </div>

          {form.tagline && (
            <div className={styles.cardTagline}>« {form.tagline} »</div>
          )}

          <div className={styles.cardStatusLine}>
            <span className={styles.cardStatusPrefix}>▶</span>
            {currentStatusLine || <span className={styles.cardStatusDim}>sem status ainda</span>}
          </div>

          <div className={styles.cardFooter}>
            <span>♪ {form.signature.filter(s => s.artist || s.track).length} / 5 faixas</span>
            <span>{theme.label.toUpperCase()}</span>
          </div>

          <div className={styles.cardFlipHint}>↻ vira o card</div>
        </div>

        {/* VERSO */}
        <div
          className={`${styles.cardFace} ${styles.cardBack} ${styles[`mat_${material}`]}`}
          style={{ '--card-accent': color }}
        >
          <div className={styles.cardTextureOverlay} />
          {wallpaper !== 'none' && (
            <div className={`${styles.cardWallpaper} ${styles[`wp_${wallpaper}`]}`} />
          )}

          <div className={styles.cardFrontTop}>
            <div className={styles.cardKicker}>◆ SIDE B</div>
            <div className={styles.cardSerial}>signature</div>
          </div>

          {/* Playlist */}
          <div className={styles.cardSection}>
            <div className={styles.cardSectionLabel}>// SUA VIBE EM 5 FAIXAS</div>
            <div className={styles.cardPlaylist}>
              {form.signature.map((s, i) => (
                <div
                  key={i}
                  className={`${styles.cardTrack} ${i === 0 && (s.artist || s.track) ? styles.cardTrackPlaying : ''}`}
                >
                  <span className={styles.cardTrackNum}>{String(i + 1).padStart(2,'0')}</span>
                  <div className={styles.cardTrackInfo}>
                    {s.artist || s.track ? (
                      <>
                        <span className={styles.cardTrackName}>{s.track || 'sem título'}</span>
                        <span className={styles.cardTrackArtist}>{s.artist || '—'}</span>
                      </>
                    ) : (
                      <span className={styles.cardTrackEmpty}>— vazia —</span>
                    )}
                  </div>
                  {i === 0 && (s.artist || s.track) && (
                    <div className={styles.cardEqualizer}>
                      <span /><span /><span />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className={styles.cardStats}>
            <div className={styles.cardStat}>
              <span className={styles.cardStatVal}>0</span>
              <span className={styles.cardStatLbl}>sparks</span>
            </div>
            <div className={styles.cardStat}>
              <span className={styles.cardStatVal}>0</span>
              <span className={styles.cardStatLbl}>friends</span>
            </div>
            <div className={styles.cardStat}>
              <span className={styles.cardStatVal}>0</span>
              <span className={styles.cardStatLbl}>signed</span>
            </div>
          </div>

          {/* Espaço pra assinaturas */}
          <div className={styles.cardSignatures}>
            <div className={styles.cardSectionLabel}>// ASSINATURAS</div>
            <div className={styles.cardSignaturesEmpty}>
              &lt; seus amigos vão assinar aqui &gt;
            </div>
          </div>

          <div className={styles.cardFlipHint}>↻ vira de volta</div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   PROGRESS BAR
   ═══════════════════════════════════════════════════════ */

const ProgressBar = ({ current }) => (
  <div className={styles.progress}>
    <div className={styles.progressSteps}>
      {STEPS.map((s, i) => {
        const done    = i + 1 < current
        const active  = i + 1 === current
        return (
          <div key={s.id} className={styles.progressItem}>
            <div className={`${styles.progressDot} ${done ? styles.pDone : ''} ${active ? styles.pActive : ''}`}>
              {done ? '✓' : s.id}
            </div>
            <div className={styles.progressLabel}>
              <span className={styles.progressCode}>{s.code}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`${styles.progressConnector} ${done ? styles.pcDone : ''}`} />
            )}
          </div>
        )
      })}
    </div>
    <div className={styles.progressBar}>
      <div
        className={styles.progressFill}
        style={{ width: `${(current / STEPS.length) * 100}%` }}
      />
    </div>
  </div>
)

/* ═══════════════════════════════════════════════════════════
   STEP 1 — IDENTIDADE
   ═══════════════════════════════════════════════════════ */

const StepIdentity = ({ form, setForm }) => {
  const [checking, setChecking] = useState(false)
  const [available, setAvailable] = useState(null)

  useEffect(() => {
    if (form.callsign.length < 3) { setAvailable(null); return }
    setChecking(true)
    const t = setTimeout(() => {
      setChecking(false)
      const taken = ['admin', 'arko', 'root', 'null', 'test']
      setAvailable(!taken.includes(form.callsign.toLowerCase()))
    }, 600)
    return () => clearTimeout(t)
  }, [form.callsign])

  return (
    <div className={styles.stepBody}>
      <h2 className={styles.stepTitle}>
        <span className={styles.stepTitleAccent}>&gt;</span> Como você quer ser chamado?
      </h2>
      <p className={styles.stepLead}>
        Seu <strong>callsign</strong> é seu @ único. Seu <strong>nome</strong> é como você aparece nos chats.
      </p>

      <div className={styles.fieldBlock}>
        <div className={styles.fieldHead}>
          <label className={styles.fieldLabel}>◆ CALLSIGN <span className={styles.fieldLabelSub}>— seu @ único</span></label>
          {form.callsign.length >= 3 && (
            <span className={checking ? styles.fieldHintDim : available ? styles.fieldHint : styles.fieldHintErr}>
              {checking ? '⋯ verificando...' : available ? '✓ disponível' : '✖ já existe'}
            </span>
          )}
        </div>
        <div className={styles.inputRow}>
          <span className={styles.inputPrefix}>@</span>
          <input autoFocus className={styles.input}
            placeholder="seu_callsign" maxLength={20} value={form.callsign}
            onChange={e => setForm({ ...form, callsign: e.target.value.replace(/[^a-z0-9_]/gi, '').toLowerCase() })} />
          <span className={styles.inputCount}>{form.callsign.length}/20</span>
        </div>
        <p className={styles.fieldTip}>letras, números e underline. 3–20 chars. único na rede.</p>
      </div>

      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel}>✦ NOME DE EXIBIÇÃO <span className={styles.fieldLabelSub}>— pode mudar depois</span></label>
        <div className={styles.inputRow}>
          <input className={styles.input} placeholder="como você quer aparecer"
            maxLength={32} value={form.displayName}
            onChange={e => setForm({ ...form, displayName: e.target.value })} />
          <span className={styles.inputCount}>{form.displayName.length}/32</span>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   STEP 2 — CARA & CARD (avatar + material + cor)
   ═══════════════════════════════════════════════════════ */

const StepCard = ({ form, setForm }) => {
  const fileRef = useRef(null)
  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file || !file.type.startsWith('image/')) return
    setForm({ ...form, avatarMode: 'upload', avatarUrl: URL.createObjectURL(file) })
  }

  return (
    <div className={styles.stepBody}>
      <h2 className={styles.stepTitle}>
        <span className={styles.stepTitleAccent}>&gt;</span> Sua cara + seu card.
      </h2>
      <p className={styles.stepLead}>
        Aqui você define o <strong>avatar</strong>, o <strong>material</strong> e a <strong>cor</strong> do seu profile card.
        É um card colecionável — você vai poder mostrar pra amigos.
      </p>

      {/* Avatares */}
      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel}>◆ AVATAR <span className={styles.fieldLabelSub}>— 12 pixel art ou upload</span></label>
        <div className={styles.avatarGrid}>
          {PIXEL_AVATARS.map(av => {
            const selected = form.avatarMode === 'pixel' && form.avatarPixelId === av.id
            return (
              <button key={av.id} type="button" title={av.label}
                className={`${styles.avatarCell} ${selected ? styles.avatarCellOn : ''}`}
                onClick={() => setForm({ ...form, avatarMode: 'pixel', avatarPixelId: av.id, avatarUrl: null })}>
                <PixelAvatar id={av.id} size={40} />
                <span className={styles.avatarLabel}>{av.label}</span>
              </button>
            )
          })}
        </div>

        <div className={styles.uploadInlineRow}>
          <div className={`${styles.uploadInline} ${form.avatarMode === 'upload' ? styles.uploadInlineOn : ''}`}
            onClick={() => fileRef.current?.click()}>
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="avatar" className={styles.uploadInlineImg} />
            ) : (
              <span className={styles.uploadInlineIcon}>⊕</span>
            )}
          </div>
          <div className={styles.uploadInlineInfo}>
            <span className={styles.uploadInlineLabel}>OU SUBA SUA IMAGEM</span>
            <span className={styles.uploadInlineSub}>PNG · JPG · GIF · máx 8MB</span>
          </div>
          <input ref={fileRef} type="file" accept="image/*"
            style={{ display: 'none' }} onChange={handleFile} />
        </div>
      </div>

      {/* Material */}
      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel}>◈ MATERIAL DO CARD <span className={styles.fieldLabelSub}>— define a textura visual</span></label>
        <div className={styles.materialGrid}>
          {CARD_MATERIALS.map(m => (
            <button key={m.id} type="button"
              className={`${styles.materialCell} ${styles[`matBg_${m.id}`]} ${form.cardMaterial === m.id ? styles.materialCellOn : ''}`}
              onClick={() => setForm({ ...form, cardMaterial: m.id })}>
              <div className={styles.materialPreview}>
                <span className={styles.materialGlyph}>{m.preview}</span>
              </div>
              <span className={styles.materialLabel}>{m.label}</span>
              <span className={styles.materialSub}>{m.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cor */}
      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel}>◉ COR DO CARD <span className={styles.fieldLabelSub}>— acento & avatar</span></label>
        <div className={styles.colorRow}>
          {CARD_COLORS.map(c => (
            <button key={c.id} type="button" title={c.label}
              className={`${styles.colorChip} ${form.cardColor === c.id ? styles.colorChipOn : ''}`}
              onClick={() => setForm({ ...form, cardColor: c.id })}
              style={{ background: c.value, boxShadow: form.cardColor === c.id
                ? `2px 2px 0 #1a1610, 0 0 14px ${c.value}` : '2px 2px 0 #1a1610' }}>
              {form.cardColor === c.id && <span className={styles.colorCheck}>✓</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   STEP 3 — DECORAÇÃO (wallpaper + tagline + name style)
   ═══════════════════════════════════════════════════════ */

const StepDeco = ({ form, setForm }) => {
  const color = CARD_COLORS.find(c => c.id === form.cardColor)?.value || CARD_COLORS[0].value

  return (
    <div className={styles.stepBody}>
      <h2 className={styles.stepTitle}>
        <span className={styles.stepTitleAccent}>&gt;</span> Deixa ele com a sua cara.
      </h2>
      <p className={styles.stepLead}>
        O <strong>wallpaper</strong> é o fundo do card. A <strong>tagline</strong> é um sub-título curto que aparece embaixo do nome.
        O <strong>estilo do nome</strong> define como ele brilha.
      </p>

      {/* Wallpaper */}
      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel}>◈ WALLPAPER <span className={styles.fieldLabelSub}>— o fundo do seu card</span></label>
        <div className={styles.wallpaperGrid}>
          {CARD_WALLPAPERS.map(w => (
            <button key={w.id} type="button"
              className={`${styles.wallpaperCell} ${form.cardWallpaper === w.id ? styles.wallpaperCellOn : ''}`}
              onClick={() => setForm({ ...form, cardWallpaper: w.id })}>
              <div className={`${styles.wallpaperPreview} ${styles[`wpPrev_${w.id}`]}`}>
                {w.id === 'none' && <span className={styles.wallpaperNone}>—</span>}
              </div>
              <span className={styles.wallpaperLabel}>{w.label}</span>
              <span className={styles.wallpaperSub}>{w.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tagline */}
      <div className={styles.fieldBlock}>
        <div className={styles.fieldHead}>
          <label className={styles.fieldLabel}>✦ TAGLINE <span className={styles.fieldLabelSub}>— curta, sem ponto final</span></label>
          <span className={styles.fieldHintDim}>{form.tagline.length}/60</span>
        </div>
        <div className={styles.inputRow}>
          <span className={styles.inputPrefix}>«</span>
          <input className={styles.input}
            placeholder="web dev · noctívago · aceito PIX em memes"
            maxLength={60}
            value={form.tagline}
            onChange={e => setForm({ ...form, tagline: e.target.value })} />
          <span className={styles.inputPrefix} style={{ borderLeft: '1px solid rgba(26,22,16,0.12)', borderRight: 'none' }}>»</span>
        </div>
        <p className={styles.fieldTip}>
          aparece entre o callsign e o status. separadores comuns: <code>·</code> <code>/</code> <code>—</code>
        </p>
      </div>

      {/* Estilo do nome */}
      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel}>◆ ESTILO DO NOME <span className={styles.fieldLabelSub}>— como ele aparece no card</span></label>
        <div className={styles.nameStyleGrid}>
          {NAME_STYLES.map(s => {
            const on = form.nameStyle === s.id
            return (
              <button key={s.id} type="button"
                className={`${styles.nameStyleCell} ${on ? styles.nameStyleCellOn : ''}`}
                onClick={() => setForm({ ...form, nameStyle: s.id })}>
                <div className={`${styles.nameStylePreview} ${styles[`ns_${s.id}`]}`}
                  style={{ '--ns-color': color }}>
                  {form.displayName || form.callsign || 'aa'}
                </div>
                <div className={styles.nameStyleMeta}>
                  <span className={styles.nameStyleLabel}>{s.label}</span>
                  <span className={styles.nameStyleSub}>{s.sub}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   STEP — VIBE & TEMPO (mood + status line + presets temporais)
   ═══════════════════════════════════════════════════════ */

const StepVibeTime = ({ form, setForm }) => {
  const [phIndex] = useState(() => Math.floor(Math.random() * STATUS_PLACEHOLDERS.length))
  const activeNow = getActivePeriod(form.timeSettings)

  const setPreset = (period, patch) => {
    setForm({
      ...form,
      timeSettings: {
        ...form.timeSettings,
        presets: {
          ...form.timeSettings.presets,
          [period]: { ...form.timeSettings.presets[period], ...patch },
        },
      },
    })
  }

  return (
    <div className={styles.stepBody}>
      <h2 className={styles.stepTitle}>
        <span className={styles.stepTitleAccent}>&gt;</span> Qual é a vibe agora?
      </h2>
      <p className={styles.stepLead}>
        Isso é a frase embaixo do seu nome. Dá pra deixar fixa, ou fazer ela <strong>mudar sozinha ao longo do dia</strong>.
      </p>

      {/* Status line + Mood */}
      <div className={styles.fieldBlock}>
        <div className={styles.fieldHead}>
          <label className={styles.fieldLabel}>◆ STATUS LINE <span className={styles.fieldLabelSub}>— até 80 chars</span></label>
          <span className={styles.fieldHintDim}>{form.statusLine.length}/80</span>
        </div>
        <div className={styles.inputRow}>
          <span className={styles.inputPrefix}>▶</span>
          <input className={styles.input} placeholder={STATUS_PLACEHOLDERS[phIndex]}
            maxLength={80} value={form.statusLine}
            onChange={e => setForm({ ...form, statusLine: e.target.value })} />
        </div>
      </div>

      <div className={styles.fieldBlock}>
        <label className={styles.fieldLabel}>✦ MOOD <span className={styles.fieldLabelSub}>— como você tá</span></label>
        <div className={styles.moodGrid}>
          {MOODS.map(m => (
            <button key={m.id} type="button"
              className={`${styles.moodCell} ${form.mood === m.id ? styles.moodCellOn : ''}`}
              onClick={() => setForm({ ...form, mood: m.id })}>
              <span className={styles.moodGlyph}>{m.glyph}</span>
              <span className={styles.moodLabel}>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* DIFERENCIAL: presets temporais */}
      <div className={styles.timeBlock}>
        <div className={styles.timeHeader}>
          <div>
            <div className={styles.timeLabel}>◉ STATUS DINÂMICO <span className={styles.timeNew}>NOVO</span></div>
            <p className={styles.timeDesc}>
              Configure como você aparece em cada período do dia. Seu status troca sozinho.
              O Discord não tem isso.
            </p>
          </div>
          <label className={styles.toggleWrap}>
            <input type="checkbox"
              checked={form.timeSettings.enabled}
              onChange={e => setForm({ ...form, timeSettings: { ...form.timeSettings, enabled: e.target.checked } })} />
            <span className={styles.toggleTrack}>
              <span className={styles.toggleKnob} />
            </span>
            <span className={styles.toggleLabel}>
              {form.timeSettings.enabled ? 'ativo' : 'desativado'}
            </span>
          </label>
        </div>

        {form.timeSettings.enabled && (
          <div className={styles.periodsGrid}>
            {PERIODS.map(p => {
              const preset = form.timeSettings.presets[p.id] || {}
              const isNow = activeNow === p.id
              return (
                <div key={p.id} className={`${styles.periodCard} ${isNow ? styles.periodCardNow : ''}`}>
                  <div className={styles.periodHead}>
                    <span className={styles.periodIcon}>{p.icon}</span>
                    <div>
                      <div className={styles.periodLabel}>{p.label}</div>
                      <div className={styles.periodRange}>{p.range}</div>
                    </div>
                    {isNow && <span className={styles.periodNowBadge}>● AGORA</span>}
                  </div>

                  <div className={styles.periodField}>
                    <label>mood</label>
                    <select className={styles.periodSelect}
                      value={preset.mood || p.defaultMood}
                      onChange={e => setPreset(p.id, { mood: e.target.value })}>
                      {MOODS.map(m => (
                        <option key={m.id} value={m.id}>{m.glyph} {m.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.periodField}>
                    <label>status</label>
                    <input type="text" className={styles.periodInput}
                      placeholder={p.defaultLine} maxLength={60}
                      value={preset.line || ''}
                      onChange={e => setPreset(p.id, { line: e.target.value })} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   STEP 4 — SIGNATURE (playlist de 5 faixas)
   ═══════════════════════════════════════════════════════ */

const StepSignature = ({ form, setForm }) => {
  const setTrack = (i, patch) => {
    const next = [...form.signature]
    next[i] = { ...next[i], ...patch }
    setForm({ ...form, signature: next })
  }

  return (
    <div className={styles.stepBody}>
      <h2 className={styles.stepTitle}>
        <span className={styles.stepTitleAccent}>&gt;</span> A playlist que te define.
      </h2>
      <p className={styles.stepLead}>
        5 faixas que traduzem sua vibe agora. Aparecem no verso do seu card.
        <strong>Pode editar sempre que quiser.</strong> Nenhuma é obrigatória — mas quem preenche, combina mais.
      </p>

      <div className={styles.signatureList}>
        {form.signature.map((s, i) => (
          <div key={i} className={styles.signatureRow}>
            <div className={styles.signatureNum}>{String(i + 1).padStart(2, '0')}</div>
            <div className={styles.signatureFields}>
              <div className={styles.inputRow}>
                <span className={styles.inputPrefix}>♪</span>
                <input className={styles.input}
                  placeholder={i === 0 ? 'música (ex: a thousand miles)' : 'título da música'}
                  maxLength={60} value={s.track}
                  onChange={e => setTrack(i, { track: e.target.value })} />
              </div>
              <div className={styles.inputRow}>
                <span className={styles.inputPrefix}>◇</span>
                <input className={styles.input}
                  placeholder={i === 0 ? 'artista (ex: vanessa carlton)' : 'artista'}
                  maxLength={60} value={s.artist}
                  onChange={e => setTrack(i, { artist: e.target.value })} />
              </div>
            </div>
            {(s.track || s.artist) && (
              <button type="button" className={styles.signatureClear}
                onClick={() => setTrack(i, { track: '', artist: '' })} title="limpar">
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      <div className={styles.signatureNote}>
        <span className={styles.signatureNoteKicker}>// EM BREVE</span>
        <span>integração com Spotify, YouTube Music e Last.fm pra detectar o que tá tocando</span>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   STEP 5 — TEMA
   ═══════════════════════════════════════════════════════ */

const StepTheme = ({ form, setForm }) => {
  const theme = THEMES.find(t => t.id === form.theme) || THEMES[0]

  return (
    <div className={styles.stepBody}>
      <h2 className={styles.stepTitle}>
        <span className={styles.stepTitleAccent}>&gt;</span> Escolha o tema do seu chat.
      </h2>
      <p className={styles.stepLead}>
        Muda a cara do ARKO inteiro depois que você entrar. Veja a prévia ao lado.
      </p>

      <div className={styles.themeList}>
        {THEMES.map(t => {
          const on = form.theme === t.id
          return (
            <button key={t.id} type="button"
              className={`${styles.themeCard} ${on ? styles.themeCardOn : ''}`}
              onClick={() => setForm({ ...form, theme: t.id })}>
              <div className={styles.themeSwatches}>
                <span style={{ background: t.bg }}      className={styles.themeSwatch} />
                <span style={{ background: t.surface }} className={styles.themeSwatch} />
                <span style={{ background: t.accent, boxShadow: `0 0 8px ${t.accent}80` }}
                  className={styles.themeSwatch} />
              </div>
              <div className={styles.themeInfo}>
                <div className={styles.themeLabel}>{t.label}</div>
                <div className={styles.themeSub}>{t.sub}</div>
                <div className={styles.themeMood}>// {t.mood}</div>
              </div>
              <div className={styles.themeRadio}>
                <span className={on ? styles.themeRadioOn : ''} />
              </div>
            </button>
          )
        })}
      </div>

      {/* Preview chat */}
      <div className={styles.previewChat} style={{ background: theme.bg, borderColor: theme.accent }}>
        <div className={styles.previewChatBar} style={{ background: theme.surface }}>
          <div className={styles.previewChatDots}><span /><span /><span /></div>
          <span className={styles.previewChatTitle} style={{ color: theme.text }}># geral</span>
        </div>
        <div className={styles.previewChatBody}>
          <div className={styles.previewChatMsg}>
            <div className={styles.previewChatAva} style={{ borderColor: theme.accent }}>
              <PixelAvatar id="bit" color={theme.accent} size={28} />
            </div>
            <div>
              <div className={styles.previewChatName} style={{ color: theme.accent }}>
                @jupiter <span className={styles.previewChatTime} style={{ color: theme.text, opacity: 0.4 }}>22:34</span>
              </div>
              <div className={styles.previewChatText} style={{ color: theme.text, opacity: 0.85 }}>
                oi, cheguei no arko!
              </div>
            </div>
          </div>
          <div className={styles.previewChatMsg}>
            <div className={styles.previewChatAva} style={{ borderColor: theme.accent }}>
              <PixelAvatar id={form.avatarPixelId} color={theme.accent} size={28} />
            </div>
            <div>
              <div className={styles.previewChatName} style={{ color: theme.accent }}>
                @{form.callsign || 'você'}
                <span className={styles.previewChatTime} style={{ color: theme.text, opacity: 0.4 }}>22:35</span>
              </div>
              <div className={styles.previewChatText} style={{ color: theme.text, opacity: 0.85 }}>
                {form.statusLine || 'testando o arko ' + (theme.id === 'y2k' ? '♡' : theme.id === 'amber' ? '_' : '●')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   SIDEBAR — profile card ao vivo
   ═══════════════════════════════════════════════════════ */

const LiveSidebar = ({ form, currentStep, flipped, setFlipped }) => (
  <aside className={styles.sidebar}>
    <div className={styles.sidebarLabel}>
      ◆ LIVE PROFILE CARD
      <span className={styles.sidebarLabelHint}>clica pra virar</span>
    </div>

    <ProfileCard
      form={form}
      flipped={flipped}
      onFlipToggle={() => setFlipped(f => !f)}
      currentStep={currentStep}
    />

    <div className={styles.sidebarTerminal}>
      <div className={styles.sidebarTermLine}>
        <span className={styles.sidebarTermKey}>SETUP</span>
        <span className={styles.sidebarTermSep}>&gt;</span>
        <span className={styles.sidebarTermTxt}>step_{currentStep}_of_{STEPS.length}</span>
        <span className={styles.sidebarTermOk}>...</span>
      </div>
      <div className={styles.sidebarTermLine}>
        <span className={styles.sidebarTermKey}>USER</span>
        <span className={styles.sidebarTermSep}>&gt;</span>
        <span className={styles.sidebarTermTxt}>
          {form.callsign ? `@${form.callsign}` : 'aguardando_callsign'}
        </span>
        <span className={form.callsign ? styles.sidebarTermOk : styles.sidebarTermWait}>
          {form.callsign ? 'OK' : '...'}
        </span>
      </div>
      {form.timeSettings.enabled && (
        <div className={styles.sidebarTermLine}>
          <span className={styles.sidebarTermKey}>TIME</span>
          <span className={styles.sidebarTermSep}>&gt;</span>
          <span className={styles.sidebarTermTxt}>
            dynamic_status :: {getActivePeriod(form.timeSettings)}
          </span>
          <span className={styles.sidebarTermOk}>ON</span>
        </div>
      )}
    </div>
  </aside>
)

/* ═══════════════════════════════════════════════════════════
   OUTRO BOOT
   ═══════════════════════════════════════════════════════ */

const OUTRO_LINES = [
  { delay: 0,   text: '> finalizing profile card...' },
  { delay: 200, text: '> provisioning /home/user' },
  { delay: 420, text: '> applying theme + dynamic status' },
  { delay: 640, text: '> pressing your card into the collection' },
  { delay: 880, text: '> welcome. your spark is live.' },
]

const OutroBoot = () => {
  const [visible, setVisible] = useState(0)
  useEffect(() => {
    OUTRO_LINES.forEach((l, i) => {
      setTimeout(() => setVisible(n => Math.max(n, i + 1)), l.delay)
    })
  }, [])
  return (
    <div className={styles.outro}>
      <div className={styles.outroInner}>
        {OUTRO_LINES.slice(0, visible).map((l, i) => (
          <div key={i} className={styles.outroLine}>{l.text}</div>
        ))}
        <div className={styles.outroCursor}>▮</div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════
   PÁGINA PRINCIPAL
   ═══════════════════════════════════════════════════════ */

const SetupPage = () => {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    callsign:      '',
    displayName:   '',
    avatarMode:    'pixel',
    avatarPixelId: 'bit',
    avatarUrl:     null,
    cardMaterial:  'paper',
    cardColor:     'arc',
    cardWallpaper: 'none',
    tagline:       '',
    nameStyle:     'solid',
    statusLine:    '',
    mood:          'online',
    timeSettings: {
      enabled: false,
      presets: {
        morning:   { mood: 'focused', line: '' },
        afternoon: { mood: 'online',  line: '' },
        night:     { mood: 'chill',   line: '' },
      },
    },
    signature: [
      { artist: '', track: '' },
      { artist: '', track: '' },
      { artist: '', track: '' },
      { artist: '', track: '' },
      { artist: '', track: '' },
    ],
    theme: 'arko',
  })

  const [step, setStep]       = useState(1)
  const [outro, setOutro]     = useState(false)
  const [fadeKey, setFadeKey] = useState(0)
  const [cardFlipped, setCardFlipped] = useState(false)

  // vira o card automaticamente no step 5 (onde edita playlist/assinatura)
  useEffect(() => {
    if (step === 5) setCardFlipped(true)
    else setCardFlipped(false)
  }, [step])

  const canAdvance = (() => {
    if (step === 1) return form.callsign.length >= 3
    if (step === 2) return (form.avatarMode === 'pixel' || form.avatarUrl) && form.cardMaterial && form.cardColor
    if (step === 3) return !!form.cardWallpaper && !!form.nameStyle  // deco: wallpaper + nameStyle obrigatórios, tagline opcional
    if (step === 4) return !!form.mood
    if (step === 5) return true // playlist é opcional
    if (step === 6) return !!form.theme
    return true
  })()

  const go = (dir) => {
    const next = step + dir
    if (next < 1) return
    if (next > STEPS.length) {
      setOutro(true)
      setTimeout(() => navigate('/home'), 1700)
      return
    }
    setStep(next)
    setFadeKey(k => k + 1)
  }

  return (
    <div className={styles.root}>
      <div className={styles.bgGrid} />
      <div className={styles.watermark}>ARKO</div>

      <AppWindow title="ARKO SETUP WIZARD · v1.0.2" className={styles.window}>
        <div className={styles.layout}>

          <LiveSidebar
            form={form}
            currentStep={step}
            flipped={cardFlipped}
            setFlipped={setCardFlipped}
          />

          <main className={styles.main}>
            <header className={styles.header}>
              <div className={styles.headerTop}>
                <div className={styles.headerTitle}>
                  <span className={styles.headerKicker}>ARKO_SETUP.EXE</span>
                  <h1 className={styles.headerH1}>{STEPS[step - 1].title}</h1>
                  <span className={styles.headerSub}>{STEPS[step - 1].sub}</span>
                </div>
                <div className={styles.headerCounter}>
                  STEP {step} <span>/</span> {STEPS.length}
                </div>
              </div>
              <ProgressBar current={step} />
            </header>

            <div key={fadeKey} className={styles.stepWrap}>
              {step === 1 && <StepIdentity  form={form} setForm={setForm} />}
              {step === 2 && <StepCard      form={form} setForm={setForm} />}
              {step === 3 && <StepDeco      form={form} setForm={setForm} />}
              {step === 4 && <StepVibeTime  form={form} setForm={setForm} />}
              {step === 5 && <StepSignature form={form} setForm={setForm} />}
              {step === 6 && <StepTheme     form={form} setForm={setForm} />}
            </div>

            <footer className={styles.footer}>
              <button type="button" className={styles.btnGhost}
                onClick={() => go(-1)} disabled={step === 1}>
                ← voltar
              </button>

              <div className={styles.footerHint}>
                {!canAdvance && step === 1 && 'callsign precisa de pelo menos 3 caracteres'}
                {!canAdvance && step === 2 && 'escolha avatar, material e cor'}
                {!canAdvance && step === 3 && 'escolha um wallpaper e estilo de nome'}
                {canAdvance && step < STEPS.length && '→ enter pra avançar'}
                {canAdvance && step === STEPS.length && 'tudo pronto — seu card tá lindo'}
              </div>

              <button type="button" className={styles.btnPrimary}
                onClick={() => go(1)} disabled={!canAdvance}>
                {step === STEPS.length ? (
                  <>◆ entrar no arko <span className={styles.btnArrow}>↗</span></>
                ) : (
                  <>avançar <span className={styles.btnArrow}>→</span></>
                )}
              </button>
            </footer>
          </main>

        </div>
      </AppWindow>

      {outro && <OutroBoot />}
    </div>
  )
}

export default SetupPage
