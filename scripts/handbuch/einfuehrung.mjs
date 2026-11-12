// ============================================================
//  Einführung Mitarbeiter (24.09.2026) — construction des pages.
//    node scripts/handbuch/einfuehrung.mjs
//
//  Entrées : inhalt/einfuehrung/{de,tr,en}.mjs (le texte) et
//  docs/handbuch/einfuehrung/bilder/<lang>__<vue>.webp (les captures de
//  einfuehrung-bilder.mjs).
//
//  Sorties, dans docs/handbuch/einfuehrung/ :
//   · index.html        les trois langues et les six documents sur une
//                       page, images relatives (klein/…) : c'est la page
//                       publiée comme Artifact ;
//   · klein/*.webp      les captures ramenées à 720 px de large ;
//   · versand/<lang>-<nn>-<nom>.html  un fichier AUTONOME par document et
//                       par langue, images incorporées, à envoyer tel quel
//                       (WhatsApp, e-mail) : il s'ouvre sans réseau.
//
//  Aucune fabrication de PDF (ordre du 17.09).
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = resolve(ICI, "../../docs/handbuch/einfuehrung");
const BILDER = resolve(RACINE, "bilder");
const KLEIN = resolve(RACINE, "klein");
const VERSAND = resolve(RACINE, "versand");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SPRACHEN = ["de", "tr", "en"];
const FLAGGE = { de: "DE", tr: "TR", en: "EN" };

const INHALT = {};
for (const l of SPRACHEN) INHALT[l] = (await import(pathToFileURL(resolve(ICI, "inhalt/einfuehrung", l + ".mjs")).href)).default;

mkdirSync(KLEIN, { recursive: true });
mkdirSync(VERSAND, { recursive: true });

// ---------------------------------------------------------------- images
const benutzt = new Set();
function bildName(lang, n) { return n.includes("__") ? n : lang + "__" + n; }
const da = (f) => existsSync(resolve(BILDER, f + ".webp"));
const beide = (base) => ["pc", "tel"].forEach((g) => benutzt.add(base + "__" + g));
for (const l of SPRACHEN) {
  const c = INHALT[l];
  for (const k of c.kapitel) for (const b of k.bloecke) for (const n of b.bilder) beide(bildName(l, n));
  for (const e of c.erinnerungen) {
    for (const [n] of e.schritte) beide(bildName(l, n));
    if (e.vergleich) ["de__plan", "tr__plan", "en__plan"].forEach(beide);
  }
}
// kopf_sprache n'existe pas sur téléphone (sélecteur masqué sous 430 px) : attendu.
const fehlend = [...benutzt].filter((n) => !da(n) && !n.includes("kopf_sprache__tel"));
if (fehlend.length) console.log("  ! captures absentes : " + fehlend.join(", "));

async function verkleinern() {
  const zu = [...benutzt].filter(da);
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files"] });
  const p = await b.newPage();
  const leer = resolve(KLEIN, "_leer.html");
  writeFileSync(leer, "<!doctype html><title>x</title>");
  await p.goto(pathToFileURL(leer).href);
  for (const n of zu) {
    const src = pathToFileURL(resolve(BILDER, n + ".webp")).href;
    const data = await p.evaluate(async (u) => {
      const img = new Image(); img.src = u; await img.decode();
      const w = Math.min(u.includes("__pc.") ? 1400 : 620, img.naturalWidth), h = Math.round(img.naturalHeight * w / img.naturalWidth);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, w, h);
      return [c.toDataURL("image/jpeg", 0.8), w, h];
    }, src);
    writeFileSync(resolve(KLEIN, n + ".jpg"), Buffer.from(data[0].split(",")[1], "base64"));
    MASS[n] = [data[1], data[2]];
  }
  await b.close();
}
const MASS = {};

