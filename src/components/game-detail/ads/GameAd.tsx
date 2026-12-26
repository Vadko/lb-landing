"use client";

import { useEffect, useState } from "react";
import { fetchPageAd, type PageAd } from "@/lib/ads/fetchPageAd";
import { GameAdBanner } from "./GameAdBanner";
import { GameAdNetwork } from "./GameAdNetwork";

interface GameAdProps {
  gameId: string;
  gameSlug: string;
}

export function GameAd({ gameId, gameSlug }: GameAdProps) {
  const [ad, setAd] = useState<PageAd | null>(null);

  useEffect(() => {
    // Next runs effects again when Back shows a kept page, and that page already has its ad
    if (ad) {
      return;
    }
    const request = new AbortController();
    void fetchPageAd(gameId, gameSlug, request.signal).then((next) => {
      if (!request.signal.aborted) {
        setAd(next);
      }
    });
    return () => request.abort();
  }, [ad, gameId, gameSlug]);

  if (!ad) {
    return null;
  }
  return ad.kind === "banner" ? (
    <GameAdBanner banner={ad.banner} serveId={ad.serveId} />
  ) : (
    <GameAdNetwork />
  );
}
