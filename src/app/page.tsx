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
