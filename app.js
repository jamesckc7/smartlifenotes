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
  const cat = post.category || "";
  if (cat.includes("Winter")) {
    return `
      <svg viewBox="0 0 600 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Canadian home winter heat loss breakdown">
        <rect width="600" height="260" fill="#070a0f"/>
        <text x="36" y="34" fill="#9ca3af" font-size="11" font-family="monospace">CANADIAN HOME HEAT-LOSS BREAKDOWN | NOTE #${post.id}</text>
        <rect x="36" y="58" width="380" height="24" fill="#3e6ae1"/><text x="430" y="75" fill="#ffffff" font-size="12" font-family="sans-serif">Windows &amp; Glass (30%)</text>
        <rect x="36" y="96" width="320" height="24" fill="#60a5fa"/><text x="370" y="113" fill="#ffffff" font-size="12" font-family="sans-serif">Attic &amp; Roof (25%)</text>
        <rect x="36" y="134" width="255" height="24" fill="#334155"/><text x="305" y="151" fill="#d1d5db" font-size="12" font-family="sans-serif">Air Leaks &amp; Doors (20%)</text>
        <rect x="36" y="172" width="190" height="24" fill="#1e293b"/><text x="240" y="189" fill="#d1d5db" font-size="12" font-family="sans-serif">Walls &amp; Rim Joists (15%)</text>
        <rect x="36" y="210" width="125" height="24" fill="#0f172a" stroke="#334155"/><text x="175" y="227" fill="#9ca3af" font-size="12" font-family="sans-serif">Basement Slab (10%)</text>
      </svg>
    `;
  }
  if (cat.includes("Costco")) {
    return `
      <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Costco Canada price tag ending decoder">
        <rect width="600" height="250" fill="#070a0f"/>
        <text x="32" y="34" fill="#9ca3af" font-size="11" font-family="monospace">COSTCO CANADA PRICE TAG DECODER | NOTE #${post.id}</text>
        <rect x="32" y="58" width="125" height="145" fill="#0b1119" stroke="#334155"/>
        <text x="94" y="102" fill="#ffffff" font-size="24" font-weight="700" text-anchor="middle" font-family="monospace">.99</text>
        <text x="94" y="135" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">Regular Price</text>
        <text x="94" y="155" fill="#64748b" font-size="10" text-anchor="middle" font-family="sans-serif">Wait for cycle</text>

        <rect x="169" y="58" width="125" height="145" fill="#0b1119" stroke="#3e6ae1" stroke-width="2"/>
        <text x="231" y="102" fill="#60a5fa" font-size="24" font-weight="700" text-anchor="middle" font-family="monospace">.97</text>
        <text x="231" y="135" fill="#ffffff" font-size="11" text-anchor="middle" font-family="sans-serif">Clearance</text>
        <text x="231" y="155" fill="#93c5fd" font-size="10" text-anchor="middle" font-family="sans-serif">Corp. markdown</text>

        <rect x="306" y="58" width="125" height="145" fill="#0b1119" stroke="#334155"/>
        <text x="368" y="102" fill="#ffffff" font-size="24" font-weight="700" text-anchor="middle" font-family="monospace">.00</text>
        <text x="368" y="135" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">Manager Deal</text>
        <text x="368" y="155" fill="#64748b" font-size="10" text-anchor="middle" font-family="sans-serif">Warehouse only</text>

        <rect x="443" y="58" width="125" height="145" fill="#0b1119" stroke="#ffffff"/>
        <text x="505" y="102" fill="#ffffff" font-size="26" font-weight="700" text-anchor="middle" font-family="monospace">*</text>
        <text x="505" y="135" fill="#ffffff" font-size="11" text-anchor="middle" font-family="sans-serif">Not Reordered</text>
        <text x="505" y="155" fill="#9ca3af" font-size="10" text-anchor="middle" font-family="sans-serif">Final stock run</text>
      </svg>
    `;
  }
  if (cat.includes("Finance")) {
    return `
      <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Canadian registered account priority ladder">
        <rect width="600" height="250" fill="#070a0f"/>
        <text x="32" y="34" fill="#9ca3af" font-size="11" font-family="monospace">CANADIAN ACCOUNT PRIORITY LADDER | NOTE #${post.id}</text>
        <rect x="32" y="65" width="120" height="130" fill="#1e293b" stroke="#334155"/>
        <text x="92" y="105" fill="#ffffff" font-size="13" font-weight="700" text-anchor="middle" font-family="sans-serif">1. Match</text>
        <text x="92" y="128" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">100% Instant</text>
        <text x="92" y="146" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">Employer ROI</text>

        <rect x="170" y="65" width="120" height="130" fill="#0f172a" stroke="#3e6ae1" stroke-width="2"/>
        <text x="230" y="105" fill="#60a5fa" font-size="13" font-weight="700" text-anchor="middle" font-family="sans-serif">2. FHSA</text>
        <text x="230" y="128" fill="#e5e7eb" font-size="11" text-anchor="middle" font-family="sans-serif">Tax Deductible</text>
        <text x="230" y="146" fill="#e5e7eb" font-size="11" text-anchor="middle" font-family="sans-serif">+ Tax-Free Out</text>

        <rect x="308" y="65" width="120" height="130" fill="#0f172a" stroke="#ffffff"/>
        <text x="368" y="105" fill="#ffffff" font-size="13" font-weight="700" text-anchor="middle" font-family="sans-serif">3. TFSA</text>
        <text x="368" y="128" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">Flexible Growth</text>
        <text x="368" y="146" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">Zero Clawback</text>

        <rect x="446" y="65" width="120" height="130" fill="#0b1119" stroke="#334155"/>
        <text x="506" y="105" fill="#ffffff" font-size="13" font-weight="700" text-anchor="middle" font-family="sans-serif">4. RRSP</text>
        <text x="506" y="128" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">High-Bracket</text>
        <text x="506" y="146" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">Tax Deferral</text>
      </svg>
    `;
  }
  if (cat.includes("Car")) {
    return `
      <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Canadian cold-weather tire and braking curve">
        <rect width="600" height="250" fill="#070a0f"/>
        <text x="32" y="34" fill="#9ca3af" font-size="11" font-family="monospace">COLD-WEATHER TRACTION THRESHOLD (+7°C) | NOTE #${post.id}</text>
        <line x1="50" y1="195" x2="550" y2="195" stroke="#334155" stroke-width="2"/>
        <line x1="280" y1="55" x2="280" y2="195" stroke="#ffffff" stroke-dasharray="5 4"/>
        <text x="280" y="218" fill="#ffffff" font-size="11" text-anchor="middle" font-family="monospace">+7°C RUBBER HARDENING CUTOFF</text>
        <path d="M 60 95 Q 240 105 530 175" fill="none" stroke="#64748b" stroke-width="2.5"/>
        <path d="M 60 135 Q 240 120 530 125" fill="none" stroke="#3e6ae1" stroke-width="3"/>
        <text x="480" y="114" fill="#60a5fa" font-size="11" text-anchor="end" font-family="sans-serif">Winter Compound (Grip Retained)</text>
        <text x="480" y="185" fill="#94a3b8" font-size="11" text-anchor="end" font-family="sans-serif">All-Season (Hardens Below +7°C)</text>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seasonal Canadian living workflow">
      <rect width="600" height="250" fill="#070a0f"/>
      <text x="32" y="34" fill="#9ca3af" font-size="11" font-family="monospace">SEASONAL EXECUTION CADENCE | NOTE #${post.id}</text>
      <rect x="40" y="75" width="115" height="105" fill="#0b1119" stroke="#334155"/>
      <text x="97" y="118" fill="#60a5fa" font-size="12" font-weight="700" text-anchor="middle" font-family="sans-serif">AUDIT</text>
      <text x="97" y="140" fill="#9ca3af" font-size="10" text-anchor="middle" font-family="sans-serif">Baseline Costs</text>
      <rect x="175" y="75" width="115" height="105" fill="#0b1119" stroke="#3e6ae1" stroke-width="2"/>
      <text x="232" y="118" fill="#ffffff" font-size="12" font-weight="700" text-anchor="middle" font-family="sans-serif">PREP</text>
      <text x="232" y="140" fill="#93c5fd" font-size="10" text-anchor="middle" font-family="sans-serif">Gear &amp; Kit</text>
      <rect x="310" y="75" width="115" height="105" fill="#0b1119" stroke="#334155"/>
      <text x="367" y="118" fill="#ffffff" font-size="12" font-weight="700" text-anchor="middle" font-family="sans-serif">EXECUTE</text>
      <text x="367" y="140" fill="#9ca3af" font-size="10" text-anchor="middle" font-family="sans-serif">Low-Friction</text>
      <rect x="445" y="75" width="115" height="105" fill="#0b1119" stroke="#ffffff"/>
      <text x="502" y="118" fill="#ffffff" font-size="12" font-weight="700" text-anchor="middle" font-family="sans-serif">REPEAT</text>
      <text x="502" y="140" fill="#9ca3af" font-size="10" text-anchor="middle" font-family="sans-serif">Seasonal Reset</text>
    </svg>
  `;
}

