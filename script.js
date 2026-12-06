/* ===== CONFIGURATION ===== */
// Owner's WhatsApp number: country code + number, digits only, e.g. "919XXXXXXXXX". Leave "" until provided.
const WHATSAPP_NUMBER = "918147021968";
const INSTAGRAM_URL = "https://www.instagram.com/thewildwhisk_co/";
const SUPABASE_BASE = "https://jwrbnsvvkzataufxoppv.supabase.co/storage/v1/object/public/Menu/";

// Customer reviews. Add real ones only. Example:
// { name: "Riya", text: "The cake was beautiful and delicious!", cake: "Vintage Lambeth Cake", image: "" }
// "image" is optional: a review screenshot filename uploaded to the Supabase Menu bucket.
const REVIEWS = [];

// Specials (festive / giveaway items). Section appears only when this list has items. Example:
// { title: "Diwali Gift Box", desc: "Assorted brownies and cookies", price: "", image: "diwali_box.jpeg" }
// Leave price "" until the bakery provides it.
const SPECIALS = [];
/* ========================= */

const FILES = `1.5kg_2_tier_cake|1kg_3_tier_cake|bento_cake|best_bento_cakes_in_town|birthdau_customised_cake2|birthday_customised-cake1|blackforest_cup_cake|brazilian_cloud_cake|brazilian_cloud_cake1|brazilian_cloud_cake2|choco_truffle_bento|chocolate-mocha_cup|choco_truffle_bento1|chocolate_cake|chocolate_cake2|chocolate_cake3|chocolate_cake4|chocolate_cake5|chocolate_cake_parfait|chocolate_cheese_cake|chocolate_cheesecake|chocolate_mocha_customised_cake|chocolate_mocha_customised_cake1|chocolate_mocha_mud_cake|chocolate_mousse_cup1|chocolate_mousse_cup2|chocolate_truffle_bento|chocolate_truffle_bloomin_cups|chocolate_truffle_bloomin_cups1|chocolate_truffle_cake|chocolate_truffle_half_kg_cake|cupcake|customised_bento_cake|customised_bento_cake1|customised_bento_cake2|customised_cake|customised_cake2|customised_cake3|customised_chocolate_cake|customised_chocolate_cake1|customised_chocolate_cake3|customised_chocolate_cake4|customised_order|customize_cake1|customize_engagement_cake|customize_engagement_cake1|customize_engagement_cake2|customize_gender_reveal_cake|customize_groom_cake|customize_groom_cake1|customize_vintage_cake|customize_vintage_cake1|customize_vintage_cake2|double_chocolate_cake|double_chocolate_cake1|double_chocolate_cake2|heart-chocolate_cake|heart_chocolate_cake1|japanese_cartoon_cake|japanese_cartoon_cake1|love_customize_cake|mini_vintage_cake|mini_vintage_cake1|premium_mini_chocolate_sticks|premium_mini_chocolate_sticks1|red_velvet_heart_cake|red_velvet_heart_cake1|the_lily_cake|the_vintage_antique|the_vintage_antique1|tres_leches|tres_leches_cup_cake|tres_leches_cup_cake1|tres_leches_cup_cake2|triple_chocolate_cake|triple_chocolate_cake1|vintage_lambeth_cake|vintage_lambeth_cake1|viral_chocolate_cake_pudding|viral_londoncake|viral_londoncake1|WhatsApp Image 2026-11-27 at 4.05.04 PM (1)|white_chocolate_truffle_cake|white_chocolate_truffle_cake1|white_forest_cake|white_forest_cake1|white_forest_cake2`.split("|").map(n => n + ".jpeg");

const CATS = ["Bento Cakes","Chocolate Cakes","Customised Cakes","Birthday & Celebration Cakes","Vintage & Lambeth Cakes","Cupcakes & Desserts","Special Cakes"];
const RULES = [
  [/bento/, 0], [/vintage|lambeth/, 4],
  [/cup|mousse|parfait|pudding|cheese|bloomin|sticks|tres_leches/, 5],
  [/birthda|tier/, 3], [/custom/, 2], [/choc|truffle|mocha/, 1]
];
const FEATURED = ["vintage_lambeth_cake","chocolate_truffle_cake","customize_engagement_cake","bento_cake","viral_londoncake","1.5kg_2_tier_cake"].map(n => n + ".jpeg");

const url = f => SUPABASE_BASE + encodeURIComponent(f).replace(/\(/g, "%28").replace(/\)/g, "%29");
const catOf = f => { const k = f.toLowerCase(); const r = RULES.find(([re]) => re.test(k)); return r ? r[1] : 6; };
function nameOf(f) {
  if (/^whatsapp image/i.test(f)) return "Signature Creation";
  return f.replace(/\.jpeg$/i, "").replace(/\d+$/, "").replace(/[_-]+/g, " ").trim()
    .replace(/birthdau/i, "birthday").replace(/\bchoco\b/i, "chocolate").replace(/\bkg\b/i, " kg")
    .replace(/\b\w/g, c => c.toUpperCase()).replace(/\s+/g, " ");
}

