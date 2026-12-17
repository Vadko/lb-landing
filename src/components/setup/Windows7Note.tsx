import { faCircleInfo } from "@fortawesome/free-solid-svg-icons/faCircleInfo";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { SvgIcon } from "@/components/ui/SvgIcon";

const VXKEX_RELEASES_URL = "https://github.com/i486/VxKex/releases/latest";

const code = (chunks: ReactNode) => <code>{chunks}</code>;

const vxkexLink = (chunks: ReactNode) => (
  <a
    href={VXKEX_RELEASES_URL}
    className="setup-link"
    target="_blank"
    rel="noopener noreferrer"
  >
    {chunks}
  </a>
);

export function Windows7Note() {
  const t = useTranslations("setup.windows7");

  return (
    <aside className="setup-callout">
      <h3>
        <SvgIcon icon={faCircleInfo} />
        {t("title")}
      </h3>
      <p>{t("intro")}</p>
      <ol className="setup-steps">
        <li>{t.rich("stepVxkex", { code, link: vxkexLink })}</li>
        <li>{t.rich("stepLauncher", { code })}</li>
        <li>{t.rich("stepProperties", { code })}</li>
        <li>{t("stepEnable")}</li>
      </ol>
      <p>{t("disclaimer")}</p>
    </aside>
  );
}
