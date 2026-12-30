# 겨울질주

드리프트로 달리는 겨울 3D 레이싱. 여덟 코스, 라이벌 일곱 대, 전체 랭킹.

```
브라우저 ──HTTPS──> Cloudflare ─┬─ 정적 파일 (web/)
                                └─ /api/* → Worker (worker/index.js) → D1 (랭킹)
push main → 검사 → API 테스트 → 브라우저 완주 테스트 → 마이그레이션 → 배포 → 인증서·서비스 점검 → 실패 시 롤백
```

## 가장 빠른 배포: GitHub Pages

공개 저장소에서 Settings → Pages → Source를 **GitHub Actions**로 바꾸고 main에 푸시하면 `https://<아이디>.github.io/winter-race/`에 열린다. HTTPS 인증서는 GitHub가 관리한다. 랭킹 서버가 없어서 기록은 각자의 기기에만 남는다. 전체 랭킹까지 쓰려면 아래 Cloudflare 배포를 한다.

## Cloudflare 배포 (랭킹 포함), 처음 한 번

1. [Cloudflare](https://dash.cloudflare.com/sign-up)에 무료로 가입한다.
2. 대시보드의 API Tokens에서 **Edit Cloudflare Workers** 템플릿으로 토큰을 만들고, 권한에 **Account · D1 · Edit**를 추가한다.
3. 이 저장소의 Settings → Secrets and variables → Actions에 시크릿 두 개를 넣는다.

   | 이름 | 값 |
   |---|---|
   | `CLOUDFLARE_API_TOKEN` | 2번에서 만든 토큰 |
   | `CLOUDFLARE_ACCOUNT_ID` | 대시보드 Workers & Pages 화면에 있는 Account ID |

4. Actions → CI/CD → Run workflow. 끝나면 실행 요약에 주소가 나온다.

DB는 파이프라인이 만든다. 계정에 workers.dev 주소가 아직 없으면 GitHub 아이디로 등록한다.
다른 이름을 원하면 첫 배포 전에 저장소 **변수** `WORKERS_SUBDOMAIN`에 적어둔다.

## 인증서

- 기본 주소(`winter-race.<계정>.workers.dev`)는 Cloudflare가 인증서를 발급하고 갱신한다.
- 내 도메인을 쓰려면 도메인을 Cloudflare에 등록하고 저장소 변수 `CUSTOM_DOMAIN`에 `race.example.com`처럼 적은 뒤 다시 배포한다. DNS 레코드와 인증서는 자동으로 만들어진다. 이때 그 도메인의 SSL/TLS 설정에서 **Always Use HTTPS**를 켠다.
- 배포할 때마다 `scripts/verify.mjs`가 인증서 신뢰 여부와 만료일(10일 미만이면 실패)을 확인한다.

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

## 라이선스 표시

`web/vendor`의 three.js 0.147.0은 MIT 라이선스다(`three-LICENSE.txt`).
