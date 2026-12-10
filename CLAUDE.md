# CLAUDE.md

Yiting Huang 的個人作品集網站（https://yiting.space）。Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion，部署在 Vercel（push 即建置，無額外設定）。

## 指令

```bash
npm run dev      # 開發伺服器 localhost:3000（保持常駐，截圖後不要關掉）
npm run build    # 正式建置
npm run lint     # eslint（next core-web-vitals + typescript 規則）
npx tsc --noEmit # 型別檢查
```

沒有測試框架。驗證方式是 `tsc` + `eslint`，再 `curl` 或在瀏覽器實際打開受影響的頁面確認。

## 動手前必讀的專案 skill

- **`design-system`**（`.claude/skills/design-system/SKILL.md`）：只要改到任何 `.tsx` / `.css` 就先讀。色彩、字級、間距、陰影一律用 `app/globals.css` `@theme inline` 裡的 token，不可在元件裡寫死 hex / px / rgba；按鈕、卡片、標籤要用共用元件（`Button`、`GlassCard`、`TagChip`…），不可手刻。需要的值不在 token 裡就先停下來問。
- **`case-study-copy`**（`.claude/skills/case-study-copy/SKILL.md`）：改 `data/caseStudies.ts` 的 title / subtitle / description / tags，或使用者說「更新」／貼 Notion 連結時先讀。文案的 single source of truth 在 Notion。

## 架構

**頁面（`app/`）**
- `page.tsx` — 首頁：`Hero` → `AiProjectsSection` → `WorkSection` → `TestimonialsSection`
- `about/page.tsx` — 關於頁（`JourneyTimeline`、`OutsideWork`）
- `case-study/page.tsx` — 案例索引（`CaseStudyIndex` + `FilterPills`）
- `case-study/[slug]/page.tsx` — 動態案例頁，`generateStaticParams` 從 `caseStudies` 產生，交給 `components/case-study/CaseStudyView.tsx` 渲染
- `layout.tsx` — 字型（Source Serif 4、Source Sans 3、Caveat 僅用於 Hero 手寫註解）、全站 metadata、`Header` / `Footer` / `ChatWidget`
- `sitemap.ts` — **手動維護的清單**，新增案例頁時要自己加
- 舊網址的 301 redirect 在 `next.config.ts`

**內容資料（`data/`）** — 內容與版面分離，新增案例只改資料不改版面：
- `caseStudies.ts`：兩組以 `slug` 對應但**彼此獨立**的陣列
  - `workItems[]`（`WorkItem`）：首頁／索引頁的卡片，`caseStudySlug` 連到案例頁，`hideFromHome` 可隱藏
  - `caseStudies[]`（`CaseStudy`）：完整案例，由 `sections[]` → `blocks[]` 組成。`CaseStudyBlock` 是 discriminated union（`paragraph`、`heading`、`toggle`、`spotlight`、`statRow`、`image`、`videoFile`、`imageCollage`、`feedbackGrid`、`featureShowcase`…），由 `components/case-study/CaseStudyBlock.tsx` 依 `type` 分派渲染。新增 block 種類要同時改型別和 renderer。
- `testimonials.ts`：推薦語資料

**行內標記**：資料裡的字串用 `components/renderInline.tsx` 解析，`**粗體**` → `<strong>`，`==重點==` → `text-cta-text` 強調色。

**共用工具**：`lib/utils.ts` 的 `cn()`（clsx + tailwind-merge），元件接受外部 `className` 時用它合併。`className` 只用於版面／定位，顏色、padding、hover 等由明確的 variant prop 控制。

**動畫**：`components/Reveal.tsx` 負責進場 fade-up，尊重 `prefers-reduced-motion`；`useReducedMotion()` 只能影響 transition，不能改變渲染的元素（否則 hydration 不一致）。很高的區塊要傳 `amount="some"`，否則永遠不會觸發而維持透明。

**Metadata 陷阱**：子頁面定義 `openGraph` / `twitter` 時 Next.js 是淺層取代而非合併，所以每頁都要重寫 `images` 和 `card: "summary_large_image"`。

## AI 聊天機器人（「Yiting AI」）

- `components/ChatWidget.tsx`：前端面板，對話歷史只存在 client，每次請求整段重送。桌機是右下浮動按鈕；手機版的觸發按鈕在 `Header` 的 nav 列，開啟後全螢幕。
- `components/ChatWidgetProvider.tsx`：`Header` 與 `ChatWidget` 在 layout 裡是兄弟元件，開關狀態透過這個 context 共用（`useChatWidget()`）。
- `app/api/chat/session/route.ts`：開啟時簽發 30 分鐘的 HMAC session token（httpOnly cookie，`lib/chat/session.ts`）。
- `app/api/chat/route.ts`：驗證 token → rate limit → 以 `claude-haiku-4-5-20251001` 串流回覆。串流開始後的錯誤以 `STREAM_ERROR_MARKER` 前綴通知前端。Node runtime（需要 `crypto`）。
- `lib/chat/rate-limit.ts`：記憶體內 `Map`，以 sessionId 為 key；每分鐘 5 次、每 session 最多 10 輪。**`MAX_TURNS_PER_SESSION` 在 `ChatWidget.tsx` 有一份複本，改數字時兩邊要同步。**
- `lib/chatbot/knowledge.ts`：直接塞進 system prompt 的知識庫（非 RAG）。只能包含網站上已公開的事實；網站文案（About、JourneyTimeline、Hero、caseStudies）改動時要手動同步這份檔案。

環境變數（見 `.env.local.example`）：`ANTHROPIC_API_KEY`、`CHAT_SESSION_SECRET`。沒設定也能 build，只有實際聊天請求會失敗。

## 其他

- 靜態素材在 `public/images/`、`public/videos/`（檔名含空格，引用時注意）。
- `.claude/` 只有 `skills/` 進版控，其餘是本機設定。
- README 提到的 `legacy-static/` 已不在 repo 中（被 gitignore）。
