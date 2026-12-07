/* Set the final public ARTICLE URL here, not the homepage.
   For example, use your GitHub Pages URL ending in /javascript-date-picker-wrong-date/.
   Leave publicationDate empty until a real publication date is supplied.
   For crawler-visible metadata, also replace ./ in index.html before publishing. */
const articleConfig = {
  siteUrl: "",
  publicationDate: "" // ISO date, YYYY-MM-DD; do not invent a date.
};

(function () {
  "use strict";
  const article = document.querySelector("#article-body");
  const progress = document.querySelector(".reading-progress > div");
  const topButton = document.querySelector(".back-to-top");
  const sections = Array.from(document.querySelectorAll("#article-body section"));
  const links = Array.from(document.querySelectorAll(".contents-list a"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scheduled = false;

  const prose = article.cloneNode(true);
  prose.querySelectorAll(".code-block").forEach((block) => block.remove());
  const minutes = Math.ceil(prose.textContent.trim().split(/\s+/u).length / 210);
  const readTime = document.querySelector("[data-reading-time]");
  readTime.lastChild.textContent = `${minutes} min read`;

  if (articleConfig.siteUrl.startsWith("https://")) {
    document.querySelector('link[rel="canonical"]').href = articleConfig.siteUrl;
    document.querySelector('meta[property="og:url"]').content = articleConfig.siteUrl;
  }
  const schemaTag = document.querySelector('script[type="application/ld+json"]');
  const schema = JSON.parse(schemaTag.textContent);
  if (articleConfig.siteUrl.startsWith("https://")) {
    schema["@graph"][0].mainEntityOfPage = articleConfig.siteUrl;
    schema["@graph"][1].itemListElement[0].item = articleConfig.siteUrl;
  }
  if (/^\d{4}-\d{2}-\d{2}$/u.test(articleConfig.publicationDate)) {
    const date = new Date(`${articleConfig.publicationDate}T00:00:00Z`);
    if (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === articleConfig.publicationDate) {
      schema["@graph"][0].datePublished = articleConfig.publicationDate;
      const time = document.createElement("time");
      time.dateTime = articleConfig.publicationDate;
      time.textContent = ` · ${articleConfig.publicationDate}`;
      document.querySelector(".article-meta").append(time);
    }
  }
  schemaTag.textContent = JSON.stringify(schema);

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch { /* Local fallback below. */ }
    }
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.className = "clipboard-field";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }
  document.querySelectorAll(".copy-button").forEach((button) => {
    let timer;
    button.addEventListener("click", async () => {
      const code = button.closest(".code-block").querySelector("pre code").textContent;
      const label = button.querySelector('[aria-live="polite"]');
      const copied = await copyText(code);
      label.textContent = copied ? "Copied!" : "Copy unavailable";
      button.dataset.copied = String(copied);
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = "Copy code"; button.dataset.copied = "false"; }, 2200);
      button.focus({ preventScroll: true });
    });
  });
  function update() {
    const start = article.getBoundingClientRect().top + window.scrollY;
    const length = Math.max(1, article.offsetHeight - window.innerHeight);
    const fraction = Math.max(0, Math.min(1, (window.scrollY - start) / length));
    progress.style.transform = `scaleX(${fraction})`;
    topButton.hidden = window.scrollY < 650;
    let current = sections[0].id;
    sections.forEach((section) => { if (section.getBoundingClientRect().top <= 160) { current = section.id; } });
    links.forEach((link) => {
      if (link.getAttribute("href") === `#${current}`) { link.setAttribute("aria-current", "location"); }
      else { link.removeAttribute("aria-current"); }
    });
    scheduled = false;
  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" }));
  links.forEach((link) => link.addEventListener("click", (event) => {
    const contents = link.closest("details");
    if (contents) {
      event.preventDefault();
      contents.open = false;
      const target = document.querySelector(link.getAttribute("href"));
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
        history.replaceState(null, "", link.getAttribute("href"));
      });
    }
  }));
  update();
})();
