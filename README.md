# todoA

개인용 TODO 앱 · **SvelteKit(Svelte 5) + SQLite**

빠른 캡처, 뷰(전체·오늘·예정·완료), 필터·정렬·검색, 프로젝트/태그, 다크모드, 접근성(키보드 조작)을 갖춘 로컬 실행 MVP.

> 📖 사용법은 [사용자 매뉴얼](todoAdocs/manual/사용자매뉴얼.md)(화면 캡처 포함)을 참고하세요.

## 기술 스택
- **프론트**: SvelteKit 2, Svelte 5 runes, TypeScript
- **백엔드**: SvelteKit 서버(API 라우트) + SQLite
- **DB**: better-sqlite3 + Drizzle ORM (마이그레이션: drizzle-kit)
- **검증**: Zod · **테스트**: Vitest · **배포**: adapter-node

## 개발
```bash
npm install
npm run dev        # http://localhost:5173
```
최초 기동 시 `data/todoA.db`가 자동 생성되고(마이그레이션 적용) 샘플 데이터가 시드됩니다.

## 명령어
| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` / `node build/index.js` | 프로덕션 빌드·실행 |
| `npm test` | Vitest 단위 테스트 |
| `npm run check` | 타입 체크(svelte-check) |
| `npm run db:generate` | 스키마 → 마이그레이션 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |

## 구조
```
src/
├─ routes/
│  ├─ +page.svelte / +page.server.ts   # 메인 화면 · SSR 데이터 로드
│  └─ api/{todos,projects,tags}/        # REST 엔드포인트
├─ lib/
│  ├─ components/                       # UI 컴포넌트
│  ├─ stores/                           # 클라이언트 상태(runes)
│  ├─ api.ts · date.ts · types.ts
│  └─ server/                           # 서버 전용
│     ├─ db/{schema,index,bootstrap,migrations}
│     ├─ repositories/                  # 쿼리 계층
│     ├─ validation.ts · http.ts
data/todoA.db                           # SQLite (gitignore)
```

## 설계 문서
분석·설계 산출물은 [`todoAdocs/`](todoAdocs/)에 있습니다.
- 분석: [요구사항](todoAdocs/analysis/A1-요구사항정의서.md) · [기능](todoAdocs/analysis/A2-기능목록.md) · [NFR](todoAdocs/analysis/A5-비기능요구사항.md)
- 설계: [아키텍처](todoAdocs/design/B1-아키텍처.md) · [데이터모델](todoAdocs/design/B2-데이터모델.md) · [API](todoAdocs/design/B4-API설계.md) · [배포](todoAdocs/design/C4-배포운영.md)

## 배포
[C4 배포·운영](todoAdocs/design/C4-배포운영.md) 참고. SQLite 특성상 상시 실행 Node 서버 + 영속 볼륨(`data/`)이 필요합니다.
