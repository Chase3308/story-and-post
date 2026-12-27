(function () {
  const config = window.STORY_POST || {};
  const vslUrl = (config.VSL_EMBED_URL || "").trim();
  const checkoutUrl = (config.ONBOARDING_CHECKOUT_URL || "").trim();
  const fallbackMailto =
    config.FALLBACK_MAILTO ||
    "mailto:chase@arringtonmedia.com?subject=Story%26Post%20Onboarding";

  const vslMount = document.getElementById("vsl-mount");
  if (vslMount) {
    vslMount.replaceChildren(renderVsl(vslUrl));
  }

  document.querySelectorAll("[data-checkout]").forEach(function (el) {
    el.addEventListener("click", function (event) {
      if (checkoutUrl) {
        return;
      }
      event.preventDefault();
      openModal();
    });
    if (checkoutUrl && el.tagName === "A") {
      el.setAttribute("href", checkoutUrl);
    }
  });

  if (checkoutUrl) {
    document.querySelectorAll(".cta-note").forEach(function (note) {
      note.hidden = true;
    });
  }

  const modal = document.getElementById("callback-modal");
  const form = document.getElementById("callback-form");
  document.querySelectorAll("[data-open-callback]").forEach(function (el) {
    el.addEventListener("click", function (event) {
      event.preventDefault();
      openModal();
    });
  });
  document.querySelectorAll("[data-close-callback]").forEach(function (el) {
    el.addEventListener("click", closeModal);
  });
  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModal();
  });
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const data = new FormData(form);
      const body = [
        "Name: " + (data.get("name") || ""),
        "Phone: " + (data.get("phone") || ""),
        "Trade: " + (data.get("trade") || ""),
        "Notes: " + (data.get("notes") || ""),
      ].join("\n");
      window.location.href =
        fallbackMailto +
        "&body=" +
        encodeURIComponent(body);
    });
  }

  setupReels();

  function renderVsl(url) {
    if (!url) {
      const placeholder = document.createElement("div");
      placeholder.className = "vsl-placeholder";
      placeholder.innerHTML =
        "<div><strong>Founder Overview — 2 min</strong><span>Drop your VSL embed URL in <code>index.html</code></span></div>";
      return placeholder;
    }

    const youtube = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    );
    if (youtube) {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube.com/embed/" + youtube[1];
      iframe.title = "Story&Post founder overview";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      return iframe;
    }

    const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeo) {
      const iframe = document.createElement("iframe");
      iframe.src = "https://player.vimeo.com/video/" + vimeo[1];
      iframe.title = "Story&Post founder overview";
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.allowFullscreen = true;
      return iframe;
    }

    const video = document.createElement("video");
    video.src = url;
    video.controls = true;
    video.playsInline = true;
    video.setAttribute("aria-label", "Story&Post founder overview");
    return video;
  }

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    const first = modal.querySelector("input");
    if (first) first.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
  }

  function setupReels() {
    const track = document.getElementById("reel-track");
    if (!track) return;

    const cards = Array.from(track.querySelectorAll(".reel-card"));
    function cardStep() {
      const card = cards[0];
      if (!card) return 280;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || "16") || 16;
      return card.getBoundingClientRect().width + gap;
    }

    document.getElementById("reel-prev")?.addEventListener("click", function () {
      track.scrollBy({ left: -cardStep(), behavior: "smooth" });
    });
    document.getElementById("reel-next")?.addEventListener("click", function () {
      track.scrollBy({ left: cardStep(), behavior: "smooth" });
    });

    cards.forEach(function (card) {
      const video = card.querySelector("video");
      const playBtn = card.querySelector("[data-play]");
      const soundBtn = card.querySelector("[data-sound]");
      if (!video) return;

      video.muted = true;
      video.playsInline = true;

      function markMissing() {
        card.classList.add("is-missing");
        if (playBtn) playBtn.disabled = true;
        if (soundBtn) soundBtn.disabled = true;
      }

      video.addEventListener("error", markMissing);
      video.addEventListener("loadeddata", function () {
        if (!card.classList.contains("is-missing")) {
          card.classList.add("is-ready");
        }
      });
      const source = video.querySelector("source");
      if (source) {
        source.addEventListener("error", markMissing);
      }

      fetch(video.currentSrc || source?.src || "", { method: "HEAD" })
        .then(function (res) {
          if (!res.ok) markMissing();
          else video.load();
        })
        .catch(markMissing);

      playBtn?.addEventListener("click", function () {
        if (card.classList.contains("is-missing")) return;
        if (video.paused) {
          cards.forEach(function (other) {
            const otherVideo = other.querySelector("video");
            if (otherVideo && otherVideo !== video) {
              otherVideo.pause();
              const otherPlay = other.querySelector("[data-play]");
              if (otherPlay) otherPlay.textContent = "Play";
            }
          });
          video.play().catch(markMissing);
          playBtn.textContent = "Pause";
        } else {
          video.pause();
          playBtn.textContent = "Play";
        }
      });

      soundBtn?.addEventListener("click", function () {
        video.muted = !video.muted;
        soundBtn.textContent = video.muted ? "Sound" : "Mute";
      });

      video.addEventListener("ended", function () {
        if (playBtn) playBtn.textContent = "Play";
      });
    });
  }
})();
