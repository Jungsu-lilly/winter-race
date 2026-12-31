# Snow Drift Club

드리프트로 달리는 겨울 3D 레이싱. 열다섯 코스, 라이벌 일곱 대, 전체 랭킹, 친구와 하는 실시간 팀전.

```
브라우저 ──HTTPS──> Cloudflare ─┬─ 정적 파일 (web/)
                                └─ /api/* → Worker (worker/index.js) ─┬─ D1 (랭킹)
                                                                      └─ Durable Object (worker/room.js, 팀전 방)
push main → 검사 → API 테스트 → 브라우저 완주 테스트 → 마이그레이션 → 배포 → 인증서·서비스 점검 → 실패 시 롤백
```

## 가장 빠른 배포: GitHub Pages

공개 저장소에서 Settings → Pages → Source를 **GitHub Actions**로 바꾸고 main에 푸시하면 `https://<아이디>.github.io/winter-race/`에 열린다. HTTPS 인증서는 GitHub가 관리한다. 이것만으로는 혼자 달리기만 된다. 전체 랭킹과 팀전을 쓰려면 아래 Cloudflare 배포를 한다. 연결한 뒤에는 이 GitHub Pages 주소에서도 랭킹과 팀전이 켜진다.

## Cloudflare 배포 (랭킹과 팀전), 처음 한 번

