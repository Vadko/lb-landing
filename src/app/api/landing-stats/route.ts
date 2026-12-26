import { NextResponse } from "next/server";
import { loadLandingStats } from "@/lib/landing-stats";

export async function GET() {
  try {
    const { stats, cached } = await loadLandingStats();

    return NextResponse.json(stats, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=60",
        "X-Cache": cached ? "HIT" : "MISS",
      },
    });
  } catch (error) {
    console.error("Landing stats API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats", message: String(error) },
      { status: 500 }
    );
  }
}
