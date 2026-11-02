// ============================================================
//  Notices d'utilisation Josan Cockpit — gabarit de rendu.
//  Un seul jeu de fonctions pour toutes les notices : la cohérence de
//  présentation ne dépend d'aucune discipline d'écriture.
// ============================================================

export const META = {
  notice: "1.0",
  app: "2.0",
  branche: "v2-socle",
  commit: "72236d7",
  stand: "août 2026",
  standLang: "8 août 2026",
  standDe: "August 2026",
  standLangDe: "8. August 2026",
};

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ============================================================
//  Libellés du gabarit. Une notice allemande ne peut pas porter des
//  intitulés français : ce dictionnaire est la seule chose à compléter
//  pour ouvrir une édition dans une autre langue.
// ============================================================
export const LIB = {
  fr: {
    lang: "fr",
    couvNotice: "Notice", couvApp: "Application", couvMaj: "Mise à jour", couvRef: "Référence",
    navToutes: "Toutes les notices", navGenerale: "Notice générale",
    piedNotice: "Notice", piedApp: "Application",
    procObjectif: "Objectif", procPrerequis: "Pré-requis",
    procAuto: "Ce que l'app fait toute seule", procModules: "Modules touchés",
    procModule: "Module", procBouge: "Ce qui bouge",
    procImportant: "Important", procResultat: "Résultat — comment savoir que c'est fait",
  },
  de: {
    lang: "de",
    couvNotice: "Handbuch", couvApp: "Anwendung", couvMaj: "Stand", couvRef: "Referenz",
    navToutes: "Alle Handbücher", navGenerale: "Allgemeines Handbuch",
    piedNotice: "Handbuch", piedApp: "Anwendung",
    procObjectif: "Ziel", procPrerequis: "Voraussetzung",
    procAuto: "Was die App von allein tut", procModules: "Betroffene Bereiche",
    procModule: "Bereich", procBouge: "Was sich ändert",
    procImportant: "Wichtig", procResultat: "Ergebnis — woran man erkennt, dass es erledigt ist",
  },
};
let L = LIB.fr;
/** Choisit la langue des libellés du gabarit, avant de construire une notice. */
export function setLangue(code) { L = LIB[code] || LIB.fr; }

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Texte nu, sans balisage : pour les attributs alt et title. */
const nu = (s) => esc(String(s == null ? "" : s)
  .replace(/\[chip:[a-z]+\]([^[]+)\[\/chip\]/g, "$1")
  .replace(/\*\*([^*]+)\*\*/g, "$1")
  .replace(/`([^`]+)`/g, "$1"));

/** Texte enrichi : **gras**, `code`, [chip:vert]texte[/chip], §renvoi§. */
export function t(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\[chip:([a-z]+)\]([^[]+)\[\/chip\]/g, '<span class="chip $1">$2</span>')
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/`([^`]+)`/g, '<code style="font-family:var(--jf-mono);font-size:.92em;background:var(--line-soft);padding:1px 5px;border-radius:5px">$1</code>');
}

export const p = (s) => `<p>${t(s)}</p>`;
export const lead = (s) => `<p class="lead">${t(s)}</p>`;
export const pts = (arr, cls = "") => `<ul class="pts ${cls}">${arr.map((x) => `<li>${t(x)}</li>`).join("")}</ul>`;
export const check = (arr) => `<ul class="check">${arr.map((x) => `<li>${t(x)}</li>`).join("")}</ul>`;

export const bq = (titre, corps) => `<div class="bq"><div class="t">${esc(titre)}</div>${corps}</div>`;
export const att = (titre, corps) => `<div class="att"><div class="t">⚠ ${esc(titre)}</div>${corps}</div>`;
export const ok = (titre, corps) => `<div class="ok"><div class="t">✓ ${esc(titre)}</div>${corps}</div>`;
export const info = (titre, corps) => `<div class="info"><div class="t">${esc(titre)}</div>${corps}</div>`;

export function sec(n, titre, sub, inner) {
  return `<section class="sec">
  <div class="sec-h"><span class="n">${String(n).padStart(2, "0")}</span><h2>${esc(titre)}</h2>${sub ? `<span class="sub">${esc(sub)}</span>` : ""}</div>
  ${inner}
</section>`;
}

// Une capture « __voll » n'existe que si l'écran dépasse la hauteur d'en-tête ;
// quand elle est identique au cliché court, la déduplication ne l'écrit pas.
// On retombe alors sur le cliché court plutôt que d'afficher une image cassée.
const BILDER = resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/handbuch/bilder");
const manquantes = new Set();
function bildDatei(bild) {
  if (existsSync(resolve(BILDER, bild + ".webp"))) return bild;
  const kurz = bild.replace(/__voll$/, "");
  if (kurz !== bild && existsSync(resolve(BILDER, kurz + ".webp"))) return kurz;
  manquantes.add(bild);
  return bild;
}
export const bilderFehlen = () => [...manquantes];

// Hauteur qu'occupera la capture sur une page A4 : la colonne de texte fait
// 186 mm (210 moins deux gouttières de 12), la zone de contenu 259 mm. Une
// capture plein écran peut dépasser deux pages ; il faut le savoir ici, car
// aucune règle CSS ne sait mesurer une image.
const PAGE_MM = 259;
const COLONNE_MM = 186;
const tailles = new Map();
function hauteurImprimee(bild) {
  if (tailles.has(bild)) return tailles.get(bild);
  let mm = 0;
  try {
    // WebP « VP8X » : largeur et hauteur de canevas sur 24 bits, moins un.
    const b = readFileSync(resolve(BILDER, bild + ".webp"));
    if (b.subarray(12, 16).toString("latin1") === "VP8X") {
      const l = b.readUIntLE(24, 3) + 1;
      const h = b.readUIntLE(27, 3) + 1;
      if (l > 0) mm = (COLONNE_MM * h) / l;
    }
  } catch { /* capture absente : traitée comme courte */ }
  tailles.set(bild, mm);
  return mm;
}

/** Capture avec repères ① ② ③ positionnés en pourcentage de l'image. */
export function shot(bild, legende, reperes = [], opt = {}) {
  bild = bildDatei(bild);
  // Plus haute qu'une page : à l'impression elle sera coupée, autant qu'elle
  // parte d'une page neuve. Sans cela Chrome la repousse deux fois et laisse
  // une page entièrement blanche derrière elle. Les captures qui portent des
  // repères ne sont jamais dans ce cas — ils s'ancrent sur le premier fragment.
  const longue = !reperes.length && hauteurImprimee(bild) > PAGE_MM;
  const marques = reperes.map((r, i) =>
    `<i class="rep${r.sombre ? " sombre" : ""}" style="left:${r.x}%;top:${r.y}%">${i + 1}</i>`).join("");
  const list = reperes.length
    ? `<ul class="legende">${reperes.map((r, i) => `<li><span class="p">${i + 1}</span><span><b>${esc(r.titre)}</b> — ${t(r.txt)}</span></li>`).join("")}</ul>`
    : "";
  return `<figure class="shot${opt.sombre ? " cadre-sombre" : ""}${longue ? " longue" : ""}">
  <img src="bilder/${bild}.webp" alt="${nu(legende || bild)}" loading="lazy">${marques}
  ${legende ? `<figcaption>${t(legende)}</figcaption>` : ""}
</figure>${list}`;
}

/** Trois captures alignées : état de départ → geste → résultat. */
export function suite(a, b, c) {
  const un = (x, cls) => `<figure><div class="etiq ${cls}">${esc(x.etiq)}</div>
    <div class="shot"><img src="bilder/${bildDatei(x.bild)}.webp" alt="${nu(x.txt)}" loading="lazy"></div>
    <p class="muted" style="margin-top:6px">${t(x.txt)}</p></figure>`;
  return `<div class="suite">${un(a, "a")}${un(b, "b")}${un(c, "c")}</div>`;
}

export function tuiles(arr) {
  return `<div class="tuiles">${arr.map((x) =>
    `<div class="tuile ${x.c || ""}"><b>${esc(x.v)}</b><span>${esc(x.l)}</span></div>`).join("")}</div>`;
}

export function tableau(entetes, lignes) {
  return `<div class="tw"><table><thead><tr>${entetes.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
<tbody>${lignes.map((l) => `<tr>${l.map((c) => `<td>${t(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

/** Chaîne de conséquences : mission annulée → confirmation → carburant … */
export function chaine(noeuds) {
  return `<div class="chaine">${noeuds.map((n, i) =>
    `${i ? '<div class="fl">→</div>' : ""}<div class="n${i ? "" : " dep"}"><span>${esc(n.t)}${n.s ? `<small>${esc(n.s)}</small>` : ""}</span></div>`
  ).join("")}</div>`;
}

/** Procédure complète, au format imposé : Ziel → Voraussetzung → étapes → suites. */
export function proc(x) {
  const et = (x.etapes || []).map((e) =>
    `<li><b>${t(e.t)}</b>${e.d ? `<div>${t(e.d)}</div>` : ""}${e.bild ? shot(e.bild, e.legende || "", e.reperes || []) : ""}</li>`).join("");
  return `<article class="proc">
  <header><span class="num">${esc(x.num)}</span><b>${esc(x.titre)}</b></header>
  <div class="proc-corps">
    <div class="proc-meta">
      <div><span>${L.procObjectif}</span>${t(x.ziel)}</div>
      <div><span>${L.procPrerequis}</span>${t(x.voraussetzung)}</div>
    </div>
    <ol class="etapes">${et}</ol>
    ${x.systemreaktion ? bq(L.procAuto, pts(x.systemreaktion)) : ""}
    ${x.betroffen && x.betroffen.length ? `<h4>${L.procModules}</h4>${tableau([L.procModule, L.procBouge], x.betroffen)}` : ""}
    ${x.wichtig ? att(L.procImportant, p(x.wichtig)) : ""}
    ${x.ergebnis ? ok(L.procResultat, p(x.ergebnis)) : ""}
  </div>
</article>`;
}

export function journee(arr) {
  return `<div class="journee">${arr.map((h) =>
    `<div class="h"><div class="t">${esc(h.h)}</div><div><b>${esc(h.titre)}</b><p>${t(h.txt)}</p></div></div>`).join("")}</div>`;
}

export function veux(arr) {
  return `<div class="veux">${arr.map((v) =>
    `<a href="${esc(v.href || "#")}"><span class="q">${t(v.q)}</span><span>${esc(v.ou)}</span></a>`).join("")}</div>`;
}

export function voisins(arr) {
  return `<div class="voisins">${arr.map((v) =>
    `<a href="${esc(v.href)}"><i>${v.ic}</i><span>${esc(v.titre)}<small>${esc(v.txt)}</small></span></a>`).join("")}</div>`;
}

export function carte(ic, titre, corps) {
  return `<div class="carte"><div class="carte-h"><span class="ic">${ic}</span><b>${esc(titre)}</b></div>${corps}</div>`;
}

export function grille(n, elements) {
  return `<div class="grille g${n}">${elements.join("")}</div>`;
}

/** Couverture d'un guide. */
export function cover(x) {
  return `<header class="cover"><div class="cover-in">
  <div class="cover-marque">
    <img src="bilder/logo.png" alt="Josan-Bahnbetrieb">
    <span><b>JOSAN</b><i>COCKPIT</i></span>
  </div>
  ${x.kicker ? `<span class="cover-academy">${esc(x.kicker)}</span>` : ""}
  <h1>${x.h1}</h1>
  <div class="cover-rule"></div>
  ${x.claim ? `<p class="claim">${esc(x.claim)}</p>` : ""}
  <p class="sous">${esc(x.sous)}</p>
  <div class="cover-meta">
    <div><span>${L.couvNotice}</span><b>${L.lang === "de" ? "Version " : "Version "}${META.notice}</b></div>
    <div><span>${L.couvApp}</span><b>Version ${META.app}</b></div>
    <div><span>${L.couvMaj}</span><b>${L.lang === "de" ? META.standLangDe : META.standLang}</b></div>
    <div><span>${L.couvRef}</span><b>${META.branche} · ${META.commit}</b></div>
  </div>
  ${x.bild ? `<figure class="cover-shot"><img src="bilder/${bildDatei(x.bild)}.webp" alt="${nu(x.sous)}">${
    x.legende ? `<figcaption>${esc(x.legende)}</figcaption>` : ""}</figure>` : ""}
</div></header>`;
}

/** Barre de navigation commune à toutes les pages. */
export function topnav(actif) {
  const l = (href, txt, cle) => `<a href="${href}"${actif === cle ? ' class="on"' : ""}>${txt}</a>`;
  return `<nav class="topnav"><div class="topnav-in">
    <a class="marque" href="index.html">JOSAN COCKPIT</a>
    ${l("index.html", L.navToutes, "index")}
    ${l("guide-general.html", L.navGenerale, "general")}
  </div></nav>`;
}

export function page({ titre, description, cover: cov, corps, pied, actif, accent }) {
  return `<!doctype html>
<html lang="${L.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#FAF8F4">
<meta name="description" content="${esc(description || titre)}">
<title>${esc(titre)}</title>
<link rel="icon" href="bilder/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="academy.css">
</head>
<body${accent ? ` style="--acc:${accent}"` : ""}>
${topnav(actif)}
${cov || ""}
<main class="page">
${corps}
<footer class="pied">
  <span>Josan Cockpit · ${esc(pied || titre)}</span>
  <span>${L.piedNotice} ${META.notice} · ${L.piedApp} ${META.app} · ${esc(L.lang === "de" ? META.standDe : META.stand)}</span>
</footer>
</main>
</body>
</html>`;
}
