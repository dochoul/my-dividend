import { DividendStatus } from "./types";

/**
 * fromDate 기준으로 toDate까지 남은 일수 계산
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
  return "passed";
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
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}
