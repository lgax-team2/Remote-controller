// 중계 서버(server/relay.mjs)와 연결하고 리모컨 버튼을 remote.press 로 보낸다.
// 서버 주소: 주소창 ?server=192.168.0.10:8787 이 있으면 그것, 없으면 "이 페이지를 연 컴퓨터:8787".
// (폰에서 http://노트북IP:5174 로 열면 자동으로 ws://노트북IP:8787/ws (중계 서버) 에 붙음)
// 메시지 모양은 본 레포 contracts/ws.py 의 RemotePress·UiReady 와 같게 맞춰 둠 (나중에 합치기 쉽게).

export type RemoteButton =
  | 'ok' | 'cancel' | 'back' | 'home' | 'ai' | 'input'
  | 'up' | 'down' | 'left' | 'right'
  | 'ch_up' | 'ch_down' | 'vol_up' | 'vol_down'

export type Status = 'connecting' | 'open' | 'closed'

export function serverAddress(): string {
  const fromQuery = new URLSearchParams(location.search).get('server')
  return fromQuery || `${location.hostname}:8787`
}

function envelope(type: string, data: object): string {
  return JSON.stringify({ v: 1, type, ts: new Date().toISOString(), id: crypto.randomUUID(), data })
}

/** 끊기면 2초 뒤 다시 붙는 연결. press(button) 으로 버튼을 보낸다. */
export function connect(onStatus: (s: Status) => void) {
  let ws: WebSocket | null = null
  let stopped = false
  let retry: ReturnType<typeof setTimeout> | undefined

  const open = () => {
    onStatus('connecting')
    ws = new WebSocket(`ws://${serverAddress()}/ws`)
    ws.onopen = () => {
      onStatus('open')
      ws?.send(envelope('ui.ready', { screen: 'remote' }))
    }
    ws.onclose = () => {
      onStatus('closed')
      if (!stopped) retry = setTimeout(open, 2000)
    }
    // 서버가 보내는 clock.tick 등은 리모컨에서는 안 씀
  }
  open()

  return {
    press(button: RemoteButton): boolean {
      if (ws?.readyState !== WebSocket.OPEN) return false
      ws.send(envelope('remote.press', { button }))
      return true
    },
    close() {
      stopped = true
      clearTimeout(retry)
      ws?.close()
    },
  }
}