// Build items; remove duplicate URLs (gallery only, Supabase is untouched)
const seen = new Set(), count = {};
const ITEMS = FILES.reduce((a, f) => {
  const u = url(f); if (seen.has(u)) return a; seen.add(u);
  const base = nameOf(f); count[base] = (count[base] || 0) + 1;
  a.push({ f, u, base, cat: catOf(f) }); return a;
}, []);
ITEMS.forEach(i => {
  i.name = count[i.base] > 1 ? i.base + " · Design " + (ITEMS.filter(x => x.base === i.base).indexOf(i) + 1) : i.base;
});

const $ = s => document.querySelector(s);
let active = -1, query = "", view = [], cur = 0;

function waLink(text) {
  const msg = encodeURIComponent(text);
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${msg}` : `https://wa.me/?text=${msg}`;
}
function card(i, idx) {
  const b = document.createElement("button");
  b.className = "card reveal"; b.type = "button"; b.dataset.i = idx;
  b.innerHTML = `<img loading="lazy" decoding="async" width="400" height="500" alt="${i.name} by The Wild Whisk" src="${i.u}"><div class="cap"><h3>${i.name}</h3><span>${CATS[i.cat]}</span></div>`;
  b.querySelector("img").onerror = () => { console.warn("Broken image:", i.u); b.remove(); };
  return b;
}
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "60px" }) : null;
const show = el => io ? io.observe(el) : el.classList.add("in");

function render() {
  const q = query.toLowerCase();
  view = ITEMS.filter(i => (active < 0 || i.cat === active) && (!q || (i.name + " " + CATS[i.cat]).toLowerCase().includes(q)));
  const g = $("#grid"); g.replaceChildren();
  view.forEach((i, n) => { const c = card(i, n); g.append(c); show(c); });
  $("#count").textContent = `Showing ${view.length} of ${ITEMS.length} designs`;
  $("#empty").hidden = view.length > 0;
}
function buildChips() {
  const box = $("#chips");
  ["All", ...CATS].forEach((c, n) => {
    const b = document.createElement("button");
    b.className = "chip"; b.type = "button"; b.textContent = c; b.setAttribute("aria-pressed", n === 0);
    b.onclick = () => { active = n - 1; box.querySelectorAll(".chip").forEach((x, k) => x.setAttribute("aria-pressed", k === n)); render(); };
    box.append(b);
  });
}
// Lightbox
function open(n) {
  cur = n; const i = view[n]; if (!i) return;
  $("#lbImg").src = i.u; $("#lbImg").alt = i.name; $("#lbCap").textContent = i.name;
  $("#lbOrder").href = waLink(`Hi The Wild Whisk! I'm interested in the "${i.name}" cake. Could you share details?`);
  $("#lb").hidden = false; document.body.style.overflow = "hidden"; $(".lb-x").focus();
}
const close = () => { $("#lb").hidden = true; document.body.style.overflow = ""; };
const step = d => open((cur + d + view.length) % view.length);

document.addEventListener("DOMContentLoaded", () => {
  buildChips(); render();
  $("#yr").textContent = new Date().getFullYear();
  $("#search").addEventListener("input", e => { query = e.target.value.trim(); render(); });
  $("#grid").addEventListener("click", e => { const c = e.target.closest(".card"); if (c) open(+c.dataset.i); });
  $(".lb-x").onclick = close; $(".prev").onclick = () => step(-1); $(".next").onclick = () => step(1);
  $("#lb").addEventListener("click", e => { if (e.target.id === "lb") close(); });
  document.addEventListener("keydown", e => { if ($("#lb").hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });

  // Featured + hero
  const feat = FEATURED.map(f => ITEMS.find(i => i.f === f)).filter(Boolean);
  $("#heroImg").src = feat[0].u;
  feat.forEach(i => { const c = card(i, 0); c.onclick = () => { view = ITEMS; open(ITEMS.indexOf(i)); }; $("#featGrid").append(c); show(c); });

  // Ordering links
  $("#waBtn").href = waLink("Hi The Wild Whisk! I'd like to order a cake.\nOccasion: \nDate needed: \nWeight: \nFlavour: \nDesign idea / reference: ");
  $("#igBtn").href = INSTAGRAM_URL;
  if (!WHATSAPP_NUMBER) $("#waNote").hidden = false;

  // Mobile nav
  const burger = $(".burger"), nav = $("#links");
  burger.onclick = () => burger.setAttribute("aria-expanded", nav.classList.toggle("open"));
  nav.onclick = e => { if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } };
});

