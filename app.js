import { CATEGORIES, PRODUCTS, SITE } from "./products.js";

const $ = (sel) => document.querySelector(sel);
const rand = (n) => `R${n.toLocaleString("en-ZA")}`;

/* ---------------------------------------------------------------- */
/* site-wide copy                                                    */
/* ---------------------------------------------------------------- */

$("#site-blurb").textContent = SITE.blurb;
$("#site-city").textContent = SITE.city;
$("#site-email").textContent = SITE.email;
$("#site-wa").textContent = SITE.whatsappDisplay;

const waLink = (text) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
const mailLink = (subject, body) =>
  `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

const topWa = $("#top-wa");
topWa.href = waLink("Hi Frequency Oasis — I'd like to ask about a product.");
$("#contact-wa").href = waLink("Hi Frequency Oasis — I'd like to order a product.");
$("#wa-number").textContent = `· ${SITE.whatsappDisplay}`;
$("#contact-mail").href = mailLink("Frequency Oasis — product enquiry", "Hi,\n\nI'd like to ask about: \n\n");

const footNote = $("#foot-note");
if (footNote) {
  const cur = SITE.currency || "USD";
  footNote.textContent =
    cur === "ZAR" ? "Prices in South African rand. E&OE." : "Prices in US dollars. E&OE.";
}

const topGumroad = $("#top-gumroad");
if (topGumroad && SITE.gumroad) topGumroad.href = SITE.gumroad;
else if (topGumroad) topGumroad.hidden = true;

// Each company keeps its own inbox — render them rather than hardcoding in the markup.
const groupHost = $("#group-list");
if (groupHost && Array.isArray(SITE.group)) {
  groupHost.replaceChildren(
    ...SITE.group.map((g) => {
      const li = document.createElement("li");
      const isStore = g.name === SITE.brand;
      li.innerHTML = `
        <div class="group-who">
          <b>${g.name}</b>
          <span>${g.role}</span>
        </div>
        <a href="mailto:${g.email}">${g.email}</a>
        ${isStore ? '<span class="group-tag">this store</span>' : ""}
      `;
      return li;
    }),
  );
}

const isFree = (p) => p.status === "free" || p.price === 0;

$("#stat-count").textContent = PRODUCTS.filter((p) => p.status !== "soon").length;
const statFree = $("#stat-free");
if (statFree) statFree.textContent = PRODUCTS.filter(isFree).length;

/* ---------------------------------------------------------------- */
/* filters                                                           */
/* ---------------------------------------------------------------- */

// "Free" is a price filter, not a category, so it survives the category sweep.
const used = new Set(PRODUCTS.map((p) => p.category));
const filters = CATEGORIES.filter(
  (c) => c === "All" || (c === "Free" ? PRODUCTS.some(isFree) : used.has(c)),
);
let active = "All";
let query = "";

// Pre-lowercased haystack per product: name, tagline, category, summary and
// description, so "de-ess" finds VEIN CLEANER even though the card does not say it.
const HAYSTACK = new Map(
  PRODUCTS.map((p) => [
    p,
    [p.name, p.tagline, p.category, p.summary, ...(p.description || [])]
      .join(" ")
      .toLowerCase(),
  ]),
);

const filterHost = $("#filters");
filters.forEach((cat) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "filter";
  b.textContent = cat;
  b.setAttribute("aria-pressed", String(cat === active));
  if (cat === active) b.classList.add("is-active");
  b.addEventListener("click", () => {
    active = cat;
    filterHost.querySelectorAll(".filter").forEach((el) => {
      el.classList.toggle("is-active", el.textContent === cat);
      el.setAttribute("aria-pressed", String(el.textContent === cat));
    });
    render();
  });
  filterHost.append(b);
});

const searchInput = $("#search");
if (searchInput) {
  let searchTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      query = searchInput.value.trim().toLowerCase();
      render();
    }, 110);
  });
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchInput.value = "";
      query = "";
      render();
    }
  });
}

/* ---------------------------------------------------------------- */
/* cards                                                             */
/* ---------------------------------------------------------------- */

const grid = $("#grid");
const empty = $("#empty");

function priceLabel(p) {
  if (p.status === "free" || p.price === 0) return "Free";
  if (p.price == null) return "Price on request";
  const cur = p.currency || SITE.currency || "USD";
  if (cur === "ZAR") return rand(p.price);
  return `$${p.price % 1 === 0 ? p.price : p.price.toFixed(2)}`;
}

function card(p) {
  const el = document.createElement("article");
  el.className = "card";
  el.dataset.slug = p.slug;

  const media = document.createElement("div");
  media.className = "card-media";
  const art = p.cover
    ? `<img src="./${p.cover}" alt="" loading="lazy" decoding="async" />`
    : `<svg viewBox="0 0 200 90" preserveAspectRatio="none"><path d="${spark(p)}" /></svg>`;
  media.innerHTML = `
    ${art}
    <span class="card-cat">${p.category}</span>
    ${p.status === "free" ? '<span class="card-badge">free</span>' : ""}
  `;

  // cover art is decorative; the card is labelled by its heading
  media.setAttribute("aria-hidden", "true");

  const body = document.createElement("div");
  body.className = "card-body";
  body.innerHTML = `
    <h3>${p.name}</h3>
    <p class="card-tag">${p.tagline}</p>
  `;

  const foot = document.createElement("div");
  foot.className = "card-foot";
  const price = document.createElement("span");
  price.className = "price";
  price.textContent = priceLabel(p);

  const free = isFree(p);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn small";
  btn.textContent = free ? "Get it free" : "Order by EFT";
  btn.addEventListener("click", () => openSheet(p));

  if (!free && p.gumroad) {
    const buy = document.createElement("a");
    buy.className = "btn small ghost";
    buy.href = p.gumroad;
    buy.target = "_blank";
    buy.rel = "noopener";
    buy.textContent = "Buy on Gumroad";
    foot.append(price, btn, buy);
  } else {
    foot.append(price, btn);
  }
  el.append(media, body, foot);

  el.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    openSheet(p);
  });
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openSheet(p);
    }
  });

  return el;
}

/** A deterministic little waveform per product, so cards look made not templated. */
function spark(p) {
  let seed = 0;
  for (const ch of p.slug) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const pts = [];
  const n = 34;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 200;
    const env = Math.sin((i / (n - 1)) * Math.PI);
    const y = 45 - (rnd() * 0.8 + 0.2) * env * 34;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const mirrored = pts.map((pt) => {
    const [x, y] = pt.split(",");
    return `${x},${(90 - Number(y)).toFixed(1)}`;
  });
  return `M ${pts.join(" L ")} L ${mirrored.reverse().join(" L ")} Z`;
}

function matches(p) {
  if (active === "Free" && !isFree(p)) return false;
  if (active !== "All" && active !== "Free" && p.category !== active) return false;
  if (!query) return true;
  // Every word must appear somewhere in the listing.
  return query.split(/\s+/).every((word) => HAYSTACK.get(p).includes(word));
}

function render() {
  const list = PRODUCTS.filter(matches);
  grid.replaceChildren(...list.map(card));
  empty.hidden = list.length > 0;

  const count = $("#result-count");
  if (count) {
    const total = PRODUCTS.length;
    if (query)
      count.textContent = `${list.length} of ${total} ${list.length === 1 ? "matches" : "match"} “${query}”`;
    else if (active === "All") count.textContent = `${total} products`;
    else count.textContent = `${list.length} ${active}`;
  }
}

render();

/* deep links: index.html?p=drum-bus-doctor opens that product directly, so a
   single product can be shared on WhatsApp or Instagram without sending the
   buyer hunting through the grid. */
function productFromHash() {
  const raw = new URLSearchParams(location.search).get("p");
  if (!raw) return null;
  return PRODUCTS.find((p) => p.slug === raw) || null;
}

function setProductParam(slug) {
  const url = new URL(location.href);
  if (slug) url.searchParams.set("p", slug);
  else url.searchParams.delete("p");
  url.hash = slug ? "" : url.hash;
  history.replaceState(null, "", url);
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.append(ta);
  ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
}

/* ---------------------------------------------------------------- */
/* order sheet                                                       */
/* ---------------------------------------------------------------- */

const sheet = $("#order-sheet");
const current = { product: null };
let lastFocus = null;

function openSheet(p, opts = {}) {
  current.product = p;
  if (opts.updateUrl !== false) setProductParam(p.slug);
  lastFocus = document.activeElement;
  $("#sheet-title").textContent = p.name;
  $("#sheet-price").textContent = `${priceLabel(p)}${p.format ? ` · ${p.format}` : ""}`;

  const free = isFree(p);
  $("#order-send").textContent = free ? "Request on WhatsApp" : "Send order on WhatsApp";
  $("#order-daw").placeholder = free ? "Optional" : "e.g. FL Studio, Windows";

  const desc = $("#sheet-desc");
  if (Array.isArray(p.description) && p.description.length) {
    desc.replaceChildren(
      ...p.description.map((text) => {
        const para = document.createElement("p");
        para.textContent = text;
        return para;
      }),
    );
    desc.hidden = false;
    requestAnimationFrame(() => markDescOverflow());
  } else {
    desc.replaceChildren();
    desc.hidden = true;
  }

  const buy = $("#sheet-buy");
  if (p.gumroad) {
    buy.href = p.gumroad;
    buy.innerHTML = free
      ? 'Or get it free on Gumroad <span aria-hidden="true">↗</span>'
      : 'Or check out on Gumroad <span aria-hidden="true">↗</span>';
    buy.hidden = false;
  } else {
    buy.hidden = true;
  }

  sheet.hidden = false;
  sheet.removeAttribute("aria-hidden");
  document.body.classList.add("is-locked");
  $("#order-name").focus();
}

/* Fade the description's bottom edge only while there is more to scroll. */
function markDescOverflow() {
  const desc = $("#sheet-desc");
  if (desc.hidden) return;
  const more = desc.scrollTop + desc.clientHeight < desc.scrollHeight - 2;
  desc.classList.toggle("is-clipped", more);
}

$("#sheet-desc").addEventListener("scroll", markDescOverflow, { passive: true });
window.addEventListener("resize", markDescOverflow);

function closeSheet() {
  setProductParam(null);
  sheet.hidden = true;
  sheet.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-locked");
  if (lastFocus) lastFocus.focus();
}

sheet.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) closeSheet();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !sheet.hidden) closeSheet();
});

function orderLines(p) {
  const name = $("#order-name").value.trim() || "(name)";
  const daw = $("#order-daw").value.trim();
  const note = $("#order-note").value.trim();
  const free = isFree(p);
  const lines = [
    free ? `Hi Frequency Oasis — I'd like the free edition.` : `Hi Frequency Oasis — I'd like to order:`,
    ``,
    `Product: ${p.name}`,
    `Price: ${priceLabel(p)}`,
    `Name: ${name}`,
  ];
  if (p.gumroad) lines.push(`Listing: ${p.gumroad}`);
  if (daw) lines.push(`DAW / format: ${daw}`);
  if (note) lines.push(`Note: ${note}`);
  if (!free) lines.push(``, `Please send banking details.`);
  return lines.join("\n");
}

$("#order-send").addEventListener("click", () => {
  const p = current.product;
  if (!p) return;
  window.open(waLink(orderLines(p)), "_blank", "noopener");
  closeSheet();
});

$("#order-mail").addEventListener("click", () => {
  const p = current.product;
  if (!p) return;
  location.href = mailLink(`Order — ${p.name}`, orderLines(p));
  closeSheet();
});


/* ---------------------------------------------------------------- */
/* deep links + share                                                */
/* ---------------------------------------------------------------- */

function currentShareUrl() {
  const url = new URL(location.href);
  url.hash = "";
  return url.toString();
}

$("#sheet-share").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  const original = btn.textContent;
  try {
    await copyText(currentShareUrl());
    btn.textContent = "Link copied";
  } catch {
    btn.textContent = "Copy failed — select the address bar";
  }
  setTimeout(() => {
    btn.textContent = original;
  }, 2200);
});

const shareProduct = productFromHash();
if (shareProduct) openSheet(shareProduct, { updateUrl: false });
