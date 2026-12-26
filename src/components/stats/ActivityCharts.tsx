import { getTranslations } from "next-intl/server";
import type { ActivityMonth } from "@/lib/stats/monthly-activity";
import { MonthlyBars } from "./MonthlyBars";

const MEASURES = ["players", "returning", "downloads", "hours"] as const;

interface ActivityChartsProps {
  months: ActivityMonth[];
}

export async function ActivityCharts({ months }: ActivityChartsProps) {
  const t = await getTranslations("stats.activity");

  return (
    <section className="container stats-section">
      <h2 className="section-title">{t("title")}</h2>
      <p className="section-description center">{t("description")}</p>

      {MEASURES.map((measure) => (
        <div key={measure} className="stats-activity">
          <h3 className="stats-activity__title">{t(measure)}</h3>
          <MonthlyBars
            months={months.flatMap((entry) => {
              const value = entry[measure];
              return value === null ? [] : { month: entry.month, value };
            })}
          />
        </div>
      ))}
    </section>
  );
}
