# KODEX OTM 배당 대시보드 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** KODEX 미국나스닥100데일리커버드콜OTM(#494300)의 배당락일·지급일·배당금을 한눈에 보여주는 월배당 대시보드를 Next.js로 구축한다.

**Architecture:** `data/dividend.json`을 단일 데이터 소스로 사용하고, `lib/utils.ts`에서 D-day 계산 로직을 담당하며, 세 개의 독립 컴포넌트(`DividendCard`, `StatusMessage`, `HistoryChart`)를 메인 페이지(`app/page.tsx`)에서 조합한다.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts, Vercel

---

## File Map

| 파일 | 역할 |
|---|---|
| `app/layout.tsx` | 루트 레이아웃 (메타데이터, 폰트) |
| `app/page.tsx` | 메인 대시보드 페이지 |
| `app/globals.css` | Tailwind 기본 import |
| `lib/types.ts` | 공유 TypeScript 타입 정의 |
| `lib/utils.ts` | D-day 계산, 상태 판단 유틸 |
| `lib/utils.test.ts` | utils 단위 테스트 |
| `data/dividend.json` | 배당 데이터 (매달 수동 업데이트) |
| `components/DividendCard.tsx` | 배당락일/지급일/배당금 카드 3개 |
| `components/StatusMessage.tsx` | D-day 상태 메시지 배너 |
| `components/HistoryChart.tsx` | Recharts 바 차트 (최근 6개월) |

---

## Task 1: Next.js 프로젝트 초기화

**Files:**
- Create: 프로젝트 루트 전체 (`/Users/david/Documents/work/my-dividend/`)

- [ ] **Step 1: Next.js 프로젝트 생성**

현재 디렉토리에서 실행 (`.`으로 현재 폴더에 생성):

```bash
cd /Users/david/Documents/work/my-dividend
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir=false \
  --import-alias="@/*" \
  --no-turbopack
```

프롬프트가 나오면 모두 기본값(Enter) 선택.

- [ ] **Step 2: Recharts 설치**

```bash
npm install recharts
npm install --save-dev @types/recharts
```

- [ ] **Step 3: 개발 서버 실행 확인**

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속 → Next.js 기본 페이지 확인.

- [ ] **Step 4: 불필요한 보일러플레이트 제거**

`app/page.tsx`를 아래 최소 내용으로 교체:

```tsx
export default function Home() {
  return <main>Dashboard</main>;
}
```

`app/globals.css`를 아래로 교체 (Tailwind 지시문만 유지):

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 5: docs 디렉토리 복원 및 커밋**

```bash
# docs 디렉토리가 create-next-app으로 덮어씌워졌을 수 있으니 확인
ls docs/superpowers/plans/

git add -A
git commit -m "chore: initialize Next.js project with TypeScript, Tailwind, Recharts"
```

---

## Task 2: 타입 정의 + 배당 데이터 JSON

**Files:**
- Create: `lib/types.ts`
- Create: `data/dividend.json`

- [ ] **Step 1: 타입 정의 작성**

`lib/types.ts`:

```typescript
export interface DividendEntry {
  year: number;
  month: number;
  exDividendDate: string; // "YYYY-MM-DD"
  paymentDate: string;    // "YYYY-MM-DD"
  amountPerShare: number; // 원
}

export interface DividendData {
  current: DividendEntry;
  history: DividendEntry[]; // 최신순 정렬
}

export type DividendStatus =
  | "safe"        // 배당락일 3일 이상 남음
  | "urgent"      // 배당락일 1~2일 남음
  | "today"       // 오늘이 배당락일
  | "passed"      // 배당락일 지남, 지급일 전
  | "payment";    // 지급일 당일
```

- [ ] **Step 2: 배당 데이터 JSON 작성**

`data/dividend.json`:

```json
{
  "current": {
    "year": 2025,
    "month": 5,
    "exDividendDate": "2025-05-28",
    "paymentDate": "2025-06-16",
    "amountPerShare": 23
  },
  "history": [
    { "year": 2025, "month": 4, "exDividendDate": "2025-04-28", "paymentDate": "2025-05-16", "amountPerShare": 21 },
    { "year": 2025, "month": 3, "exDividendDate": "2025-03-27", "paymentDate": "2025-04-16", "amountPerShare": 19 },
    { "year": 2025, "month": 2, "exDividendDate": "2025-02-26", "paymentDate": "2025-03-17", "amountPerShare": 22 },
    { "year": 2025, "month": 1, "exDividendDate": "2025-01-28", "paymentDate": "2025-02-17", "amountPerShare": 18 },
    { "year": 2024, "month": 12, "exDividendDate": "2024-12-27", "paymentDate": "2025-01-16", "amountPerShare": 25 }
  ]
}
```

