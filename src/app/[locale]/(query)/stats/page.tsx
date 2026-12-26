import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ActivityCharts } from "@/components/stats/ActivityCharts";
import { AwaitedTable } from "@/components/stats/AwaitedTable";
import { CatalogGrowthChart } from "@/components/stats/CatalogGrowthChart";
import { GamesTable } from "@/components/stats/GamesTable";
import { GenreChart } from "@/components/stats/GenreChart";
import { StatsTotals } from "@/components/stats/StatsTotals";
import { PageHeroSection } from "@/components/ui/PageHeroSection";
import { localizedAlternates } from "@/lib/localizedAlternates";
import { getCatalogStats } from "@/lib/stats/catalog-stats";
import { getMonthlyActivity } from "@/lib/stats/monthly-activity";

const TOP_GAMES = 15;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("stats");
  return {
    title: { absolute: t("title") },
    description: t("description"),
    alternates: localizedAlternates("/stats", locale),
  };
}

export default async function StatsPage() {
  const t = await getTranslations("stats");
  const [catalog, activity] = await Promise.all([
    getCatalogStats(),
    getMonthlyActivity(),
  ]);

  return (
    <>
      <PageHeroSection title={t("title")} description={t("description")} />
      <StatsTotals />
      <ActivityCharts months={activity} />
      <GamesTable topGames={catalog.ranking.slice(0, TOP_GAMES)} />
      <AwaitedTable translations={catalog.awaited} />
      <GenreChart genres={catalog.genres} />
      <CatalogGrowthChart months={catalog.growth} />
    </>
  );
}
