(() => {
  const cfg = window.AFTERHOURS_CONFIG || {};
  const API = cfg.adultEmbedApi || "https://adultembed.com/api/v1";
  const grid = document.getElementById("videoGrid");
  const status = document.getElementById("feedStatus");
  const modal = document.getElementById("playerModal");
  const playerFrame = document.getElementById("playerFrame");
  const playerTitle = document.getElementById("playerTitle");
  let page = 1, currentQuery = "", currentSort = "popular", busy = false;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const formatDuration = v => v.duration || (v.duration_seconds ? Math.floor(v.duration_seconds/60)+" min" : "Video");
  const safeImage = v => /^https:\/\//.test(v.thumbnail || "") ? v.thumbnail : "";
  const apiFetch = async (path) => {
    const res = await fetch(API + path, {headers: {"Accept":"application/json"}});
    if (!res.ok) throw new Error("Partner catalogue returned HTTP " + res.status);
    return res.json();
  };

  function card(v) {
    const title = esc(v.title || "Untitled video");
    const image = safeImage(v);
    const id = Number(v.id);
    if (!Number.isFinite(id) || id <= 0) return "";
    const performers = Array.isArray(v.performers) ? v.performers.map(p => p.name).filter(Boolean).slice(0,2).join(", ") : "";
    const views = Number(v.view_count || 0);
    return `<article class="video-card" data-id="${id}" tabindex="0" role="button" aria-label="Play ${title}">
      <div class="thumb-wrap"><img loading="lazy" src="${esc(image)}" alt="" referrerpolicy="no-referrer"><span class="duration">${esc(formatDuration(v))}</span><div class="play-overlay"><span>▶</span></div></div>
      <h3>${title}</h3><div class="video-meta"><span>${esc(performers || v.studio?.name || "Partner video")}</span><span>${views.toLocaleString()} views</span></div>
    </article>`;
  }

  async function loadVideos(reset = true) {
    if (busy) return;
    busy = true;
    if (reset) { page = 1; grid.innerHTML = ""; }
    status.textContent = "Loading real videos from the AdultEmbed partner catalogue…";
    try {
      const params = new URLSearchParams({orientation:"all", sort:currentSort, page:String(page), per_page:"24", quality:"complete"});
      if (currentQuery) params.set("query", currentQuery);
      const data = await apiFetch("/search?" + params.toString());
      const videos = Array.isArray(data.results) ? data.results : [];
      grid.insertAdjacentHTML("beforeend", videos.map(card).join(""));
      status.textContent = videos.length ? `Showing ${grid.children.length} partner videos · Source: AdultEmbed` : "No matching videos. Try another search.";
      const total = Number(data.count || 0);\n      document.getElementById("loadMore").hidden = !videos.length || (total > 0 && grid.children.length >= total) || videos.length < 24;
      if (videos.length) page += 1;
    } catch (err) {
      status.textContent = "The video catalogue could not load. Check the API connection or try again later.";
      console.error(err);
    } finally { busy = false; }
  }

  async function loadCategories() {
    const el = document.getElementById("categoryList");
    try {
      const data = await apiFetch("/categories?per_page=30&sort=popular");
      const items = data.results || [];
      el.innerHTML = items.map(c => `<button class="category-chip" data-category="${esc(c.slug)}">${esc(c.name)} <span>${Number(c.video_count||0).toLocaleString()}</span></button>`).join("");
    } catch { el.innerHTML = '<span class="muted">Categories are temporarily unavailable.</span>'; }
  }

  async function loadPerformers() {
    const el = document.getElementById("performerList");
    try {
      const data = await apiFetch("/performers?per_page=18&sort=popular");
      const items = data.results || [];
      el.innerHTML = items.map(p => `<button class="creator-chip" data-performer="${esc(p.slug)}">${esc(p.name)} · ${Number(p.video_count||0).toLocaleString()} videos</button>`).join("");
    } catch { el.innerHTML = '<span class="muted">Performer directory is temporarily unavailable.</span>'; }
  }

  async function openVideo(id) {
    try {
      const video = await apiFetch("/videos/" + encodeURIComponent(id));
      const v = video.video || video;
      const title = v.title || "Partner video";
      const embed = v.embed?.url || v.embed_url || ("https://adultembed.com/player/embed/" + id + "/");
      if (!/^https:\/\/adultembed\.com\//.test(embed)) throw new Error("Unexpected player URL");
      playerTitle.textContent = title;
      playerFrame.innerHTML = "";
      const iframe = document.createElement("iframe");
      iframe.src = embed;
      iframe.title = title;
      iframe.allow = "autoplay; fullscreen; encrypted-media";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      playerFrame.appendChild(iframe);
      modal.classList.add("open"); modal.setAttribute("aria-hidden","false"); document.body.style.overflow = "hidden";
    } catch (err) {
      console.error(err);
      status.textContent = "This partner video could not be opened. It may have been removed.";
    }
  }

  function closePlayer() {
    modal.classList.remove("open"); modal.setAttribute("aria-hidden","true"); playerFrame.innerHTML = ""; document.body.style.overflow = "";
  }

  document.getElementById("enterSite").addEventListener("click", () => {
    sessionStorage.setItem("afterhours-adult-confirmed","yes");
    document.getElementById("ageGate").classList.add("hidden");
  });
  if (sessionStorage.getItem("afterhours-adult-confirmed") === "yes") document.getElementById("ageGate").classList.add("hidden");

  document.getElementById("searchForm").addEventListener("submit", e => {
    e.preventDefault(); currentQuery = document.getElementById("searchInput").value.trim(); document.getElementById("feedTitle").textContent = currentQuery ? "Search results" : "Trending now"; loadVideos(true);
  });
  document.getElementById("sortSelect").addEventListener("change", e => {currentSort=e.target.value;loadVideos(true);});
  document.getElementById("refreshButton").addEventListener("click", () => loadVideos(true));
  document.getElementById("loadMore").addEventListener("click", () => loadVideos(false));
  document.getElementById("closePlayer").addEventListener("click", closePlayer);
  modal.addEventListener("click", e => {if(e.target === modal) closePlayer();});
  grid.addEventListener("click", e => {const c=e.target.closest(".video-card");if(c)openVideo(c.dataset.id);});
  grid.addEventListener("keydown", e => {if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("video-card")){e.preventDefault();openVideo(e.target.dataset.id);}});
  document.getElementById("categoryList").addEventListener("click", e => {
    const b=e.target.closest("[data-category]");if(!b)return;
    currentQuery="";grid.innerHTML="";page=1;status.textContent="Loading category…";
    const slug=b.dataset.category;
    (async()=>{try{const data=await apiFetch("/search?"+new URLSearchParams({categories:slug,orientation:"all",sort:currentSort,page:"1",per_page:"24"}));grid.innerHTML=(data.results||[]).map(card).join("");status.textContent=`Category: ${b.textContent.trim()} · Source: AdultEmbed`;}catch{status.textContent="Category could not load.";}})();
  });
  document.getElementById("performerList").addEventListener("click", e => {
    const b=e.target.closest("[data-performer]");if(!b)return;
    currentQuery=b.dataset.performer;document.getElementById("searchInput").value=b.textContent.split(" · ")[0];loadVideos(true);
  });
  document.getElementById("year").textContent = new Date().getFullYear();
  loadVideos(true); loadCategories(); loadPerformers();
})();