- [ ] **Step 3: 커밋**

```bash
git add lib/types.ts data/dividend.json
git commit -m "feat: add TypeScript types and dividend JSON data"
```

---

## Task 3: D-day 계산 유틸 (TDD)

**Files:**
- Create: `lib/utils.ts`
- Create: `lib/utils.test.ts`

- [ ] **Step 1: Jest 설정 확인**

Next.js는 기본 Jest 설정이 포함돼 있지 않으므로 설치:

```bash
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom ts-jest
```

`jest.config.ts` 생성:

```typescript
import type { Config } from "jest";

const config: Config = {
  testEnvironment: "node",
  transform: {
    "^.+\\.tsx?$": ["ts-jest", {}],
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
};

export default config;
```

`package.json`의 `scripts`에 추가:

```json
"test": "jest"
```

- [ ] **Step 2: 실패하는 테스트 작성**

`lib/utils.test.ts`:

```typescript
import { calcDaysUntil, getDividendStatus, formatKoreanDate } from "./utils";

describe("calcDaysUntil", () => {
  it("오늘 날짜와 같으면 0을 반환한다", () => {
    expect(calcDaysUntil("2026-05-06", "2026-05-06")).toBe(0);
  });

  it("3일 후면 3을 반환한다", () => {
    expect(calcDaysUntil("2026-05-06", "2026-05-09")).toBe(3);
  });

  it("이미 지난 날짜면 음수를 반환한다", () => {
    expect(calcDaysUntil("2026-05-06", "2026-05-01")).toBe(-5);
  });
});

describe("getDividendStatus", () => {
  it("배당락일 5일 전이면 safe", () => {
    expect(getDividendStatus("2026-05-06", "2026-05-11", "2026-06-16")).toBe("safe");
  });

  it("배당락일 2일 전이면 urgent", () => {
    expect(getDividendStatus("2026-05-06", "2026-05-08", "2026-06-16")).toBe("urgent");
  });

  it("오늘이 배당락일이면 today", () => {
    expect(getDividendStatus("2026-05-06", "2026-05-06", "2026-06-16")).toBe("today");
  });

  it("배당락일이 지났고 지급일 전이면 passed", () => {
    expect(getDividendStatus("2026-05-06", "2026-05-01", "2026-06-16")).toBe("passed");
  });

  it("오늘이 지급일이면 payment", () => {
    expect(getDividendStatus("2026-05-06", "2026-04-28", "2026-05-06")).toBe("payment");
  });
});

describe("formatKoreanDate", () => {
  it("YYYY-MM-DD를 M월 D일로 변환한다", () => {
    expect(formatKoreanDate("2026-05-28")).toBe("5월 28일");
  });

  it("앞자리 0을 제거한다", () => {
    expect(formatKoreanDate("2026-01-06")).toBe("1월 6일");
  });
});
```

- [ ] **Step 3: 테스트 실행 → 실패 확인**

```bash
npm test
```

Expected: FAIL (utils.ts 없음)

- [ ] **Step 4: 유틸 구현**

`lib/utils.ts`:

```typescript
import { DividendStatus } from "./types";

/**
 * fromDate 기준으로 toDate까지 남은 일수 계산 (KST 기준 날짜만 비교)
 */
export function calcDaysUntil(fromDate: string, toDate: string): number {
  const from = new Date(fromDate + "T00:00:00");
  const to = new Date(toDate + "T00:00:00");
  const diffMs = to.getTime() - from.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * 오늘 날짜 기준으로 배당 상태를 반환한다
 */
export function getDividendStatus(
  today: string,
  exDividendDate: string,
  paymentDate: string
): DividendStatus {
  const daysToEx = calcDaysUntil(today, exDividendDate);
  const daysToPayment = calcDaysUntil(today, paymentDate);

  if (daysToPayment === 0) return "payment";
  if (daysToEx > 2) return "safe";
  if (daysToEx === 1 || daysToEx === 2) return "urgent";
  if (daysToEx === 0) return "today";
  return "passed"; // daysToEx < 0
}

/**
 * "YYYY-MM-DD" → "M월 D일"
 */
export function formatKoreanDate(dateStr: string): string {
  const [, month, day] = dateStr.split("-");
  return `${parseInt(month)}월 ${parseInt(day)}일`;
}

/**
 * 오늘 날짜를 "YYYY-MM-DD" 형식으로 반환 (KST)
 */
export function getTodayKST(): string {
  const now = new Date();
  // UTC+9 보정
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}
```

