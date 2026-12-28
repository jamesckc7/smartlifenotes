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
    const res = await fetch("data/posts.json?v=20261228v16");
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
      <a class="featured-card" href="posts/${lead.slug}.html">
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
      <a class="card" href="posts/${post.slug}.html" style="animation-delay:${idx * 20}ms">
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
