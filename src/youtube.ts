export function getYouTubeId(input: string): string | null {
  try {
    const url = new URL(input.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || null;
    if (["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
      if (url.pathname === "/watch") return url.searchParams.get("v");
      const parts = url.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live"].includes(parts[0] || "")) return parts[1] || null;
    }
  } catch { return null; }
  return null;
}
export function extractYouTubeUrls(text: string): string[] {
  const unique = new Map<string, string>();
  const matches = text.match(/https?:\/\/[^\s<>"')\]]+/gi) || [];
  for (const match of matches) {
    const cleaned = match.replace(/[.,;!?]+$/, "");
    const id = getYouTubeId(cleaned);
    if (id && !unique.has(id)) unique.set(id, `https://www.youtube.com/watch?v=${id}`);
  }
  return [...unique.values()];
}
