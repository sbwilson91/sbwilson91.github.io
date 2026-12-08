/* The only script on the site. Everything works without it; it adds:
   the light/dark switch, the Preprints/Posts filter, and two small layout fixes for phones. */
(function () {
  const root = document.documentElement;

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-mode-toggle]")) {
      const m = root.getAttribute("data-mode") === "dark" ? "light" : "dark";
      root.setAttribute("data-mode", m);
      try { localStorage.setItem("mode", m); } catch (err) { /* private mode: just don't remember */ }
    }
    const f = e.target.closest("[data-filter]");
    if (f) filter(f.dataset.filter, true);
  });

  /* Preprints/Blogs: filter the feed. ?show=preprint or ?show=post opens the page filtered. */
  function filter(kind, push) {
    const buttons = document.querySelectorAll("[data-filter]");
    if (!buttons.length) return;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === kind)));
    document.querySelectorAll(".feed > li").forEach((li) => { li.hidden = kind !== "all" && li.dataset.kind !== kind; });
    if (push) {
      const u = new URL(location.href);
      if (kind === "all") u.searchParams.delete("show"); else u.searchParams.set("show", kind);
      history.replaceState(null, "", u);
    }
  }

  /* On a phone the menu is a scrolling top bar: keep the current page's tab in view. */
  function centreTab() {
    const rail = document.querySelector(".rail");
    const act = document.querySelector(".rail nav a.active");
    if (rail && act && rail.scrollWidth > rail.clientWidth) rail.scrollLeft = act.offsetLeft - rail.clientWidth / 2 + act.offsetWidth / 2;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const show = new URLSearchParams(location.search).get("show");
    if (show === "preprint" || show === "post") filter(show, false);
    centreTab();
    if (document.fonts) document.fonts.ready.then(centreTab);
    /* Show the most recent weeks first when the heatmap has to scroll on a narrow screen. */
    document.querySelectorAll(".hm-scroll").forEach((s) => { s.scrollLeft = s.scrollWidth; });
  });
})();
