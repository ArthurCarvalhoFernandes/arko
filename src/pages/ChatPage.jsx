import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppWindow from '../components/ui/AppWindow'
import styles from './ChatPage.module.css'

const MSGS = [
  { id:1, user:'n3on_ghost', ava:'👻', text:'e ae, testando o ARKO novo', time:'19:32', cont:false },
  { id:2, user:'r3tr0_h4ck', ava:'🤖', text:'cara ficou muito bom esse visual', time:'19:33', cont:false },
  { id:3, user:'n3on_ghost', ava:'👻', text:'melhor que discord pra nós @pixel_mage concorda?', time:'19:34', cont:true },
  { id:4, user:'pixel_mage', ava:'🧙', text:'100% — o design é único', time:'19:35', cont:false },
  { id:5, user:'pixel_mage', ava:'🧙', text:'quando vai ter chamada de voz?', time:'19:36', cont:true },
]

const MEMBERS = [
  { name:'n3on_ghost', ava:'👻', status:'online' },
  { name:'pixel_mage', ava:'🧙', status:'online' },
  { name:'r3tr0_h4ck', ava:'🤖', status:'away' },
  { name:'void_walker', ava:'🌑', status:'offline' },
]

const ChatPage = () => {
  const navigate = useNavigate()
  const [msgs, setMsgs] = useState(MSGS)
  const [input, setInput] = useState('')
  const [activeChannel, setActiveChannel] = useState('geral')
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [msgs])

  const send = () => {
    const text = input.trim()
    if (!text) return
    const now = new Date()
    const t = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`
    setMsgs(m => [...m, { id:Date.now(), user:'você', ava:'⚡', text, time:t, cont:false, mine:true }])
    setInput('')
  }

  const CHANNELS = ['geral','off-topic','links','memes']

  return (
    <div className={styles.root}>
      <AppWindow title={`ARKO · #${activeChannel}`} className={styles.window}>
        <div className={styles.layout}>

          {/* Servers rail */}
          <div className={styles.servers}>
            <div className={`${styles.srvIco} ${styles.srvOn}`}>★</div>
            <div className={styles.sep} />
            <div className={styles.srvIco} onClick={() => navigate('/home')}>🏠</div>
            <div className={styles.srvIco}>🎮</div>
            <div className={styles.sep} />
            <div className={styles.srvAdd}>+</div>
          </div>

          {/* Sidebar de canais */}
          <div className={styles.sidebar}>
            <div className={styles.sideTop}>
              <div className={styles.serverName}>ARKO INC.</div>
            </div>
            <div className={styles.sideList}>
              <div className={styles.catLabel}>CANAIS DE TEXTO</div>
              {CHANNELS.map(ch => (
                <div
                  key={ch}
                  className={`${styles.channel} ${activeChannel===ch ? styles.channelOn : ''}`}
                  onClick={() => setActiveChannel(ch)}
                >
                  <span className={styles.chanHash}>#</span>
                  <span className={styles.chanName}>{ch}</span>
                </div>
              ))}
              <div className={styles.catLabel}>CANAIS DE VOZ</div>
              <div className={styles.channel}>
                <span className={styles.chanHash}>🔊</span>
                <span className={styles.chanName}>lounge</span>
              </div>
            </div>
            <div className={styles.sideFooter}>
              <div className={styles.userAva}>⚡</div>
              <span className={styles.userName}>você</span>
              <button className={styles.settingsBtn}>⚙</button>
            </div>
          </div>

          {/* Main */}
          <div className={styles.main}>
            {/* Header do canal */}
            <div className={styles.chatTop}>
              <span className={styles.chatTopHash}>#</span>
              <span className={styles.chatTopName}>{activeChannel}</span>
              <div className={styles.chatTopSep} />
              <span className={styles.chatTopTopic}>canal principal do servidor</span>
              <button className={styles.topBtn}>👥 4</button>
              <button className={styles.topBtn}>🔍</button>
            </div>

            {/* Mensagens */}
            <div className={styles.messages}>
              <div className={styles.dayDivider}>
                <div className={styles.dayLine} />
                <span className={styles.dayLabel}>HOJE</span>
                <div className={styles.dayLine} />
              </div>

              {msgs.map(msg => msg.cont ? (
                <div key={msg.id} className={styles.msgCont}>
                  <span className={styles.msgContText}>{msg.text}</span>
                </div>
              ) : (
                <div key={msg.id} className={styles.msgGroup}>
                  <div className={styles.msgAva}>{msg.ava}</div>
                  <div className={styles.msgBody}>
                    <div className={styles.msgHeader}>
                      <span className={styles.msgUser}>{msg.user}</span>
                      <span className={styles.msgTime}>{msg.time}</span>
                    </div>
                    <div className={styles.msgText}>{msg.text}</div>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className={styles.inputArea}>
              <div className={styles.inputBox}>
                <input
                  className={styles.inputField}
                  placeholder={`Mensagem em #${activeChannel}`}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key==='Enter' && send()}
                />
                <button className={styles.sendBtn} onClick={send}>ENVIAR ↗</button>
              </div>
            </div>
          </div>

          {/* Membros */}
          <div className={styles.members}>
            <div className={styles.membersHdr}>MEMBROS — {MEMBERS.filter(m=>m.status!=='offline').length} ONLINE</div>
            {MEMBERS.map(m => (
              <div key={m.name} className={styles.memberItem}>
                <div className={`${styles.statusDot} ${styles[m.status]}`} />
                <div className={styles.memberAva}>{m.ava}</div>
                <div>
                  <div className={styles.memberName}>{m.name}</div>
                  <div className={styles.memberStatus}>{m.status}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </AppWindow>
    </div>
  )
}

export default ChatPage
