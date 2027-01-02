# ALEXSOFT — Software Artist Studio

`alexsoft.co.kr`용 GitHub Pages 정적 브랜드 사이트입니다. 각 페이지의 HTML과 공용 `assets/ink.css`·`assets/ink.js`로 동작하며 별도 빌드 과정은 없습니다.

한국어와 영어는 같은 내용을 담은 정적 페이지 쌍으로 관리합니다. 언어 선택 규칙, 전체 번역 갱신, 공통 영역·사이트맵 동기화, 원본 변경 감지와 Chrome 검증은 [다국어 유지관리](docs/localization.md)를 따릅니다. 로컬 검토와 공개 배포는 구분하며, 커밋·푸시는 요청받았을 때 진행합니다.

## 로컬 확인

```bash
python3 -m http.server 8074 --bind 127.0.0.1
```

브라우저에서 `http://127.0.0.1:8074`을 엽니다. `file://`로 직접 열어도 대부분 동작하지만, 배포와 같은 조건은 HTTP 서버에서 확인하는 편이 안전합니다.

## 방문 분석

회사 사이트의 한국어·영어 페이지는 `assets/analytics.js`로 Google Analytics 4 웹 스트림 `G-HDBZ615XDF`를 자동 실행합니다. 기존 동의 화면에서 명시적으로 거부한 브라우저는 저장된 거부 설정을 유지하여 측정하지 않습니다. 별도의 동의 배너와 사이트 내 설정 화면은 표시하지 않습니다.

`contact_click`은 이메일·전화 링크 클릭, `inquiry_submit_attempt`는 양식 제출 시도를 뜻하며 실제 연락이나 접수 완료를 보장하지 않습니다. 이벤트에 양식 내용이나 이메일·전화번호를 담지 않고 페이지 주소의 쿼리와 해시를 제외합니다. 따라서 URL의 UTM 캠페인 정보는 이 설정에서 사용할 수 없습니다. 스트림의 향상된 측정과 광고 개인화 신호는 사용하지 않습니다. 부산·거제 앱 등 별도 프로젝트에는 이 스크립트를 적용하지 않습니다.

## GitHub Pages 배포

1. 변경 전에 `python3 -m unittest discover -s tests -p 'test_public_content.py'`와 `python3 scripts/check-public-content.py`로 공개 콘텐츠 경계를 검사합니다. 이 검사는 비공개 설계서·검토용 데모의 경로, 참조, 기존 파일의 동일한 사본을 거부합니다. 검사 예외를 늘려 자료를 다시 게시하지 않습니다.
2. 검증한 변경을 기본 브랜치 `main`에 푸시합니다. `.github/workflows/pages.yml`은 콘텐츠 경계와 한·영 정합성 검사가 모두 성공한 경우에만 정적 파일을 Pages에 배포합니다. PR에서는 검사만 실행합니다.
3. Repository Settings → Pages의 Source는 `GitHub Actions`를 유지합니다. 브랜치 직접 배포로 되돌리면 배포 전 검사가 우회됩니다.
4. 루트 `CNAME`의 `alexsoft.co.kr`, 기존 DNS와 Enforce HTTPS를 유지합니다. 배포 성공 후 실제 공개 URL의 응답도 확인합니다.

비공개 프로젝트 설계 자료와 검토용 데모는 해당 프로젝트 폴더에서만 관리하며, 이 저장소의 공개 파일이나 로컬 백업으로 복제하지 않습니다. 삭제 커밋은 과거 Git 원문을 지우지 않으므로 과거 이력·배포 산출물의 잔존 여부는 따로 확인합니다.

## 콘텐츠 근거

