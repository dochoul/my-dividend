import { DividendEntry, DividendStatus } from "@/lib/types";
import { calcDaysUntil, formatKoreanDate, getDividendStatus, getTodayKST } from "@/lib/utils";

interface Props {
  current: DividendEntry;
}

const STATUS_CONFIG: Record<
  DividendStatus,
  { bg: string; text: string; icon: string }
> = {
  safe:    { bg: "bg-green-50 border-green-200",   text: "text-green-800",  icon: "✅" },
  urgent:  { bg: "bg-yellow-50 border-yellow-200", text: "text-yellow-800", icon: "⚡" },
  today:   { bg: "bg-red-50 border-red-200",       text: "text-red-800",    icon: "🔔" },
  passed:  { bg: "bg-gray-50 border-gray-200",     text: "text-gray-700",   icon: "ℹ️" },
  payment: { bg: "bg-green-50 border-green-300",   text: "text-green-900",  icon: "🎉" },
};

function getMessage(status: DividendStatus, entry: DividendEntry, daysToEx: number): string {
  const exDate = formatKoreanDate(entry.exDividendDate);
  const payDate = formatKoreanDate(entry.paymentDate);

  switch (status) {
    case "safe":
      return `${entry.month}월 배당 — ${exDate}까지 보유하면 이번 달 배당 받아요`;
    case "urgent":
      return `배당락일이 ${daysToEx}일 남았어요. 서두르세요!`;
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
  const daysToEx = calcDaysUntil(today, current.exDividendDate);
  const config = STATUS_CONFIG[status];
  const message = getMessage(status, current, daysToEx);

  return (
    <div className={`rounded-2xl border px-6 py-4 ${config.bg}`}>
      <p className={`text-base font-semibold ${config.text}`}>
        {config.icon} {message}
      </p>
    </div>
  );
}