// ---------------------------------------------------------------- style
const CSS = `
:root{
  --navy:#13243B;--navy2:#1D3553;--gold:#B08A3E;--gold-l:#E9D9B4;--ground:#F5F3EE;--paper:#FFFFFF;
  --ink:#16202C;--ink2:#4A5563;--line:#E3DDD0;--win:#2E7A4E;--win-bg:#E7F3EB;--win-line:#BFDCC9;
  --note-bg:#FBF3E1;--note-line:#EAD7A8;--chip:#EFEAE0;--ring:#E4572E;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  color-scheme:dark;--ground:#0E1622;--paper:#16212F;--ink:#E8ECF1;--ink2:#A9B4C2;--line:#27354A;
  --win:#7FCB9B;--win-bg:#132A1F;--win-line:#285239;--note-bg:#2A2416;--note-line:#4A3E22;--chip:#1F2B3B;--gold-l:#5A4A26}}
:root[data-theme="dark"]{color-scheme:dark;--ground:#0E1622;--paper:#16212F;--ink:#E8ECF1;--ink2:#A9B4C2;--line:#27354A;
  --win:#7FCB9B;--win-bg:#132A1F;--win-line:#285239;--note-bg:#2A2416;--note-line:#4A3E22;--chip:#1F2B3B;--gold-l:#5A4A26}
*{box-sizing:border-box}
body{margin:0;background:var(--ground);color:var(--ink);font:16px/1.6 "Figtree",system-ui,-apple-system,"Segoe UI",sans-serif;padding-inline:16px}
h1,h2,h3{font-family:"Bricolage Grotesque","Figtree",system-ui,sans-serif;line-height:1.15;text-wrap:balance;margin:0}
b{font-weight:700}
.wrap{max-width:1040px;margin:0 auto}
.bar{position:sticky;top:env(safe-area-inset-top,0px);z-index:10;background:var(--navy);color:#fff;margin-inline:-16px;padding:10px 16px;
  box-shadow:0 6px 18px rgba(10,20,34,.18)}
.bar .wrap{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between}
.brand{font:700 15px/1 "Bricolage Grotesque",sans-serif;letter-spacing:.02em;display:flex;gap:8px;align-items:center}
.brand i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--gold)}
.langs{display:flex;gap:6px;align-items:center}
.langs span{font-size:12px;color:#C9D3E0;margin-right:4px}
.langs button{font:700 15px/1 "Figtree",sans-serif;border:1.5px solid rgba(255,255,255,.28);background:transparent;color:#fff;
  padding:9px 14px;border-radius:999px;cursor:pointer;min-width:52px}
.langs button[aria-pressed="true"]{background:var(--gold);border-color:var(--gold);color:#1B1406}
.langs button:focus-visible,.pieces button:focus-visible{outline:3px solid var(--ring);outline-offset:2px}
.pieces{display:flex;gap:6px;overflow-x:auto;padding:14px 0 4px;scrollbar-width:thin}
.pieces button{flex:0 0 auto;font:600 14px/1.2 "Figtree",sans-serif;border:1px solid var(--line);background:var(--paper);color:var(--ink);
  padding:9px 13px;border-radius:10px;cursor:pointer;text-align:left}
.pieces button small{display:block;font-weight:500;color:var(--ink2);font-size:12px}
.pieces button[aria-pressed="true"]{background:var(--navy);color:#fff;border-color:var(--navy)}
.pieces button[aria-pressed="true"] small{color:#C9D3E0}
.hero{background:var(--navy);color:#fff;border-radius:18px;padding:28px 22px;margin:14px 0 20px;position:relative;overflow:hidden}
.hero:after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:28px solid rgba(176,138,62,.22)}
.kicker{font:700 12px/1 "Figtree",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.hero h1{font-size:clamp(28px,5vw,44px);margin:10px 0 12px;max-width:22ch}
.hero p{max-width:62ch;color:#DCE3EC;margin:0}
.hero .start{display:inline-block;margin-top:16px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:6px 12px;font-weight:600;font-size:14px}
.gains{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;margin-bottom:26px}
.gain{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.gain h3{font-size:17px;display:flex;gap:8px;align-items:center}
.gain h3:before{content:"✓";color:var(--win);font-weight:800}
.gain p{margin:4px 0 0;color:var(--ink2);font-size:15px}
.toc{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 26px}
.toc a{font-size:14px;font-weight:600;color:var(--ink);text-decoration:none;background:var(--chip);padding:6px 11px;border-radius:999px}
.toc a:hover{background:var(--gold-l)}
.kap{margin:34px 0 10px;padding-top:6px;border-top:2px solid var(--gold)}
.kap h2{font-size:clamp(24px,3.6vw,32px);margin-top:12px}
.kap > p{color:var(--ink2);max-width:65ch;margin:6px 0 0}
.block{display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);gap:22px;align-items:start;background:var(--paper);
  border:1px solid var(--line);border-radius:16px;padding:18px;margin:16px 0}
.shots{display:flex;gap:10px;flex-wrap:wrap}
.phone{width:clamp(150px,24vw,230px);max-width:100%;border-radius:22px;padding:5px;background:#0D1520;box-shadow:0 10px 24px rgba(13,21,32,.18)}
.phone img{display:block;width:100%;height:auto;border-radius:17px}
.phone figcaption{color:#C9D3E0;font-size:11px;text-align:center;padding:4px 0 1px;font-weight:700;letter-spacing:.08em}
.block.drei .shots{grid-column:1/-1}
.block.drei{grid-template-columns:1fr}
.block.drei .phone{width:clamp(140px,28vw,250px)}
.txt h3{font-size:21px;margin-bottom:6px}
.txt p{margin:0 0 10px;max-width:62ch}
.win{background:var(--win-bg);border:1px solid var(--win-line);border-radius:12px;padding:10px 14px;margin-top:10px}
.win strong{display:block;color:var(--win);font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:2px}
.note{background:var(--note-bg);border:1px solid var(--note-line);border-radius:12px;padding:10px 14px;margin-top:10px}
.note strong{display:block;color:var(--gold);font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:2px}
.check{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin:30px 0}
.check ul{list-style:none;padding:0;margin:12px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px}
.check li{display:flex;gap:10px;align-items:flex-start}
.check li:before{content:"";flex:0 0 20px;height:20px;border:2px solid var(--gold);border-radius:6px;margin-top:3px}
.rem{background:var(--paper);border:1px solid var(--line);border-radius:18px;overflow:hidden;margin:14px 0 30px}
.rem-top{background:var(--navy);color:#fff;padding:22px 20px}
.rem-top .kicker{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.rem-top h1{font-size:clamp(26px,4.4vw,38px);margin:10px 0 8px}
.rem-top p{margin:0;color:#DCE3EC;max-width:62ch}
.rem-body{padding:18px 20px}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin:4px 0 8px}
.step{display:flex;flex-direction:column;gap:10px}
.step .nr{font:800 13px/1 "Figtree",sans-serif;color:var(--gold);letter-spacing:.1em}
.step .phone{width:100%;max-width:260px}
.step p{margin:0}
.vgl{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 4px}
.vgl .phone{width:clamp(110px,22vw,170px)}
.foot{color:var(--ink2);font-size:13px;padding:20px 0 40px;border-top:1px solid var(--line);margin-top:30px}
@media (max-width:640px){
  .block{grid-template-columns:1fr;padding:14px}
  .shots{justify-content:center}
  .phone{width:min(260px,100%)}
  .block.drei .phone,.vgl .phone{width:calc(33% - 7px)}
  .hero{padding:22px 18px}
}
/* ---- paires ordinateur + téléphone ---- */
.block{display:block}
.pair{display:flex;gap:14px;align-items:flex-start;margin:14px 0 4px}
.pair.drei{max-width:640px}
.dev{margin:0;flex-basis:0;min-width:0}
.dev .bezel{background:#0D1520;padding:5px;border-radius:12px;box-shadow:0 10px 24px rgba(13,21,32,.16)}
.dev.tel .bezel{border-radius:20px}
.dev img{display:block;width:100%;height:auto;border-radius:8px}
.dev.tel img{border-radius:15px}
.dev figcaption{font:700 11px/1 "Figtree",sans-serif;color:var(--ink2);text-align:center;margin-top:8px;letter-spacing:.12em;text-transform:uppercase}
.steps{grid-template-columns:1fr;gap:22px}
.step{gap:0}
.step p{font-size:17px}
.step .nr{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--gold);color:#1B1406;font-size:13px;letter-spacing:0;margin-right:10px;vertical-align:1px}
@media (max-width:640px){.pair{gap:8px}.dev figcaption{font-size:10px}}
@media print{
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  @page{size:A4;margin:12mm 11mm 14mm}
  body{padding-inline:0;font-size:13.5px;background:#fff}
  .rem{border:none;margin:10px 0 0}
  .rem-body{padding:14px 4px}
  .rem .pair{width:74%;margin-inline:auto}
  .rem .pair.drei{width:62%}
  .foot{padding:10px 0 0;margin-top:14px}
  .bar{position:static;margin-inline:0;box-shadow:none;border-radius:10px}
  .hero,.rem{margin-top:10px}
  .block,.step,.gain,.win,.note,.check li,.pair{break-inside:avoid}
  .kap{break-after:avoid}
  .block{padding:14px 16px;margin:12px 0}
  .dev .bezel{box-shadow:none}
  .toc{display:none}
  .step p{font-size:14.5px}
}
@media (prefers-reduced-motion:no-preference){.piece{animation:ein .25s ease-out}@keyframes ein{from{opacity:.4}to{opacity:1}}}
`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700;800&display=swap">`;

