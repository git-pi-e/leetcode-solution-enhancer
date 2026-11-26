export const YOUTUBE_ORIGIN = "https://www.youtube.com";
export const YOUTUBE_HOSTS = [`${YOUTUBE_ORIGIN}/*`];

export const watchUrl = (videoId: string) => `${YOUTUBE_ORIGIN}/watch?v=${encodeURIComponent(videoId)}`;
export const channelPageUrl = (handle: string, path = "") => `${YOUTUBE_ORIGIN}/${handle}${path && `/${path}`}`;
export const EMBED_ORIGIN = "https://www.youtube-nocookie.com";

// enablejsapi lets the page ask the player for its position over postMessage, so another player can resume there.
export function embedUrl(videoId: string, { start = 0, origin = "" } = {}): string {
  const params = new URLSearchParams({ autoplay: "1", rel: "0", enablejsapi: "1" });
  if (origin) params.set("origin", origin);
  if (start >= 1) params.set("start", String(Math.floor(start)));
  return `${EMBED_ORIGIN}/embed/${encodeURIComponent(videoId)}?${params}`;
}
export const thumbnailUrl = (videoId: string) => `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
