import { getLocale, getTranslations } from "next-intl/server";
import { CardGridSection } from "@/components/ui/CardGridSection";
import { HoverCard } from "@/components/ui/HoverCard";
import { getLandingStats } from "@/lib/landing-stats";
import { getCatalogStats } from "@/lib/stats/catalog-stats";

export async function StatsTotals() {
  const t = await getTranslations("stats.totals");
  const format = new Intl.NumberFormat(await getLocale());
  const [landing, catalog] = await Promise.all([
    getLandingStats(),
    getCatalogStats(),
  ]);

  const totals = [
    { key: "downloads", value: landing.totalDownloads },
    { key: "players", value: landing.totalUniquePlayers },
    { key: "hours", value: landing.totalPlaytimeHours },
    { key: "games", value: catalog.games },
    { key: "translations", value: catalog.translations },
    { key: "creators", value: landing.totalCreators },
  ] as const;

  return (
    <CardGridSection columns={3} className="stats-section stats-totals">
      {totals.map(({ key, value }) => (
        <HoverCard key={key} className="hover-card--big">
          <div className="hover-card__number">{format.format(value)}</div>
          <h2 className="h3">{t(`${key}.title`, { count: value })}</h2>
          <p>{t(`${key}.description`)}</p>
        </HoverCard>
      ))}
    </CardGridSection>
  );
}
