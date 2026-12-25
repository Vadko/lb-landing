import { getTranslations } from "next-intl/server";

const NOTES = [
  "unique",
  "historical",
  "deleted",
  "activePlayers",
  "monthlyDownloads",
  "activityMonths",
  "growth",
  "adult",
  "updated",
] as const;

export async function StatsMethodology() {
  const t = await getTranslations("stats.methodology");

  return (
    <section className="container stats-section">
      <h2 className="section-title">{t("title")}</h2>
      <ul className="stats-notes">
        {NOTES.map((note) => (
          <li key={note}>{t(note)}</li>
        ))}
      </ul>
    </section>
  );
}
