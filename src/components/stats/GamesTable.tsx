"use client";

import { faChevronDown } from "@fortawesome/free-solid-svg-icons/faChevronDown";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { SvgIcon } from "@/components/ui/SvgIcon";
import { useStatsGames } from "@/hooks/useStatsGames";
import { routing } from "@/i18n/routing";
import type { StatsGame } from "@/lib/stats/catalog-stats";
import {
  GAME_MEASURES,
  type GameMeasure,
  rankGames,
} from "@/lib/stats/rank-games";
import { GamesSearchField } from "./GamesSearchField";
import { StatsGameCell } from "./StatsGameCell";

const MORE_GAMES = 50;

interface GamesTableProps {
  topGames: StatsGame[];
}

export function GamesTable({ topGames }: GamesTableProps) {
  const locale = useLocale();
  const t = useTranslations("stats.topGames");
  const format = new Intl.NumberFormat(locale);
  const [query, setQuery] = useState("");
  const [measure, setMeasure] = useState<GameMeasure>("downloads");
  const [limit, setLimit] = useState(topGames.length);
  // The page carries only the top; the whole list loads once someone needs it
  const [isExpanded, setIsExpanded] = useState(false);
  const { data, isLoadingError, isFetching, refetch } = useStatsGames({
    enabled: isExpanded,
  });

  const found = data ? rankGames(data, query, measure) : topGames;
  const shownMeasure = data ? measure : "downloads";
  const max = found[0]?.[shownMeasure] ?? 0;

  const handleSearch = (value: string) => {
    setIsExpanded(true);
    setQuery(value);
    setLimit(topGames.length);
  };

  const handleSort = (value: GameMeasure) => {
    setIsExpanded(true);
    setMeasure(value);
    setLimit(topGames.length);
  };

  const handleShowMore = () => {
    setIsExpanded(true);
    setLimit(limit + MORE_GAMES);
  };

  return (
    <section className="container stats-section">
      <h2 className="section-title">{t("title")}</h2>
      <p className="section-description center">{t("description")}</p>

      <GamesSearchField
        value={query}
        onChange={handleSearch}
        onFocus={() => setIsExpanded(true)}
      />

      <table
        className="stats-table stats-table--stacked glass-bg glass-bg--no-hover"
        aria-busy={isFetching}
      >
        <thead>
          <tr>
            <th scope="col">{t("game")}</th>
            {GAME_MEASURES.map((column) => (
              <th
                key={column}
                scope="col"
                aria-sort={column === shownMeasure ? "descending" : undefined}
              >
                <button
                  type="button"
                  className="stats-table__sort"
                  onClick={() => handleSort(column)}
                >
                  <SvgIcon icon={faChevronDown} />
                  {t(column)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        {data && query.trim() !== "" && found.length > 1 && (
          <tbody className="stats-table__total">
            <tr>
              <th scope="row">{t("total", { count: found.length })}</th>
              {GAME_MEASURES.map((column) => (
                <td key={column}>
                  {format.format(
                    found.reduce((sum, game) => sum + game[column], 0)
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        )}
        <tbody>
          {found.slice(0, limit).map((game) => (
            <tr key={game.slug}>
              <th scope="row">
                <StatsGameCell
                  name={
                    locale === routing.defaultLocale
                      ? game.name
                      : game.latinName
                  }
                  path={game.path}
                  imageUrl={game.imageUrl}
                  value={game[shownMeasure]}
                  max={max}
                />
              </th>
              {GAME_MEASURES.map((column) => (
                <td
                  key={column}
                  className={
                    column === shownMeasure ? undefined : "stats-table__minor"
                  }
                >
                  {format.format(game[column])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Лишається в DOM порожнім, бо інакше екранний диктор не озвучить появу тексту */}
      <p role="status" className="stats-status">
        {found.length === 0 && t("notFound")}
      </p>

      <div className="stats-more">
        {isLoadingError && !isFetching && (
          <>
            <p role="alert">{t("loadFailed")}</p>
            <button
              type="button"
              className="btn glass-bg"
              onClick={() => void refetch()}
            >
              {t("retry")}
            </button>
          </>
        )}
        {!isLoadingError && (!data || found.length > limit) && (
          <button
            type="button"
            className="btn glass-bg"
            onClick={handleShowMore}
          >
            {t("showMore")}
          </button>
        )}
      </div>
    </section>
  );
}
