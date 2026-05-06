# KODEX 미국나스닥100데일리커버드콜OTM 월배당 대시보드

## 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 종목명 | KODEX 미국나스닥100데일리커버드콜OTM |
| 종목번호 | 494300 |
| 목적 | 매달 반복되는 배당락일/지급일/배당금 문의를 대시보드로 해결 |
| 배포 | Vercel |
| 데이터 관리 | 수동 JSON 업데이트 → Vercel 자동 재배포 |

---

## 핵심 기능

1. **배당락일** — 언제까지 주식을 보유해야 하는지
2. **배당 지급일** — 배당금이 언제 들어오는지
3. **주당 배당금** — 이번 달 얼마인지
4. **D-day 카운터** — 배당락일까지 남은 일수
5. **상태 메시지** — "X일까지 보유하면 배당 받아요" / "이번 달 배당락이 지났어요"
6. **최근 6개월 배당 히스토리** — 바 차트

---

## 기술 스택

| 구분 | 선택 |
|---|---|
| 프레임워크 | Next.js (App Router) |
| 언어 | TypeScript |
| 스타일 | Tailwind CSS |
| 차트 | Recharts |
| 배포 | Vercel |
| 데이터 | `data/dividend.json` (로컬 JSON) |

---

## 프로젝트 구조

```
kodex-otm-dashboard/
├── app/
│   ├── page.tsx              # 메인 대시보드
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── DividendCard.tsx      # 배당락일/지급일/배당금 카드
│   ├── StatusMessage.tsx     # D-day 상태 메시지
│   └── HistoryChart.tsx      # 최근 6개월 바 차트
├── data/
│   └── dividend.json         # 배당 데이터 (매달 수동 업데이트)
├── lib/
│   └── utils.ts              # D-day 계산 등 유틸 함수
└── public/
```

---

## 데이터 구조 (`data/dividend.json`)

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

> `history`는 최신순 정렬. 매달 `current`를 `history[0]`으로 내리고 새 `current` 입력.

---

## UI 구성

```
┌─────────────────────────────────────────────────┐
│  KODEX 미국나스닥100데일리커버드콜OTM  #494300  │
├──────────────┬──────────────┬────────────────── ┤
│  📅 배당락일  │  💸 지급일   │  💵 주당 배당금   │
│   5월 28일   │   6월 16일   │     23원          │
│   D-3        │              │                   │
├─────────────────────────────────────────────────┤
│  ✅ 5월 28일까지 보유하면 이번 달 배당 받아요    │
├─────────────────────────────────────────────────┤
│  최근 6개월 배당금 추이                          │
│  [바 차트]                                       │
└─────────────────────────────────────────────────┘
```

### 상태 메시지 로직

| 조건 | 메시지 | 색상 |
|---|---|---|
| 배당락일 3일 이상 남음 | "X월 X일까지 보유하면 이번 달 배당 받아요" | 초록 |
| 배당락일 1~2일 남음 | "배당락일이 X일 남았어요. 서두르세요!" | 노랑 |
| 오늘이 배당락일 | "오늘이 배당락 마지막 날이에요!" | 빨강 |
| 배당락일 지남, 지급일 전 | "이번 달 배당락이 지났어요. 지급일은 X월 X일이에요" | 회색 |
| 지급일 당일 | "오늘 배당금이 지급돼요!" | 초록 |

---

## 매달 업데이트 방법

1. `data/dividend.json` 열기
2. `current` 데이터를 `history` 배열 맨 앞에 추가
3. `current`에 새 달 데이터 입력
4. GitHub에 push → Vercel 자동 배포

> 업데이트 소요 시간: **약 2분**

---

## 개발 순서

- [ ] 1. Next.js 프로젝트 생성
- [ ] 2. `dividend.json` 샘플 데이터 작성
- [ ] 3. D-day 계산 유틸 함수 (`lib/utils.ts`)
- [ ] 4. `DividendCard` 컴포넌트 (배당락일/지급일/배당금)
- [ ] 5. `StatusMessage` 컴포넌트 (상태 메시지)
- [ ] 6. `HistoryChart` 컴포넌트 (Recharts 바 차트)
- [ ] 7. 메인 페이지 조합
- [ ] 8. 반응형 처리 (모바일 대응)
- [ ] 9. Vercel 배포