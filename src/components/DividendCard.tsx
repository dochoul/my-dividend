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
