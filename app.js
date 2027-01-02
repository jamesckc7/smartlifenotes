const PAGE_SIZE = 12;

const CATEGORY_PHOTOS = {
  "Winter & Home": "assets/hero-canada.jpg",
  "Costco & Groceries": "assets/grocery-pantry.jpg",
  "Car & Commute": "assets/car-commute.jpg",
};

let allPosts = [];
let activeCategory = "All";
let searchQuery = "";
let currentPage = 1;

const listView = document.getElementById("listView");
const readerView = document.getElementById("readerView");
const categoryTabs = document.getElementById("categoryTabs");
const featuredSlot = document.getElementById("featuredSlot");
const postGrid = document.getElementById("postGrid");
const resultCount = document.getElementById("resultCount");
const pagination = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");

function buildPrimaryDiagramSvg(post) {
  const d1 = post.diagram1 || {
    header: `${(post.category || "").toUpperCase()} | PLAYBOOK`,
    steps: (post.sections || []).slice(0, 3).map((s) => s.heading.slice(0, 34))
  };
  const steps = d1.steps || [];
  const boxes = steps.slice(0, 3).map((st, idx) => {
    const x = 32 + idx * 184;
    const stroke = idx === 1 ? "#3e6ae1" : "#334155";
    const accent = idx === 1 ? "#60a5fa" : "#ffffff";
    const line1 = st.length > 22 ? st.slice(0, 22) : st;
    const line2 = st.length > 22 ? st.slice(22, 42) : "";
    return `
      <rect x="${x}" y="68" width="168" height="122" fill="#0b1119" stroke="${stroke}" stroke-width="${idx === 1 ? 2 : 1.5}"/>
      <text x="${x + 84}" y="96" fill="${accent}" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">STEP 0${idx + 1}</text>
      <text x="${x + 84}" y="128" fill="#ffffff" font-size="11" font-weight="600" text-anchor="middle" font-family="sans-serif">${line1}</text>
      ${line2 ? `<text x="${x + 84}" y="146" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">${line2}</text>` : ""}
    `;
  }).join("");

  return `
    <svg viewBox="0 0 600 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${post.title} execution playbook">
      <rect width="600" height="230" fill="#070a0f"/>
      <text x="32" y="38" fill="#9ca3af" font-size="11" font-family="monospace">${d1.header}</text>
      ${boxes}
    </svg>
  `;
}

function buildImpactChartSvg(post) {
  const d2 = post.diagram2 || {
    header: `KEY BENCHMARKS | NOTE #${post.id}`,
    specs: [{ label: "Track", val: post.category }, { label: "Read Time", val: post.readTime }]
  };
  const specs = (d2.specs || []).slice(0, 4);
  const cols = specs.length || 2;
  const cardW = Math.floor(536 / cols) - 10;
  const cards = specs.map((sp, idx) => {
    const x = 32 + idx * (cardW + 12);
    return `
      <rect x="${x}" y="64" width="${cardW}" height="106" fill="#0b1119" stroke="${idx === 0 ? "#3e6ae1" : "#334155"}"/>
      <text x="${x + 14}" y="94" fill="#9ca3af" font-size="10" font-family="monospace">${String(sp.label).toUpperCase()}</text>
      <text x="${x + 14}" y="128" fill="#ffffff" font-size="15" font-weight="700" font-family="sans-serif">${String(sp.val).slice(0, 22)}</text>
    `;
  }).join("");

  return `
    <svg viewBox="0 0 600 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${post.title} key benchmarks">
      <rect width="600" height="210" fill="#070a0f"/>
      <text x="32" y="36" fill="#9ca3af" font-size="11" font-family="monospace">${d2.header}</text>
      ${cards}
      <text x="32" y="192" fill="#64748b" font-size="10" font-family="monospace">SOURCE: ARTICLE FIELD SPECS | ${post.readTime.toUpperCase()}</text>
    </svg>
  `;
}

async function init() {
  try {
    const res = await fetch("data/posts.json?v=20270102v19");
    allPosts = await res.json();
    renderCategories();
    handleRoute();
    window.addEventListener("hashchange", handleRoute);
  } catch (err) {
    postGrid.innerHTML = "<p>Unable to load articles right now. Please refresh.</p>";
  }
}

function renderCategories() {
  const cats = ["All", ...new Set(allPosts.map((p) => p.category))];
  categoryTabs.innerHTML = cats
    .map(
      (cat) =>
        `<button class="cat-btn ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    )
    .join("");

  categoryTabs.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      currentPage = 1;
      renderCategories();
      renderList();
    });
  });
}

const CATEGORY_THEMES = {
  "Finance & Taxes": "theme-emerald",
  "Costco & Groceries": "theme-amber",
  "Car & Commute": "theme-cyan",
  "Winter & Home": "theme-indigo",
  "Travel & Everyday Hacks": "theme-rose",
};
function getThemeClass(cat) { return CATEGORY_THEMES[cat] || "theme-indigo"; }

const LAYOUT_LABELS = {
  story_prose: "Essay",
  versus_table: "VS Matrix",
  big_stat_brief: "Key Numbers",
  interactive_checklist: "Checklist",
  sharp_qa: "Sharp Q&A",
  myth_vs_reality: "Myth Check",
  timeline_roadmap: "Timeline",
  cost_breakdown: "Cost Ledger",
  decision_tree: "Decision Rule",
  mistake_autopsy: "Trap Alert",
  field_dispatch: "Dispatch",
  step_blueprint: "4-Step Plan",
  case_study: "Case Study",
  tool_stack: "Tool Stack",
  rule_of_thumb: "Rule of Thumb",
  pro_con_split: "Tradeoffs",
  seasonal_calendar: "Seasonal Plan",
  quick_audit: "Self-Audit",
  deep_dive_chart: "Data Brief",
  cheat_sheet: "Cheat Sheet",
};

function escHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderTagPills(tags) {
  if (!tags || !tags.length) return "";
  return `<div class="tag-row">${tags.map((t) => `<button type="button" class="tag-pill" data-tag="${escHtml(t)}">${escHtml(t)}</button>`).join("")}</div>`;
}

function renderCardVisual(post) {
  if (post.photoUrl) {
    return `<img src="${post.photoUrl}" alt="${escHtml(post.title)}" class="card-thumb" loading="lazy" referrerpolicy="no-referrer" />`;
  }
  const lt = post.layoutType || "field_dispatch";
  const badge = LAYOUT_LABELS[lt] || "Field Note";
  const ld = post.layoutData || {};
  const items = ld.items || [];
  if (["big_stat_brief", "cost_breakdown", "rule_of_thumb", "case_study", "quick_audit"].includes(lt) && ld.highlightStat) {
    const r0 = items[0];
    return `
      <div class="card-preview-box">
        <span class="card-preview-badge">${badge}</span>
        <div>
          <div class="card-preview-stat">${escHtml(ld.highlightStat)}</div>
          <div class="card-preview-sub">${escHtml(ld.highlightLabel || post.category)}</div>
        </div>
        ${r0 ? `<div class="card-preview-row"><span>${escHtml(r0.label.slice(0, 34))}</span><span>${escHtml(r0.badge)}</span></div>` : ""}
      </div>
    `;
  }
  if (["versus_table", "myth_vs_reality", "sharp_qa", "interactive_checklist", "pro_con_split", "cheat_sheet", "decision_tree", "mistake_autopsy"].includes(lt) && items.length) {
    const rows = items.slice(0, 3).map((it) => `<div class="card-preview-row"><span>${escHtml(it.label.slice(0, 32))}</span><span>${escHtml(it.badge.slice(0, 14))}</span></div>`).join("");
    return `
      <div class="card-preview-box">
        <span class="card-preview-badge">${badge}</span>
        <div class="card-preview-rows">${rows}</div>
      </div>
    `;
  }
  return `<div class="card-thumb" style="background:#070a0f;overflow:hidden;">${buildPrimaryDiagramSvg(post)}</div>`;
}

function renderLayoutModule(post) {
  const lt = post.layoutType || "field_dispatch";
  const ld = post.layoutData || {};
  const items = ld.items || [];
  const label = LAYOUT_LABELS[lt] || "Field Breakdown";
  if (!items.length && !ld.highlightStat) return "";

  if (lt === "big_stat_brief" || lt === "case_study") {
    const tiles = [
      ld.highlightStat ? `<div class="stat-tile"><strong>${escHtml(ld.highlightStat)}</strong><span>${escHtml(ld.highlightLabel || "Primary Metric")}</span></div>` : "",
      ...items.slice(0, 3).map((it) => `<div class="stat-tile"><strong>${escHtml(it.badge)}</strong><span>${escHtml(it.label)}: ${escHtml(it.detail.slice(0, 72))}</span></div>`)
    ].join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="stat-hero-strip">${tiles}</div></section>`;
  }
  if (lt === "versus_table" || lt === "cost_breakdown" || lt === "pro_con_split" || lt === "cheat_sheet" || lt === "quick_audit") {
    const rows = items.map((it) => `<tr><td><strong>${escHtml(it.label)}</strong></td><td>${escHtml(it.detail)}</td><td><span class="vs-badge">${escHtml(it.badge)}</span></td></tr>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label} &bull; ${escHtml(ld.highlightStat || "")}</div><table class="vs-table"><thead><tr><th>Item</th><th>Breakdown</th><th>Verdict</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }
  if (lt === "interactive_checklist") {
    const checks = items.map((it) => `<label class="checklist-item"><input type="checkbox" /><div><strong>${escHtml(it.label)}</strong> <span class="vs-badge">${escHtml(it.badge)}</span><div style="font-size:13px;color:#9ca3af;margin-top:3px;">${escHtml(it.detail)}</div></div></label>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">Interactive ${label}</div>${checks}</section>`;
  }
  if (lt === "sharp_qa" || lt === "decision_tree") {
    const cards = items.map((it) => `<div class="qa-item"><div class="qa-q">${escHtml(it.label)} <span class="vs-badge">${escHtml(it.badge)}</span></div><div class="qa-a">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="qa-list">${cards}</div></section>`;
  }
  if (lt === "myth_vs_reality") {
    const cards = items.map((it) => `<div class="myth-card"><strong>Myth: ${escHtml(it.label)}</strong><div class="myth-real"><strong>${escHtml(it.badge)}:</strong> ${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="myth-grid">${cards}</div></section>`;
  }
  if (lt === "timeline_roadmap") {
    const nodes = items.map((it) => `<div class="timeline-node"><span class="vs-badge">${escHtml(it.badge)}</span> <strong style="color:#fff;">${escHtml(it.label)}</strong><p style="margin:4px 0 0;font-size:14px;color:#cbd5e1;">${escHtml(it.detail)}</p></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="timeline-list">${nodes}</div></section>`;
  }
  if (lt === "mistake_autopsy") {
    const traps = items.map((it) => `<div class="trap-card"><span class="vs-badge">${escHtml(it.badge)}</span> <strong style="color:#fff;">${escHtml(it.label)}</strong><div style="font-size:14px;color:#cbd5e1;margin-top:6px;">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="trap-list">${traps}</div></section>`;
  }
  if (lt === "rule_of_thumb") {
    const notes = items.slice(0, 3).map((it) => `<div class="qa-item"><div class="qa-q">${escHtml(it.label)}</div><div class="qa-a">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="formula-box"><div class="formula-val">${escHtml(ld.highlightStat)}</div><div style="font-size:13px;color:#93c5fd;margin-top:6px;">${escHtml(ld.highlightLabel)}</div></div><div class="qa-list" style="margin-top:12px;">${notes}</div></section>`;
  }
  if (lt === "step_blueprint" || lt === "seasonal_calendar" || lt === "tool_stack") {
    const cells = items.slice(0, 4).map((it) => `<div class="qa-item"><span class="vs-badge">${escHtml(it.badge)}</span><div class="qa-q" style="margin-top:6px;">${escHtml(it.label)}</div><div class="qa-a">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="step-grid-2x2">${cells}</div></section>`;
  }
  return "";
}

function postMatches(post, q) {
  if (!q) return true;
  if (
    post.title.toLowerCase().includes(q) ||
    post.excerpt.toLowerCase().includes(q) ||
    post.category.toLowerCase().includes(q) ||
    (post.takeaway || "").toLowerCase().includes(q) ||
    (post.tags || []).some((t) => t.toLowerCase().includes(q))
  ) {
    return true;
  }
  return (post.sections || []).some(
    (s) =>
      s.heading.toLowerCase().includes(q) ||
      s.body.toLowerCase().includes(q) ||
      (s.bullets || []).some((b) => b.toLowerCase().includes(q))
  );
}

function getFilteredPosts() {
  const q = searchQuery.trim().toLowerCase();
  return allPosts.filter((p) => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    return matchCat && postMatches(p, q);
  });
}

function renderList() {
  const filtered = getFilteredPosts();
  resultCount.textContent = `${filtered.length} note${filtered.length === 1 ? "" : "s"}`;

  let gridPosts = filtered;
  if (currentPage === 1 && !searchQuery.trim() && filtered.length > 0) {
    const lead = filtered[0];
    gridPosts = filtered.slice(1);
    const themeCls = getThemeClass(lead.category);
    const leadImg = lead.photoUrl ? `<img src="${lead.photoUrl}" alt="${escHtml(lead.title)}" style="width:100%;max-height:260px;object-fit:cover;border-radius:4px;margin-bottom:14px;" />` : "";
    featuredSlot.innerHTML = `
      <a class="featured-card ${themeCls}" href="posts/${lead.slug}.html" style="border-top:3px solid var(--cat-accent);">
        ${leadImg}
        <span class="featured-tag">Featured Note &bull; ${lead.category} &bull; ${lead.date}</span>
        <h2>${lead.title}</h2>
        <p>${lead.excerpt}</p>
        <span class="card-link">Read full field note (${lead.readTime}) &rarr;</span>
      </a>
    `;
  } else {
    featuredSlot.innerHTML = "";
  }

  const totalPages = Math.max(1, Math.ceil(gridPosts.length / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = 1;

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = gridPosts.slice(start, start + PAGE_SIZE);

  if (!filtered.length) {
    postGrid.innerHTML = "<p>No matching notes found. Try another keyword or category.</p>";
  } else {
    postGrid.innerHTML = pageItems
      .map((post, idx) => {
        const visual = renderCardVisual(post);
        const badge = LAYOUT_LABELS[post.layoutType] || "Note";
        const themeCls = getThemeClass(post.category);
        return `
      <div class="card ${themeCls}" style="animation-delay:${idx * 20}ms">
        <a href="posts/${post.slug}.html" style="text-decoration:none;color:inherit;display:block;">${visual}</a>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-cat">${post.category} &bull; ${badge}</span>
            <span>${post.date} &bull; ${post.readTime}</span>
          </div>
          <a href="posts/${post.slug}.html" style="text-decoration:none;color:inherit;"><h2>${post.title}</h2></a>
          <p>${post.excerpt}</p>
          ${renderTagPills(post.tags)}
          <a class="card-link" href="posts/${post.slug}.html" style="text-decoration:none;">Read note &rarr;</a>
        </div>
      </div>
    `;
      })
      .join("");
    postGrid.querySelectorAll(".tag-pill").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        searchQuery = btn.dataset.tag || "";
        searchInput.value = searchQuery;
        currentPage = 1;
        renderList();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }
  let html = `<button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>&larr; Prev</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
  }
  html += `<button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Next &rarr;</button>`;
  pagination.innerHTML = html;
  pagination.querySelectorAll(".page-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.page);
      if (target < 1 || target > totalPages) return;
      currentPage = target;
      renderList();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function renderReader(slug) {
  const index = allPosts.findIndex((p) => p.slug === slug);
  if (index === -1) {
    window.location.hash = "#/";
    return;
  }
  const post = allPosts[index];

  document.getElementById("readerMeta").innerHTML = `
    <span class="card-cat">${post.category}</span>
    <span>&bull;</span>
    <span>${post.date}</span>
    <span>&bull;</span>
    <span>${post.readTime}</span>
  `;
  document.getElementById("readerTitle").textContent = post.title;
  document.getElementById("readerExcerpt").textContent = post.excerpt;

  const fig1 = `
    <figure class="visual-figure">
      ${buildPrimaryDiagramSvg(post)}
      <figcaption>Figure 1: ${post.title} — Key system breakdown.</figcaption>
    </figure>
  `;
  const fig2 = `
    <figure class="visual-figure">
      ${buildImpactChartSvg(post)}
      <figcaption>Figure 2: Practical waste and cost reduction profile.</figcaption>
    </figure>
  `;

  const photo = post.photoUrl || "";
  const credit = post.photoCredit ? ` (${post.photoCredit})` : "";
  const photoFigure = photo
    ? `<figure class="visual-figure"><img src="${photo}" alt="${post.title}" referrerpolicy="no-referrer" style="width:100%;max-height:360px;object-fit:cover;display:block;" /><figcaption>Visual Reference: ${post.category} — ${post.title}${credit}</figcaption></figure>`
    : "";

  const sections = post.sections || [];
  const lt = post.layoutType || "field_dispatch";
  const layoutMod = renderLayoutModule(post);
  let bodyHtml = photoFigure;
  if (lt === "deep_dive_chart") bodyHtml += fig2;
  if (["big_stat_brief", "rule_of_thumb", "versus_table", "interactive_checklist", "cheat_sheet"].includes(lt)) {
    bodyHtml += layoutMod;
  }
  const proseClass = lt === "story_prose" ? "dropcap-prose" : "";
  bodyHtml += `<div class="${proseClass}">`;
  sections.forEach((sec, idx) => {
    const bullets = (sec.bullets || []).map((b) => `<li>${b}</li>`).join("");
    bodyHtml += `
      <h2>${sec.heading}</h2>
      <p>${sec.body}</p>
      ${bullets ? `<ul>${bullets}</ul>` : ""}
    `;
    if (idx === 0 && !["story_prose", "sharp_qa", "myth_vs_reality", "interactive_checklist"].includes(lt)) bodyHtml += fig1;
    if (idx === 0 && ["sharp_qa", "myth_vs_reality", "timeline_roadmap", "mistake_autopsy", "step_blueprint", "seasonal_calendar", "tool_stack", "cost_breakdown", "decision_tree", "pro_con_split", "quick_audit", "case_study"].includes(lt)) {
      bodyHtml += layoutMod;
    }
    if (idx === 1 && lt !== "deep_dive_chart" && lt !== "story_prose") bodyHtml += fig2;
  });
  bodyHtml += `</div>`;

  const tagsHtml = renderTagPills(post.tags);
  const takeaway = post.takeaway ? `<blockquote><strong>Field Takeaway:</strong> ${post.takeaway}</blockquote>` : "";
  const readerEl = document.getElementById("readerBody");
  readerEl.className = `reader-body ${getThemeClass(post.category)}`;
  readerEl.innerHTML = bodyHtml + takeaway + tagsHtml;
  document.getElementById("readerBody").querySelectorAll(".tag-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      searchQuery = btn.dataset.tag || "";
      searchInput.value = searchQuery;
      currentPage = 1;
      window.location.hash = "#/";
    });
  });

  const prev = allPosts[index - 1];
  const next = allPosts[index + 1];
  const nav = document.getElementById("readerNav");
  nav.innerHTML = `
    ${prev ? `<a href="#/post/${prev.slug}">&larr; ${prev.title}</a>` : `<span></span>`}
    ${next ? `<a href="#/post/${next.slug}">${next.title} &rarr;</a>` : `<span></span>`}
  `;

  listView.classList.add("hidden");
  readerView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (typeof gtag === "function") {
    gtag("event", "page_view", {
      page_title: post.title,
      page_location: window.location.href,
      page_path: "/post/" + post.slug
    });
  }
}

function handleRoute() {
  const hash = window.location.hash;
  if (hash.startsWith("#/post/")) {
    const slug = hash.replace("#/post/", "");
    renderReader(slug);
  } else if (hash.startsWith("#tag=")) {
    const tag = decodeURIComponent(hash.replace("#tag=", ""));
    searchQuery = tag.startsWith("#") ? tag : "#" + tag;
    searchInput.value = searchQuery;
    currentPage = 1;
    readerView.classList.add("hidden");
    listView.classList.remove("hidden");
    renderList();
  } else {
    readerView.classList.add("hidden");
    listView.classList.remove("hidden");
    renderList();
  }
}

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  currentPage = 1;
  if (window.location.hash.startsWith("#/post/")) {
    window.location.hash = "#/";
  } else {
    renderList();
  }
});

init();
