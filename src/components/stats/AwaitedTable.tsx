import { getLocale, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import type { StatsAwaited } from "@/lib/stats/catalog-stats";
import { StatsGameCell } from "./StatsGameCell";

interface AwaitedTableProps {
  translations: StatsAwaited[];
}

export async function AwaitedTable({ translations }: AwaitedTableProps) {
  const locale = await getLocale();
  const t = await getTranslations("stats.awaited");
  const format = new Intl.NumberFormat(locale);

  if (translations.length === 0) {
    return null;
  }

  return (
    <section className="container stats-section">
      <h2 className="section-title">{t("title")}</h2>
      <p className="section-description center">{t("description")}</p>

      <table className="stats-table glass-bg glass-bg--no-hover">
        <thead>
          <tr>
            <th scope="col">{t("game")}</th>
            <th scope="col">{t("subscribers")}</th>
          </tr>
        </thead>
        <tbody>
          {translations.map((translation) => (
            <tr key={translation.path}>
              <th scope="row">
                <StatsGameCell
                  name={
                    locale === routing.defaultLocale
                      ? translation.name
                      : translation.latinName
                  }
                  path={translation.path}
                  imageUrl={translation.imageUrl}
                  value={translation.subscriptions}
                  max={translations[0].subscriptions}
                />
              </th>
              <td>{format.format(translation.subscriptions)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
