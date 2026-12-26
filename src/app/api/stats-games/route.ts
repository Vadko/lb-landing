import { NextResponse } from "next/server";
import { getCatalogStats } from "@/lib/stats/catalog-stats";

// Prerendered like /stats, so it has no catch: a returned 500 would be cached, a thrown error keeps the last good answer
export async function GET() {
  const { ranking } = await getCatalogStats();
  return NextResponse.json(ranking);
}
