// ============================================================
//  01.10.2026 · CLAUSE 310 · U-SONDES, GROUPE 1 — LA ZEITERFASSUNG.
//
//  L ecran (src/modules/zeitbefund/components/Zeiterfassung.jsx) et ses cinq
//  portes, lues dans la source et non devinees :
//    · KOMMUNIKATION > Durchfuehrung, volet `df-volet-zeit` (App.jsx l.4779),
//    · PLANUNG > Leistungsnachweise, volet `ln-volet-praesenz`, zone
//      `ln-praesenz-zeit` (LnManagementView.jsx l.1085 et l.1223),
//    · VERWALTUNG > Lohn-Monat, onglet `lm-volet-zeit` (App.jsx l.14137),
//    · KOMMUNIKATION > Abwesenheiten, volet `abw-volet-zeit` (App.jsx l.4862),
//    · la vue du Mitarbeiter, onglet Plan, `ma-sakra-zeit` (App.jsx l.17814),
//      atteinte par la Mitarbeiter-Ansicht du master (vue empruntee, lecture).
//
//  LA REGLE DE CE FICHIER : une recette = un bloc, un verdict par la seule
//  porte `rezeptErgebnis` (_u-beweis.mjs). Un PASS ne se rend que si chaque
//  ligne `lesen` a ete relue, et `lu` porte ce qui a ete lu.
//
//  CE QU ELLE ECRIT, ET SEULEMENT LA : les recettes U-ZE-02, 03, 04 et 05
//  posent puis RETIRENT, dans le meme tour, par la pile d annulation de la
//  session (`ze-ruecknahme`, portes soeurs de Z1), et SEULEMENT sur un Kasten
//  dont TOUTES les lignes portent une personne marquee « U310 ». Sans un tel
//  Kasten dans la semaine affichee, elles rendent BLOCKED et nomment le semis.
//  `istSetzen` n a pas de porte de retour dans la pile : U-ZE-13 ne pose rien,
//  il compare une valeur deja posee a travers les portes.
//
//  CE QU ELLE NE FAIT JAMAIS : cloturer un mois, cliquer une sortie
//  (ze-export-*), toucher une ligne qui n est pas U310.
//
//  Usage (par l integratrice, un seul navigateur sur le staging) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-ZEITERFASSUNG.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-zeiterfassung
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "zeiterfassung";
const MASTER = "master (Administrator, profil-vt2609-master)";
const MARKE = "U310";
const MOTIF = "U310 Sonde: Ruecknahme des eigenen Pruefschritts";
const A = (a) => `[data-anker="${a}"]`;
const ZE = A("ze-schirm");
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
// WORTLAUT 473, LOT H2 : dans le monde JETABLE (démo locale, JOSAN_U310_JETABLE=1, posé par
// lot-h-probe-lokal.mjs), toute ligne du semis est jouable : le monde renaît au chargement suivant.
// Sur le staging partagé, seule une ligne marquée « U310 » l'est, comme avant.
const JETABLE = process.env.JOSAN_U310_JETABLE === "1";
const istU310 = (s) => (JETABLE ? String(s || "").trim() !== "" : new RegExp(`^\\s*${MARKE}\\b`, "i").test(String(s || "")));

// ------------------------------------------------------------
//  LE JUGE : un verdict par recette, une fois, et les oubliees nommees.
// ------------------------------------------------------------
function richter(o) {
  const { rezepte } = rezepteVon(SCHIRM);
  const ids = rezepte.map((r) => r.id);
  const fait = new Set();
  const urteil = (rezept, statut, { lu = null, grund = "", profil = MASTER } = {}) => {
    if (fait.has(rezept)) return;
    fait.add(rezept);
    try { rezeptErgebnis(o, { schirm: SCHIRM, rezept, profil, statut, lu, grund }); }
    catch (e) { o.ok(false, `${rezept} : verdict non ecrit — ${kurz(e)}`); }
  };
  const rest = (grund) => { for (const id of ids) if (!fait.has(id)) urteil(id, "BLOCKED", { grund }); };
  return { ids, urteil, rest, fait };
}

async function rezept(R, id, fn) {
  try {
    const v = await fn();
    if (!v) R.urteil(id, "BLOCKED", { grund: "la recette n a rendu aucun verdict" });
    else R.urteil(id, v.statut, v);
  } catch (e) {
    R.urteil(id, "BLOCKED", { grund: `la recette est tombee avant de juger : ${kurz(e)}` });
  }
}

// ------------------------------------------------------------
//  LES OUTILS D ECRAN — un geste par appel, le FAIT attendu, jamais une duree.
// ------------------------------------------------------------
async function warte(page, fn, arg = null, sek = 40, takt = 400) {
  const t0 = Date.now(); let r = null;
  for (;;) {
    try { r = await evaluateGeduldig(page, fn, arg); } catch (e) { r = { ok: false, fehler: kurz(e) }; }
    const s = Math.round((Date.now() - t0) / 100) / 10;
    if (r && r.ok) return { ...r, s };
    if (Date.now() - t0 > sek * 1000) return { ...(r || {}), ok: false, s };
    await schlaf(takt);
  }
}

const ankerDa = (page, anker, sek = 40) => warte(page, (a) => ({ ok: !!document.querySelector(`[data-anker="${a}"]`) }), anker, sek);

/** Descend un chemin [[selecteur, rang], ...] depuis le document, amene
 *  l element dans la fenetre SANS animation, mesure son rectangle et ce que
 *  son centre rend, puis clique. */
async function klick(page, pfad) {
  return evaluateGeduldig(page, (p) => {
    let el = document;
    for (const [s, i] of p) { el = el ? el.querySelectorAll(s)[i || 0] : null; }
    const nom = p.map((x) => `${x[0]}#${x[1] || 0}`).join(" > ");
    if (!el || el === document) return { ok: false, grund: `${nom} absent` };
    if (el.disabled) return { ok: false, gesperrt: true, grund: `${nom} est desactive`, title: el.getAttribute("title") || "" };
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const boite = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
    if (r.width < 1 || r.height < 1) return { ok: false, grund: `${nom} n a pas de boite`, boite };
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth)
      return { ok: false, grund: `${nom} hors de la fenetre (${boite.x},${boite.y} dans ${window.innerWidth}x${window.innerHeight})`, boite };
    const cx = Math.min(window.innerWidth - 1, Math.max(0, Math.round(r.left + r.width / 2)));
    const cy = Math.min(window.innerHeight - 1, Math.max(0, Math.round(r.top + r.height / 2)));
    const au = document.elementFromPoint(cx, cy);
    if (!au || !(au === el || el.contains(au) || au.contains(el)))
      return { ok: false, grund: `le centre de ${nom} rend ${au ? au.tagName + "." + String(au.className || "").slice(0, 40) : "rien"} : recouvert`, boite };
    el.click();
    return { ok: true, boite, texte: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60) };
  }, pfad);
}

/** Choisit une valeur dans un <select> par le setter natif, que la fibre de
 *  React voie le changement. */
async function waehle(page, pfad, wert) {
  // Lot H4 (517) : depuis la clause 459, la liste est une JosanWahl (bouton à ancre, options feuille ouverte) ;
  // un <select> natif reste servi comme avant. La feuille se lit par le libellé allemand du statut.
  const LABEL = { offen: "noch offen", anwesend: "anwesend", abwesend: "abwesend" };
  const r = await evaluateGeduldig(page, ({ p, w }) => {
    let el = document;
    for (const [s, i] of p) { el = el ? el.querySelectorAll(s)[i || 0] : null; }
    if (!el || el === document) return { ok: false, grund: "select absent" };
    if (el.disabled) return { ok: false, gesperrt: true, grund: "select desactive", title: el.getAttribute("title") || "" };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    if (el.tagName === "SELECT") {
      const vorher = el.value;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(el, w);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, vorher, fertig: true };
    }
    const vorher = ((el.querySelector(".jw-wert") || {}).textContent || "").trim();
    if (el.getAttribute("aria-expanded") !== "true") el.click();
    return { ok: true, vorher, fertig: false };
  }, { p: pfad, w: wert });
  if (!r || !r.ok || r.fertig) return r;
  await schlaf(250);
  const g = await evaluateGeduldig(page, (lbl) => {
    const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")].find((x) => ((x.querySelector(".jw-zeile-t") || {}).textContent || "").trim() === lbl);
    if (!z) return { ok: false, grund: `option « ${lbl} » absente de la liste` };
    z.click(); return { ok: true };
  }, LABEL[wert] || wert);
  return g.ok ? { ok: true, vorher: r.vorher } : g;
}

// La boite de question de la maison (Bestaetigen.jsx) : elle ne porte aucune
// ancre, on la lit par ses classes, qui sont les siennes depuis le 11.08.
const frageLesen = (page) => evaluateGeduldig(page, () => {
  const bg = document.querySelector(".frage-bg");
  if (!bg) return { offen: false };
  const t = (s) => { const e = bg.querySelector(s); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null; };
  const ok = bg.querySelector(".m-actions .btn-prim");
  const det = bg.querySelector(".frage-det");
  return { offen: true, titel: t(".modal-h b"), text: t(".frage-t"),
    details: det ? String(det.textContent || "").slice(0, 600) : null,
    eingabe: t(".frage-lbl"), feld: !!bg.querySelector(".frage-voll"),
    ok_text: ok ? (ok.textContent || "").trim() : null, ok_aus: ok ? !!ok.disabled : null,
    ok_title: ok ? ok.getAttribute("title") || "" : null };
});
const frageDa = (page, sek = 15) => warte(page, () => ({ ok: !!document.querySelector(".frage-bg") }), null, sek);
const frageWeg = (page, sek = 15) => warte(page, () => ({ ok: !document.querySelector(".frage-bg") }), null, sek);
const frageAbbrechen = (page) => klick(page, [[".frage-bg .m-actions .btn-ghost", 0]]);
const frageOk = (page) => klick(page, [[".frage-bg .m-actions .btn-prim", 0]]);
const frageText = (page, text) => evaluateGeduldig(page, (t) => {
  const el = document.querySelector(".frage-bg .frage-voll");
  if (!el) return { ok: false, grund: "aucun champ dans la question" };
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, t);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  return { ok: true };
}, text);

