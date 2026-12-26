// The browser calls the function itself, so the page stays cached and carries no ad
export function edgeFunction(
  path: string,
  init?: RequestInit
): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    },
  });
}
