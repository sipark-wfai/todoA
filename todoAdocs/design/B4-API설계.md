# B4. API / 서버 인터페이스 설계

> [B1 아키텍처](B1-아키텍처.md) · [B3 DB접근](B3-DB접근설계.md) 기반. SvelteKit 기준.

## 1. 인터페이스 방식
두 가지를 병행한다.
- **Form Actions** (`+page.server.ts`의 `actions`): 점진적 향상, JS 비활성에도 동작하는 기본 폼(추가·수정·삭제).
- **JSON API** (`routes/api/**/+server.ts`): 낙관적 업데이트·세밀한 상호작용(토글·재정렬·검색).

> MVP는 JSON API를 주력으로 하고, 최소한의 form action(추가)로 점진적 향상 보장.

## 2. 데이터 로드 (SSR)
```
GET /            → +page.server.ts load()
  query params: view, project, tag, status, sort, dir, q
  반환: { todos: Todo[], projects: Project[], tags: Tag[], view }
```
- 초기 목록은 서버 `load`로 렌더(P-1). 이후 변경은 아래 API로.

## 3. REST 엔드포인트

### Todos
| 메서드 | 경로 | 설명 | 요청 바디 |
|--------|------|------|-----------|
| GET | `/api/todos` | 목록(필터/정렬/검색) | query: view,project,tag,status,sort,dir,q |
| POST | `/api/todos` | 생성 | `{ title, notes?, dueDate?, priority?, projectId?, tagIds? }` |
| GET | `/api/todos/:id` | 단건 | — |
| PATCH | `/api/todos/:id` | 부분 수정 | `{ title?, notes?, dueDate?, priority?, projectId?, tagIds? }` |
| POST | `/api/todos/:id/toggle` | 완료 토글 | — |
| POST | `/api/todos/:id/reorder` | 재정렬 | `{ sortOrder }` 또는 `{ beforeId, afterId }` |
| DELETE | `/api/todos/:id` | 삭제 | — |

### Projects
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/projects` | 목록 |
| POST | `/api/projects` | 생성 `{ name, color? }` |
| PATCH | `/api/projects/:id` | 수정 `{ name?, color? }` |
| DELETE | `/api/projects/:id` | 삭제(소속 todos는 project_id=null) |

### Tags
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/api/tags` | 목록 |
| POST | `/api/tags` | 생성 `{ name, color? }` |
| DELETE | `/api/tags/:id` | 삭제 |

## 4. 요청/응답 스키마

### Todo (응답 DTO)
```jsonc
{
  "id": 12,
  "title": "보고서 초안",
  "notes": null,
  "completed": false,
  "dueDate": "2026-07-15T00:00:00Z",   // ISO8601 UTC, null 가능
  "priority": 3,                        // 0~3
  "projectId": 2,                       // null 가능
  "tags": [{ "id": 1, "name": "업무", "color": "#3b82f6" }],
  "sortOrder": 1024.0,
  "createdAt": "2026-07-14T09:00:00Z",
  "updatedAt": "2026-07-14T09:00:00Z",
  "completedAt": null
}
```

### 표준 에러 응답
```jsonc
{ "error": { "code": "VALIDATION_ERROR", "message": "title is required", "fields": { "title": "필수" } } }
```
| 상태 | 코드 | 의미 |
|------|------|------|
| 400 | VALIDATION_ERROR | 입력 검증 실패 |
| 404 | NOT_FOUND | 리소스 없음 |
| 409 | CONFLICT | 중복(예: 태그명) |
| 500 | INTERNAL | 서버 오류 |

## 5. 입력 검증 (서버, SEC-1)
```ts
// 예: Zod
const NewTodo = z.object({
  title: z.string().trim().min(1).max(255),
  notes: z.string().max(10000).nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  priority: z.number().int().min(0).max(3).default(0),
  projectId: z.number().int().positive().nullable().optional(),
  tagIds: z.array(z.number().int().positive()).optional(),
});
```
- 모든 쓰기 엔드포인트는 파싱·검증 후 서비스 호출.
- 실패 시 400 + 필드별 메시지.

## 6. 규약
- 시간은 항상 **ISO8601 UTC** 문자열로 주고받음(표시는 클라이언트가 로컬 변환).
- PATCH는 **부분 업데이트**(전달된 필드만 변경).
- 성공 뮤테이션은 **갱신된 리소스 전체**를 반환(클라이언트 재동기화 용이).
- 페이지네이션: MVP는 미적용(개인 데이터 소량). 확장 시 `?limit&cursor`.

## 7. 낙관적 업데이트 연동
클라이언트는 요청 전 UI를 먼저 갱신하고, 응답으로 확정/롤백한다([B8 상태관리](B8-상태관리.md), NFR P-2/D-3).