/** Va a une vue par son `data-view` (le seul nom unique du menu) et attend
 *  que l entree soit ACTIVE. Le clic est programmatique : c est la porte de
 *  la recette, pas le geste mesure (et il ne deplie aucun groupe replie). */
async function zuView(page, o, view) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (v) => {
    const b = document.querySelector(`.side-nav .side-grp:not(.mvs-grp) [data-view="${v}"]`);
    if (!b) return { ok: false, grund: `aucune entree data-view="${v}" dans le menu de ce profil` };
    b.click();
    return { ok: true };
  }, view);
  if (!r.ok) return r;
  const an = await warte(page, (v) => ({ ok: !!document.querySelector(`.side-nav [data-view="${v}"].on`) }), view, 20);
  return an.ok ? { ok: true, s: an.s } : { ok: false, grund: `l entree « ${view} » n est pas devenue active en ${an.s} s` };
}

async function masterBereit(page, o, { neu = false } = {}) {
  if (neu) await page.reload({ waitUntil: "networkidle2" });
  else await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  const admin = await assurerAdministrator(page, o);
  return admin ? { ok: true, wo: maison.wo } : { ok: false, grund: "le role Administrator n a pas pu etre active" };
}

// ------------------------------------------------------------
//  LA LECTURE DE LA ZEITERFASSUNG VISIBLE — des ancres, des classes, aucun mot.
// ------------------------------------------------------------
function zeLesen() {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
  const roots = [...document.querySelectorAll('[data-anker="ze-schirm"]')];
  const rootI = roots.findIndex((r) => r.getClientRects().length > 0);
  const root = rootI >= 0 ? roots[rootI] : null;
  if (!root) return { ok: false, grund: roots.length ? "ze-schirm present mais sans boite" : "aucun ze-schirm a l ecran" };
  const q = (s, el = root) => el.querySelector(`[data-anker="${s}"]`);
  const ton = (el) => (String((el && el.className) || "").match(/\b(green|red|amber|slate|blue)\b/) || [])[1] || null;
  const chip = (el) => (el ? { text: t(el), ton: ton(el) } : null);
  const knopf = (el) => (el ? { aus: !!el.disabled, title: el.getAttribute("title") || "", text: t(el) } : null);
  const leer = ["ze-leer-sicht", "ze-leer-ungemessen", "ze-leer-filter"].find((a) => q(a)) || null;
  const alleZeilen = [...root.querySelectorAll('[data-anker="ze-zeile"]')];
  const alleKaesten = [...root.querySelectorAll('[data-anker="ze-kasten"]')];
  const gruppen = [...root.querySelectorAll('[data-anker="ze-gruppe"]')].map((g, gi) => ({ gi, name: t(g.querySelector(".ze-gruppe-name")) }));
  const kaesten = alleKaesten.map((k, ki) => {
    const g = k.closest('[data-anker="ze-gruppe"]');
    return { ki, gi: [...root.querySelectorAll('[data-anker="ze-gruppe"]')].indexOf(g),
      gruppe: g ? t(g.querySelector(".ze-gruppe-name")) : null, tag: t(k.querySelector(".ze-kasten-tag")),
      alleAnwesend: knopf(q("ze-alle-anwesend", k)), nachPlan: knopf(q("ze-nach-plan", k)),
      zeilen: [...k.querySelectorAll('[data-anker="ze-zeile"]')].map((z) => alleZeilen.indexOf(z)) };
  });
  const zeilen = alleZeilen.map((z, ri) => {
    const k = z.closest('[data-anker="ze-kasten"]');
    const g = z.closest('[data-anker="ze-gruppe"]');
    const von = q("ze-ist-von", z), bis = q("ze-ist-bis", z), wahl = q("ze-praesenz-wahl", z), grund = q("ze-praesenz-grund", z);
    return { ri, ki: alleKaesten.indexOf(k), gruppe: g ? t(g.querySelector(".ze-gruppe-name")) : null,
      tag: k ? t(k.querySelector(".ze-kasten-tag")) : null, name: t(z.querySelector(".ze-name")),
      plan: t(z.querySelector("td.ze-plan")), planUnbekannt: !!z.querySelector("td.ze-plan .ze-unbekannt"),
      von: von ? von.value : null, bis: bis ? bis.value : null,
      istAus: von ? !!von.disabled : null, istTitle: von ? von.getAttribute("title") || "" : null,
      istUnbekannt: !!z.querySelector("td.ze-ist > .ze-unbekannt"),
      abw: chip(q("ze-chip-abweichung", z)), abwUnbekannt: t(z.querySelector("td.ze-abw .ze-unbekannt")),
      praesenz: chip(q("ze-chip-praesenz", z)), praesenzWert: wahl ? (wahl.tagName === "SELECT" ? wahl.value : ({ "noch offen": "offen", anwesend: "anwesend", abwesend: "abwesend" })[((wahl.querySelector(".jw-wert") || {}).textContent || "").trim()] || null) : null,
      praesenzAus: wahl ? !!wahl.disabled : null, praesenzTitle: wahl ? wahl.getAttribute("title") || "" : null,
      wahlFarbe: wahl ? (() => { const s = getComputedStyle(wahl); return `${s.backgroundColor}|${s.color}|${s.borderColor}`; })() : null,
      grundFeld: grund ? grund.value : null, ohneBefund: t(q("ze-ohne-befund", z)), kanal: t(q("ze-kanal", z)),
      klaerungN: t(q("ze-klaerung-n", z)), detail: !!q("ze-detail", z), schluessel: null };
  });
  for (const z of zeilen) z.schluessel = `${z.gruppe}|${z.tag}|${z.name}`;
  const doc = document.scrollingElement || document.documentElement;
  return { ok: true, rootI, leer, leerText: leer ? t(q(leer)) : null, gruppen, kaesten, zeilen,
    meldung: t(q("ze-meldung")), abschluss: knopf(q("ze-abschluss")),
    exportNachweis: knopf(q("ze-export-nachweis")), exportLnw: knopf(q("ze-export-lnw")),
    ruecknahme: knopf(q("ze-ruecknahme")), abwesenheit: knopf(q("ze-abwesenheit")),
    filter: [...root.querySelectorAll('[data-anker^="ze-filter-"]')].filter((b) => b.tagName === "BUTTON")
      .map((b) => ({ anker: b.getAttribute("data-anker"), an: b.getAttribute("aria-pressed") === "true", aus: !!b.disabled, text: t(b) })),
    historie: !!document.querySelector('[data-anker="ze-historie-tafel"]'),
    seite: { sw: doc.scrollWidth, cw: doc.clientWidth } };
}
const ze = (page) => evaluateGeduldig(page, zeLesen);

/** Attend que la Zeiterfassung visible soit RENDUE : sa grille, ou l un des
 *  trois etats vides qui disent pourquoi. */
const zeBereit = (page, sek = 40) => warte(page, () => {
  const r = [...document.querySelectorAll('[data-anker="ze-schirm"]')].find((x) => x.getClientRects().length > 0);
  if (!r) return { ok: false, grund: "aucun ze-schirm visible" };
  const da = ["ze-gitter", "ze-leer-sicht", "ze-leer-ungemessen", "ze-leer-filter"].find((a) => r.querySelector(`[data-anker="${a}"]`));
  return { ok: !!da, da };
}, null, sek);

async function zurDfZeit(page, o) {
  const nav = await zuView(page, o, "durchfuehrung");
  if (!nav.ok) return { ok: false, grund: `Durchfuehrung non atteinte : ${nav.grund}` };
  const volet = await ankerDa(page, "df-volet", 40);
  if (!volet.ok) return { ok: false, grund: "df-volet absent en 40 s (l ecran rend peut-etre « KeineWoche » : aucune semaine choisie)" };
  const k = await klick(page, [[A("df-volet-zeit"), 0]]);
  if (!k.ok) return { ok: false, grund: `df-volet-zeit : ${k.grund}` };
  const b = await zeBereit(page);
  return b.ok ? { ok: true, da: b.da } : { ok: false, grund: `la Zeiterfassung n est pas rendue en ${b.s} s` };
}

async function zurLnZeit(page, o) {
  const nav = await zuView(page, o, "ln");
  if (!nav.ok) return { ok: false, grund: `Leistungsnachweise non atteints : ${nav.grund}` };
  const v = await ankerDa(page, "ln-volet-praesenz", 40);
  if (!v.ok) return { ok: false, grund: "ln-volet-praesenz absent en 40 s" };
  const k = await klick(page, [[A("ln-volet-praesenz"), 0]]);
  if (!k.ok) return { ok: false, grund: `ln-volet-praesenz : ${k.grund}` };
  const z = await ankerDa(page, "ln-praesenz-zeit", 40);
  if (!z.ok) return { ok: false, grund: "ln-praesenz-zeit absent apres le volet Praesenz" };
  const b = await zeBereit(page);
  return b.ok ? { ok: true, da: b.da } : { ok: false, grund: `la Zeiterfassung (porte ln) n est pas rendue en ${b.s} s` };
}

async function zurLmZeit(page, o) {
  const nav = await zuView(page, o, "lohnmonat");
  if (!nav.ok) return { ok: false, grund: `Lohn-Monat non atteint : ${nav.grund}` };
  const v = await ankerDa(page, "lm-volet-zeit", 40);
  if (!v.ok) return { ok: false, grund: "lm-volet-zeit absent en 40 s" };
  const k = await klick(page, [[A("lm-volet-zeit"), 0]]);
  if (!k.ok) return { ok: false, grund: `lm-volet-zeit : ${k.grund}` };
  const b = await zeBereit(page);
  return b.ok ? { ok: true, da: b.da } : { ok: false, grund: `la Zeiterfassung (porte lohn) n est pas rendue en ${b.s} s` };
}

