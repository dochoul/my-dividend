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
