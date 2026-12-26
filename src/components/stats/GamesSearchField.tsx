"use client";

import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons/faMagnifyingGlass";
import { faXmark } from "@fortawesome/free-solid-svg-icons/faXmark";
import { useTranslations } from "next-intl";
import { SvgIcon } from "@/components/ui/SvgIcon";

interface GamesSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  onFocus: () => void;
}

export function GamesSearchField({
  value,
  onChange,
  onFocus,
}: GamesSearchFieldProps) {
  const t = useTranslations("stats.topGames");

  return (
    <div className="search-wrapper stats-search">
      <SvgIcon icon={faMagnifyingGlass} />
      <input
        type="search"
        name="search"
        className="search-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        placeholder={t("search")}
        aria-label={t("search")}
      />
      {value && (
        <button
          type="button"
          className="input-clear"
          onClick={() => onChange("")}
          aria-label={t("clearSearch")}
        >
          <SvgIcon icon={faXmark} />
        </button>
      )}
    </div>
  );
}
