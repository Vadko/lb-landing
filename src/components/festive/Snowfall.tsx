"use client";

import { useEffect, useRef } from "react";
import { useSnowEnabled } from "@/hooks/useSnowEnabled";
import { createSnowSprites } from "@/lib/snow-sprites";
import {
  createFlake,
  type Flake,
  flakeCount,
  stepFlake,
} from "@/lib/snowflakes";

// Кадр після довгої паузи (прихована вкладка) не має телепортувати сніжинки
const MAX_STEP_SECONDS = 0.1;

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const enabled = useSnowEnabled();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const embedded = document.documentElement.dataset.pageOnly !== undefined;
    const reducedMotion = matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!canvas || !ctx || !enabled || embedded || reducedMotion) {
      return;
    }
    const sprites = createSnowSprites();
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let last = 0;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const count = flakeCount(width, height);
      flakes = flakes.slice(0, count);
      while (flakes.length < count) {
        flakes.push(createFlake(width, height, Math.random, false));
      }
    };

    const draw = (now: number) => {
      if (window.devicePixelRatio !== ratio) {
        resize();
      }
      const seconds = Math.min(MAX_STEP_SECONDS, (now - last) / 1000);
      last = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const flake of flakes) {
        stepFlake(flake, seconds, width, height, Math.random);
        const cos = Math.cos(flake.rotation) * ratio;
        const sin = Math.sin(flake.rotation) * ratio;
        ctx.setTransform(cos, sin, -sin, cos, flake.x * ratio, flake.y * ratio);
        ctx.globalAlpha = flake.opacity;
        ctx.drawImage(
          sprites[flake.kind],
          -flake.size / 2,
          -flake.size / 2,
          flake.size,
          flake.size
        );
      }
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        start();
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!document.hidden) {
      start();
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [enabled]);

  return <canvas ref={canvasRef} aria-hidden className="snowfall" />;
}
