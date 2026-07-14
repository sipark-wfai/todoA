// 사용자 매뉴얼용 화면 캡처 스크립트 (Playwright)
// 사용: node scripts/capture.mjs  (dev 서버가 5173에서 실행 중이어야 함)
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:5173";
const OUT = "todoAdocs/manual/images";
mkdirSync(OUT, { recursive: true });

const shots = [];
async function shot(page, name) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  shots.push(name);
  console.log("✓", name);
}

const browser = await chromium.launch();

// ─────────── 데스크톱 ───────────
const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto(BASE);
await page.waitForSelector("text=보고서 초안 작성");

// 1. 메인 (라이트)
await shot(page, "01-main-light");

// 2. 다크 모드
await page.click('button[aria-label*="다크 모드로 전환"]');
await shot(page, "02-main-dark");
await page.click('button[aria-label*="라이트 모드로 전환"]'); // 복귀

// 3. 빠른 추가 (입력만)
const quick = page.locator('input[aria-label="빠른 할 일 추가"]');
await quick.click();
await quick.fill("내일까지 발표자료 만들기");
await shot(page, "03-quickadd");
await quick.fill("");

// 4. 상세/편집 패널
await page.locator(".row .body").first().click();
await page.waitForSelector("text=할 일 편집");
await shot(page, "04-detail-panel");
await page.keyboard.press("Escape");

// 5. 오늘 뷰
await page.locator("nav[aria-label='뷰 및 필터'] button", { hasText: "오늘" }).first().click();
await page.waitForTimeout(200);
await shot(page, "05-view-today");

// 6. 완료 뷰 (완료 처리된 항목)
await page.locator("nav[aria-label='뷰 및 필터'] button", { hasText: "완료" }).first().click();
await page.waitForTimeout(200);
await shot(page, "06-view-done");
await page.locator("nav[aria-label='뷰 및 필터'] button", { hasText: "전체" }).first().click();

// 7. 검색
const search = page.locator('input[aria-label="할 일 검색"]');
await search.click();
await search.fill("회의");
await page.waitForTimeout(200);
await shot(page, "07-search");
await search.fill("");

// 8. 빈 상태
await search.fill("존재하지않는할일zzz");
await page.waitForTimeout(200);
await shot(page, "08-empty");
await search.fill("");

// 9. 프로젝트 추가 (인라인 입력)
await page.locator("button", { hasText: "프로젝트 추가" }).first().click();
await page.waitForTimeout(150);
await page.locator('input[aria-label="새 프로젝트 이름"]').fill("여행");
await shot(page, "09-add-project");
await page.keyboard.press("Escape");

// 10. 삭제 Undo 토스트
await page.locator(".row").first().hover();
await page.locator('.row button[aria-label="삭제"]').first().click();
await page.waitForSelector("text=실행취소");
await shot(page, "10-undo-toast");

// ─────────── 모바일 ───────────
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const mpage = await mctx.newPage();
await mpage.goto(BASE);
await mpage.waitForSelector("text=팀 회의 준비");

// 11. 모바일 목록 + 하단 탭
await shot(mpage, "11-mobile-list");

// 12. 모바일 상세 (전체화면)
await mpage.locator(".row .body").first().click();
await mpage.waitForSelector("text=할 일 편집");
await shot(mpage, "12-mobile-detail");

// 13. 모바일 사이드바 드로어
await mpage.keyboard.press("Escape");
await mpage.locator('button[aria-label="메뉴 열기"]').click();
await mpage.waitForTimeout(300);
await shot(mpage, "13-mobile-drawer");

await browser.close();
console.log(`\n완료: ${shots.length}개 캡처 → ${OUT}`);
