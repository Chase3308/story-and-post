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
  setupJourney();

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

  function setupJourney() {
    const root = document.getElementById("how-it-works");
    if (!root) return;

    const stages = [
      {
        kicker: "Stage 01",
        title: "Job-Site Capture",
        badge: "15 sec/clip",
        you: "Field crew drops raw phone clips into 1 bookmarkable no-login folder.",
        us: "We send simple shot notes and keep the drop folder ready from the truck.",
        out: "A clean batch of real job-site clips, ready to edit.",
      },
      {
        kicker: "Stage 02",
        title: "Human + AI Edit",
        badge: "48–72 hrs",
        you: "Nothing, unless we ask for one missing angle or a clearer clip.",
        us: "AI sorts clips and drafts hooks and captions. Human editors polish quality.",
        out: "Finished Reels, carousels, and posts that still look like your crew.",
      },
      {
        kicker: "Stage 03",
        title: "5-Min Approval",
        badge: "5 min/week",
        you: "Owner taps Approve or leaves a quick tweak on one visual page.",
        us: "We line up the week’s posts and hold anything you want changed.",
        out: "A signed-off set of posts, ready to go live.",
      },
      {
        kicker: "Stage 04",
        title: "Publish & Reach",
        badge: "Automated",
        you: "Keep doing the work. No posting, caption writing, or link tracking.",
        us: "Posted to Instagram with captions, hooks, and tracked links.",
        out: "Local homeowners see real jobs from a crew they can trust.",
      },
      {
        kicker: "Stage 05",
        title: "Leads & Next Cycle",
        badge: "Ongoing",
        you: "Answer the calls, DMs, and estimate requests that come in.",
        us: "Tracked calls, DMs, and estimates feed next month’s capture prompts.",
        out: "Booked estimates, plus a clearer shot list for the next cycle.",
      },
    ];

    const nodes = Array.from(root.querySelectorAll(".journey-node"));
    const arcs = Array.from(root.querySelectorAll(".cycle-arc"));
    const spokes = Array.from(root.querySelectorAll(".spoke"));
    const svg = root.querySelector(".journey-svg");
    const picks = Array.from(root.querySelectorAll("[data-stage-pick]"));
    const toggleButtons = Array.from(root.querySelectorAll("[data-view]"));
    let activeStage = 0;
    let view = "cycle";

    function setView(nextView) {
      view = nextView;
      const isCycle = view === "cycle";
      svg.classList.toggle("is-cycle", isCycle);
      svg.classList.toggle("is-hub", !isCycle);
      toggleButtons.forEach(function (btn) {
        const on = btn.getAttribute("data-view") === view;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      paintStage(activeStage);
    }

    function paintStage(index) {
      activeStage = index;
      nodes.forEach(function (node, i) {
        const on = i === index;
        node.classList.toggle("is-active", on);
        node.setAttribute("aria-pressed", on ? "true" : "false");
      });
      picks.forEach(function (pick, i) {
        pick.classList.toggle("is-active", i === index);
      });
      arcs.forEach(function (arc, i) {
        const on = view === "cycle" && i === index;
        arc.classList.toggle("is-active", on);
        arc.setAttribute(
          "marker-end",
          on ? "url(#cycle-arrow-active)" : "url(#cycle-arrow)"
        );
      });
      spokes.forEach(function (spoke, i) {
        spoke.classList.toggle("is-active", view === "hub" && i === index);
      });

      const stage = stages[index];
      document.getElementById("journey-kicker").textContent = stage.kicker;
      document.getElementById("journey-title").textContent = stage.title;
      document.getElementById("journey-badge").textContent = stage.badge;
      document.getElementById("journey-you").textContent = stage.you;
      document.getElementById("journey-us").textContent = stage.us;
      document.getElementById("journey-out").textContent = stage.out;
    }

    toggleButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setView(btn.getAttribute("data-view"));
      });
    });

    nodes.forEach(function (node) {
      function activate() {
        paintStage(Number(node.getAttribute("data-stage")));
      }
      node.addEventListener("click", activate);
      node.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      });
    });

    picks.forEach(function (pick) {
      pick.addEventListener("click", function () {
        paintStage(Number(pick.getAttribute("data-stage-pick")));
      });
    });

    setView("cycle");
    paintStage(0);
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
        card.classList.remove("is-ready");
        if (playBtn) playBtn.disabled = true;
        if (soundBtn) soundBtn.disabled = true;
      }

      function markReady() {
        card.classList.remove("is-missing");
        card.classList.add("is-ready");
        if (playBtn) playBtn.disabled = false;
        if (soundBtn) soundBtn.disabled = false;
      }

      video.addEventListener("error", markMissing);
      video.addEventListener("loadeddata", markReady);
      video.addEventListener("canplay", markReady);
      const source = video.querySelector("source");
      if (source) {
        source.addEventListener("error", markMissing);
      }

      fetch(video.currentSrc || source?.src || "", { method: "HEAD" })
        .then(function (res) {
          if (!res.ok) markMissing();
          else video.load();
        })
        .catch(function () {
          video.load();
        });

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
          video.play().catch(function () {
            playBtn.textContent = "Play";
          });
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
