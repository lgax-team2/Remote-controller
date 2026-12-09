# 텔레비:ZONE 폰 리모컨

폰에 띄우는 리모컨 웹 + 중계 서버. 버튼을 누르면 중계 서버가 TV 웹 화면으로 신호를 넘긴다.

```
폰 리모컨 웹 (:5174) → 중계 서버 (:8787) → TV 웹 화면 (본 레포 frontend)
```

## 실행
```bash
pnpm install
pnpm dev        # 중계 서버 + 리모컨 웹 같이
```
터미널에 찍히는 `http://노트북IP:5174` 를 같은 와이파이의 폰에서 연다.
서버 주소를 직접 주려면 `http://노트북IP:5174/?server=192.168.0.10:8787`.

## 폴더
| 경로 | 내용 |
| --- | --- |
| `server/relay.mjs` | 중계 서버. 리모컨이 보낸 `remote.press` 를 TV 들에 그대로 전달 |
| `src/connection.ts` | 중계 서버 접속(끊기면 2초 뒤 재접속), 버튼 보내기 |
| `src/App.tsx` · `src/remote.css` | 리모컨 화면 (시안 390×844 기준) |
| `src/icons.tsx` | 마이크·화살표·+/− 아이콘 |
| `public/logo.svg` | 로고 파일 자리 (넣으면 이름 옆에 보임) |

## 배포
- 리모컨 웹: Vercel (`https://remote-controller-ff37.vercel.app/`)
- 중계 서버: AWS (`wss://d3gg6c84ek76tu.cloudfront.net/relay`)

### Vercel 환경 변수 `VITE_RELAY_URL`
리모컨이 접속할 중계 서버 주소. **https 페이지라 반드시 `wss://` 주소**여야 한다 (`ws://` 는 브라우저가 막음).

| 이름 | 값 |
| --- | --- |
| `VITE_RELAY_URL` | `wss://d3gg6c84ek76tu.cloudfront.net/relay` |

1. Vercel 프로젝트 → Settings → Environment Variables 에 위 값 추가 (Production·Preview)
2. **다시 배포** (Deployments → Redeploy). `VITE_` 값은 빌드할 때 코드에 박히므로, 넣기만 하고 다시 배포 안 하면 반영 안 됨
3. 로컬 개발은 넣지 않는다 (없으면 `ws://(페이지를 연 컴퓨터):8787/ws`). 로컬에서 AWS 로 붙여 보려면 `.env.local` 에 같은 줄을 넣거나 주소창에 `?server=wss://d3gg6c84ek76tu.cloudfront.net/relay`

접속 주소 고르는 순서: 주소창 `?server=` → `VITE_RELAY_URL` → `ws://(페이지를 연 컴퓨터):8787/ws`

## 주고받는 신호 (본 레포 `contracts/ws.py` 와 같은 모양)
- 접속할 때: `{"type":"ui.ready","data":{"screen":"remote"}}` (TV 는 `"tv"`)
- 버튼: `{"type":"remote.press","data":{"button":"up"}}`
- 버튼 이름: `up` `down` `left` `right` `ok` `back` `home` `vol_up` `vol_down` `ch_up` `ch_down`

## 아직 안 한 것
- TV 쪽 수신기 (본 레포 `frontend/src/remote/`): 중계 서버 접속 + 포커스 이동
- 눌러서 말하기: 지금은 누르는 동안 "듣고 있어요…" 표시만. 음성 인식은 다음 단계