// ---------------------------------------------------------------- rendu
// Une vue = l'ordinateur et le téléphone côte à côte, à la MÊME hauteur :
// chaque figure prend un flex-grow égal au rapport largeur/hauteur de son image.
function makeImg(src) {
  const fig = (name, cls, cap, label) => {
    const m = MASS[name] || (cls === "pc" ? [1400, 875] : [620, 1298]);
    return `<figure class="dev ${cls}" style="flex-grow:${(m[0] / m[1]).toFixed(4)}"><div class="bezel"><img src="${src(name)}" width="${m[0]}" height="${m[1]}" loading="lazy" alt="${cap}"></div><figcaption>${label}</figcaption></figure>`;
  };
  return (lang, n, cap = "", nur) => {
    const base = bildName(lang, n);
    const G = INHALT[lang].geraete;
    const alt = (cap || "").replace(/"/g, "");
    const teile = [];
    if (nur !== "tel" && da(base + "__pc")) teile.push(fig(base + "__pc", "pc", alt, G.pc));
    if (nur !== "pc" && da(base + "__tel")) teile.push(fig(base + "__tel", "tel", alt, nur === "tel" && n.includes("__") ? FLAGGE[n.slice(0, 2)] : G.tel));
    return `<div class="pair">${teile.join("")}</div>`;
  };
}

function einfuehrung(c, img) {
  const L = c.lang;
  let h = `<section class="hero"><div class="kicker">${c.hero.kicker}</div><h1>${c.hero.titel}</h1><p>${c.hero.lead}</p><span class="start">${c.ui.start}</span></section>`;
  h += `<div class="gains">${c.gewinne.map(([t, p]) => `<div class="gain"><h3>${t}</h3><p>${p}</p></div>`).join("")}</div>`;
  h += `<nav class="toc" aria-label="${c.ui.inhalt}">${c.kapitel.map((k) => `<a href="#${L}-${k.id}">${k.titel}</a>`).join("")}</nav>`;
  for (const k of c.kapitel) {
    h += `<section class="kap" id="${L}-${k.id}"><h2>${k.titel}</h2><p>${k.intro}</p></section>`;
    for (const b of k.bloecke) {
      const drei = b.fremd;
      const bilder = drei ? `<div class="pair drei">${b.bilder.map((n) => img(L, n, b.titel, "tel").slice(18, -6)).join("")}</div>` : b.bilder.map((n) => img(L, n, b.titel)).join("");
      h += `<article class="block"><div class="txt"><h3>${b.titel}</h3>${b.text.map((t) => `<p>${t}</p>`).join("")}</div>${bilder}${b.vorteil ? `<div class="win"><strong>${c.ui.vorteil}</strong>${b.vorteil}</div>` : ""}</article>`;
    }
  }
  h += `<section class="check"><h2>${c.schluss.titel}</h2><ul>${c.schluss.punkte.map((p) => `<li>${p}</li>`).join("")}</ul><p style="margin:0">${c.schluss.text}</p></section>`;
  return h;
}

function erinnerung(c, e, i, img) {
  const L = c.lang;
  let h = `<article class="rem"><header class="rem-top"><div class="kicker"><span>${c.ui.erinnerung} ${i + 1} ${c.ui.von} ${c.erinnerungen.length}</span><span>${e.tag}</span></div>
<h1>${e.titel}</h1><p>${e.lead}</p></header><div class="rem-body">`;
  if (e.vergleich) h += `<div class="pair drei">${["de__plan", "tr__plan", "en__plan"].map((n) => img(L, n, "", "tel").slice(18, -6)).join("")}</div>`;
  h += `<div class="steps">${e.schritte.map(([n, t], j) => `<div class="step"><p><span class="nr">${j + 1}</span>${t}</p>${img(L, n, "")}</div>`).join("")}</div>`;
  h += `<div class="win"><strong>${c.ui.vorteil}</strong>${e.vorteil}</div><div class="note"><strong>${c.ui.merke}</strong>${e.merke}</div></div></article>`;
  return h;
}

const STUECKE = (c) => [{ id: "00", key: "einfuehrung", label: c.ui.einfuehrung, sub: "" },
  ...c.erinnerungen.map((e, i) => ({ id: String(i + 1).padStart(2, "0"), key: "e" + (i + 1), label: `${c.ui.erinnerung} ${i + 1}`, sub: e.tag }))];

// ---------- la page Artifact : trois langues, six documents
function indexSeite() {
  const img = makeImg((n) => "klein/" + n + ".jpg");
  let corps = "";
  for (const l of SPRACHEN) {
    const c = INHALT[l];
    const st = STUECKE(c);
    corps += `<div class="lang" data-lang="${l}" lang="${l}" hidden>
<nav class="pieces" aria-label="${c.ui.inhalt}">${st.map((s) => `<button type="button" data-piece="${s.key}" aria-pressed="false">${s.label}${s.sub ? `<small>${s.sub}</small>` : ""}</button>`).join("")}</nav>
<div class="piece" data-piece="einfuehrung" hidden>${einfuehrung(c, img)}</div>
${c.erinnerungen.map((e, i) => `<div class="piece" data-piece="e${i + 1}" hidden>${erinnerung(c, e, i, img)}</div>`).join("\n")}
<p class="foot">${c.ui.druck}</p></div>`;
  }
  return `<title>Josan App Start</title>
${FONTS}
<style>${CSS}</style>
<header class="bar"><div class="wrap"><div class="brand"><i></i>Josan · Mitarbeiter-App</div>
<div class="langs" role="group" aria-label="Sprache · Dil · Language"><span>🌍</span>${SPRACHEN.map((l) => `<button type="button" data-set-lang="${l}" aria-pressed="false" title="${INHALT[l].sprachname}">${FLAGGE[l]}</button>`).join("")}</div></div></header>
<main class="wrap">${corps}</main>
<script>
(function(){
  var langs=${JSON.stringify(SPRACHEN)};
  var state={lang:"de",piece:"einfuehrung"};
  try{var s=JSON.parse(localStorage.getItem("josan-einf")||"null");if(s&&langs.indexOf(s.lang)>=0){state=s;}}catch(e){}
  var h=(location.hash||"").slice(1);
  if(h){var p=h.split("-");if(langs.indexOf(p[0])>=0){state.lang=p[0];if(p[1]&&/^e[1-5]$/.test(p[1]))state.piece=p[1];else if(p[1]==="start")state.piece="einfuehrung";}}
  function show(){
    document.documentElement.lang=state.lang;
    document.querySelectorAll(".lang").forEach(function(d){d.hidden=d.dataset.lang!==state.lang;});
    document.querySelectorAll("[data-set-lang]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.setLang===state.lang));});
    var cur=document.querySelector('.lang[data-lang="'+state.lang+'"]');
    cur.querySelectorAll(".piece").forEach(function(d){d.hidden=d.dataset.piece!==state.piece;});
    cur.querySelectorAll(".pieces button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.piece===state.piece));});
    try{localStorage.setItem("josan-einf",JSON.stringify(state));}catch(e){}
  }
  document.addEventListener("click",function(ev){
    var b=ev.target.closest("[data-set-lang]");if(b){state.lang=b.dataset.setLang;show();window.scrollTo({top:0});return;}
    var q=ev.target.closest(".pieces button");if(q){state.piece=q.dataset.piece;show();window.scrollTo({top:0});}
  });
  show();
})();
</script>`;
}

// ---------- fichiers autonomes à envoyer
function datenUri(n) {
  const f = resolve(KLEIN, n + ".jpg");
  return existsSync(f) ? "data:image/jpeg;base64," + readFileSync(f).toString("base64") : "";
}
function versandSeite(c, inhaltHtml, titel) {
  const andere = SPRACHEN.filter((l) => l !== c.lang).map((l) => INHALT[l].sprachname).join(" · ");
  return `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${titel}</title>${FONTS}<style>${CSS}</style></head><body>
<header class="bar"><div class="wrap"><div class="brand"><i></i>Josan · Mitarbeiter-App</div><div class="langs"><span>🌍 ${c.sprachname}</span></div></div></header>
<main class="wrap">${inhaltHtml}<p class="foot">${c.ui.druck} · ${c.ui.sprachwahl}: ${c.sprachname} · ${andere}</p></main></body></html>`;
}

async function main() {
  await verkleinern();
  writeFileSync(resolve(RACINE, "index.html"), indexSeite());
  const img = makeImg(datenUri);
  const liste = [];
  for (const l of SPRACHEN) {
    const c = INHALT[l];
    const f0 = `${l}-00-einfuehrung.html`;
    writeFileSync(resolve(VERSAND, f0), versandSeite(c, einfuehrung(c, img), `Josan App · ${c.ui.einfuehrung}`));
    liste.push(f0);
    c.erinnerungen.forEach((e, i) => {
      const f = `${l}-${String(i + 1).padStart(2, "0")}-erinnerung.html`;
      writeFileSync(resolve(VERSAND, f), versandSeite(c, erinnerung(c, e, i, img), `Josan App · ${c.ui.erinnerung} ${i + 1}: ${e.titel}`));
      liste.push(f);
    });
  }
  for (const f of liste) {
    const k = readFileSync(resolve(VERSAND, f)).length;
    console.log("  · versand/" + f.padEnd(34) + Math.round(k / 1024) + " ko");
  }
  // ---- PDF, un par fichier autonome (demande de le propriétaire, 24.09 au soir)
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files"] });
  const page = await b.newPage();
  const nurPdf = process.env.JOSAN_EINF_PDF; // ex. « de-03 » : un seul PDF, pour relire vite
  for (const f of liste.filter((x) => !nurPdf || x.startsWith(nurPdf))) {
    await page.goto(pathToFileURL(resolve(VERSAND, f)).href, { waitUntil: "networkidle0", timeout: 120000 });
    await page.evaluate(async () => { document.querySelectorAll("img").forEach((i) => (i.loading = "eager")); await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); });
    const pdf = f.replace(/.html$/, ".pdf");
    await page.pdf({ path: resolve(VERSAND, pdf), format: "A4", printBackground: true, preferCSSPageSize: true,
      displayHeaderFooter: true, headerTemplate: "<span></span>",
      footerTemplate: '<div style="width:100%;font:9px system-ui,sans-serif;color:#8A94A3;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
    console.log("  · versand/" + pdf.padEnd(34) + Math.round(readFileSync(resolve(VERSAND, pdf)).length / 1024) + " ko");
  }
  await b.close();
  console.log("  · index.html + " + readdirSync(KLEIN).filter((x) => x.endsWith(".jpg")).length + " images klein/");
}
main().catch((e) => { console.error(e); process.exit(1); });
