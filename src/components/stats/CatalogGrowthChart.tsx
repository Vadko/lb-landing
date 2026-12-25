import { getTranslations } from "next-intl/server";
import type { CatalogMonth } from "@/lib/stats/summarize-catalog";
import { MonthlyBars } from "./MonthlyBars";

interface CatalogGrowthChartProps {
  months: CatalogMonth[];
}

export async function CatalogGrowthChart({ months }: CatalogGrowthChartProps) {
  const t = await getTranslations("stats.growth");

  return (
    <section className="container stats-section">
      <h2 className="section-title">{t("title")}</h2>
      <p className="section-description center">{t("description")}</p>
      <MonthlyBars
        months={months.map(({ month, translations }) => ({
          month,
          value: translations,
        }))}
      />
    </section>
  );
}
