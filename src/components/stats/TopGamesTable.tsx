import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getImageUrl } from "@/lib/images";
import type { StatsGame } from "@/lib/stats/catalog-stats";
import { StatsBar } from "./StatsBar";

interface TopGamesTableProps {
  games: StatsGame[];
}

export async function TopGamesTable({ games }: TopGamesTableProps) {
  const locale = await getLocale();
  const t = await getTranslations("stats.topGames");
  const format = new Intl.NumberFormat(locale);

  return (
    <section className="container stats-section">
      <h2 className="section-title">{t("title")}</h2>
      <p className="section-description center">{t("description")}</p>

      <table className="stats-table glass-bg glass-bg--no-hover">
        <thead>
          <tr>
            <th scope="col">{t("game")}</th>
            <th scope="col">{t("allTime")}</th>
            <th scope="col">{t("last30Days")}</th>
          </tr>
        </thead>
        <tbody>
          {games.map((game) => {
            const imageUrl = getImageUrl(game.imagePath, game.updatedAt);
            return (
              <tr key={game.slug}>
                <th scope="row">
                  <div className="stats-table__game">
                    <span className="stats-table__image">
                      {imageUrl && (
                        <Image src={imageUrl} alt="" fill sizes="40px" />
                      )}
                    </span>
                    <div className="stats-table__name">
                      <Link href={game.path} prefetch>
                        {locale === routing.defaultLocale
                          ? game.name
                          : game.latinName}
                      </Link>
                      <StatsBar
                        value={game.downloads}
                        max={games[0].downloads}
                      />
                    </div>
                  </div>
                </th>
                <td>{format.format(game.downloads)}</td>
                <td>{format.format(game.downloads30d)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
