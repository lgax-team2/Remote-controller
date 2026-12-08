// 폰 리모컨 화면 (디자인: 텔레비:ZONE 리모컨 시안).
// 버튼을 누르면 중계 서버로 remote.press 를 보낸다. 방향키·음량·채널은 꾹 누르면 반복.
import { useEffect, useRef, useState } from 'react'
import { connect, type RemoteButton, type Status } from './connection'
import { MicIcon, MinusIcon, PlusIcon, Triangle } from './icons'

// 머리 로고·이름. 로고 파일은 public/logo_lg.svg 에 넣기 (없으면 글자만 보임)
const LOGO_SRC = '/logo_lg.svg'
const BRAND_NAME = '텔레비:ZONE'

const REPEAT_DELAY_MS = 400 // 꾹 누르면 이만큼 뒤부터
const REPEAT_EVERY_MS = 150 // 이 간격으로 반복
const REPEATABLE: RemoteButton[] = ['up', 'down', 'left', 'right', 'vol_up', 'vol_down', 'ch_up', 'ch_down']

export default function App() {
  const [status, setStatus] = useState<Status>('connecting')
  const [talking, setTalking] = useState(false)
  const conn = useRef<ReturnType<typeof connect> | null>(null)
  const timers = useRef<{ delay?: ReturnType<typeof setTimeout>; every?: ReturnType<typeof setInterval> }>({})

  useEffect(() => {
    conn.current = connect(setStatus)
    return () => conn.current?.close()
  }, [])

  const send = (b: RemoteButton) => {
    if (conn.current?.press(b)) navigator.vibrate?.(12)
  }

  const stopRepeat = () => {
    clearTimeout(timers.current.delay)
    clearInterval(timers.current.every)
  }

  // 버튼 공통: 누르는 순간 한 번 보내고, 반복 버튼이면 꾹 누르는 동안 계속
  const press = (b: RemoteButton) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault()
      send(b)
      if (REPEATABLE.includes(b)) {
        stopRepeat()
        timers.current.delay = setTimeout(() => {
          timers.current.every = setInterval(() => send(b), REPEAT_EVERY_MS)
        }, REPEAT_DELAY_MS)
      }
    },
    onPointerUp: stopRepeat,
    onPointerLeave: stopRepeat,
    onPointerCancel: stopRepeat,
  })

  // 말하기: 누르고 있는 동안만 "듣는 중" (음성 인식 연결은 다음 단계)
  const talk = {
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault()
      setTalking(true)
      navigator.vibrate?.(20)
    },
    onPointerUp: () => setTalking(false),
    onPointerLeave: () => setTalking(false),
    onPointerCancel: () => setTalking(false),
  }

  return (
    <main className="remote" onContextMenu={(e) => e.preventDefault()}>
      <header className="brand">
        <img className="logo" src={LOGO_SRC} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />
        <span className="name">{BRAND_NAME}</span>
        <span className={`conn ${status}`} title={status === 'open' ? 'TV와 연결됨' : '연결 안 됨'} />
      </header>

      <button className={`talk ${talking ? 'on' : ''}`} {...talk}>
        <MicIcon />
        <strong>{talking ? '듣고 있어요…' : '눌러서 말하기'}</strong>
        <small>“요리 ZONE 열어줘”</small>
      </button>

      <section className="dpad" aria-label="방향키">
        <div className="quads">
          <button className="quad q-up" aria-label="위" {...press('up')}>
            <Triangle dir="up" />
          </button>
          <button className="quad q-right" aria-label="오른쪽" {...press('right')}>
            <Triangle dir="right" />
          </button>
          <button className="quad q-left" aria-label="왼쪽" {...press('left')}>
            <Triangle dir="left" />
          </button>
          <button className="quad q-down" aria-label="아래" {...press('down')}>
            <Triangle dir="down" />
          </button>
        </div>
        <button className="ok" {...press('ok')}>
          확인
        </button>
      </section>

      <section className="nav-row">
        <button className="pill" {...press('back')}>
          뒤로
        </button>
        <button className="pill" {...press('home')}>
          홈
        </button>
      </section>

      <section className="rockers">
        <div className="rocker">
          <span>음량</span>
          <div className="pair">
            <button aria-label="음량 올리기" {...press('vol_up')}>
              <PlusIcon />
            </button>
            <button aria-label="음량 내리기" {...press('vol_down')}>
              <MinusIcon />
            </button>
          </div>
        </div>
        <div className="rocker">
          <span>채널</span>
          <div className="pair">
            <button aria-label="채널 올리기" {...press('ch_up')}>
              <Triangle dir="up" size={28} />
            </button>
            <button aria-label="채널 내리기" {...press('ch_down')}>
              <Triangle dir="down" size={28} />
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
