import { getLocale } from "next-intl/server";
import { StatsBar } from "./StatsBar";

interface MonthlyBarsProps {
  months: { month: string; value: number }[];
}

export async function MonthlyBars({ months }: MonthlyBarsProps) {
  const locale = await getLocale();
  const formatNumber = new Intl.NumberFormat(locale);
  const formatMonth = new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC",
  });
  const max = Math.max(...months.map((entry) => entry.value));

  return (
    <ol className="stats-months glass-bg glass-bg--no-hover">
      {months.map(({ month, value }) => (
        <li key={month} className="stats-months__month">
          <time dateTime={month}>{formatMonth.format(new Date(month))}</time>
          <StatsBar value={value} max={max} />
          <span className="stats-months__value">
            {formatNumber.format(value)}
          </span>
        </li>
      ))}
    </ol>
  );
}
