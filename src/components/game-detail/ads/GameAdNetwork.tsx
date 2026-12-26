"use client";

import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent } from "react";
import { loadNetworkScript } from "@/lib/ads/loadNetworkScript";

interface GameAdNetworkProps {
  onFail: () => void;
}

export function GameAdNetwork({ onFail }: GameAdNetworkProps) {
  const t = useTranslations("gameAd");
  const fail = useEffectEvent(onFail);

  useEffect(() => {
    loadNetworkScript().catch(() => fail());
  }, []);

  return (
    <div className="game-ad">
      <span className="game-ad-label">{t("label")}</span>
      <div className="game-ad-box" data-ad="right-rail-1" />
    </div>
  );
}