async function zurAbwZeit(page, o) {
  const nav = await zuView(page, o, "abwesenheiten");
  if (!nav.ok) return { ok: false, grund: `Abwesenheiten non atteintes : ${nav.grund}` };
  const v = await ankerDa(page, "abw-volet", 40);
  if (!v.ok) return { ok: false, grund: "abw-volet absent en 40 s" };
  const k = await klick(page, [[A("abw-volet-zeit"), 0]]);
  if (!k.ok) return { ok: false, grund: `abw-volet-zeit : ${k.grund}` };
  const b = await zeBereit(page);
  return b.ok ? { ok: true, da: b.da } : { ok: false, grund: `la Zeiterfassung (porte abwesenheiten) n est pas rendue en ${b.s} s` };
}

/** Un Kasten jouable pour une ecriture : TOUTES ses lignes sont U310. */
function u310Kaesten(l) {
  return l.kaesten.filter((k) => k.zeilen.length > 0 && k.zeilen.every((ri) => istU310(l.zeilen[ri].name)));
}

/** La ligne de la pile d annulation, rejouee avec un motif. */
async function zuruecknehmen(page, rootI) {
  // Lot H2 : le toast du geste précédent couvrait le bouton (« rend DIV.toast ok : recouvert »).
  // On attend qu'il parte, comme un humain attend que le message s'efface.
  await warte(page, () => ({ ok: !document.querySelector('[data-testid="toast"], .toast') }), null, 12);
  const k = await klick(page, [[ZE, rootI], [A("ze-ruecknahme"), 0]]);
  if (!k.ok) return { ok: false, grund: `ze-ruecknahme : ${k.grund}${k.title ? ` (title « ${k.title} »)` : ""}` };
  const d = await frageDa(page);
  if (!d.ok) return { ok: false, grund: "la question de la Ruecknahme ne s ouvre pas" };
  const f = await frageLesen(page);
  const tx = await frageText(page, MOTIF);
  if (!tx.ok) return { ok: false, grund: tx.grund, frage: f };
  const frei = await warte(page, () => { const b = document.querySelector(".frage-bg .m-actions .btn-prim"); return { ok: !!b && !b.disabled }; }, null, 10);
  if (!frei.ok) return { ok: false, grund: "le bouton de la Ruecknahme reste ferme apres le motif", frage: f };
  const okk = await frageOk(page);
  if (!okk.ok) return { ok: false, grund: `OK de la Ruecknahme : ${okk.grund}`, frage: f };
  await frageWeg(page);
  return { ok: true, frage: f };
}

/** La provenance d une ligne, lue dans son panneau d historique, puis refermee. */
async function historieText(page, rootI, ri) {
  const k = await klick(page, [[ZE, rootI], [A("ze-zeile"), ri], [A("ze-historie"), 0]]);
  if (!k.ok) return { ok: false, grund: `ze-historie : ${k.grund}` };
  const tafel = await warte(page, () => {
    const t = document.querySelector('[data-anker="ze-historie-tafel"]');
    if (!t) return { ok: false };
    const h4 = [...t.querySelectorAll("h4.ze-h4")];
    const listen = h4.map((h) => { const n = h.nextElementSibling; return { titel: (h.textContent || "").trim(), inhalt: n ? (n.textContent || "").replace(/\s+/g, " ").trim().slice(0, 300) : null }; });
    return { ok: !document.querySelector('[data-anker="ze-journal-ungemessen"]'), listen };
  }, null, 20);
  await klick(page, [[A("ze-historie-zu"), 0]]);
  return { ok: !!tafel.listen, listen: tafel.listen || null, journal_gelesen: tafel.ok };
}

const SENS = {
  ohne: /Ohne Baustelle|Sans chantier|Without (a )?site|Bez budowy|Şantiyesiz|Fără șantier/i,
};

