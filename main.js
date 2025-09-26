  const MIN = 200;
  const MAX = 200000; // must match the child cap

  const embeds = document.querySelectorAll('script[data-embed-url]');
  for (const marker of embeds) {
    if (marker.dataset.framerEmbedDone) continue;
    marker.dataset.framerEmbedDone = "1";

    try {
      const url = new URL(marker.dataset.framerEmbedUrl);
      const allowedOrigin = url.origin;

      const iframe = document.createElement("iframe");
      iframe.src = url.toString();
      iframe.style.border = "none";
      iframe.style.display = "block";
      iframe.style.width = "100%";
      iframe.style.height = "1px"; // will be sized by messages
      iframe.setAttribute("loading", "lazy");
      iframe.setAttribute("title", "Embedded content");

      // Insert the iframe where the marker sits
      marker.parentElement.insertBefore(iframe, marker);

      const onMessage = (event) => {
        // Ensure this message is from THIS iframe window and the expected origin
        if (event.source !== iframe.contentWindow) return;
        if (event.origin !== allowedOrigin) return;
        const data = event.data || {};
        if (data.type !== "IFRAME_HEIGHT") return;

        let h = Number(data.height);
        if (!Number.isFinite(h)) return;

        // Clamp to sane range
        h = Math.max(MIN, Math.min(Math.round(h), MAX));
        iframe.style.height = `${h}px`;
      };

      window.addEventListener("message", onMessage);

      // Ask the child for its current height (in case it posted before we attached the listener)
      const ping = () => {
        try { iframe.contentWindow?.postMessage({ type: "PING_IFRAME_HEIGHT" }, allowedOrigin); } catch {}
      };

      iframe.addEventListener("load", () => {
        ping();
        setTimeout(ping, 400);
        setTimeout(ping, 1200);
      });
    } catch (e) {
      console.error("Embedding failed:", e);
    }
  }
