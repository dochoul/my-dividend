import dividendData from "@/data/dividend.json";
import DividendCard from "@/components/DividendCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <DividendCard current={dividendData.current} />
    </main>
  );
}