- [ ] **Step 5: 테스트 통과 확인**

```bash
npm test
```

Expected: PASS (8 tests)

- [ ] **Step 6: 커밋**

```bash
git add lib/utils.ts lib/utils.test.ts jest.config.ts package.json package-lock.json
git commit -m "feat: add D-day utils with passing tests"
```

---

## Task 4: DividendCard 컴포넌트

**Files:**
- Create: `components/DividendCard.tsx`

- [ ] **Step 1: 컴포넌트 작성**

`components/DividendCard.tsx`:

```tsx
import { DividendEntry } from "@/lib/types";
import { calcDaysUntil, formatKoreanDate, getTodayKST } from "@/lib/utils";

interface Props {
  current: DividendEntry;
}

export default function DividendCard({ current }: Props) {
  const today = getTodayKST();
  const daysToEx = calcDaysUntil(today, current.exDividendDate);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 배당락일 카드 */}
      <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-2">
        <span className="text-sm text-gray-500">📅 배당락일</span>
        <span className="text-2xl font-bold text-gray-800">
          {formatKoreanDate(current.exDividendDate)}
        </span>
        {daysToEx >= 0 && (
          <span className="text-base font-semibold text-blue-500">
            D-{daysToEx === 0 ? "day" : daysToEx}
          </span>
        )}
      </div>

      {/* 지급일 카드 */}
      <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-2">
        <span className="text-sm text-gray-500">💸 지급일</span>
        <span className="text-2xl font-bold text-gray-800">
          {formatKoreanDate(current.paymentDate)}
        </span>
      </div>

      {/* 배당금 카드 */}
      <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-2">
        <span className="text-sm text-gray-500">💵 주당 배당금</span>
        <span className="text-2xl font-bold text-gray-800">
          {current.amountPerShare.toLocaleString()}원
        </span>
        <span className="text-xs text-gray-400">
          {current.year}년 {current.month}월
        </span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 메인 페이지에 임시 연결해 렌더링 확인**

`app/page.tsx`:

```tsx
import dividendData from "@/data/dividend.json";
import DividendCard from "@/components/DividendCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <DividendCard current={dividendData.current} />
    </main>
  );
}
```

`tsconfig.json`에 JSON import 허용 확인 (Next.js 기본값이면 이미 설정됨):

```json
{
  "compilerOptions": {
    "resolveJsonModule": true
  }
}
```

개발 서버에서 카드 3개가 보이는지 확인: `npm run dev`

- [ ] **Step 3: 커밋**

```bash
git add components/DividendCard.tsx app/page.tsx
git commit -m "feat: add DividendCard component"
```

---

## Task 5: StatusMessage 컴포넌트

**Files:**
- Create: `components/StatusMessage.tsx`

- [ ] **Step 1: 컴포넌트 작성**

`components/StatusMessage.tsx`:

```tsx
import { DividendEntry, DividendStatus } from "@/lib/types";
import { formatKoreanDate, getDividendStatus, getTodayKST } from "@/lib/utils";

interface Props {
  current: DividendEntry;
}

const STATUS_CONFIG: Record<
  DividendStatus,
  { bg: string; text: string; icon: string }
> = {
  safe:    { bg: "bg-green-50 border-green-200",  text: "text-green-800", icon: "✅" },
  urgent:  { bg: "bg-yellow-50 border-yellow-200", text: "text-yellow-800", icon: "⚡" },
  today:   { bg: "bg-red-50 border-red-200",      text: "text-red-800",   icon: "🔔" },
  passed:  { bg: "bg-gray-50 border-gray-200",    text: "text-gray-700",  icon: "ℹ️" },
  payment: { bg: "bg-green-50 border-green-300",  text: "text-green-900", icon: "🎉" },
};

