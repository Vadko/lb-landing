"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { AdBanner } from "@/lib/ads/fetchPageAd";
import { sendAdEvent } from "@/lib/ads/sendAdEvent";
import { watchBannerView } from "@/lib/ads/watchBannerView";

interface GameAdBannerProps {
  banner: AdBanner;
  serveId: string;
}

export function GameAdBanner({ banner, serveId }: GameAdBannerProps) {
  const t = useTranslations("gameAd");
  const ref = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isBroken, setIsBroken] = useState(false);

  useEffect(() => {
    if (!isLoaded || !ref.current) {
      return;
    }
    return watchBannerView(ref.current, {
      onView: () => sendAdEvent(serveId, "view"),
      onViewable: () => sendAdEvent(serveId, "viewable"),
    });
  }, [isLoaded, serveId]);

  if (isBroken) {
    return null;
  }

  const image = (
    <Image
      src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/banner-images/${banner.image_path}`}
      alt={t("alt")}
      width={300}
      height={250}
      unoptimized
      onLoad={() => setIsLoaded(true)}
      onError={() => setIsBroken(true)}
    />
  );

  return (
    <div className="game-ad">
      {banner.pricing_model && (
        <span className="game-ad-label">{t("label")}</span>
      )}
      <div className="game-ad-box" ref={ref}>
        {banner.link ? (
          <a
            href={banner.link}
            target="_blank"
            rel="sponsored noopener"
            onClick={() => sendAdEvent(serveId, "click")}
            onAuxClick={(event) => {
              if (event.button === 1) {
                sendAdEvent(serveId, "click");
              }
            }}
          >
            {image}
          </a>
        ) : (
          image
        )}
      </div>
    </div>
  );
}