/* ===== Custom order form, reviews, specials ===== */
const SHAPES = ["Heart","Square","Rectangular","Round","Oval","2 Tier","3 Tier","4 Tier","5 Tier"];
const WEIGHTS = ["250g","500g","1kg","1.5kg","2kg","2.5kg","3kg","3.5kg","4kg","More"];
const FLAVOURS = ["Vanilla","Chocolate","Chocolate Truffle","Fruit Cake","White Forest","Black Forest","Vanilla Choco","Other"];

document.addEventListener("DOMContentLoaded", () => {
  const chips = (list, sel, name) => list.forEach((v, n) => {
    const w = document.createElement("div"), i = document.createElement("input"), l = document.createElement("label");
    w.className = "opt"; i.type = "radio"; i.name = name; i.id = name + n; i.value = v; i.checked = n === 0;
    l.htmlFor = i.id; l.textContent = v; w.append(i, l); $(sel).append(w);
  });
  chips(SHAPES, "#shapeGroup", "shape"); chips(WEIGHTS, "#weightGroup", "weight"); chips(FLAVOURS, "#flavourGroup", "flavour");
  $("#weightGroup").addEventListener("change", e => { $("#customWeight").hidden = e.target.value !== "More"; });
  $("#flavourGroup").addEventListener("change", e => { $("#customFlavour").hidden = e.target.value !== "Other"; });
  $("#deliveryDate").min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  let photo = false;
  $("#cakePhoto").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    photo = true; $("#uploadPrompt").textContent = "Selected: " + f.name;
    $("#previewImg").src = URL.createObjectURL(f); $("#previewImg").hidden = false;
  });

  $("#cakeForm").addEventListener("submit", e => {
    e.preventDefault();
    const val = n => document.querySelector(`input[name="${n}"]:checked`).value;
    let weight = val("weight"), flavour = val("flavour");
    if (weight === "More") weight = $("#customWeight").value.trim() || "Custom (to be discussed)";
    if (flavour === "Other") flavour = $("#customFlavour").value.trim() || "Custom (to be discussed)";
    const text =
`Hi The Wild Whisk! I'd like to request a custom cake quote:
• Shape: ${val("shape")}
• Weight: ${weight}
• Flavour: ${flavour}
• Reference pic: ${photo ? "Yes, I will share it in this chat" : "None"}
• Message on cake: ${$("#cakeMessage").value.trim() || "None"}
• Date & time: ${$("#deliveryDate").value} at ${$("#deliveryTime").value}
• Extra notes: ${$("#extraNotes").value.trim() || "None"}

Please reply with the price of the cake. Thank you!`;
    $("#summaryText").textContent = text;
    $("#waLink").href = waLink(text);
    $("#copyNote").textContent = "";
    $("#summaryCard").hidden = false;
    $("#summaryCard").scrollIntoView({ behavior: "smooth" });
  });

  $("#copyIg").addEventListener("click", async () => {
    window.open(INSTAGRAM_URL, "_blank", "noopener");
    try { await navigator.clipboard.writeText($("#summaryText").textContent); $("#copyNote").textContent = "Order copied. Paste it into your Instagram message."; }
    catch { $("#copyNote").textContent = "Could not copy automatically. Please select and copy the order text above."; }
  });

  // Reviews
  REVIEWS.forEach(r => {
    const d = document.createElement("div"); d.className = "rev reveal";
    if (r.image) { const im = document.createElement("img"); im.loading = "lazy"; im.src = url(r.image); im.alt = "Customer review"; d.append(im); }
    if (r.text) { const p = document.createElement("p"); p.textContent = r.text; d.append(p); }
    const w = document.createElement("div"); w.className = "who"; w.textContent = [r.name, r.cake].filter(Boolean).join(" · "); d.append(w);
    $("#reviewGrid").append(d); show(d);
  });
  $("#noReviews").hidden = REVIEWS.length > 0;
  $("#revWa").href = waLink("Hi The Wild Whisk! I'd love to share my review: ");
  $("#revIg").href = INSTAGRAM_URL;

  // Specials (hidden until the list has items)
  if (SPECIALS.length) {
    $("#specials").hidden = false; $("#navSpecials").hidden = false;
    SPECIALS.forEach(s => {
      const c = document.createElement("div"); c.className = "card sp reveal";
      if (s.image) { const im = document.createElement("img"); im.loading = "lazy"; im.width = 400; im.height = 500; im.alt = s.title; im.src = url(s.image); c.append(im); }
      const cap = document.createElement("div"); cap.className = "cap";
      const h = document.createElement("h3"); h.textContent = s.title; cap.append(h);
      if (s.desc) { const p = document.createElement("p"); p.textContent = s.desc; cap.append(p); }
      if (s.price) { const sp = document.createElement("span"); sp.textContent = s.price; cap.append(sp); }
      const a = document.createElement("a"); a.className = "btn"; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Order this";
      a.href = waLink(`Hi The Wild Whisk! I'd like to order: ${s.title}`); cap.append(a);
      c.append(cap); $("#spGrid").append(c); show(c);
    });
  }
});