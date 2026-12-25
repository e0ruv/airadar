# AIRadar

공식 페이지에서 직접 확인한 **무료 AI 툴 · 무료 플랜 · 오픈소스**를 모은 정적 디렉터리.
Live: https://e0ruv.github.io/airadar/

## 구조

```
airadar/
├─ index.html              # 앱 셸 (히어로 · 검색 · 필터 · 카드 그리드 · 생태계 링크)
├─ css/style.css           # 화이트·라이트 에디토리얼 UI (#ffffff + 헤어라인 #e5e5e7, 단일 액센트 #0066ff, Apple 시스템 폰트)
├─ js/app.js               # data/items.json 로드 → 카테고리·요금·검색 필터 → 카드 렌더
├─ data/items.json         # 검증된 항목 20개 + meta(updated_at, count, update_note)
├─ icons/                  # favicon.svg · apple-touch-icon.png · og-image.png
├─ manifest.webmanifest
├─ robots.txt · sitemap.xml
└─ work/                   # 로컬 테스트·스크린샷 (.gitignore)
```

## 데이터 갱신 방법

`data/items.json`만 고치면 사이트가 그대로 반영됩니다.

- `meta.updated_at`: 마지막 확인 날짜 (YYYY-MM-DD) — 푸터 배지·상단 pill에 자동 표시
- `meta.count`: 항목 수
- 항목 필드: `id`, `name`, `category`(`audio` | `image_video` | `coding` | `design_productivity`),
  `pricing_type`(`free` | `freemium` | `open_source`), `summary`, `free_tier_detail`, `url`,
  `affiliate_url`(없으면 `null`), `tags[]`, `verified_at`, `featured`

### 제휴 링크 붙이기

항목의 `affiliate_url`에 제휴 링크를 넣으면 카드 버튼이 자동으로 그 링크로 바뀌고
`rel="sponsored nofollow noopener"` + "제휴 링크" 라벨이 붙습니다. `null`이면 `url`(공식 주소)이 그대로 쓰입니다.
현재 가짜 제휴 링크·가짜 할인·가짜 마감은 없습니다.

### 규칙

- 새 항목은 공식 페이지에서 URL과 무료 조건을 직접 확인한 뒤에만 추가
- 확인하지 않은 가격·할인·마감·조회수는 쓰지 않음
- `verified_at`은 실제로 확인한 날짜로

## 로컬 미리보기

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

## 테스트

`work/test_airadar.py` (Playwright, Python) — 데스크톱 1440×900 / 모바일 390×844 / 협소 320×568에서
가로 넘침 0, 콘솔·페이지 에러 0, 카테고리·요금·검색 필터, JSON 스키마, SEO 메타, 제휴 링크 폴백을 검증합니다.

```bash
python3 work/test_airadar.py local
python3 work/test_airadar.py live
```