1. [Cloudflare](https://dash.cloudflare.com/sign-up)에 무료로 가입한다.
2. 대시보드의 API Tokens에서 **Edit Cloudflare Workers** 템플릿으로 토큰을 만들고, 권한에 **Account · D1 · Edit**를 추가한다.
3. 이 저장소의 Settings → Secrets and variables → Actions에 시크릿을 넣는다. 계정이 하나면 토큰만 있어도 된다.

   | 이름 | 값 |
   |---|---|
   | `CLOUDFLARE_API_TOKEN` | 2번에서 만든 토큰 |
   | `CLOUDFLARE_ACCOUNT_ID` | (계정이 여러 개일 때만) 대시보드 Workers & Pages 화면에 있는 Account ID |

4. Actions → CI/CD → Run workflow. 끝나면 실행 요약에 주소가 나온다.

DB는 파이프라인이 만든다. 계정에 workers.dev 주소가 아직 없으면 GitHub 아이디로 등록한다.
다른 이름을 원하면 첫 배포 전에 저장소 **변수** `WORKERS_SUBDOMAIN`에 적어둔다.

## 인증서

- 기본 주소(`winter-race.<계정>.workers.dev`)는 Cloudflare가 인증서를 발급하고 갱신한다.
- 내 도메인을 쓰려면 도메인을 Cloudflare에 등록하고 저장소 변수 `CUSTOM_DOMAIN`에 `race.example.com`처럼 적은 뒤 다시 배포한다. DNS 레코드와 인증서는 자동으로 만들어진다. 이때 그 도메인의 SSL/TLS 설정에서 **Always Use HTTPS**를 켠다.
- 배포할 때마다 `scripts/verify.mjs`가 인증서 신뢰 여부와 만료일(10일 미만이면 실패)을 확인한다.

## itch.io에 올리기

- 게임은 itch.io 페이지 안의 iframe에서 itch 전용 주소(`https://html-classic.itch.zone`)로 열린다. 서버는 그 주소를 `ALLOW_ORIGIN`에 넣어 랭킹과 팀전을 허용한다. 주소가 다르면 저장소 변수 `EXTRA_ORIGINS`에 쉼표로 적고 다시 배포한다.
- main에 푸시해 배포가 끝나면 Actions 실행 화면 아래 **winter-race-itch** 아티팩트를 받는다. 받은 zip이 그대로 업로드 파일이다(맨 위에 `index.html`).
- 직접 만들 때: `RACE_API=https://<서버 주소>/api npm run itch` → `itch/winter-race-itch.zip`.
- 저장소 변수 `ITCH_URL`에 itch.io 게임 페이지 주소를 적으면 공유·초대 버튼이 그 페이지를 알려준다. 초대받은 사람은 팀전에서 방 코드 5자리를 입력해 들어온다.
- 기록·크레딧은 기기의 브라우저 저장소에 있어서, itch.io에서 연 게임과 기존 사이트의 저장은 따로다. 이어하기 코드로 옮길 수 있다.

## 로컬 실행

```sh
npm ci
npm run dev     # http://localhost:8787
npm test        # 랭킹 API
npx playwright install chromium && npm run build && npm run smoke
```

## 랭킹

이름과 코스별 최고 기록만 저장한다. 로그인 대신 브라우저가 만든 비밀 키로 본인 기록을 구분하므로, 브라우저 데이터를 지우면 같은 기록을 이어서 갱신할 수 없다.
서버는 물리적으로 불가능한 시간, 남의 기록 수정, 과도한 요청을 막는다. 다만 게임 계산이 브라우저에서 이뤄지므로 그럴듯한 조작 기록까지 막지는 못한다.

기록 지우기:

```sh
npx wrangler d1 execute winter-race-db --remote --command "DELETE FROM scores WHERE player_id = 'p-...'"
```

## 팀전

- 방 하나가 Durable Object 하나이고, 최대 8명이 WebSocket으로 붙는다. 각 폰은 자기 차만 계산해 1초에 약 12번 위치를 보내고, 서버는 그대로 나눠 준다.
- 방장만 코스를 고르고, 시작하고, 내보낼 수 있다. 모두 준비하고 두 팀에 한 명 이상 있어야 시작된다. 내보낸 사람은 그 방에 다시 못 들어온다.
- 대기실에서 연결이 끊기면 60초 동안 자리를 지킨다. 방장이 돌아오지 않으면 다음 사람이 방장이 된다.
- 1등이 들어오고 30초 뒤에 마감한다. 팀 점수는 순위 점수(10, 8, 6, 5, 4, 3, 2, 1)의 평균이다.
- 크레딧은 완주한 사람만 받는다: 승리 20, 패배 8, 전체 1등 +5, 두 명을 넘는 인원마다 +2. 값은 `worker/room.js`의 `credit`에 있다.
- 방 채팅은 한 번에 60자, 5초에 5번까지이고 서버에 저장하지 않는다.
- 크레딧과 해금은 기기에 저장된다. 개발자 도구로 고치는 것까지 막지는 않는다.
- 무료 플랜 한도(하루 요청 10만 건, 받은 메시지 20개가 1건)로 8명 경기를 하루 100판 넘게 할 수 있다.

## 오늘의 미션, 친구 초대, 유니크 파츠

- 메뉴의 선물 버튼이 미션 창이다. 미션은 기기 날짜로 하루 세 개이고(첫 번째는 늘 '완주 3번'), 깨면 받기를 눌러 30 크레딧을 받는다. 셋 다 받으면 40 + 연속 일수 × 10(최대 7일) 보너스. 값은 `web/game.js`의 `MS`, `MS_CR`, `MS_ALL`, `MS_DAY`에 있다.
- 친구 초대: 미션 창의 초대 링크는 주소 끝에 `?r=<내 아이디 16자리>`가 붙는다. 그 링크로 처음 온 기기(기록이 하나도 없을 때)가 한 판을 끝내고 차고가 서버에 저장되면 `POST /api/invite`로 알린다. 서버는 차고에 물리적으로 가능한 완주 기록이 있는지, 이미 초대받은 사람인지, 서로 초대한 사이인지 본다.
- 초대한 사람은 하루 5명(`worker/index.js`의 `INVITE_DAY`)까지, 같은 곳(접속 주소)에서 온 사람은 한 번만 보상을 받는다. 접속 주소는 초대한 사람과 묶은 해시로만 남긴다. 보상(초대한 사람 150, 온 친구 100)은 기기가 더한다.
- itch.io에서는 주소 뒤에 붙인 값이 게임까지 오지 않아서, 초대 링크는 Cloudflare 게임 사이트로 간다. 공유 버튼이 itch 페이지로 가던 것은 초대 보상이 없는 경우(서버 없음)에만 남는다.
- 유니크 파츠 네 개(오로라 코어 6,000, 다이아 스파이크 6,000, 혜성 분사구 8,000, 눈의 여왕 왕관 12,000)는 크레딧으로만 얻는다. 처음부터 ★★★이고 단점이 없다. 파츠 기록이라 파츠 랭킹에서 겨룬다.
- 메뉴의 물음표 버튼이 자주 묻는 질문이다. 저장소 변수 `CONTACT_URL`에 `https://...` 또는 `mailto:...`를 적으면 맨 아래에 문의하기 버튼이 생긴다. 비어 있으면 게임 페이지 댓글로 알려 달라는 문장이 나온다.
- 크레딧과 미션은 기기에 저장되므로 개발자 도구로 고치는 것까지 막지는 않는다. 서버가 지키는 것은 초대 인원 수다.

## EXTREME

- 잠긴 코스다. 같은 이름의 일반 코스(`need`)에서 혼자 달려 1등을 하면 열린다. 예전에 코드나 크레딧으로 연 기기는 그대로 열려 있다.
- 혼자 달릴 때는 제한 시간이 있다. 코스의 `lim`이 [처음 시간, 갈림점마다 더해 주는 시간]이고, 다 쓰면 잡혀서 끝난다.
- 팀전에서는 방장이 열어 둔 사람이면 고를 수 있고, 제한 시간 없이 순위로 겨룬다.

## 라이선스 표시

`web/vendor`의 three.js 0.147.0은 MIT 라이선스다(`three-LICENSE.txt`).