export const probe = {
  nom: "u-zeiterfassung",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json « zeiterfassung » (13 recettes U-ZE-01 a U-ZE-13), clauses 226 et 228",
  joue: async (page, o) => {
    const R = richter(o);
    const bereit = await masterBereit(page, o);
    o.mesure("u_ze_maison", bereit);
    if (!bereit.ok) { R.rest(`la maison n est pas atteinte : ${bereit.grund}`); return; }

    // Ce que les recettes se passent l une a l autre, lu et non suppose.
    const merk = { df: null, u310: null, nachPlan: null, filterLeer: null, ungemessen: null, leerSicht: null, vergleich: null };

    // ======================= PORTE 1 : DURCHFUEHRUNG =======================
    const df = await zurDfZeit(page, o);
    o.mesure("u_ze_porte_df", df);
    if (df.ok) merk.df = await ze(page);

    await rezept(R, "U-ZE-01", async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const l = merk.df;
      if (l.leer) return { statut: "BLOCKED", grund: `la semaine affichee ne rend aucune ligne (${l.leer} : « ${l.leerText} »)`, lu: { leer: l.leer, text: l.leerText } };
      const namen = l.gruppen.map((g) => g.name);
      const ohne = namen.map((n, i) => (SENS.ohne.test(n || "") ? i : -1)).filter((i) => i >= 0);
      const chantiers = namen.filter((n) => !SENS.ohne.test(n || ""));
      const sansKasten = l.gruppen.filter((g) => !l.kaesten.some((k) => k.gi === g.gi)).map((g) => g.name);
      const ohnePaire = l.zeilen.filter((z) => z.plan == null);
      const ohneIst = l.zeilen.filter((z) => !z.von && !z.bis);
      const nullFaux = ohneIst.filter((z) => z.abw && /[±]?\s*0:00/.test(z.abw.text || ""));
      const ohneMot = ohneIst.filter((z) => !z.abw && !z.abwUnbekannt);
      const chips = l.zeilen.filter((z) => z.abw).map((z) => z.abw.text);
      const lu = { gruppen: namen, chantiers: chantiers.length, kaesten: l.kaesten.length, zeilen: l.zeilen.length,
        ohne_baustelle_rang: ohne, abweichungen_lues: chips.slice(0, 12),
        lignes_sans_ist: ohneIst.length, mot_sans_ist: [...new Set(ohneIst.map((z) => z.abwUnbekannt))].slice(0, 3) };
      if (chantiers.length < 2) return { statut: "BLOCKED", lu, grund: `la semaine affichee ne porte que ${chantiers.length} chantier(s) : il en faut deux (semer une Schicht sur un second chantier dans la semaine courante)` };
      if (sansKasten.length || ohnePaire.length) return { statut: "FAIL", lu, grund: `groupe sans Kasten (${sansKasten.join(", ")}) ou ligne sans case Plan (${ohnePaire.length})` };
      if (nullFaux.length) return { statut: "FAIL", lu, grund: `une ligne sans heures reelles porte un ecart « ${nullFaux[0].abw.text} » au lieu de « nicht gemessen » (${nullFaux[0].schluessel})` };
      if (ohneMot.length) return { statut: "FAIL", lu, grund: `une ligne sans heures reelles ne dit rien dans sa case d ecart (${ohneMot[0].schluessel})` };
      if (ohne.length && ohne[ohne.length - 1] !== namen.length - 1) return { statut: "FAIL", lu, grund: `« Ohne Baustelle (Abwesenheit) » n est pas le dernier groupe (rang ${ohne[0]} sur ${namen.length})` };
      if (!ohne.length) return { statut: "BLOCKED", lu, grund: "aucun groupe « Ohne Baustelle (Abwesenheit) » dans la semaine affichee : semer une Abwesenheit (Antrag genehmigt) sans Schicht dans la semaine courante" };
      if (!chips.length || !ohneIst.length) return { statut: "BLOCKED", lu, grund: `il faut a la fois une ligne avec ecart mesure (${chips.length}) et une ligne sans heures reelles (${ohneIst.length}) dans la semaine affichee` };
      return { statut: "PASS", lu };
    });

    await rezept(R, "U-ZE-07", async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const l = await ze(page);
      if (l.zeilen.length < 2) return { statut: "BLOCKED", grund: `il faut deux lignes au moins dans la grille (${l.zeilen.length})`, lu: { zeilen: l.zeilen.length } };
      const aktiv = () => evaluateGeduldig(page, () => {
        const a = document.activeElement;
        const z = a && a.closest ? a.closest('[data-anker="ze-zeile"]') : null;
        const alle = [...document.querySelectorAll('[data-anker="ze-zeile"]')];
        return { zelle: a ? a.getAttribute("data-zelle") : null, anker: a ? a.getAttribute("data-anker") : null,
          tag: a ? a.tagName : null, zeile: z ? alle.indexOf(z) : -1, wert: a && "value" in a ? a.value : null };
      });
      const spalte = (s) => (String(s || "").split("::")[1] || null);
      // ① le regard pose sur la presence de la premiere ligne
      const f = await evaluateGeduldig(page, (rootI) => {
        const root = document.querySelectorAll('[data-anker="ze-schirm"]')[rootI];
        const z = root ? root.querySelector('[data-anker="ze-zeile"] [data-zelle$="::praesenz"]') : null;
        if (!z) return { ok: false };
        z.scrollIntoView({ block: "center", behavior: "instant" });
        z.focus();
        return { ok: true };
      }, l.rootI);
      if (!f.ok) return { statut: "BLOCKED", grund: "aucune case [data-zelle] de presence a l ecran" };
      const a0 = await aktiv();
      await page.keyboard.press("ArrowDown"); await schlaf(300);
      const a1 = await aktiv();
      await page.keyboard.press("ArrowRight"); await schlaf(300);
      const a2 = await aktiv();
      await page.keyboard.press("Enter");
      const det = await warte(page, () => { const d = document.querySelector('[data-anker="ze-detail"]');
        if (!d) return { ok: false };
        const t = (s) => { const e = d.querySelector(s); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null; };
        return { ok: true, feld: t(".ze-detail-feld"), quelle: t('[data-anker="ze-detail-quelle"]'), ohneQuelle: t('[data-anker="ze-detail-ohne-quelle"]') }; }, null, 8);
      await page.keyboard.press("Escape");
      const zu = await warte(page, () => ({ ok: !document.querySelector('[data-anker="ze-detail"]') }), null, 8);
      // ② dans un champ d heure, la fleche reste dans le champ (sans changer sa valeur)
      const fi = await evaluateGeduldig(page, (rootI) => {
        const root = document.querySelectorAll('[data-anker="ze-schirm"]')[rootI];
        const i = root ? [...root.querySelectorAll('[data-anker="ze-ist-von"]')].find((x) => !x.disabled) : null;
        if (!i) return { ok: false };
        i.scrollIntoView({ block: "center", behavior: "instant" });
        i.focus();
        return { ok: true, wert: i.value };
      }, l.rootI);
      let feld = null;
      if (fi.ok) {
        const v0 = await aktiv();
        await page.keyboard.press("ArrowLeft"); await schlaf(250);
        await page.keyboard.press("ArrowRight"); await schlaf(250);
        const v1 = await aktiv();
        feld = { vorher: v0, nachher: v1 };
        await evaluateGeduldig(page, () => { if (document.activeElement) document.activeElement.blur(); });
      }
      const lu = { start: a0, nach_bas: a1, nach_droite: a2, detail: det.ok ? det : null, detail_ferme: zu.ok, champ_heure: feld };
      const okBas = a0.zeile >= 0 && a1.zeile === a0.zeile + 1 && spalte(a1.zelle) === spalte(a0.zelle);
      const okDroite = a2.zeile === a1.zeile && spalte(a2.zelle) === "ist" && spalte(a1.zelle) === "praesenz";
      if (!okBas) return { statut: "FAIL", lu, grund: `Fleche bas : le regard n est pas descendu d une ligne en gardant la colonne (${a0.zelle} -> ${a1.zelle})` };
      if (!okDroite) return { statut: "FAIL", lu, grund: `Fleche droite : le regard n est pas passe a la colonne suivante sur la meme ligne (${a1.zelle} -> ${a2.zelle})` };
      if (!det.ok || !det.feld || !(det.quelle || det.ohneQuelle)) return { statut: "FAIL", lu, grund: "Entree n a pas ouvert ze-detail avec le nom de la colonne et sa provenance" };
      if (!zu.ok) return { statut: "FAIL", lu, grund: "Echap n a pas referme ze-detail" };
      if (!feld) return { statut: "BLOCKED", lu, grund: "aucun champ d heure actif (ze-ist-von) pour mesurer que la fleche reste dans le champ" };
      if (feld.nachher.anker !== "ze-ist-von" || feld.nachher.wert !== feld.vorher.wert)
        return { statut: "FAIL", lu, grund: `dans un champ d heure, la fleche a quitte le champ ou change sa valeur (${JSON.stringify(feld)})` };
      return { statut: "PASS", lu };
    });

    await rezept(R, "U-ZE-10", async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const l = await ze(page);
      if (!l.zeilen.length) return { statut: "BLOCKED", grund: "aucune ligne dans la grille" };
      const mitKl = l.zeilen.find((z) => z.klaerungN);
      const ziel = mitKl || l.zeilen[0];
      const k = await klick(page, [[ZE, l.rootI], [A("ze-zeile"), ziel.ri], [A("ze-historie"), 0]]);
      if (!k.ok) return { statut: "BLOCKED", grund: `ze-historie : ${k.grund}` };
      // Le journal se lit A LA DEMANDE : sa section dit « nicht gemessen » tant
      // qu il n a pas repondu. On releve cet instant, puis l etat lu.
      let transit = null;
      for (let i = 0; i < 20 && !transit; i++) {
        transit = await evaluateGeduldig(page, () => { const e = document.querySelector('[data-anker="ze-journal-ungemessen"]'); return e ? (e.textContent || "").trim() : null; });
        if (!transit) await schlaf(50);
      }
      const tafel = await warte(page, () => {
        const t = document.querySelector('[data-anker="ze-historie-tafel"]');
        if (!t) return { ok: false };
        const tx = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
        const h4 = [...t.querySelectorAll("h4.ze-h4")].map((h) => tx(h));
        const liste = t.querySelector('[data-anker="ze-klaerung-liste"]');
        const fils = liste ? [...liste.querySelectorAll("li")].map((li) => { const c = li.querySelector(".wchip");
          return { statut: tx(c), ton: (String((c && c.className) || "").match(/\b(amber|slate|green|red)\b/) || [])[1] || null, text: tx(li).slice(0, 120) }; }) : null;
        return { ok: !t.querySelector('[data-anker="ze-journal-ungemessen"]'), h4, fils,
          klaerung_ungemessen: tx(t.querySelector('[data-anker="ze-klaerung-ungemessen"]')),
          journal_ungemessen: tx(t.querySelector('[data-anker="ze-journal-ungemessen"]')) };
      }, null, 20);
      await klick(page, [[A("ze-historie-zu"), 0]]);
      const lu = { ligne: ziel.schluessel, sections: tafel.h4 || null, fils: tafel.fils, journal_en_transit: transit,
        journal_final: tafel.journal_ungemessen || "lu", klaerung_ungemessen: tafel.klaerung_ungemessen };
      if (!tafel.h4) return { statut: "FAIL", lu, grund: "ze-historie-tafel ne s est pas ouverte" };
      if (tafel.h4.length !== 4) return { statut: "FAIL", lu, grund: `le panneau porte ${tafel.h4.length} sections, la recette en attend quatre (Herkunft, Korrekturen, Klaerung, Journal)` };
      if (!mitKl || !tafel.fils || !tafel.fils.length)
        return { statut: "BLOCKED", lu, grund: "aucune case de la semaine affichee ne porte de Klaerung ouverte (ze-klaerung-n) : semer une Klaerung « offen » sur une Schicht de la semaine courante" };
      const offen = tafel.fils.filter((f) => f.ton === "amber");
      if (!offen.length) return { statut: "FAIL", lu, grund: "aucun fil de Klaerung n est en ambre alors que la case compte des fils ouverts" };
      if (!transit && !tafel.klaerung_ungemessen)
        return { statut: "BLOCKED", lu, grund: "l instant « nicht gemessen » du journal n a pas pu etre releve (le journal a repondu avant la premiere lecture)" };
      return { statut: "PASS", lu };
    });

    // U-ZE-12. La porte Durchfuehrung n a pas d hote pour les sorties : elle donne la seconde lecture
    // (« ohne Ziel »). Depuis le 01.10 (clause 311 ③), la porte LN passe `onExport` avec exportZiele ["lnw"] :
    // « An die LNW-Vorbereitung » ouvre l onglet LNW-Vorbereitung du meme ecran, sans rien ecrire. La sonde
    // y lit la premiere lecture (« Übergeben. ») et, sur la meme porte, le refus de la sortie qu elle ne
    // recoit pas. Lot H2, 08.10.2026 : l effet de la sortie est connu, donc le clic est permis.
    await rezept(R, "U-ZE-12", async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const l = await ze(page);
      const lu = { porte_durchfuehrung: { nachweis: l.exportNachweis, lnw: l.exportLnw } };
      if (!l.exportNachweis || !l.exportLnw) return { statut: "FAIL", lu, grund: "ze-export-nachweis ou ze-export-lnw absent de l en-tete" };
      // Recette corrigée au registre (lot H2) : sans hôte, le title NOMME l'écran qui reçoit la sortie (EXPORT_WO).
      const ohneZiel = (b) => b && b.aus && /im Lohn-Monat übergeben|liegt im LN-Management|ohne Ziel/i.test(b.title);
      if (!ohneZiel(l.exportNachweis) || !ohneZiel(l.exportLnw))
        return { statut: "FAIL", lu, grund: "a la porte Durchfuehrung, qui n a pas d hote, une sortie ne nomme pas l ecran ou elle se fait" };
      const n = await zurLnZeit(page, o);
      if (!n.ok) return { statut: "BLOCKED", lu, grund: `porte LN non atteinte : ${n.grund}` };
      const ln = await ze(page);
      lu.porte_ln = { nachweis: ln.exportNachweis, lnw: ln.exportLnw };
      if (!ln.exportLnw || ln.exportLnw.aus) return { statut: "FAIL", lu, grund: "a la porte LN, « An die LNW-Vorbereitung » reste fermee alors que l hote la recoit" };
      if (!ohneZiel(ln.exportNachweis)) return { statut: "FAIL", lu, grund: "a la porte LN, la sortie « Nachweis » que l hote ne recoit pas ne dit pas « ohne Ziel »" };
      const k = await klick(page, [[ZE, ln.rootI], [A("ze-export-lnw"), 0]]);
      if (!k.ok) return { statut: "BLOCKED", lu, grund: `ze-export-lnw : ${k.grund}` };
      const m = await warte(page, () => {
        const t = (document.querySelector('[data-anker="ze-meldung"]') || {}).textContent || "";
        const tl = [...document.querySelectorAll('[data-testid="toast"]')].map((x) => x.textContent.trim());
        return { ok: /Übergeben\./.test(t) || tl.some((x) => /Übergeben\./.test(x)), meldung: t.trim(), toasts: tl.slice(0, 3) };
      }, null, 8);
      lu.apres_clic = { meldung: m.meldung, toasts: m.toasts, onglet_lnw: await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="ln.lnw-vorbereitung"]')) };
      return m.ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« An die LNW-Vorbereitung » cliquee, l ecran ne dit pas « Übergeben. »" };
    });
    // Retour a la porte Durchfuehrung : les recettes d ecriture qui suivent y jouent.
    if (df.ok) { const r = await zurDfZeit(page, o); if (!r.ok) { df.ok = false; df.grund = `retour a la porte Durchfuehrung : ${r.grund}`; } }

    // ---- LES ECRITURES, SUR UN KASTEN U310 SEULEMENT ----
    if (df.ok) merk.u310 = u310Kaesten(await ze(page));

    await rezept(R, "U-ZE-02", async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const l = await ze(page);
      const kand = (merk.u310 || []).flatMap((k) => k.zeilen).map((ri) => l.zeilen[ri])
        .find((z) => z && z.praesenzWert === "offen" && !z.praesenzAus);
      if (!kand) return { statut: "BLOCKED", lu: { kaesten_u310: (merk.u310 || []).length },
        grund: `aucune ligne « ${MARKE} » en Praesenz « offen » dans la semaine affichee : semer une Schicht de la semaine courante sur un chantier « ${MARKE} … » dont toutes les personnes s appellent « ${MARKE} … », l une sans constat de presence` };
      const avant = { chip: kand.praesenz, wahl: kand.wahlFarbe };
      const w = await waehle(page, [[ZE, l.rootI], [A("ze-zeile"), kand.ri], [A("ze-praesenz-wahl"), 0]], "abwesend");
      if (!w.ok) return { statut: "BLOCKED", grund: `ze-praesenz-wahl : ${w.grund}` };
      const nach = await warte(page, (ri) => {
        const z = document.querySelectorAll('[data-anker="ze-zeile"]')[ri];
        const m = document.querySelector('[data-anker="ze-meldung"]');
        const c = z ? z.querySelector('[data-anker="ze-chip-praesenz"]') : null;
        const ton = (String((c && c.className) || "").match(/\b(green|red|amber|slate|blue)\b/) || [])[1] || null;
        const wahl = z ? z.querySelector('[data-anker="ze-praesenz-wahl"]') : null;
        const s = wahl ? getComputedStyle(wahl) : null;
        return { ok: ton === "red" || !!(m && (m.textContent || "").trim()), ton, chip: c ? (c.textContent || "").trim() : null,
          ohneBefund: (() => { const e = z && z.querySelector('[data-anker="ze-ohne-befund"]'); return e ? (e.textContent || "").trim() : null; })(),
          meldung: m ? (m.textContent || "").trim() : null, wahl: s ? `${s.backgroundColor}|${s.color}|${s.borderColor}` : null };
      }, kand.ri, 20);
      const lu = { ligne: kand.schluessel, avant, apres: nach };
      if (nach.ton !== "red") {
        // Rien n a ete pose : la porte a refuse. Rien a retirer.
        return { statut: "FAIL", lu, grund: `« abwesend » choisi sans motif : la pastille reste ${nach.ton || "?"} et l ecran dit « ${nach.meldung || "rien"} ». La porte de la vue qui QUALIFIE exige le motif (praesenzGrundFehler), et le champ de motif ze-praesenz-grund n apparait qu une fois la ligne deja « abwesend » : l ordre de la recette n est pas jouable sur cette porte` };
      }
      const r = await zuruecknehmen(page, l.rootI);
      const retour = await warte(page, (ri) => { const z = document.querySelectorAll('[data-anker="ze-zeile"]')[ri];
        const c = z ? z.querySelector('[data-anker="ze-chip-praesenz"]') : null;
        const ton = (String((c && c.className) || "").match(/\b(green|red|amber|slate|blue)\b/) || [])[1] || null;
        return { ok: ton === "slate", ton }; }, kand.ri, 20);
      lu.ruecknahme = { ok: r.ok, grund: r.grund || null, ton_apres: retour.ton };
      if (!r.ok || !retour.ok) return { statut: "FAIL", lu, grund: `la sonde n a pas pu retirer son « abwesend » sur ${kand.schluessel} (${r.grund || `pastille ${retour.ton}`}) : a remettre a « offen » a la main par ze-ruecknahme` };
      if (!nach.ohneBefund) return { statut: "FAIL", lu, grund: "la pastille est passee au rouge mais ze-ohne-befund n est pas apparu" };
      if (nach.wahl !== avant.wahl) return { statut: "FAIL", lu, grund: `le controle d a cote a change de couleur (${avant.wahl} -> ${nach.wahl})` };
      if (!avant.chip || avant.chip.ton !== "slate") return { statut: "FAIL", lu, grund: `la pastille de depart n etait pas slate (${JSON.stringify(avant.chip)})` };
      return { statut: "PASS", lu };
    });

    await rezept(R, "U-ZE-03", async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const l = await ze(page);
      const passt = (merk.u310 || []).find((k) => {
        const zs = k.zeilen.map((ri) => l.zeilen[ri]);
        return zs.some((z) => z.praesenzWert === "offen") && zs.some((z) => z.praesenzWert === "anwesend")
          && zs.some((z) => z.praesenzWert === "abwesend" && z.grundFeld) && k.alleAnwesend && !k.alleAnwesend.aus;
      });
      if (!passt) return { statut: "BLOCKED", lu: { kaesten_u310: (merk.u310 || []).length },
        grund: `aucun Kasten « ${MARKE} » portant a la fois une ligne muette (offen), une presente et une absente qualifiee (avec motif) : semer ce Kasten dans la semaine courante` };
      const zs = passt.zeilen.map((ri) => l.zeilen[ri]);
      const muette = zs.find((z) => z.praesenzWert === "offen");
      const presente = zs.find((z) => z.praesenzWert === "anwesend");
      const absente = zs.find((z) => z.praesenzWert === "abwesend" && z.grundFeld);
      const histAvant = await historieText(page, l.rootI, presente.ri);
      const k = await klick(page, [[ZE, l.rootI], [A("ze-kasten"), passt.ki], [A("ze-alle-anwesend"), 0]]);
      if (!k.ok) return { statut: "BLOCKED", grund: `ze-alle-anwesend : ${k.grund}` };
      const d = await frageDa(page);
      if (!d.ok) return { statut: "FAIL", grund: "la confirmation de « Alle anwesend » ne s ouvre pas" };
      const f = await frageLesen(page);
      const det = String(f.details || "");
      const lu = { kasten: `${passt.gruppe}|${passt.tag}`, confirmation: f };
      const betroffen1 = /:\s*1\b/.test(det.split("\n")[0] || "");
      const nomme = det.includes(presente.name) && det.includes(absente.name);
      if (!betroffen1 || !nomme) {
        await frageAbbrechen(page); await frageWeg(page);
        return { statut: "FAIL", lu, grund: `la confirmation ne dit pas « Betroffen: 1 » et les deux sautees par leur nom (details lus : « ${det.slice(0, 200)} ») ; rien n a ete pose (question annulee)` };
      }
      const okk = await frageOk(page);
      if (!okk.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu, grund: `OK de la confirmation : ${okk.grund}` }; }
      await frageWeg(page);
      const nach = await warte(page, ({ m }) => {
        const z = document.querySelectorAll('[data-anker="ze-zeile"]')[m];
        const c = z ? z.querySelector('[data-anker="ze-chip-praesenz"]') : null;
        return { ok: /\bgreen\b/.test(String((c && c.className) || "")) };
      }, { m: muette.ri }, 20);
      const l2 = await ze(page);
      const p2 = l2.zeilen[presente.ri], a2 = l2.zeilen[absente.ri];
      const histNach = await historieText(page, l2.rootI, presente.ri);
      lu.apres = { muette: l2.zeilen[muette.ri].praesenz, presente: p2.praesenz, absente_motif: a2.grundFeld,
        provenance_presente_avant: histAvant.listen && histAvant.listen[0], provenance_presente_apres: histNach.listen && histNach.listen[0] };
      // On RETIRE ce que le geste a pose (la seule ligne muette).
      const r = await zuruecknehmen(page, l2.rootI);
      const retour = await warte(page, ({ m }) => {
        const z = document.querySelectorAll('[data-anker="ze-zeile"]')[m];
        const c = z ? z.querySelector('[data-anker="ze-chip-praesenz"]') : null;
        return { ok: /\bslate\b/.test(String((c && c.className) || "")) };
      }, { m: muette.ri }, 20);
      lu.ruecknahme = { ok: r.ok && retour.ok, grund: r.grund || null };
      if (!r.ok || !retour.ok) return { statut: "FAIL", lu, grund: `la sonde n a pas pu retirer son « anwesend » sur ${muette.schluessel} : a remettre a « offen » a la main` };
      if (!nach.ok) return { statut: "FAIL", lu, grund: "apres « Alle anwesend », la ligne muette n est pas passee a anwesend" };
      const intact = JSON.stringify(histAvant.listen && histAvant.listen[0]) === JSON.stringify(histNach.listen && histNach.listen[0]);
      if (!intact) return { statut: "FAIL", lu, grund: "la provenance (horodatage) de la ligne deja presente a change" };
      if (a2.grundFeld !== absente.grundFeld) return { statut: "FAIL", lu, grund: `le motif de l absente a change (« ${absente.grundFeld} » -> « ${a2.grundFeld} »)` };
      return { statut: "PASS", lu };
    });

    // U-ZE-04 POSE ; son verdict attend U-ZE-05, qui RETIRE. Un PASS de 04 ne
    // tient que si le retrait a ete relu (la lecon du « PASS qui commente le
    // desastre ») : sinon 04 devient FAIL et nomme ce qui reste pose.
    let ze04 = null;
    try { ze04 = await (async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const l = await ze(page);
      const passt = (merk.u310 || []).find((k) => {
        const zs = k.zeilen.map((ri) => l.zeilen[ri]);
        return zs.some((z) => !z.von && !z.bis && !z.planUnbekannt) && zs.some((z) => z.von && z.bis) && k.nachPlan && !k.nachPlan.aus;
      });
      if (!passt) return { statut: "BLOCKED", lu: { kaesten_u310: (merk.u310 || []).length },
        grund: `aucun Kasten « ${MARKE} » portant une ligne planifiee SANS heures reelles et une ligne AVEC heures reelles : semer ce Kasten dans la semaine courante` };
      const zs = passt.zeilen.map((ri) => l.zeilen[ri]);
      const leer = zs.filter((z) => !z.von && !z.bis && !z.planUnbekannt);
      const gemessen = zs.find((z) => z.von && z.bis);
      const k = await klick(page, [[ZE, l.rootI], [A("ze-kasten"), passt.ki], [A("ze-nach-plan"), 0]]);
      if (!k.ok) return { statut: "BLOCKED", grund: `ze-nach-plan : ${k.grund}` };
      const d = await frageDa(page);
      if (!d.ok) return { statut: "FAIL", grund: "la confirmation de « Planzeiten uebernehmen » ne s ouvre pas" };
      const f = await frageLesen(page);
      const lu = { kasten: `${passt.gruppe}|${passt.tag}`, confirmation: f, mesuree: { name: gemessen.name, von: gemessen.von, bis: gemessen.bis } };
      const entscheidung = /Entscheidung|d[ée]cision|decision/i.test(f.text || "") && /nach Plan/i.test(f.text || "");
      const sautee = String(f.details || "").includes(gemessen.name);
      if (!entscheidung || !sautee) {
        await frageAbbrechen(page); await frageWeg(page);
        return { statut: "FAIL", lu, grund: `la confirmation ne dit pas la DECISION et la source « nach Plan », ou ne nomme pas la ligne deja saisie (texte « ${f.text} », details « ${String(f.details || "").slice(0, 160)} ») ; rien n a ete pose` };
      }
      const okk = await frageOk(page);
      if (!okk.ok) { await frageAbbrechen(page); return { statut: "BLOCKED", lu, grund: `OK : ${okk.grund}` }; }
      await frageWeg(page);
      // Des l OK, la pose est reputee faite : U-ZE-05 doit la retirer, meme si
      // une lecture tombe ensuite.
      merk.nachPlan = { kasten: passt, leer: leer.map((z) => z.ri), gemessen, rootI: l.rootI, gepost: true };
      const pose = await warte(page, ({ ri }) => { const z = document.querySelectorAll('[data-anker="ze-zeile"]')[ri];
        const v = z ? z.querySelector('[data-anker="ze-ist-von"]') : null; return { ok: !!(v && v.value), von: v ? v.value : null }; }, { ri: leer[0].ri }, 20);
      const l2 = await ze(page);
      // Lot H3 : la ligne mesurée se relit par sa CLÉ (Kasten|jour|personne), pas par son rang : après la pose,
      // la grille se re-rend et le rang d'une ligne peut changer (le 08.10 à 11 h 26, le rang lisait une autre ligne).
      const g2 = l2.zeilen.find((z) => z.schluessel === gemessen.schluessel) || l2.zeilen[gemessen.ri];
      const hist = await historieText(page, l2.rootI, leer[0].ri);
      merk.nachPlan.rootI = l2.rootI;
      lu.apres = { posee: { ligne: leer[0].schluessel, von: l2.zeilen[leer[0].ri].von, bis: l2.zeilen[leer[0].ri].bis },
        mesuree: { von: g2.von, bis: g2.bis }, herkunft: hist.listen && hist.listen[0] };
      if (!pose.ok) return { statut: "FAIL", lu, grund: "apres OK, la ligne sans heures reelles n a pas recu les heures du plan" };
      if (g2.von !== gemessen.von || g2.bis !== gemessen.bis) return { statut: "FAIL", lu, grund: "les heures de la ligne deja saisie ont bouge" };
      const herkunft = String((hist.listen && hist.listen[0] && hist.listen[0].inhalt) || "");
      if (!/Nach Plan/i.test(herkunft)) return { statut: "FAIL", lu, grund: `la provenance de la ligne posee ne dit pas « Nach Plan » (lu : « ${herkunft.slice(0, 160)} »)` };
      return { statut: "PASS", lu };
    })(); } catch (e) { ze04 = { statut: "BLOCKED", grund: `la recette est tombee avant de juger : ${kurz(e)}` }; }

    await rezept(R, "U-ZE-05", async () => {
      const np = merk.nachPlan;
      if (!np || !np.gepost) return { statut: "BLOCKED", grund: "U-ZE-04 n a rien pose sur un Kasten U310 : il n y a rien a reprendre dans la session" };
      // ① sans motif : la question refuse, et rien n est retire
      const k = await klick(page, [[ZE, np.rootI], [A("ze-ruecknahme"), 0]]);
      if (!k.ok) return { statut: "FAIL", grund: `ze-ruecknahme : ${k.grund} — les heures posees « nach Plan » sur ${np.kasten.gruppe}|${np.kasten.tag} restent a retirer a la main` };
      await frageDa(page);
      const f0 = await frageLesen(page);
      await frageAbbrechen(page); await frageWeg(page);
      const m0 = await warte(page, () => { const m = document.querySelector('[data-anker="ze-meldung"]'); const t = m ? (m.textContent || "").trim() : "";
        return { ok: /Grund|motif|reason/i.test(t), meldung: t }; }, null, 10);
      const l1 = await ze(page);
      const nochDa = np.leer.every((ri) => l1.zeilen[ri] && l1.zeilen[ri].von);
      // ② avec motif : seules les heures posees « nach Plan » partent
      const r = await zuruecknehmen(page, l1.rootI);
      const weg = await warte(page, ({ ris }) => ({ ok: ris.every((ri) => { const z = document.querySelectorAll('[data-anker="ze-zeile"]')[ri];
        const v = z ? z.querySelector('[data-anker="ze-ist-von"]') : null; return v && !v.value; }) }), { ris: np.leer }, 20);
      const l2 = await ze(page);
      const g2 = l2.zeilen.find((z) => z.schluessel === np.gemessen.schluessel) || l2.zeilen[np.gemessen.ri];
      const lu = { sans_motif: { question: f0, meldung: m0.meldung, heures_toujours_la: nochDa },
        avec_motif: { ok: r.ok, grund: r.grund || null, posees_retirees: weg.ok, mesuree: { von: g2.von, bis: g2.bis }, meldung: l2.meldung } };
      np.zurueck = !!(r.ok && weg.ok);
      if (!r.ok || !weg.ok) return { statut: "FAIL", lu, grund: `la Ruecknahme avec motif n a pas retire les heures posees « nach Plan » (${r.grund || "heures encore la"}) : a retirer a la main sur ${np.kasten.gruppe}|${np.kasten.tag}` };
      if (!f0.ok_aus || !/Grund/i.test(String(f0.text || ""))) return { statut: "FAIL", lu, grund: `sans motif, la question n affiche pas « Eine Ruecknahme braucht einen Grund. » avec un bouton ferme (lu : ${JSON.stringify(f0)})` };
      if (!m0.ok || !nochDa) return { statut: "FAIL", lu, grund: "sans motif, l ecran n a pas dit le refus, ou des heures ont ete retirees quand meme" };
      if (g2.von !== np.gemessen.von || g2.bis !== np.gemessen.bis) return { statut: "FAIL", lu, grund: "la mesure deja saisie a ete retiree avec les heures « nach Plan »" };
      if (!String(l2.meldung || "").includes(np.gemessen.name))
        return { statut: "FAIL", lu, grund: `apres la Ruecknahme, l ecran dit « ${l2.meldung} » et ne nomme pas « ${np.gemessen.name} » parmi les sautees (zurueck() ne rend que « Zurueckgenommen. »)` };
      return { statut: "PASS", lu };
    });

    {
      const np = merk.nachPlan;
      const v = ze04 || { statut: "BLOCKED", grund: "U-ZE-04 n a rendu aucun verdict" };
      if (np && np.gepost && np.zurueck !== true) {
        R.urteil("U-ZE-04", "FAIL", { lu: v.lu || { kasten: `${np.kasten.gruppe}|${np.kasten.tag}` },
          grund: `les heures posees « nach Plan » sur ${np.kasten.gruppe}|${np.kasten.tag} n ont pas ete retirees par U-ZE-05 (lecture : ${v.statut}) : les retirer a la main par ze-ruecknahme, motif obligatoire` });
      } else R.urteil("U-ZE-04", v.statut, v);
    }

    // U-ZE-09, deuxieme lecture : tous les filtres (gestes locaux, defaits).
    if (df.ok) {
      try {
        const l = await ze(page);
        const marken = l.filter.filter((f) => /^ze-filter-(vor_abschluss|ohne_befund|abweichung|klaerung)$/.test(f.anker));
        const geklickt = [];
        for (const f of marken) {
          if (f.an || f.aus) continue;
          const k = await klick(page, [[ZE, l.rootI], [A(f.anker), 0]]);
          if (k.ok) { geklickt.push(f.anker); await warte(page, (a) => ({ ok: (document.querySelector(`[data-anker="${a}"]`) || {}).getAttribute?.("aria-pressed") === "true" }), f.anker, 5); }
        }
        const nach = await ze(page);
        merk.filterLeer = { marken: marken.map((m) => m.anker), geklickt, leer: nach.leer, text: nach.leerText, zeilen: nach.zeilen.length };
        for (const a of geklickt) await klick(page, [[ZE, l.rootI], [A(a), 0]]);
      } catch (e) { merk.filterLeer = { fehler: kurz(e) }; }
    }

    // U-ZE-13, premiere porte : la ligne de reference, deja mesuree.
    let ref = null;
    if (df.ok && JETABLE) {
      // Lot H2 : dans le monde jetable, la valeur de la recette se POSE par la porte Durchfuehrung
      // (ze-ist-von, ze-ist-bis, ze-ist-speichern) sur la première ligne qui accepte l'écriture.
      const r = await evaluateGeduldig(page, () => {
        const z = [...document.querySelectorAll('[data-anker="ze-zeile"]')].find((x) => { const v = x.querySelector('[data-anker="ze-ist-von"]'); return v && !v.disabled; });
        if (!z) return { ok: false };
        z.setAttribute("data-h2-ist", "1");
        return { ok: true };
      });
      if (r.ok) {
        const setze = async (anker, wert) => {
          const h = await page.$(`[data-h2-ist="1"] [data-anker="${anker}"]`);
          if (!h) return;
          await h.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }, wert);
        };
        await setze("ze-ist-von", "06:00"); await schlaf(300);
        await setze("ze-ist-bis", "14:40"); await schlaf(300);
        await evaluateGeduldig(page, () => { const b = document.querySelector('[data-h2-ist="1"] [data-anker="ze-ist-speichern"]'); if (b && !b.disabled) b.click(); return true; });
        await schlaf(2500);
        merk.istGesetzt = true;
      }
    }
    if (df.ok) {
      const l = await ze(page);
      ref = l.zeilen.find((z) => z.von === "06:00" && z.bis === "14:40") || l.zeilen.find((z) => z.von && z.bis) || null;
      merk.vergleich = { df: ref ? { schluessel: ref.schluessel, von: ref.von, bis: ref.bis, praesenz: ref.praesenz, abw: ref.abw } : null, portes: {} };
    }

    // ======================= PORTE 2 : LEISTUNGSNACHWEISE =======================
    const vergleiche = async (porte, hin) => {
      if (!ref) return;
      try {
        const n = await hin(page, o);
        if (!n.ok) { merk.vergleich.portes[porte] = { atteinte: false, grund: n.grund }; return; }
        const l = await ze(page);
        const z = l.zeilen.find((x) => x.schluessel === ref.schluessel);
        merk.vergleich.portes[porte] = { atteinte: true, ligne: !!z, von: z ? z.von : null, bis: z ? z.bis : null,
          praesenz: z ? z.praesenz : null, abw: z ? z.abw : null, lignes: l.zeilen.length, leer: l.leer };
        if (porte === "lohn") merk.lm = l;
      } catch (e) { merk.vergleich.portes[porte] = { atteinte: false, grund: kurz(e) }; }
    };
    await vergleiche("ln", zurLnZeit);
    // ======================= PORTE 3 : LOHN-MONAT =======================
    await vergleiche("lohn", zurLmZeit);

    await rezept(R, "U-ZE-06", async () => {
      let l = merk.lm;
      if (!l) { const n = await zurLmZeit(page, o); if (!n.ok) return { statut: "BLOCKED", grund: n.grund }; l = await ze(page); }
      const b = l.abschluss;
      const lu = { porte: "lm-volet-zeit", abschluss: b, mois_avec_lignes: l.zeilen.length };
      if (!b) return { statut: "FAIL", lu, grund: "ze-abschluss absent de l en-tete" };
      if (!b.aus) return { statut: "BLOCKED", lu, grund: "« Monat abschliessen » est OUVERT : la sonde ne cloture jamais un mois" };
      if (/ohne Ziel/i.test(b.title))
        return { statut: "FAIL", lu, grund: `sur un mois a ${l.zeilen.length} ligne(s), le bouton est ferme et son title dit « ${b.title} » : la troisieme lecture est faite, mais il ne dit jamais « Noch offen: <noms> » ni « Ohne Monat … », parce qu aucune porte ne passe onMonatAbschliessen (abschlussSperrGrund teste la destination EN PREMIER, zeiterfassung.js l.461)` };
      if (/^Noch offen/i.test(b.title)) {
        // Lot H2 (recette corrigée au registre) : la seconde lecture se fait à la porte Durchfuehrung,
        // qui ne porte pas la clôture ; « sans mois » n'a pas de geste à l'écran (tenu au banc).
        const dfAbschluss = merk.df ? merk.df.abschluss : null;
        lu.porte_durchfuehrung = dfAbschluss;
        if (dfAbschluss && dfAbschluss.aus && /ohne Ziel|im Lohn-Monat abgeschlossen/i.test(dfAbschluss.title || "")) return { statut: "PASS", lu };
        return { statut: "FAIL", lu, grund: "la porte Durchfuehrung ne dit pas « ohne Ziel eingebunden » sur ze-abschluss" };
      }
      return { statut: "FAIL", lu, grund: `title inattendu : « ${b.title} »` };
    });

    // U-ZE-09, premiere lecture : un mois sans semaine, cherche dans la barre des mois.
    try {
      const n = merk.lm ? { ok: true } : await zurLmZeit(page, o);
      if (n.ok) {
        const essais = [];
        for (const sens of ["‹", "›"]) {
          for (let i = 0; i < 18; i++) {
            const k = await evaluateGeduldig(page, (s) => {
              const mp = document.querySelector(".mp");
              const b = mp ? [...mp.querySelectorAll("button")].find((x) => (x.textContent || "").trim() === s) : null;
              if (!b || b.disabled) return { ok: false };
              const vor = (mp.querySelector(".mp-l") || {}).title;
              b.click();
              return { ok: true, vor };
            }, sens);
            if (!k.ok) break;
            await warte(page, (vor) => ({ ok: ((document.querySelector(".mp .mp-l") || {}).title || "") !== vor }), k.vor, 8);
            await zeBereit(page, 15);
            const l = await ze(page);
            const mk = await evaluateGeduldig(page, () => (document.querySelector(".mp .mp-l") || {}).title || null);
            essais.push([mk, l.leer || `${l.zeilen.length} lignes`]);
            if (l.leer === "ze-leer-ungemessen") { merk.ungemessen = { mois: mk, text: l.leerText }; break; }
          }
          if (merk.ungemessen) break;
        }
        merk.ungemessenEssais = essais.slice(0, 40);
      }
    } catch (e) { merk.ungemessenEssais = [["fehler", kurz(e)]]; }

    // ======================= PORTE 4 : ABWESENHEITEN =======================
    await vergleiche("abwesenheiten", zurAbwZeit);

    await rezept(R, "U-ZE-13", async () => {
      if (!df.ok) return { statut: "BLOCKED", grund: df.grund };
      const v = merk.vergleich;
      if (!v || !v.df) return { statut: "BLOCKED", lu: { df: null },
        grund: `aucune ligne de la semaine affichee ne porte d heures reelles : semer, sur une personne « ${MARKE} » de la semaine courante, Ist 06:00-14:40 (la sonde ne pose pas d Ist : istSetzen n a pas de porte de retour dans la pile de la session)` };
      const lu = { reference: v.df, portes: v.portes };
      const portes = ["ln", "lohn", "abwesenheiten"];
      const pasAtteinte = portes.filter((p) => !v.portes[p] || !v.portes[p].atteinte);
      if (pasAtteinte.length) return { statut: "BLOCKED", lu, grund: `porte(s) non atteinte(s) : ${pasAtteinte.map((p) => `${p} (${(v.portes[p] || {}).grund || "?"})`).join(" ; ")}` };
      const sansLigne = portes.filter((p) => !v.portes[p].ligne);
      if (sansLigne.length) return { statut: "BLOCKED", lu, grund: `la ligne ${v.df.schluessel} n apparait pas a la porte ${sansLigne.join(", ")} (mois ou semaine affiches differents ?)` };
      const diff = portes.filter((p) => { const x = v.portes[p];
        return x.von !== v.df.von || x.bis !== v.df.bis || JSON.stringify(x.praesenz) !== JSON.stringify(v.df.praesenz) || JSON.stringify(x.abw) !== JSON.stringify(v.df.abw); });
      if (diff.length) return { statut: "FAIL", lu, grund: `la meme journee se lit autrement a la porte ${diff.join(", ")} (reference ${v.df.von}-${v.df.bis})` };
      if (v.df.von !== "06:00" || v.df.bis !== "14:40")
        return { statut: "BLOCKED", lu, grund: `les quatre portes montrent la meme journee (${v.df.von}-${v.df.bis}, ${v.df.schluessel}), mais pas la valeur 06:00-14:40 que la recette pose : semer Ist 06:00-14:40 sur une personne « ${MARKE} » de la semaine courante` };
      lu.geste_ecriture = "non joue : la valeur 06:00-14:40 etait deja posee (semis) ; istSetzen n a pas de porte de retour dans la pile de la session";
      return { statut: "PASS", lu };
    });

    // ======================= TELEPHONE : 375 px =======================
    await rezept(R, "U-ZE-11", async () => {
      try {
        await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
        const b = await masterBereit(page, o, { neu: true });
        if (!b.ok) return { statut: "BLOCKED", grund: `a 375 px, la maison n est pas revenue : ${b.grund}` };
        const n = await zurDfZeit(page, o);
        if (!n.ok) return { statut: "BLOCKED", grund: `a 375 px : ${n.grund}` };
        const m = await evaluateGeduldig(page, () => {
          const root = [...document.querySelectorAll('[data-anker="ze-schirm"]')].find((x) => x.getClientRects().length > 0);
          if (!root) return { ok: false };
          const q = (a) => root.querySelector(`[data-anker="${a}"]`);
          const box = (e) => { if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
          const zeilen = [...root.querySelectorAll('[data-anker="ze-zeile"]')];
          const z0 = zeilen[0] || null;
          // La personne (th) est l en-tete de la carte ; chaque VALEUR (td) porte
          // son intitule par `td[data-label]::before` (styles.js, bloc Z2).
          const zellen = z0 ? [...z0.querySelectorAll("td")] : [];
          const intitule = zellen.map((c) => ({ label: c.getAttribute("data-label"), avant: getComputedStyle(c, "::before").content }));
          const tbl = root.querySelector(".ze-tbl");
          const doc = document.scrollingElement || document.documentElement;
          const unten = q("ze-unten");
          return { ok: true, largeur: window.innerWidth, lignes: zeilen.length,
            tbl_display: tbl ? getComputedStyle(tbl).display : null,
            ligne_display: z0 ? getComputedStyle(z0).display : null,
            intitules: intitule.slice(0, 8),
            page: { sw: doc.scrollWidth, cw: doc.clientWidth },
            filtre_position: q("ze-filter") ? getComputedStyle(q("ze-filter")).position : null,
            unten_position: unten ? getComputedStyle(unten).position : null,
            unten_bottom: unten ? getComputedStyle(unten).bottom : null,
            abwesenheit: box(q("ze-abwesenheit")), ruecknahme: box(q("ze-ruecknahme")) };
        });
        const lu = m;
        if (!m.ok) return { statut: "BLOCKED", grund: "ze-schirm non visible a 375 px" };
        if (!m.lignes) return { statut: "BLOCKED", lu, grund: "aucune ligne dans la grille a 375 px : la carte d une personne n a pas d objet" };
        const sansIntitule = m.intitules.filter((x) => !x.label || !x.avant || x.avant === "none" || x.avant === "normal");
        if (m.page.sw > m.page.cw + 1) return { statut: "FAIL", lu, grund: `defilement horizontal a 375 px (${m.page.sw} > ${m.page.cw})` };
        if (m.ligne_display === "table-row") return { statut: "FAIL", lu, grund: "a 375 px, la ligne reste une rangee de tableau, pas une carte" };
        if (sansIntitule.length) return { statut: "FAIL", lu, grund: `des valeurs ne sont pas precedees de leur intitule (::before) : ${JSON.stringify(sansIntitule.slice(0, 3))}` };
        if (m.filtre_position !== "sticky") return { statut: "FAIL", lu, grund: `les filtres ne collent pas en haut (position ${m.filtre_position})` };
        if (m.unten_position !== "sticky" && m.unten_position !== "fixed") return { statut: "FAIL", lu, grund: `les actions du pouce ne collent pas en bas (position ${m.unten_position})` };
        const petit = [m.abwesenheit, m.ruecknahme].filter((b2) => !b2 || b2.h < 44);
        if (petit.length) return { statut: "FAIL", lu, grund: `une cible du pouce fait moins de 44 px de haut (${JSON.stringify([m.abwesenheit, m.ruecknahme])})` };
        return { statut: "PASS", lu };
      } finally {
        await page.setViewport({ width: 1280, height: 900 });
        await masterBereit(page, o, { neu: true }).catch(() => null);
      }
    });

    // ======================= VUE DU SAKRA : Mitarbeiter-Ansicht =======================
    await rezept(R, "U-ZE-08", async () => {
      const liste = await maListe(page, o);
      if (!liste.ok) return { statut: "BLOCKED", grund: liste.grund };
      const reihe = [...liste.noms.filter((n) => istU310(n)), ...liste.noms.filter((n) => /^M\d\d /.test(n)), ...liste.noms.filter((n) => !istU310(n) && !/^M\d\d /.test(n))].slice(0, 30);
      const essais = [];
      let treffer = null;
      for (const nom of reihe) {
        const b = await zuMa(page, o, nom);
        if (!b.ok) { essais.push([nom, b.grund]); continue; }
        const t = await klick(page, [[A("ma-tab-plan"), 0]]);
        const plan = t.ok ? await warte(page, () => ({ ok: !!document.querySelector(".ma-week") }), null, 15) : { ok: false };
        const s = plan.ok ? await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="ma-sakra-zeit"]')) : false;
        if (s) {
          await zeBereit(page, 20);
          const m = await evaluateGeduldig(page, () => {
            const box = document.querySelector('[data-anker="ma-sakra-zeit"]');
            const root = box ? box.querySelector('[data-anker="ze-schirm"]') : null;
            if (!root) return { ok: false };
            const t2 = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
            const heute = new Date().toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
            const titres = [...root.querySelectorAll('[data-anker="ze-praesenz-wahl"], [data-anker="ze-ist-von"], [data-anker="ze-alle-anwesend"], [data-anker="ze-abwesenheit"]')]
              .map((e) => ({ anker: e.getAttribute("data-anker"), aus: !!e.disabled, title: e.getAttribute("title") || "" }));
            return { ok: true, heute, gruppen: [...root.querySelectorAll(".ze-gruppe-name")].map(t2),
              tage: [...new Set([...root.querySelectorAll(".ze-kasten-tag")].map(t2))],
              zeilen: root.querySelectorAll('[data-anker="ze-zeile"]').length,
              grundFelder: root.querySelectorAll('[data-anker="ze-praesenz-grund"]').length,
              leerSicht: t2(root.querySelector('[data-anker="ze-leer-sicht"]')), titres: titres.slice(0, 8) };
          });
          essais.push([nom, "sakra du jour"]);
          if (m.ok && m.leerSicht && !merk.leerSicht) merk.leerSicht = { nom, text: m.leerSicht };
          if (m.ok && !treffer && m.zeilen > 0) treffer = { nom, ...m };
        } else essais.push([nom, plan.ok ? "pas sakra aujourd hui" : "onglet Plan non rendu"]);
        const z = await zurueckZumMaster(page, o);
        if (!z.ok) { essais.push([nom, "retour au master impossible"]); break; }
        if (treffer && merk.leerSicht) break;
      }
      merk.sakraEssais = essais;
      if (!treffer) return { statut: "BLOCKED", lu: { essais: essais.slice(0, 30) },
        grund: `aucune des ${essais.length} personnes essayees n est Sakra d une Schicht AUJOURD HUI (ma-sakra-zeit jamais rendu) : semer une Schicht du jour dont le Sakra est une personne « ${MARKE} … »` };
      const profil = `${MASTER} — Ansicht als ${treffer.nom} (Nur-Ansicht)`;
      const lu = { personne: treffer.nom, jour: treffer.heute, gruppen: treffer.gruppen, tage: treffer.tage, zeilen: treffer.zeilen,
        champs_motif: treffer.grundFelder, gestes: treffer.titres, sans_equipe: merk.leerSicht };
      const fremd = [...new Set(treffer.gruppen)].length > 1;
      const autreJour = treffer.tage.some((t2) => t2 !== treffer.heute);
      if (fremd || autreJour) return { statut: "FAIL", profil, lu, grund: `la vue du Sakra montre d autres chantiers (${treffer.gruppen.join(", ")}) ou d autres jours (${treffer.tage.join(", ")})` };
      if (treffer.grundFelder) return { statut: "FAIL", profil, lu, grund: "le champ de motif ze-praesenz-grund apparait dans la vue du Sakra" };
      const ouverts = treffer.titres.filter((x) => !x.aus);
      const muets = treffer.titres.filter((x) => x.aus && !/zeitbefund|Zeiterfassung/i.test(x.title));
      if (ouverts.length) return { statut: "FAIL", profil, lu, grund: `des gestes d ecriture restent ouverts au profil mitarbeiter : ${ouverts.map((x) => x.anker).join(", ")}` };
      if (muets.length) return { statut: "FAIL", profil, lu, grund: `un geste ferme ne nomme pas le domaine (title « ${muets[0].title} »)` };
      if (!merk.leerSicht) return { statut: "BLOCKED", profil, lu, grund: "trois lectures faites ; la quatrieme (« Ohne bekanntes Team … », ze-leer-sicht) n a pas d objet : aucun Sakra du jour sans chantier nomme parmi les personnes essayees (semer une Schicht du jour sans nom de Baustelle dont le Sakra est « U310 … »)" };
      return { statut: "PASS", profil, lu };
    });

    await rezept(R, "U-ZE-09", async () => {
      const lu = { sans_semaine: merk.ungemessen, essais_mois: merk.ungemessenEssais || null, filtres: merk.filterLeer, vue_impossible: merk.leerSicht };
      const f = merk.filterLeer;
      if (f && f.leer && f.leer !== "ze-leer-filter") return { statut: "FAIL", lu, grund: `tous les filtres actifs, l ecran rend ${f.leer} au lieu de ze-leer-filter` };
      if (f && f.leer === "ze-leer-filter" && !/Filter/i.test(f.text || "")) return { statut: "FAIL", lu, grund: `ze-leer-filter ne dit pas que les filtres excluent tout (« ${f.text} »)` };
      const manque = [];
      if (!merk.ungemessen) manque.push("ze-leer-ungemessen (aucun mois de la barre du Lohn-Monat sans semaine : l etat « sans semaine » n a pas de porte a l ecran)");
      if (!f || f.leer !== "ze-leer-filter") manque.push(`ze-leer-filter (tous les filtres actifs laissent ${f ? f.zeilen : "?"} ligne(s))`);
      if (!merk.leerSicht) manque.push("ze-leer-sicht (aucune vue Sakra sans equipe parmi les personnes essayees)");
      if (manque.length) return { statut: "BLOCKED", lu, grund: `lectures manquantes : ${manque.join(" ; ")}` };
      return { statut: "PASS", lu };
    });

    R.rest("la sonde s est arretee avant cette recette");
  },
};