- **주간보호센터 가족 소식 앱** — 홈의 `#care-preview`와 `/work/#care-app` 및 영어 대응 페이지에 소개한다. 2027-01-01 기준 [센터 공개 사용 안내](https://gracedaycare.co.kr/app-guide/)에 표시된 네 예시 화면을 그대로 사용했다. `screens/{staff-mask,staff-checked,family-home,family-detail}.webp`가 이 저장소의 `assets/work/care-*.webp`에 대응한다. 화면을 교체할 때는 공개용 예시인지 직접 검토한 뒤 `scripts/check-public-content.py`의 해당 지문을 함께 갱신한다. 한·영 페이지의 공식 앱명, 프로젝트 페이지의 Google Play 링크와 `llms.txt`의 사례 링크만 정해진 위치에서 허용한다. 비공개 설계서·데모·로그인 화면·실사용자의 자료는 포함하지 않는다.

- 대표 개인 자격: **AWS Certified Solutions Architect – Professional**. 홈 `#about`와 `/en/#about`의 경력 표 마지막 행에 표시하며, [Credly 공개 배지](https://www.credly.com/badges/d0c993e5-ae64-4601-b926-ca54c0c3af7d/public_url)로 연결한다. 제공받은 공식 PNG를 `assets/certifications/aws-certified-solutions-architect-professional.png`에 원본 바이트 그대로 보관한다. 취득일·최근 취득 표현을 표시하지 않고, 회사 인증·AWS 파트너십·별도의 AWS 실적을 뜻하는 표현을 넣지 않는다. 구조화 데이터에서도 대표 `Person`의 `hasCredential`로만 연결한다.
- `Cascade`(`/work/#cascade`): 공개 저장소 `github.com/alexsoft-hq/Cascade`의 README·CHANGELOG. 스크린샷은 저장소의 `docs/assets/screens/*.png`를 `assets/work/cascade-*.webp`로 변환한 것
- `Mokpyo`(`/work/#mokpyo`, 구 Goalboard): [공개 저장소](https://github.com/alexsoft-hq/Mokpyo)의 README·한국어 설치 안내·MIT 라이선스. 2026-10-15 담당 에이전트 전달과 공개 상태 확인 기준 커밋은 `121f0639849d1bec537da93dae983c0d8e2ffbcc`. 팀 서버에 Docker로 설치해 브라우저로 함께 쓰는 오픈소스이며, 좌석 요금·유료 구독은 없다. 서버·선택 외부 서비스 비용과 ALEXSOFT의 별도 도입·연동·맞춤 개발 비용은 구분한다. 팀 공용 AI는 관리자 공급자 설정을 사용하고, 개인 AI의 MCP 리포트는 Mokpyo 서버의 LLM API 키 없이 동작한다. GitHub Release·공개 사전 빌드 이미지·Jira 직접 동기화·실제 Claude 연결 검증 완료를 주장하지 않는다. 40여 명 팀에서 Jira·시트로 업무를 관리하며 목표와 업무의 연결을 보기 어려워 직접 만들어 사용했다는 경험은 사용자 확인 내용이며 성과 수치를 덧붙이지 않는다. 기존 스크린샷 `assets/work/mokpyo-*.webp`는 이전 로컬 데모의 가상 팀·목표이며 최신 공개 버전 전체 UI나 실제 팀 성과를 입증하지 않는다.
- `ALEXSOFT Bridge`(`/work/#bridge`): 비공개 제품 저장소의 문서와 콘솔 화면(가상 데이터). 문구의 사실 여부는 제품 담당 세션이 확인. 스크린샷은 콘솔 캡처(1478×812)를 `assets/work/bridge-*.webp`로 변환한 것. 제품명에 FHIR를 넣지 않고, HL7·FHIR를 쓰는 페이지에는 HL7 상표 문구를 함께 둔다
- `부산·거제 한눈`(`/work/#cities-in-view`): 부산과 거제의 지형, 흩어진 공공 통계와 사진을 한곳에 모아 살펴볼 수 있도록 만든 비영리 토이 프로젝트를 소개한다. 부산(`/busan-in-view/`)은 16개 구·군 통계·기록사진 651장, 거제(`/geoje-in-view/`)는 18개 면·동 통계·기록사진 763장·실제 Landsat 위성사진 24장과 근로소득·상권·장기요양 자료를 다룬다. 자료별 출처·기준 시점·이용조건을 표시하며 확인되지 않은 값은 추정하지 않는다. 홈 `#products`·`/work/#cities-in-view`·`/en/#products`에서 한 항목으로 묶고, 각 서비스와 출처 안내 페이지는 별도로 연결한다. 기존 `/work/#busan-in-view`·`/work/#geoje-in-view`는 묶음 안의 해당 도시로 연결한다. 화면은 실제 서비스 캡처 `assets/work/busan-map.jpg`·`assets/work/geoje-map.jpg`(1440×1000).
- `/busan-in-view/about/`: JavaScript 없이 읽을 수 있는 서비스 소개·자료 출처·이용 기준. 부산 원본의 `public/about/index.html`을 Pages 빌드에 포함한 산출물이며, 수정할 때는 부산 원본과 함께 맞춘다. 앱과 안내 페이지의 정식 주소·구조화 데이터, 루트 `sitemap.xml`·`llms.txt`도 동기화한다.
- `/geoje-in-view/about/`: JavaScript 없이 읽을 수 있는 자료 출처·이용 기준. 거제 원본 저장소의 `npm run build:pages` 정적 산출물을 `/geoje-in-view/`에 반영한다. 수정 시 원본과 산출물을 함께 맞추고 정식 주소·구조화 데이터·`sitemap.xml`·`llms.txt`를 동기화한다. 수집용 원자료·비공개 검증 파일은 공개 사이트에 복사하지 않는다.
- `The Grace`(`/work/#the-grace`, `/brand-website/#case`, 영어 대응 페이지): 부산 해운대 더 그레이스 시니어 주간보호센터의 브랜드 사이트. 센터 소개·프로그램·이용 안내, 사랑반·행복반 교실을 포함한 실제 시설 사진, 모바일 메뉴·전화 상담·길찾기를 소개한다. 2026-11-10 공개 홈·시설·이용 안내·사이트맵·공유 이미지를 원본 `06ebb4a125ed171d9afee91b955ebe78dc5b7390`과 대조해 일치를 확인했다. 이후 사용자가 전달한 히어로 촬영 배지 제거를 로컬 화면에서 캡처했다. 캡처 당시에는 미커밋·미배포였으며, 최종 확인 시 원본 담당 세션의 `e3d0a57` 커밋과 2026-11-10 15:38 KST 공개 홈에 같은 변경이 반영되어 캡처 원본 HTML과 일치했다. 시설 캡처는 같은 날 확인한 공개 화면이다. 검색 관련 설명은 메타데이터·구조화 데이터·사이트맵 정비 범위이며 순위·트래픽 성과를 뜻하지 않는다. 원본 저장소는 읽기 전용으로 참고하며 미추적 사진·출처 JSON·보정 작업 파일은 가져오지 않는다.
- `CareFlow`: SQLite에서 확인한 82개 도메인 테이블과 장기요양 화면 분석 기록

## 출시 전 확인

- 문의 메일 `contact@alexsoft.co.kr` 연결 완료
- GitHub Pages 도메인/DNS 연결
- 프로젝트별 공개 링크 추가 여부

## 이미지

- `assets/alexsoft-hero.webp`: ALEXSOFT 전용 AI 생성 비주얼
- `assets/brand/alexsoft-signature-hero.webp`: ALEXSOFT의 공식 대표 비주얼 웹 최적화본
- 대표 비주얼 고해상도 원본: 저장소 외부(운영 문서 폴더 `40-브랜드-원본/`)에 보관, 저장소 미추적
- `assets/logo-mark.svg`: AI 콘셉트를 16px까지 선명하게 작동하도록 재구성한 벡터 로고
- `assets/grace-site.webp`(1400×834)·`assets/grace-site-mobile.webp`(390×844): 2026-11-10 더 그레이스 로컬 최신 화면 캡처를 WebP로 변환. 히어로 촬영 배지를 제거한 수정본이며, 캡처 후 `e3d0a57` 공개 홈과 원본 HTML의 일치를 확인했다. 참조의 `?v=20261110`은 이전 캡처 캐시 갱신용이다.
- `assets/grace-facilities-20261110.webp`(1400×1000): 같은 날 공개 `https://gracedaycare.co.kr/facilities.html`에서 캡처한 시설 둘러보기. 캡처·해시 대조·검토 근거는 비공개 `.private/qa-grace-20261110/`에 둔다.
- `assets/work/cascade-*.webp`, `assets/work/mokpyo-*.webp`, `assets/work/bridge-*.webp`: 자체 제품 화면(`/work/`와 홈 `#products`에서 사용)
- `insights/index.html`: 글 목록. 새 글은 `article.post` 블록을 복사해 목록 맨 앞에 넣고(최신이 위), JSON-LD `ItemList`·`sitemap.xml`·`llms.txt`를 함께 갱신한다. 홈 `#insights`는 글과 무관한 고정 소개라 글이 늘어도 고치지 않는다.
- `insights/<slug>/`: 글 한 편. 교육자료 005의 `index.html`·`slides.html`은 articles 원고의 공개 HTML에서 `python3 .private/import_insight.py <materials 폴더> <slug> --no 005 --published YYYY-MM-DD [--modified YYYY-MM-DD]`로 만든다. 스크립트는 원본 본문·스타일·스크립트·이미지를 그대로 두고 사이트 헤더·푸터·정식 주소·OG·JSON-LD·파비콘을 넣는다. `--title`·`--dek`으로 승인된 사이트용 제목·도입 요약을 지정할 수 있다. 재가져오기 후 원문·함께 읽기 링크도 유지한다. 005의 승인 제목은 **ChatGPT로 하루 만에 홍보용 웹사이트 만들고 무료로 운영하기**, 요약은 **작은 가게의 첫 홈페이지를 직접 만들고, GitHub Pages 기본 주소로 별도 호스팅 비용 없이 운영하는 과정을 담았습니다.** 목록 카드 `cover.webp`와 공유 이미지 `og.jpg`는 기존 파일을 사용한다.
- 이전 게시글 001–004는 articles의 `posts/2026/<번호-주제>/article.md`를 원본으로 삼는다. 제목·본문 표현·게시일·강조를 보존한 정적 HTML이며, 각 글의 `images/*.png`는 원본 `images/publish/*.png`와 동일하다. 첫 이미지는 대표 이미지로 한 번만 표시하고 공유 이미지·목록 표지에도 사용한다. 원문은 네이버 링크로 표시하며, 글마다 정식 주소·BlogPosting 데이터·관련 글 링크가 있다. 읽기 스타일은 `insights/article.css`로 관리하며 005의 구성을 따른다: 전체 폭 1180px, 제목·요약·대표 이미지, 왼쪽 목차 180px와 본문 최대 720px. 좁은 화면에서는 목차를 본문 위로 배치한다. 글 001–005의 본문은 데스크톱 18px·모바일 17px, 제목은 최대 48px·모바일 32px로 맞춘다.

| 원고 | Insights 주소 |
|---|---|
| 001-ai-result-quality | `/insights/ai-result-quality/` |
| 002-senior-developer-value | `/insights/senior-developer-value/` |
| 003-automation-without-new-system | `/insights/automation-without-new-system/` |
| 004-when-spreadsheet-needs-system | `/insights/when-spreadsheet-needs-system/` |
| 005-ai-business-website | `/insights/ai-business-website/` |
| 006-cascade-change-impact | `/insights/cascade-change-impact/` |

006 Cascade 글은 articles의 `posts/2026/006-cascade-change-impact/article.md`가 승인 원문입니다. 전체 본문·발전 방향·캡션을 보존하며 001–004와 같은 `article.css`를 사용합니다. 첫 PNG와 캡션은 대표 이미지로 한 번 표시하고, 두 PNG 모두 원본 비율과 바이트를 유지하며 원본 크기로 여는 링크를 제공합니다. `summary`는 리드·목록 카드, `description`은 검색 메타·ItemList에 반영합니다. 2026-09-15 Insights가 첫 게시처이므로 네이버 원문 링크나 `isBasedOn`은 넣지 않습니다. 제품 기능과 배포에 관한 설명은 승인 개정본을 기준으로 합니다. 2026-09-15 개정본은 [Cascade 0.8.11](https://github.com/alexsoft-hq/Cascade/releases/tag/v0.8.11)의 npm 공개 및 배포 패키지 설치·검증 완료를 확인한 뒤 반영했습니다. 합성 주문 예제와 여러 변경을 함께 분석했다는 출처 설명은 유지합니다.

글을 수정하거나 추가하면 목록·개별 글의 제목과 날짜·JSON-LD·`sitemap.xml`·`llms.txt`를 함께 맞춘다. 목록은 원래 게시일 기준 최신순이며, 001–004는 원래 블로그 게시일, 005는 기존 사이트 공개일(2026-09-10)을 유지한다. 사이트 수록·편집일은 `dateModified`로 구분한다. `/blog/`와 푸터의 Naver Blog는 네이버 채널 연결을 유지한다.

## Insights 검색 노출 관리

검색용 요약은 글의 실제 결론과 사례를 담고, 개별 글의 description·OG·Twitter·BlogPosting과 목록 카드·ItemList에 함께 반영한다. 001–004의 사이트용 요약은 원고 frontmatter와 다를 수 있으므로 재가져오기로 덮어쓰지 않는다. 005의 승인된 도입 요약과 상세 검색 설명은 각각 유지한다. 원문 본문·제목·게시일은 보존하며, 본문에서 이전 글을 언급하면 해당 Insights 정식 주소에 연결한다.

글 본문이 끝난 뒤 `함께 읽기` 앞에는 상담 안내(`service-title`)를 두고 관련 서비스 페이지와 상담 예약으로 연결한다. 원문에는 없는 사이트 전용 영역이므로 재가져오기 후 유지한다.

글에는 작성 주체인 알렉스소프트의 소개 링크와 게시일·수정일을 표시한다. BlogPosting의 author는 Organization으로 이름과 홈페이지를 명시하고, WebPage·BreadcrumbList·Insights 목록을 서로 연결한다. 실제 편집일만 `dateModified`와 사이트맵의 `lastmod`에 기록한다. 글을 읽는 데 JavaScript가 필요하지 않아야 한다.

005의 본문 이미지 3장은 `images/website-{owner,workflow,ownership}.webp`에 원본 바이트 그대로 보관한다. 대표 이미지는 우선 로딩하고 나머지는 지연 로딩하며, 실제 크기와 기존 대체 텍스트·AI 삽화 출처를 유지한다. BlogPosting의 image에는 실제 본문 대표 이미지 주소를, 사이트맵에는 본문에 표시하는 이미지 3개 주소를 사용한다. OG 공유 이미지는 기존 `og.jpg`를 유지한다. 교육자료를 재가져오면 이 외부 이미지 주소와 작성자·날짜·검색 미리보기 메타, 승인된 글꼴을 다시 확인한다. 슬라이드는 첫 장 제목만 `h1`로 두고 나머지 장 제목은 `h2.slide-title`로 쓴다. 네이버 사이트 진단이 한 페이지의 `h1` 중복을 경고한다.

`robots.txt`는 Googlebot·Bingbot·OAI-SearchBot·PerplexityBot을 포함한 검색 크롤러에 Insights 수집을 허용한다. 봇별 중복 규칙을 추가하거나 학습용 봇 정책을 임의로 바꾸지 않는다. `concept-02`–`concept-04`는 페이지의 `noindex`로 검색에서 제외하며, 수집기가 이 값을 읽을 수 있도록 `robots.txt`에서 막지 않는다. `llms.txt`는 보조 안내이며 Google 검색·AI 검색 노출의 필수 파일이 아니다. 수집 허용·정상 HTTP 응답·구조화 데이터 유효성과 실제 색인·AI 인용 성과는 구분한다.

이전 `/learn/ai-business-website/`와 `/learn/ai-business-website/slides.html` 주소는 `/insights/ai-business-website/` 아래의 같은 페이지로 즉시 이동한다. GitHub Pages의 정적 호스팅에 맞춰 0초 meta refresh와 목적지 canonical을 사용하며, 이전 주소는 사이트맵에 넣지 않는다.

배포 후 Search Console에서 `/sitemap.xml` 처리 상태, 각 글의 URL 검사(색인 가능 여부·Google이 선택한 canonical), 검색 및 생성형 AI 실적을 확인한다. Bing Webmaster Tools에서도 사이트맵과 URL 검사를 확인한다. 계정에서 직접 확인하지 않은 색인·실적은 완료로 기록하지 않는다.

검토 근거(2026-09-13): [Google AI 검색 지침](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Article 구조화 데이터](https://developers.google.com/search/docs/appearance/structured-data/article), [이미지 SEO](https://developers.google.com/search/docs/appearance/google-images), [OpenAI 검색 크롤러](https://developers.openai.com/api/docs/bots).

대표 비주얼의 의미와 사용 규칙은 `BRAND-ASSETS.md`를 기준으로 합니다.

모든 모션은 `prefers-reduced-motion` 환경에서 정적인 대체 경험으로 전환됩니다.
