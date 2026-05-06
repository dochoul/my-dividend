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
