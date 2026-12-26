import { getLocale, getTranslations } from "next-intl/server";
import type { GenreDownloads } from "@/lib/stats/summarize-catalog";
import { StatsBar } from "./StatsBar";

interface GenreChartProps {
  genres: GenreDownloads[];
}

export async function GenreChart({ genres }: GenreChartProps) {
  const t = await getTranslations("stats.genres");
  const format = new Intl.NumberFormat(await getLocale());

  return (
    <section className="container stats-section">
      <h2 className="section-title">{t("title")}</h2>
      <p className="section-description center">{t("description")}</p>

      <dl className="stats-genres glass-bg glass-bg--no-hover">
        {genres.map(({ genre, downloads }) => (
          <div key={genre} className="stats-genres__row">
            <dt>{t(genre)}</dt>
            <dd>
              <StatsBar value={downloads} max={genres[0].downloads} />
              <span className="stats-genres__value">
                {format.format(downloads)}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