function buildImpactChartSvg(post) {
  return `
    <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Before and after household efficiency comparison">
      <rect width="600" height="220" fill="#070a0f"/>
      <text x="32" y="32" fill="#9ca3af" font-size="11" font-family="monospace">PRACTICAL IMPACT PROFILE | ${post.category.toUpperCase()}</text>
      <text x="32" y="74" fill="#9ca3af" font-size="12" font-family="sans-serif">Default Habit Cost / Friction</text>
      <rect x="32" y="84" width="460" height="24" fill="#1e293b" stroke="#334155"/>
      <text x="504" y="101" fill="#9ca3af" font-size="12" font-family="monospace">100%</text>
      <text x="32" y="138" fill="#ffffff" font-size="12" font-family="sans-serif">With Field Playbook Applied</text>
      <rect x="32" y="148" width="245" height="24" fill="#3e6ae1"/>
      <text x="290" y="165" fill="#60a5fa" font-size="12" font-family="monospace">~45–55% LOWER WASTE</text>
      <text x="32" y="200" fill="#64748b" font-size="10" font-family="monospace">ESTIMATED READING TIME: ${post.readTime.toUpperCase()} | SLUG: ${post.slug}</text>
    </svg>
  `;
}

async function init() {
  try {
    const res = await fetch("data/posts.json?v=20261228v8");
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

function postMatches(post, q) {
  if (!q) return true;
  if (
    post.title.toLowerCase().includes(q) ||
    post.excerpt.toLowerCase().includes(q) ||
    post.category.toLowerCase().includes(q) ||
    (post.takeaway || "").toLowerCase().includes(q)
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
    featuredSlot.innerHTML = `
      <a class="featured-card" href="#/post/${lead.slug}">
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
        const photo = post.photoUrl || CATEGORY_PHOTOS[post.category] || "assets/hero-canada.jpg";
        const visual =
          post.cardVisual === "svg"
            ? `<div class="card-thumb" style="background:#070a0f;overflow:hidden;">${buildPrimaryDiagramSvg(post)}</div>`
            : `<img src="${photo}" alt="${post.title}" class="card-thumb" loading="lazy" referrerpolicy="no-referrer" />`;
        return `
      <a class="card" href="#/post/${post.slug}" style="animation-delay:${idx * 20}ms">
        ${visual}
        <div class="card-body">
          <div class="card-meta">
            <span class="card-cat">${post.category}</span>
            <span>${post.date} &bull; ${post.readTime}</span>
          </div>
          <h2>${post.title}</h2>
          <p>${post.excerpt}</p>
          <span class="card-link">Read note &rarr;</span>
        </div>
      </a>
    `;
      })
      .join("");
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
  let bodyHtml = photoFigure;
  sections.forEach((sec, idx) => {
    const bullets = (sec.bullets || []).map((b) => `<li>${b}</li>`).join("");
    bodyHtml += `
      <h2>${sec.heading}</h2>
      <p>${sec.body}</p>
      ${bullets ? `<ul>${bullets}</ul>` : ""}
    `;
    if (idx === 0) bodyHtml += fig1;
    if (idx === 1) bodyHtml += fig2;
  });
  if (sections.length < 2) bodyHtml += fig2;

  const takeaway = post.takeaway ? `<blockquote><strong>Field Takeaway:</strong> ${post.takeaway}</blockquote>` : "";
  document.getElementById("readerBody").innerHTML = bodyHtml + takeaway;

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
