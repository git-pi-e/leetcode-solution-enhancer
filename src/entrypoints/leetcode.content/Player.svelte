<script lang="ts" module>
  let nextPlayerId = 0;
</script>

<script lang="ts">
  import { onMount, untrack } from "svelte";
  import type { Video } from "@/videos/types";
  import { EMBED_ORIGIN, embedUrl } from "@/videos/youtube-urls";

  let { video, start = 0, ontime }: { video: Video; start?: number; ontime?: (seconds: number) => void } = $props();

  let frame = $state<HTMLIFrameElement>();
  const playerId = `lse-player-${++nextPlayerId}`;
  // Read once: changing src later would reload the video.
  const src = untrack(() => embedUrl(video.id, { start, origin: location.origin }));

  // YouTube's embed reports its state once a page sends "listening", which is what its own IFrame API does.
  onMount(() => {
    let heard = false;
    const listen = () =>
      frame?.contentWindow?.postMessage(
        JSON.stringify({ event: "listening", id: playerId, channel: "widget" }),
        EMBED_ORIGIN,
      );
    const retry = setInterval(() => (heard ? clearInterval(retry) : listen()), 250);

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== EMBED_ORIGIN || typeof event.data !== "string") return;
      let data: { id?: string; info?: { currentTime?: unknown } };
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (data.id !== playerId) return;
      heard = true;
      const time = data.info?.currentTime;
      if (typeof time === "number") ontime?.(time);
    };
    window.addEventListener("message", onMessage);
    return () => {
      clearInterval(retry);
      window.removeEventListener("message", onMessage);
    };
  });
</script>

<iframe
  bind:this={frame}
  {src}
  title={video.title}
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  referrerpolicy="strict-origin-when-cross-origin"
  allowfullscreen
></iframe>

<style>
  iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
</style>
