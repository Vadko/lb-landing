"use client";

import { faSnowflake } from "@fortawesome/free-solid-svg-icons/faSnowflake";
import { useTranslations } from "next-intl";
import { SvgIcon } from "@/components/ui/SvgIcon";
import { useSnowEnabled } from "@/hooks/useSnowEnabled";
import { setSnowEnabled } from "@/lib/snow-preference";

interface SnowToggleProps {
  className: string;
}

export function SnowToggle({ className }: SnowToggleProps) {
  const t = useTranslations("navbar");
  const enabled = useSnowEnabled();
  const label = enabled ? t("snowOff") : t("snowOn");

  return (
    <button
      type="button"
      className={`snow-toggle ${className}`}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      onClick={() => setSnowEnabled(!enabled)}
    >
      <SvgIcon icon={faSnowflake} />
    </button>
  );
}
