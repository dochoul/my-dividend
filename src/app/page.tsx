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