function getMessage(status: DividendStatus, entry: DividendEntry): string {
  const exDate = formatKoreanDate(entry.exDividendDate);
  const payDate = formatKoreanDate(entry.paymentDate);

  switch (status) {
    case "safe":
      return `${entry.month}월 배당 — ${exDate}까지 보유하면 이번 달 배당 받아요`;
    case "urgent":
      return `배당락일이 얼마 안 남았어요! ${exDate}까지 서두르세요 🏃`;
    case "today":
      return `오늘(${exDate})이 배당락 마지막 날이에요!`;
    case "passed":
      return `이번 달 배당락이 지났어요. 지급일은 ${payDate}이에요`;
    case "payment":
      return `오늘 배당금이 지급돼요! 💰`;
  }
}

export default function StatusMessage({ current }: Props) {
  const today = getTodayKST();
  const status = getDividendStatus(today, current.exDividendDate, current.paymentDate);
  const config = STATUS_CONFIG[status];
  const message = getMessage(status, current);

  return (
    <div className={`rounded-2xl border px-6 py-4 ${config.bg}`}>
      <p className={`text-base font-semibold ${config.text}`}>
        {config.icon} {message}
      </p>
    </div>
  );
}
```

- [ ] **Step 2: 메인 페이지에 추가해 렌더링 확인**

`app/page.tsx`:

```tsx
import dividendData from "@/data/dividend.json";
import DividendCard from "@/components/DividendCard";
import StatusMessage from "@/components/StatusMessage";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 p-6 flex flex-col gap-6">
      <DividendCard current={dividendData.current} />
      <StatusMessage current={dividendData.current} />
    </main>
  );
}
```

개발 서버에서 상태 배너가 올바른 색상·메시지로 표시되는지 확인.

- [ ] **Step 3: 커밋**

```bash
git add components/StatusMessage.tsx app/page.tsx
git commit -m "feat: add StatusMessage component with status-based styling"
```

---

## Task 6: HistoryChart 컴포넌트

**Files:**
- Create: `components/HistoryChart.tsx`

- [ ] **Step 1: 컴포넌트 작성**

Recharts는 클라이언트 사이드 렌더링이 필요하므로 `"use client"` 지시문이 필요하다.

`components/HistoryChart.tsx`:

```tsx
"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { DividendEntry } from "@/lib/types";

interface Props {
  history: DividendEntry[];
  current: DividendEntry;
}

export default function HistoryChart({ history, current }: Props) {
  // current + history 합쳐서 최근 6개월 (최신순 → 오래된 순으로 차트 표시)
  const all = [current, ...history].slice(0, 6).reverse();

  const data = all.map((entry) => ({
    label: `${entry.month}월`,
    amount: entry.amountPerShare,
  }));

  const maxAmount = Math.max(...data.map((d) => d.amount));

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="text-sm font-semibold text-gray-500 mb-4">
        최근 6개월 배당금 추이 (원/주)
      </h2>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 13, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value: number) => [`${value}원`, "주당 배당금"]}
            contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
          />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.amount === maxAmount ? "#3b82f6" : "#bfdbfe"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 2: 메인 페이지에 추가해 렌더링 확인**

`app/page.tsx`:

```tsx
import dividendData from "@/data/dividend.json";
import DividendCard from "@/components/DividendCard";
import StatusMessage from "@/components/StatusMessage";
import HistoryChart from "@/components/HistoryChart";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 p-6 flex flex-col gap-6">
      <DividendCard current={dividendData.current} />
      <StatusMessage current={dividendData.current} />
      <HistoryChart history={dividendData.history} current={dividendData.current} />
    </main>
  );
}
```

개발 서버에서 바 차트가 정상 렌더링되는지 확인 (`npm run dev`).

- [ ] **Step 3: 커밋**

```bash
git add components/HistoryChart.tsx app/page.tsx
git commit -m "feat: add HistoryChart component with Recharts"
```

---

## Task 7: 메인 페이지 완성 (헤더 + 레이아웃)

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: 레이아웃 메타데이터 설정**

