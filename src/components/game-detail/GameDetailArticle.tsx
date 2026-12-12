import { faTrophy } from "@fortawesome/free-solid-svg-icons/faTrophy";
import { getLocale, getTranslations } from "next-intl/server";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import {
  FundraisingProgress,
  GameBanner,
  GameFAQ,
  GameInstallSteps,
  GameProgress,
  GameSidebar,
} from "@/components/game-detail";
import { GameTeamLink } from "@/components/ui/GameTeamLink";
import { MarkdownText } from "@/components/ui/MarkdownText";
import { SvgIcon } from "@/components/ui/SvgIcon";
import { Link } from "@/i18n/navigation";
import { STATUS_BADGE_CLASSES } from "@/lib/constants";
import { getFeaturedInfo } from "@/lib/featuredTranslations";
import {
  generateBreadcrumbLD,
  generateFAQLD,
  generateSoftwareApplicationLD,
} from "@/lib/game-jsonld";
import { getImageUrl } from "@/lib/images";
import { localizedUrl } from "@/lib/localizedAlternates";
import { teamToSlug } from "@/lib/transliterate";
import { type Game, isWorkshopTranslation } from "@/lib/types";
import { AIBadgeIcon } from "../ui/icons/AIBadgeIcon";
import { AIEditedBadgeIcon } from "../ui/icons/AIEditedBadgeIcon";
import GameGallery from "./GameGallery";
import { GameVideo } from "./GameVideo";
import { GameReviews } from "./reviews/GameReviews";
import { GameReviewsLink } from "./reviews/GameReviewsLink";

interface GameDetailArticleProps {
  game: Game;
  slug: string;
  otherTranslations: Game[];
}

export async function GameDetailArticle({
  game,
  slug,
  otherTranslations,
}: GameDetailArticleProps) {
  const t = await getTranslations();
  const tPlatform = await getTranslations("storePlatform");
  const locale = await getLocale();
  const bannerUrl = getImageUrl(game.banner_path, game.updated_at);
  const logoUrl = getImageUrl(game.logo_path, game.updated_at);
  const featuredInfo = getFeaturedInfo(slug, game.team);
  const teamPath = `/games/${slug}/${teamToSlug(game.team)}`;

  const breadcrumbItems = [
    { name: t("gameBreadcrumbs.home"), url: localizedUrl("/", locale) },
    {
      name: t("gameBreadcrumbs.catalog"),
      url: localizedUrl("/games", locale),
    },
    ...(otherTranslations.length > 0
      ? [
          { name: game.name, url: localizedUrl(`/games/${slug}`, locale) },
          { name: game.team, url: localizedUrl(teamPath, locale) },
        ]
      : [{ name: game.name, url: localizedUrl(teamPath, locale) }]),
  ];

  return (
    <article className="game-detail">
      <PageViewTracker event="view_game_details" gameName={game.name} />
      <GameBanner bannerUrl={bannerUrl} logoUrl={logoUrl} name={game.name} />

      <div className="game-content">
        <div className="container">
          <nav className="game-breadcrumb">
            <Link href="/">{t("gameBreadcrumbs.home")}</Link>
            <span>/</span>
            <Link href="/games">{t("gameBreadcrumbs.catalog")}</Link>
            <span>/</span>
            {otherTranslations.length > 0 ? (
              <>
                <Link href={`/games/${slug}`} prefetch>
                  {game.name}
                </Link>
                <span>/</span>
                <span className="current">{game.team}</span>
              </>
            ) : (
              <span className="current">{game.name}</span>
            )}
          </nav>

          <div className="game-info-grid">
            <div className="game-main">
              <header className="game-header">
                <div className="game-title-row">
                  <h1 className="page-title">{game.name}</h1>
                  <span className={STATUS_BADGE_CLASSES[game.status]}>
                    {t(`gameStatus.${game.status}`)}
                  </span>
                </div>
                {featuredInfo && (
                  <div className="featured-badge-block">
                    <SvgIcon icon={faTrophy} />
                    {t(`featuredBadge.${featuredInfo.id}`)}
                  </div>
                )}
                <p className="game-meta">
                  {t.rich("gameDetail.by", {
                    team: () => <GameTeamLink team={game.team} />,
                    hasVersion: game.version ? "yes" : "no",
                    version: game.version ?? "",
                  })}
                  <GameReviewsLink count={game.reviews} />
                </p>
                {(game.ai === "edited" || game.ai === "non-edited") && (
                  <div className="game-ai-badge">
                    {game.ai === "edited" ? (
                      <AIEditedBadgeIcon size={16} />
                    ) : (
                      <AIBadgeIcon size={16} />
                    )}
                    {game.ai === "edited"
                      ? t("translationType.ai_edited")
                      : t("translationType.ai")}
                  </div>
                )}
              </header>

              {otherTranslations.length > 0 && (
                <section className="game-section game-other-translations">
                  <h2>{t("gameDetail.otherTranslations")}</h2>
                  <div className="game-translations-list">
                    {otherTranslations.map((other) => (
                      <Link
                        key={other.id}
                        href={`/games/${slug}/${teamToSlug(other.team)}`}
                        prefetch
                        className="game-translation-link"
                      >
                        <span className="game-translation-team">
                          {other.team}
                        </span>
                        <span className="game-translation-progress">
                          {other.translation_progress}%
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              <GameProgress
                translationProgress={game.translation_progress}
                editingProgress={game.editing_progress}
                voiceProgress={game.voice_progress}
                fontsProgress={game.fonts_progress}
                texturesProgress={game.textures_progress}
              />

              {game.screenshots && game.screenshots.length > 0 && (
                <section className="game-section">
                  <h2>{t("gameDetail.gallery")}</h2>
                  <GameGallery
                    slides={game.screenshots}
                    spaceBetween={30}
                    slidesPerView={3}
                    pagination={false}
                    thumbs={true}
                    loop={true}
                    updated_at={game.updated_at}
                  />
                </section>
              )}

              {game.video_url && (
                <section className="game-section">
                  <GameVideo videoUrl={game.video_url} />
                </section>
              )}

              <FundraisingProgress
                current={game.fundraising_current}
                goal={game.fundraising_goal}
              />

              {game.description && (
                <section className="game-section">
                  <h2>{t("gameDetail.aboutTranslation")}</h2>
                  <MarkdownText
                    text={game.description}
                    className="game-description"
                  />
                </section>
              )}

              {game.game_description && (
                <section className="game-section">
                  <h2>{t("gameDetail.aboutGame")}</h2>
                  <MarkdownText
                    text={game.game_description}
                    className="game-description"
                  />
                </section>
              )}

              <GameReviews game={game} />
              <GameInstallSteps
                gameName={game.name}
                isWorkshop={isWorkshopTranslation(game)}
              />
              <GameFAQ game={game} />
            </div>

            <GameSidebar game={game} />
          </div>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateSoftwareApplicationLD(t, game)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateFAQLD(t, tPlatform, game)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateBreadcrumbLD(breadcrumbItems)),
        }}
      />
    </article>
  );
}
