/* Shared ManualKit Search Modal */
window.ManualKit = window.ManualKit || {};

(() => {
  const MK = window.ManualKit;

  MK.initSearch = (searchIndex, onSelect) => {
    const modal = document.getElementById("searchModal");
    const searchInput = document.getElementById("searchInput");
    const searchResults = document.getElementById("searchResults");
    const openBtn = document.getElementById("openSearchBtn");
    const closeBtn = document.getElementById("closeSearchBtn");
    if (!modal || !searchInput || !searchResults) return;

    const openSearch = () => {
      modal.classList.add("open");
      searchInput.value = "";
      renderSearch("");
      setTimeout(() => searchInput.focus(), 20);
    };

    const closeSearch = () => modal.classList.remove("open");

    const renderSearch = (q) => {
      const kw = q.trim().toLowerCase();
      const hits = kw
        ? searchIndex.filter((item) => (item.meta + " " + item.text).toLowerCase().includes(kw)).slice(0, 24)
        : searchIndex.slice(0, 8);

      if (!hits.length) {
        searchResults.innerHTML = `<div class="search-empty">未找到与“${MK.escapeHtml(q)}”相关的内容</div>`;
        return;
      }

      searchResults.innerHTML = hits.map((h, i) => `
        <button type="button" class="search-hit" data-hit="${i}">
          <div class="search-hit-meta">${MK.highlight(h.meta, kw)}</div>
          <div class="search-hit-text">${MK.highlight(h.text, kw)}</div>
        </button>
      `).join("");

      searchResults.querySelectorAll("[data-hit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const hit = hits[Number(btn.dataset.hit)];
          closeSearch();
          if (typeof onSelect === "function") onSelect(hit);
        });
      });
    };

    if (openBtn) openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeSearch(); });
    searchInput.addEventListener("input", () => renderSearch(searchInput.value));

    document.addEventListener("keydown", (e) => {
      const isCmdK = (e.ctrlKey || e.metaKey) && (e.key || "").toLowerCase() === "k";
      if ((isCmdK || (e.key === "/" && document.activeElement.tagName !== "INPUT")) && !modal.classList.contains("open")) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "Escape" && modal.classList.contains("open")) {
        closeSearch();
        return;
      }
      if (!modal.classList.contains("open")) return;
      if (e.isComposing || e.keyCode === 229) return;
      if (!["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
      if (e.key === "Enter" && document.activeElement && document.activeElement.classList.contains("search-hit")) return;

      const items = Array.from(searchResults.querySelectorAll(".search-hit"));
      if (!items.length) return;
      e.preventDefault();
      let idx = items.findIndex((el) => el.classList.contains("is-active"));
      if (e.key === "Enter") { (items[idx] || items[0]).click(); return; }
      idx = e.key === "ArrowDown" ? (idx + 1) % items.length : (idx <= 0 ? items.length - 1 : idx - 1);
      items.forEach((el, i) => el.classList.toggle("is-active", i === idx));
      items[idx].scrollIntoView({ block: "nearest" });
    });
  };
})();