`app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KODEX OTM 배당 대시보드",
  description: "KODEX 미국나스닥100데일리커버드콜OTM #494300 월배당 정보",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: 메인 페이지 헤더 + 최종 레이아웃**

`app/page.tsx`:

```tsx
import dividendData from "@/data/dividend.json";
import DividendCard from "@/components/DividendCard";
import StatusMessage from "@/components/StatusMessage";
import HistoryChart from "@/components/HistoryChart";

export default function Home() {
  const { current, history } = dividendData;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
        {/* 헤더 */}
        <header className="text-center">
          <h1 className="text-xl font-bold text-gray-900 leading-tight">
            KODEX 미국나스닥100<br className="sm:hidden" />데일리커버드콜OTM
          </h1>
          <p className="text-sm text-gray-400 mt-1">#494300 · 월배당 ETF</p>
        </header>

        {/* 카드 3개 */}
        <DividendCard current={current} />

        {/* 상태 메시지 */}
        <StatusMessage current={current} />

        {/* 히스토리 차트 */}
        <HistoryChart history={history} current={current} />

        {/* 푸터 */}
        <footer className="text-center text-xs text-gray-300 pb-4">
          데이터는 매달 수동으로 업데이트됩니다
        </footer>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: 브라우저에서 전체 레이아웃 확인**

`npm run dev` → `http://localhost:3000`

확인 항목:
- 헤더 텍스트 표시
- 카드 3개 (배당락일/지급일/배당금)
- 상태 배너 (배경색 + 메시지)
- 바 차트 (6개월 데이터)
- 푸터

- [ ] **Step 4: 커밋**

```bash
git add app/page.tsx app/layout.tsx
git commit -m "feat: complete main dashboard page with header and layout"
```

---

## Task 8: 반응형 + 폴리시

**Files:**
- Modify: `components/DividendCard.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: 모바일 화면 점검**

브라우저 DevTools에서 iPhone SE(375px) 너비로 확인:
- 카드가 세로 1열로 잘 쌓이는지
- 텍스트가 잘리지 않는지
- 차트가 가로로 꽉 차는지

- [ ] **Step 2: 빌드 오류 없음 확인**

```bash
npm run build
```

Expected: `✓ Compiled successfully`

오류 있으면 TypeScript/ESLint 오류 수정 후 재실행.

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "fix: responsive polish and build verification"
```

---

## Task 9: Vercel 배포

**Files:**
- (코드 변경 없음 — 배포 설정만)

- [ ] **Step 1: GitHub 리포지토리 생성 및 push**

```bash
git remote add origin <GitHub 리포지토리 URL>
git branch -M main
git push -u origin main
```

- [ ] **Step 2: Vercel 연결**

1. [vercel.com](https://vercel.com) → "Add New Project"
2. GitHub 리포지토리 선택
3. Framework: **Next.js** (자동 감지)
4. Build Command: `npm run build` (기본값)
5. Output Directory: `.next` (기본값)
6. "Deploy" 클릭

- [ ] **Step 3: 배포 URL 확인**

Vercel 대시보드에서 배포 URL 복사 → 브라우저에서 접속 확인.

- [ ] **Step 4: 완료**

배포 URL을 팀/사용자에게 공유.

---

## Self-Review

### Spec Coverage

| CLAUDE.md 항목 | 구현 Task |
|---|---|
| 배당락일 표시 | Task 4 (DividendCard) |
| 배당 지급일 표시 | Task 4 (DividendCard) |
| 주당 배당금 표시 | Task 4 (DividendCard) |
| D-day 카운터 | Task 3 (utils), Task 4 |
| 상태 메시지 5가지 | Task 5 (StatusMessage) |
| 최근 6개월 바 차트 | Task 6 (HistoryChart) |
| 반응형 (모바일) | Task 8 |
| Vercel 배포 | Task 9 |

### 상태 메시지 조건 커버리지

| 조건 | 구현 |
|---|---|
| 배당락일 3일 이상 남음 → `safe` | ✅ `getDividendStatus` + `StatusMessage` |
| 배당락일 1~2일 남음 → `urgent` | ✅ |
| 오늘이 배당락일 → `today` | ✅ |
| 배당락 지남, 지급일 전 → `passed` | ✅ |
| 지급일 당일 → `payment` | ✅ |

모든 요구사항 커버됨. 플레이스홀더 없음.
