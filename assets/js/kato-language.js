// Page-specific language integration; English content remains usable without JavaScript.
(() => {
  "use strict";

  const storageKey = "dk-language";
  const validLanguage = (value) => value === "ja" || value === "en";
  document.querySelectorAll("#navbar .navbar-brand").forEach((element) => {
    element.dataset.ja = "加藤大地";
  });
  const originalContent = new Map([...document.querySelectorAll("[data-ja]")].map((element) => [element, element.innerHTML]));
  const originalLinkAttributes = new Map(
    [...document.querySelectorAll("[data-ja] a[href]")].map((link) => [
      link.getAttribute("href"),
      { target: link.getAttribute("target"), rel: link.getAttribute("rel") },
    ])
  );
  const originalTitle = document.title;
  const labels = {
    about: "プロフィール",
    research: "研究内容",
    publications: "論文",
    talks: "講演・発表",
    CV: "経歴",
    contact: "連絡先",
    news: "お知らせ",
    "(current)": "（現在のページ）",
    "Toggle navigation": "メニューを開閉",
    "Kageyama Laboratory": "陰山研究室",
  };
  const translatedNodes = new Map();
  document.querySelectorAll("header, footer").forEach((container) => {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const label = node.textContent.trim();
      if (labels[label] || label.includes("Kyoto University") || label.includes("Daichi Kato")) translatedNodes.set(node, node.textContent);
    }
  });

  let language = "en";
  function preferredLanguage() {
    const requested = new URL(window.location.href).searchParams.get("lang");
    if (validLanguage(requested)) return requested;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (validLanguage(saved)) return saved;
    } catch {
      // The explicit URL and links also carry the preference when storage is unavailable.
    }
    return language;
  }

  function updateLinks() {
    const routes = new Set(["/", "/research/", "/publications/", "/talks/", "/cv/", "/materials/", "/news/", "/contact/"]);
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      const target = new URL(href, window.location.href);
      if (target.origin !== window.location.origin || !routes.has(target.pathname)) return;
      target.searchParams.set("lang", language);
      link.setAttribute("href", target.pathname + target.search + target.hash);
    });
  }

  function applyLanguage(value, remember = false) {
    language = validLanguage(value) ? value : "en";
    document.documentElement.lang = language;
    originalContent.forEach((english, element) => {
      element.innerHTML = language === "ja" ? element.dataset.ja : english;
      element.querySelectorAll("a[href]").forEach((link) => {
        const attributes = originalLinkAttributes.get(link.getAttribute("href"));
        if (!attributes) return;
        for (const [name, value] of Object.entries(attributes)) {
          if (value !== null) link.setAttribute(name, value);
        }
      });
    });
    document.querySelectorAll("[data-en-only]").forEach((element) => {
      element.hidden = language !== "en";
    });
    translatedNodes.forEach((english, node) => {
      const key = english.trim();
      const japanese = labels[key] || key.replace("Kyoto University", "京都大学").replace("Daichi Kato", "加藤大地");
      node.textContent = language === "ja" ? english.replace(key, japanese) : english;
    });
    document.querySelectorAll("[data-language]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
    document.querySelectorAll("[data-nav-toggle]").forEach((button) => {
      button.setAttribute("aria-label", language === "ja" ? "メニューを開閉" : "Toggle navigation");
    });
    document.querySelectorAll("#light-toggle").forEach((button) => {
      button.title = language === "ja" ? "配色を変更" : "Change theme";
      button.setAttribute("aria-label", language === "ja" ? "配色を変更" : "Change color theme");
    });
    document.querySelectorAll("#bibsearch").forEach((input) => {
      input.placeholder = language === "ja" ? "キーワードで論文を絞り込み" : "Type to filter";
      input.setAttribute("aria-label", language === "ja" ? "論文を検索" : "Filter publications");
    });
    document.title =
      language === "ja"
        ? originalTitle
            .replace(/^(about|research|publications|talks|CV|contact|news)(?=\s*\|)/, (key) => labels[key])
            .replace("Daichi Kato", "加藤大地")
        : originalTitle;
    if (remember) {
      try {
        window.localStorage.setItem(storageKey, language);
      } catch {
        // Private browsing and file previews may disable storage.
      }
      const url = new URL(window.location.href);
      url.searchParams.set("lang", language);
      try {
        window.history.replaceState(window.history.state, "", url);
      } catch {
        // Some file preview hosts do not permit history updates.
      }
    }
    updateLinks();
  }

  document.querySelectorAll(".dk-language").forEach((control) => {
    const navigation = control.closest('[role="main"]')?.previousElementSibling?.querySelector("#navbar > .container");
    if (navigation) navigation.prepend(control);
    control.hidden = false;
    control.addEventListener("click", (event) => {
      const button = event.target.closest("[data-language]");
      if (button) applyLanguage(button.dataset.language, true);
    });
  });
  window.addEventListener("popstate", () => applyLanguage(preferredLanguage()));
  applyLanguage(preferredLanguage());
})();
