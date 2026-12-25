import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ActivityCharts } from "@/components/stats/ActivityCharts";
import { CatalogGrowthChart } from "@/components/stats/CatalogGrowthChart";
import { GenreChart } from "@/components/stats/GenreChart";
import { StatsMethodology } from "@/components/stats/StatsMethodology";
import { StatsTotals } from "@/components/stats/StatsTotals";
import { TopGamesTable } from "@/components/stats/TopGamesTable";
import { PageHeroSection } from "@/components/ui/PageHeroSection";
import { localizedAlternates } from "@/lib/localizedAlternates";
import { getCatalogStats } from "@/lib/stats/catalog-stats";
import { getMonthlyActivity } from "@/lib/stats/monthly-activity";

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
      <TopGamesTable games={catalog.topGames} />
      <GenreChart genres={catalog.genres} />
      <CatalogGrowthChart months={catalog.growth} />
      <StatsMethodology />
    </>
  );
}
