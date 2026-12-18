(() => {
  "use strict";

  const cfg = window.AFTERHOURS_CONFIG || {};
  const API = (cfg.adultEmbedApi || "https://adultembed.com/api/v1").replace(/\/$/, "");
  const grid = document.getElementById("videoGrid");
  const status = document.getElementById("feedStatus");
  const modal = document.getElementById("playerModal");
  const playerFrame = document.getElementById("playerFrame");
  const playerTitle = document.getElementById("playerTitle");
  const loadMoreButton = document.getElementById("loadMore");

  let page = 1;
  let currentQuery = "";
  let currentCategory = "";
  let currentPerformer = "";
  let currentSort = "popular";
  let busy = false;
  let hasMore = true;

  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const safeImage = value => /^https:\/\//i.test(value || "") ? value : "";
  const formatDuration = video => video.duration || (
    Number(video.duration_seconds) > 0
      ? Math.floor(Number(video.duration_seconds) / 60) + " min"
      : "Video"
  );

  async function apiFetch(path) {
    const response = await fetch(API + path, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("AdultEmbed returned HTTP " + response.status);
    return response.json();
  }

  function buildVideoCard(video) {
    const id = Number(video.id);
    if (!Number.isSafeInteger(id) || id <= 0) return "";
    const title = esc(video.title || "Untitled video");
    const image = safeImage(video.thumbnail);
    const performerNames = Array.isArray(video.performers)
      ? video.performers.map(person => person && person.name).filter(Boolean).slice(0, 2).join(", ")
      : "";
    const studioName = video.studio && typeof video.studio === "object" ? video.studio.name : "";
    const views = Number(video.view_count || 0);

    return `<article class="video-card" data-id="${id}" tabindex="0" role="button" aria-label="Play ${title}">
      <div class="thumb-wrap">
        ${image ? `<img loading="lazy" src="${esc(image)}" alt="" referrerpolicy="no-referrer">` : ""}
        <span class="duration">${esc(formatDuration(video))}</span>
        <div class="play-overlay"><span>▶</span></div>
      </div>
      <h3>${title}</h3>
      <div class="video-meta"><span>${esc(performerNames || studioName || "Partner video")}</span><span>${views.toLocaleString()} views</span></div>
    </article>`;
  }

  function makeSearchParams() {
    const params = new URLSearchParams({
      orientation: "all",
      sort: currentSort,
      page: String(page),
      per_page: "24",
      quality: "complete"
    });
    if (currentQuery) params.set("query", currentQuery);
    if (currentCategory) params.set("categories", currentCategory);
    if (currentPerformer) params.set("performers", currentPerformer);
    return params;
  }

  async function loadVideos(reset = true) {
    if (busy) return;
    busy = true;

    if (reset) {
      page = 1;
      hasMore = true;
      grid.innerHTML = "";
    }
    loadMoreButton.hidden = true;
    status.textContent = "Loading videos from the AdultEmbed catalogue…";

    try {
      const data = await apiFetch("/search?" + makeSearchParams().toString());
      const videos = Array.isArray(data.results) ? data.results : [];
      const markup = videos.map(buildVideoCard).join("");
      grid.insertAdjacentHTML("beforeend", markup);

      const total = Number(data.count || 0);
      hasMore = videos.length === 24 && (!total || grid.children.length < total);
      status.textContent = videos.length
        ? `Showing ${grid.children.length}${total ? " of " + total : ""} partner videos · Source: AdultEmbed`
        : (reset ? "No matching videos. Try another search or category." : "No more videos available.");
      loadMoreButton.hidden = !hasMore;
      if (videos.length) page += 1;
    } catch (error) {
      console.error("AFTERHOURS catalogue error:", error);
      status.textContent = "The video catalogue could not load. Please refresh and try again.";
      loadMoreButton.hidden = true;
    } finally {
      busy = false;
    }
  }

  async function loadCategories() {
    const element = document.getElementById("categoryList");
    try {
      const data = await apiFetch("/categories?per_page=30&sort=popular");
      const categories = Array.isArray(data.results) ? data.results : [];
      element.innerHTML = categories.length
        ? categories.map(category => `<button class="category-chip" type="button" data-category="${esc(category.slug)}">${esc(category.name)} <span>${Number(category.video_count || 0).toLocaleString()}</span></button>`).join("")
        : '<span class="muted">No categories are currently available.</span>';
    } catch (error) {
      console.error("AFTERHOURS categories error:", error);
      element.innerHTML = '<span class="muted">Categories are temporarily unavailable.</span>';
    }
  }

  async function loadPerformers() {
    const element = document.getElementById("performerList");
    try {
      const data = await apiFetch("/performers?per_page=18&sort=popular");
      const performers = Array.isArray(data.results) ? data.results : [];
      element.innerHTML = performers.length
        ? performers.map(person => `<button class="creator-chip" type="button" data-performer="${esc(person.slug)}">${esc(person.name)} · ${Number(person.video_count || 0).toLocaleString()} videos</button>`).join("")
        : '<span class="muted">No performers are currently available.</span>';
    } catch (error) {
      console.error("AFTERHOURS performers error:", error);
      element.innerHTML = '<span class="muted">Performer directory is temporarily unavailable.</span>';
    }
  }

  async function openVideo(id) {
    try {
      const data = await apiFetch("/videos/" + encodeURIComponent(id));
      const video = data.video || data;
      const embedUrl = video.embed && video.embed.url
        ? video.embed.url
        : "https://adultembed.com/player/embed/" + encodeURIComponent(id) + "/";
      const parsedUrl = new URL(embedUrl);
      if (parsedUrl.protocol !== "https:" || parsedUrl.hostname !== "adultembed.com") {
        throw new Error("Unexpected player URL from provider");
      }

      playerTitle.textContent = video.title || "Partner video";
      playerFrame.innerHTML = "";
      const iframe = document.createElement("iframe");
      iframe.src = parsedUrl.href;
      iframe.title = playerTitle.textContent;
      iframe.allow = "autoplay; fullscreen; encrypted-media";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      playerFrame.appendChild(iframe);
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    } catch (error) {
      console.error("AFTERHOURS player error:", error);
      status.textContent = "This partner video could not be opened. It may have been removed.";
    }
  }

  function closePlayer() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    playerFrame.innerHTML = "";
    document.body.style.overflow = "";
  }

  document.getElementById("enterSite").addEventListener("click", () => {
    sessionStorage.setItem("afterhours-adult-confirmed", "yes");
    document.getElementById("ageGate").classList.add("hidden");
  });
  if (sessionStorage.getItem("afterhours-adult-confirmed") === "yes") {
    document.getElementById("ageGate").classList.add("hidden");
  }

  document.getElementById("searchForm").addEventListener("submit", event => {
    event.preventDefault();
    currentQuery = document.getElementById("searchInput").value.trim();
    currentCategory = "";
    currentPerformer = "";
    document.getElementById("feedTitle").textContent = currentQuery ? "Search results" : "Trending now";
    loadVideos(true);
  });

  document.getElementById("sortSelect").addEventListener("change", event => {
    currentSort = event.target.value;
    loadVideos(true);
  });
  document.getElementById("refreshButton").addEventListener("click", () => loadVideos(true));
  loadMoreButton.addEventListener("click", () => loadVideos(false));
  document.getElementById("closePlayer").addEventListener("click", closePlayer);
  modal.addEventListener("click", event => {
    if (event.target === modal) closePlayer();
  });

  grid.addEventListener("click", event => {
    const card = event.target.closest(".video-card");
    if (card) openVideo(card.dataset.id);
  });
  grid.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target.classList.contains("video-card")) {
      event.preventDefault();
      openVideo(event.target.dataset.id);
    }
  });

  document.getElementById("categoryList").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    currentQuery = "";
    currentPerformer = "";
    currentCategory = button.dataset.category;
    document.getElementById("searchInput").value = "";
    document.getElementById("feedTitle").textContent = button.textContent.trim().replace(/[0-9,]+$/, "").trim();
    loadVideos(true);
    document.getElementById("trending").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("performerList").addEventListener("click", event => {
    const button = event.target.closest("[data-performer]");
    if (!button) return;
    currentQuery = "";
    currentCategory = "";
    currentPerformer = button.dataset.performer;
    document.getElementById("searchInput").value = "";
    document.getElementById("feedTitle").textContent = button.textContent.split(" · ")[0];
    loadVideos(true);
    document.getElementById("trending").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  loadVideos(true);
  loadCategories();
  loadPerformers();
})();