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
    const request = new AbortController();
    void fetchPageAd(gameId, gameSlug, request.signal).then((next) => {
      if (!request.signal.aborted) {
        setAd(next);
      }
    });
    return () => request.abort();
  }, [gameId, gameSlug]);

  if (!ad) {
    return null;
  }
  return ad.kind === "banner" ? (
    <GameAdBanner key={ad.serveId} banner={ad.banner} serveId={ad.serveId} />
  ) : (
    <GameAdNetwork onFail={() => setAd(null)} />
  );
}