// ------------------------------------------------------------
//  LA MITARBEITER-ANSICHT (vue empruntee, lecture seule) — le meme chemin que
//  m1-sakra-mappe.schirm.mjs : le groupe `.mvs-grp` de la barre laterale.
// ------------------------------------------------------------
async function maListe(page, o) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, () => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    if (!grp) return { ok: false, grund: "aucun groupe « Mitarbeiter-Ansicht » dans la barre laterale (istAdmin ?)" };
    const noms = [...grp.querySelectorAll(".side-grp-items button")].map((b) => (b.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean);
    return { ok: noms.length > 0, noms, grund: noms.length ? null : "la Mitarbeiter-Ansicht ne propose aucun nom" };
  });
  return r;
}

async function zuMa(page, o, nom) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (n) => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    if (!grp) return { ok: false, grund: "le groupe « Mitarbeiter-Ansicht » a disparu" };
    const b = [...grp.querySelectorAll(".side-grp-items button")].find((x) => (x.textContent || "").replace(/\s+/g, " ").trim() === n);
    if (!b) return { ok: false, grund: `aucune entree « ${n} »` };
    b.click();
    return { ok: true };
  }, nom);
  if (!r.ok) return r;
  const da = await warte(page, () => ({ ok: !!document.querySelector(".maapp [data-anker='ma-tabbar']") }), null, 20);
  return da.ok ? { ok: true } : { ok: false, grund: "la coquille du Mitarbeiter ne s est pas montee en 20 s" };
}

/** La sortie de la vue empruntee : le dernier bouton d icone de l en-tete du
 *  Mitarbeiter (App.jsx n°297, title « Zurueck zur Disposition »). */
async function zurueckZumMaster(page, o) {
  const r = await evaluateGeduldig(page, () => {
    const btns = [...document.querySelectorAll(".maapp .mahead-r > button.iconbtn")];
    const b = btns[btns.length - 1];
    if (!b) return { ok: false };
    b.click();
    return { ok: true, title: b.getAttribute("title") || "" };
  });
  if (!r.ok) return { ok: false };
  const m = await menuAbwarten(page, o, 40);
  return { ok: m.ok, title: r.title };
}
