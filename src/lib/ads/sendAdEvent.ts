import { edgeFunction } from "./edgeFunction";

type AdEventType = "view" | "viewable" | "click";

export function sendAdEvent(serveId: string, type: AdEventType) {
  edgeFunction("track", {
    method: "POST",
    // A click may close the page before the request is sent
    keepalive: true,
    body: JSON.stringify({
      type: "ad_events",
      events: [
        {
          event_id: crypto.randomUUID(),
          serve_id: serveId,
          type,
          occurred_at: new Date().toISOString(),
        },
      ],
    }),
  }).catch(() => {});
}
