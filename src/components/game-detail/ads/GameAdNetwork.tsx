"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { loadNetworkScript } from "@/lib/ads/loadNetworkScript";

export function GameAdNetwork() {
  const t = useTranslations("gameAd");
  const [isBroken, setIsBroken] = useState(false);

  useEffect(() => {
    loadNetworkScript().then(
      () => setIsBroken(false),
      () => setIsBroken(true)
    );
  }, []);

  if (isBroken) {
    return null;
  }

  return (
    <div className="game-ad">
      <span className="game-ad-label">{t("label")}</span>
      <div className="game-ad-box" data-ad="right-rail-1" />
    </div>
  );
}
