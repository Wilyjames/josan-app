// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDE DE L ECRAN « lnw-vorbereitung ».
//
//  L onglet LNW-Vorbereitung du module LN (src/modules/ln/components/
//  LnwTab.jsx, hote LnManagementView.jsx, section `ln.lnw-vorbereitung`) porte
//  cinq recettes nees apres l Abbildung, jamais jouees. Cette sonde les joue
//  une par une et rend chaque verdict par `rezeptErgebnis` (_u-beweis.mjs).
//
//  LECTURE SEULE. Le seul geste est le CHOIX d une Baustelle dans
//  `lnw.baustelle-waehlen` : un etat local de React (`sel`), qui n ecrit rien.
//  « Vorbereitung anlegen » et « An den Sakra senden » ne sont jamais
//  cliques.
//
//  LE MONDE. Staging VT2609, profil du Master, role Administrator ; la
//  semaine affichee est celle de l ecran « ln » (son `week`), lue dans le
//  titre de la section « Ohne LN (Zeitraum) » avant le changement d onglet.
//  La Baustelle avec AKTE est VT2609-B01 Frankfurt (preparation semee le
//  01.10 par p-saat-lnw).
//
//  Usage (par l integratrice) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-LNW-VORBEREITUNG.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-lnw-vorbereitung
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { ladewacheSchliessen } from "../ladewache.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen, wahlOptionen } from "./_josan-wahl.mjs";

const SCHIRM = "lnw-vorbereitung";
const B01 = process.env.JOSAN_U310_BAUSTELLE || "VT2609-B01"; // Wortlaut 455 lot H : la Baustelle se règle, la sonde ne vise plus un seul monde
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
const deutsch = (lang) => !lang || /^de/i.test(String(lang));

async function warte(page, fn, arg, ms = 20000, pas = 400) {
  const t0 = Date.now();
  let letzt;
  for (;;) {
    try { letzt = await evaluateGeduldig(page, fn, arg); } catch (e) { letzt = { ok: false, fehler: kurz(e) }; }
    if (letzt && letzt.ok) return { ...letzt, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > ms) return { ...(letzt || {}), ok: false, s: Math.round((Date.now() - t0) / 100) / 10 };
    await schlaf(pas);
  }
}

async function zuView(page, o, view) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (v) => {
    let b = document.querySelector(`.side-nav [data-view="${v}"]`);
    if (!b) {
      for (const h of document.querySelectorAll(".side-nav .side-grp:not(.mvs-grp) .side-grp-h")) {
        const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!items || items.getClientRects().length === 0) h.click();
      }
      b = document.querySelector(`.side-nav [data-view="${v}"]`);
      if (!b) return { ok: false, grund: `aucune entree [data-view="${v}"] dans la barre laterale` };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, view);
  if (!r.ok) return r;
  const w = await warte(page, (v) => {
    const b = document.querySelector(`.side-nav [data-view="${v}"]`);
    return { ok: !!(b && b.classList.contains("on")) };
  }, view, 20000);
  return w.ok ? { ok: true } : { ok: false, grund: `l entree « ${view} » n est pas devenue active en 20 s` };
}

async function klick(page, sel, wahl = 0) {
  return evaluateGeduldig(page, (s, w) => {
    const alle = [...document.querySelectorAll(s)];
    const b = w === "letzte" ? alle[alle.length - 1] : alle[w];
    if (!b) return { ok: false, grund: `aucun element ${s}` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    const boite = { x: Math.round(q.left), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height) };
    if (q.width < 1 || q.height < 1) return { ok: false, grund: `${s} n a pas de surface`, boite };
    if (q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) return { ok: false, grund: `${s} reste hors de la fenetre`, boite };
    if (b.disabled) return { ok: false, desactive: true, grund: `${s} est desactive`, boite };
    const au = document.elementFromPoint(Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2));
    if (!au || !(au === b || b.contains(au))) return { ok: false, grund: `le centre de ${s} est recouvert`, boite };
    b.click();
    return { ok: true, boite };
  }, sel, wahl);
}

async function panelZu(page) {
  const da = await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="phasec.voile"]'));
  if (!da) return { ok: true };
  await evaluateGeduldig(page, () => {
    const b = ["dokument.schliessen", "akte.schliessen", "phasec.schliessen", "phasec.leer-schliessen"]
      .map((a) => document.querySelector(`[data-anker="${a}"]`)).find(Boolean);
    if (b) b.click();
    return !!b;
  });
  const w = await warte(page, () => ({ ok: !document.querySelector('[data-anker="phasec.voile"]') }), null, 10000);
  return w.ok ? { ok: true } : { ok: false, grund: "le voile de la phase C ne s est pas ferme" };
}

/** L ecran « ln », la semaine lue, puis l onglet LNW-Vorbereitung. */
async function zuLnw(page, o) {
  const z = await panelZu(page);
  if (!z.ok) return z;
  const nav = await zuView(page, o, "ln");
  if (!nav.ok) return { ok: false, grund: `vue « ln » non atteinte : ${nav.grund}` };
  // La semaine : le titre de la section « zeitraum » (onglet par defaut) porte
  // `week.tag` (« JJ.MM-JJ.MM.AA »). Lue AVANT de changer d onglet.
  const woche = await warte(page, () => {
    const t = [...document.querySelectorAll(".sec .sec-t")].map((e) => (e.textContent || "").trim());
    const m = t.map((x) => x.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/)).find(Boolean);
    return { ok: !!m, tag: m ? m[0] : null, titres: t.slice(0, 6) };
  }, null, 8000);
  const tab = await evaluateGeduldig(page, () => {
    // L onglet ne porte aucune ancre : voisin immediat de `ln-volet-postfach`.
    const post = document.querySelector('[data-anker="ln-volet-postfach"]');
    let b = post && post.previousElementSibling;
    let wie = "voisin precedent de ln-volet-postfach";
    if (!b || b.tagName !== "BUTTON") {
      b = [...document.querySelectorAll(".ln-reiter button")].find((x) => /LNW/i.test(x.textContent || ""));
      wie = "repli : libelle LNW dans .ln-reiter";
    }
    if (!b) return { ok: false, grund: "onglet LNW-Vorbereitung introuvable" };
    if (b.classList.contains("on")) return { ok: true, wie, deja: true };
    b.setAttribute("data-u310-ziel", "lnw-tab");
    return { ok: true, wie };
  });
  if (!tab.ok) return tab;
  if (!tab.deja) {
    const k = await klick(page, '[data-u310-ziel="lnw-tab"]');
    await evaluateGeduldig(page, () => { for (const x of document.querySelectorAll("[data-u310-ziel]")) x.removeAttribute("data-u310-ziel"); return true; }).catch(() => null);
    if (!k.ok) return { ok: false, grund: `l onglet LNW-Vorbereitung : ${k.grund}` };
  }
  const sch = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="ln.lnw-vorbereitung"] [data-anker="lnw.schirm"] [data-anker="lnw.baustelle-waehlen"]') }), null, 20000);
  if (!sch.ok) return { ok: false, grund: "ln.lnw-vorbereitung > lnw.schirm > lnw.baustelle-waehlen absent 20 s apres l onglet" };
  return { ok: true, woche: woche.ok ? woche.tag : null, titres: woche.titres, wie: tab.wie };
}

/** Choisit une option par sa valeur (etat local de React, aucune ecriture),
 *  puis attend le FAIT : l etat vide, ou la preparation rendue. */
async function waehle(page, wert) {
  // Lot H2 : lnw.baustelle-waehlen est une JosanWahl (clause 459) : le choix se fait par le TEXTE
  // de l option, feuille ouverte ; "" revient a l option vide (la premiere). Un <select> reste servi.
  const SEL = '[data-anker="lnw.baustelle-waehlen"]';
  const nativ = await evaluateGeduldig(page, (sel) => { const e = document.querySelector(sel); return !!e && e.tagName === "SELECT"; }, SEL);
  if (nativ) {
    await evaluateGeduldig(page, (v) => {
      const s = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
      if (s.value !== v) { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, v); s.dispatchEvent(new Event("change", { bubbles: true })); }
      return true;
    }, wert);
  } else {
    await wahlSetzen(page, SEL, wert === "" ? 0 : wert);
  }
  return warte(page, (v) => {
    const s = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
    const w = !s ? null : s.tagName === "SELECT" ? s.value : (s.querySelector(".jw-wert") && s.querySelector(".jw-wert").classList.contains("jw-leer") ? "" : (s.querySelector(".jw-wert") || s).textContent.trim());
    const leer = document.querySelector('[data-anker="lnw.schirm"] [data-anker="lnw.leer"]');
    const vb = document.querySelector('[data-anker="lnw.schirm"] [data-testid="lnw-vorbereitung"]');
    return { ok: !!s && (v === "" ? w === "" : w === v) && (!!leer || !!vb), leer: !!leer, vb: !!vb };
  }, wert, 15000);
}

const LIES_LNW = () => {
  const t = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
  const schirm = document.querySelector('[data-anker="lnw.schirm"]');
  if (!schirm) return { da: false };
  const s = schirm.querySelector('[data-anker="lnw.baustelle-waehlen"]');
  const leer = schirm.querySelector('[data-anker="lnw.leer"]');
  const grund = leer && leer.querySelector(".empty-grund");
  const haupt = leer ? t(leer).replace(t(grund), "").trim() : null;
  const wahl = schirm.querySelector('[data-anker="lnw.wahl"]');
  const vb = schirm.querySelector('[data-testid="lnw-vorbereitung"]');
  return {
    da: true, lang: document.documentElement.lang || "",
    wert: !s ? null : s.tagName === "SELECT" ? s.value : ((s.querySelector(".jw-wert") && s.querySelector(".jw-wert").classList.contains("jw-leer")) ? "" : t(s.querySelector(".jw-wert"))),
    title: s ? s.getAttribute("title") || "" : null,
    optionen: !s ? [] : s.tagName === "SELECT" ? [...s.options].map((x) => ({ v: x.value, t: t(x) })) : null,
    leer: leer ? { haupt, grund: t(grund) } : null,
    vorbereitung: vb ? {
      nachWahl: !!(wahl && (wahl.compareDocumentPosition(vb) & Node.DOCUMENT_POSITION_FOLLOWING)),
      perioden: [...vb.querySelectorAll('[data-testid^="lnwv-periode-"]')].map((p) => ({
        von: (p.getAttribute("data-testid") || "").replace("lnwv-periode-", ""), label: t(p.querySelector(".lnwv-p-kopf b")),
        pastille: t(p.querySelector(".lnwv-p-kopf .wchip")),
      })),
      lageRefus: t(vb.querySelector('[data-testid="lnwv-lage-refus"]')) || null,
      kundeOffen: t(vb.querySelector('[data-testid="lnwv-kunde-offen"]')) || null,
      leerZeitraum: t(vb.querySelector(".lnwv-leer")) || null,
      vorlage: t(vb.querySelector('[data-anker="lnwv.vorlage"]')) || null,
    } : null,
  };
};
const lies = async (page) => {
  const d = await evaluateGeduldig(page, LIES_LNW);
  if (d && d.da && d.optionen === null) {
    const o = await wahlOptionen(page, '[data-anker="lnw.baustelle-waehlen"]');
    d.optionen = (o || []).map((x, i) => ({ v: i === 0 && /^—|wählen/i.test(x.text) ? "" : x.text, t: x.text }));
  }
  return d;
};

/** « JJ.MM-JJ.MM.AA » → { von, bis } en ISO. L annee du debut est celle de la
 *  fin, sauf quand la semaine traverse le Nouvel An. */
function wocheGrenzen(tag) {
  const m = String(tag || "").match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
  if (!m) return null;
  const jb = 2000 + Number(m[5]);
  const jv = Number(m[2]) > Number(m[4]) ? jb - 1 : jb;
  return { von: `${jv}-${m[2]}-${m[1]}`, bis: `${jb}-${m[4]}-${m[3]}` };
}
/** La derniere date « JJ.MM.AA » (ou « JJ.MM.AAAA ») d un texte, en ISO. */
function letzteDatum(text) {
  const alle = [...String(text || "").matchAll(/(\d{2})\.(\d{2})\.(\d{2,4})/g)];
  if (!alle.length) return null;
  const m = alle[alle.length - 1];
  const j = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  return `${j}-${m[2]}-${m[1]}`;
}
function alleDaten(text) {
  return [...String(text || "").matchAll(/(\d{2})\.(\d{2})\.(\d{2,4})/g)]
    .map((m) => `${m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])}-${m[2]}-${m[1]}`);
}

async function r1(page, o, ctx) {
  const z = await zuLnw(page, o);
  ctx.woche = z.woche || null;
  if (!z.ok) { ctx.kaputt = z.grund; return { statut: "BLOCKED", grund: z.grund }; }
  let d = await lies(page);
  if (d.wert) { await waehle(page, ""); d = await lies(page); }
  const lu = { tuer: z.wie, semaine: z.woche, valeur_choisie: d.wert, etat_vide: d.leer, options: d.optionen.length - 1 };
  if (!d.leer) return { statut: "FAIL", grund: "aucune Baustelle choisie, et lnw.leer n est pas rendu", lu };
  if (!d.leer.haupt) return { statut: "FAIL", grund: "lnw.leer ne dit pas ce qui manque (premiere phrase vide)", lu };
  if (!d.leer.grund) return { statut: "FAIL", grund: "lnw.leer ne dit pas pourquoi (.empty-grund vide)", lu };
  if (d.leer.haupt === d.leer.grund) return { statut: "FAIL", grund: "les deux phrases de lnw.leer sont identiques", lu };
  return { statut: "PASS", lu };
}

async function r2(page, o, ctx) {
  if (ctx.kaputt) return { statut: "BLOCKED", grund: ctx.kaputt };
  const d = await lies(page);
  const opts = d.optionen.filter((x) => x.v);
  const g = wocheGrenzen(ctx.woche);
  const lu = { semaine: ctx.woche, bornes: g, options: opts.map((x) => ({ t: x.t, date: letzteDatum(x.t) })), lang: d.lang };
  if (!opts.length) return { statut: "BLOCKED", grund: `la liste est vide (title : « ${d.title || ""} ») : aucune Baustelle cette semaine`, lu };
  if (!g) return { statut: "BLOCKED", grund: "la semaine affichee n a pas pu etre lue dans le titre de la section « zeitraum »", lu };
  if (!deutsch(d.lang)) return { statut: "BLOCKED", grund: `l ecran est en langue « ${d.lang} » : la date des options ne se lit qu au format allemand JJ.MM.AA`, lu };
  const sansDate = lu.options.filter((x) => !x.date);
  const dehors = lu.options.filter((x) => x.date && (x.date < g.von || x.date > g.bis));
  if (dehors.length) return { statut: "FAIL", grund: `${dehors.length} chantier(s) hors de la semaine ${ctx.woche} : ${JSON.stringify(dehors.slice(0, 4))}`, lu };
  if (sansDate.length) return { statut: "BLOCKED", grund: `${sansDate.length} option(s) sans date : leur semaine ne se lit pas`, lu };
  return { statut: "PASS", lu };
}

async function r3(page, o, ctx) {
  if (ctx.kaputt) return { statut: "BLOCKED", grund: ctx.kaputt };
  const d0 = await lies(page);
  const opts = d0.optionen.filter((x) => x.v).slice(0, 30);
  const essais = [];
  let treffer = null;
  for (const opt of opts) {
    const w = await waehle(page, opt.v);
    essais.push({ t: opt.t.slice(0, 60), leer: !!w.leer, preparation: !!w.vb, attente: w.ok });
    if (w.ok && w.leer) { treffer = { opt, d: await lies(page) }; break; }
  }
  await waehle(page, "");
  const lu = { essais };
  if (!treffer) return { statut: "BLOCKED", lu,
    grund: `aucun des ${opts.length} chantiers de la semaine n est « sans AKTE » au sens de l ecran (gruppeAusBaustelleKey nul : ni nom, ni A-Nr, ni Projekt-Nr). Precondition : un Kasten de la semaine sans nom ni numero` };
  const L = treffer.d.leer;
  Object.assign(lu, { chantier: treffer.opt.t, phrase: L && L.haupt, motif: L && L.grund });
  if (!L || !L.haupt || !L.grund) return { statut: "FAIL", grund: "le chantier sans AKTE rend un etat vide qui ne dit pas tout (phrase ou motif vide)", lu };
  if (deutsch(treffer.d.lang) && !/check-?list/i.test(L.grund + " " + L.haupt)) return { statut: "FAIL", grund: `l etat vide ne renvoie pas a la Checkliste : « ${L.haupt} » / « ${L.grund} »`, lu };
  return { statut: "PASS", lu };
}

async function r4(page, o, ctx) {
  if (ctx.kaputt) return { statut: "BLOCKED", grund: ctx.kaputt };
  const d0 = await lies(page);
  const opt = d0.optionen.find((x) => x.t.includes(B01));
  if (!opt) return { statut: "BLOCKED", grund: `${B01} n est pas proposee cette semaine`, lu: { options: d0.optionen.map((x) => x.t) } };
  const w = await waehle(page, opt.v);
  const d = await lies(page);
  const V = d.vorbereitung;
  const g = wocheGrenzen(ctx.woche);
  const ref = (g && g.von) || letzteDatum(opt.t);
  const fin = g && g.bis;
  const lu = { chantier: opt.t, semaine: ctx.woche, reference: ref, preparation: V };
  if (!w.ok) return { statut: "FAIL", grund: "le choix de B01 ne rend ni la preparation ni un etat vide en 15 s", lu };
  if (!V) return { statut: "FAIL", grund: `B01 (avec AKTE) rend l etat vide : « ${d.leer && d.leer.haupt} »`, lu };
  if (!V.nachWahl) return { statut: "FAIL", grund: "la preparation n est pas rendue sous lnw.wahl", lu };
  if (V.kundeOffen) return { statut: "BLOCKED", grund: `le Kunde de B01 n est pas regle : « ${V.kundeOffen} » ; precondition : un gabarit LNW decide pour ce Kunde`, lu };
  if (V.lageRefus) return { statut: "BLOCKED", grund: `la preparation refuse : « ${V.lageRefus} »`, lu };
  if (!V.perioden.length) return { statut: "BLOCKED", grund: `aucune periode (« ${V.leerZeitraum || ""} »)`, lu };
  const von = V.perioden.map((p) => p.von).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort()[0] || null;
  const bisLabel = V.perioden.flatMap((p) => alleDaten(p.label)).sort().pop() || null;
  Object.assign(lu, { debut_preparation: von, fin_lue_au_libelle: bisLabel });
  if (!ref) return { statut: "BLOCKED", grund: "ni la semaine ni la date de l option n ont pu etre lues : la couverture ne se compare pas", lu };
  const deborde = (von && von < ref) || (fin && bisLabel && bisLabel > fin);
  if (!deborde) return { statut: "BLOCKED", grund: `la preparation commence le ${von} et la semaine affichee le ${ref} : l AKTE de B01 ne deborde pas la semaine, la couverture « toute l AKTE » n est pas distinguable ici`, lu };
  return { statut: "PASS", lu };
}

const MISS_375 = () => {
  const s = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
  const w = document.querySelector('[data-anker="lnw.wahl"]');
  if (!s || !w) return { ok: false };
  const rs = s.getBoundingClientRect();
  const cs = getComputedStyle(w);
  const innen = w.clientWidth - parseFloat(cs.paddingLeft || "0") - parseFloat(cs.paddingRight || "0");
  const doc = document.scrollingElement || document.documentElement;
  return { ok: true, select: { w: Math.round(rs.width), h: Math.round(rs.height), x: Math.round(rs.left) }, colonne: Math.round(innen),
    direction: cs.flexDirection, page: { sw: doc.scrollWidth, cw: doc.clientWidth } };
};
async function r5(page, o, ctx) {
  if (ctx.kaputt) return { statut: "BLOCKED", grund: ctx.kaputt };
  try {
    await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
    const w0 = await warte(page, MISS_375, null, 8000);
    if (!w0.ok) return { statut: "FAIL", grund: "lnw.baustelle-waehlen absent a 375 px" };
    let m1 = null, m2 = null;
    for (let i = 0; i < 6; i++) {
      await schlaf(500);
      m1 = await evaluateGeduldig(page, MISS_375);
      await schlaf(500);
      m2 = await evaluateGeduldig(page, MISS_375);
      if (JSON.stringify(m1.select) === JSON.stringify(m2.select)) break;
    }
    const lu = { selecteur: m2.select, colonne: m2.colonne, direction: m2.direction, page: m2.page, mesures_concordantes: JSON.stringify(m1.select) === JSON.stringify(m2.select) };
    if (!lu.mesures_concordantes) return { statut: "BLOCKED", grund: "deux mesures successives ne concordent pas a 375 px", lu };
    if (m2.select.w < m2.colonne - 2) return { statut: "FAIL", grund: `le selecteur fait ${m2.select.w} px dans une colonne de ${m2.colonne} px`, lu };
    if (m2.select.h < 44) return { statut: "FAIL", grund: `le selecteur fait ${m2.select.h} px de haut (moins de 44)`, lu };
    if (m2.page.sw > m2.page.cw + 1) return { statut: "FAIL", grund: `defilement horizontal de la page (${m2.page.sw} > ${m2.page.cw})`, lu };
    return { statut: "PASS", lu };
  } finally {
    await page.setViewport({ width: 1280, height: 900 });
  }
}

const SPIEL = [
  ["lnw-vorbereitung-r1", r1], ["lnw-vorbereitung-r2", r2], ["lnw-vorbereitung-r3", r3],
  ["lnw-vorbereitung-r4", r4], ["lnw-vorbereitung-r5", r5],
];

function rendre(o, profil, id, v) {
  try {
    rezeptErgebnis(o, { schirm: SCHIRM, rezept: id, profil, statut: v.statut, lu: v.lu, grund: v.grund });
  } catch (e) {
    rezeptErgebnis(o, { schirm: SCHIRM, rezept: id, profil, statut: "BLOCKED", lu: v.lu, grund: `verdict refuse par la porte : ${kurz(e)}` });
  }
}

export const probe = {
  nom: "u-lnw-vorbereitung",
  braucht: "sitzung",
  origine: "clause 310 · les 5 recettes de l ecran lnw-vorbereitung (schirme-nach-abbildung.json), une par une, verdict par _u-beweis.mjs",
  joue: async (page, o) => {
    const { rezepte } = rezepteVon(SCHIRM);
    const bekannt = new Set(SPIEL.map(([id]) => id));
    let profil = "master";
    const alle = (grund) => { for (const [id] of SPIEL) rendre(o, profil, id, { statut: "BLOCKED", grund }); };

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.mesure("u_maison", maison);
    if (!maison.ok) { alle(`session absente : ${maison.grund}`); return; }
    await ladewacheSchliessen(page, o, { wo: "u-lnw-vorbereitung" });
    if (!(await assurerAdministrator(page, o))) { profil = "master (role Administrator non confirme)"; alle("le role Administrator n a pas pu etre active sur le profil du Master"); return; }

    const ctx = {};
    for (const [id, fn] of SPIEL) {
      let v;
      try { v = await fn(page, o, ctx); } catch (e) { v = { statut: "BLOCKED", grund: `la recette est tombee : ${kurz(e)}` }; }
      if (!v || !v.statut) v = { statut: "BLOCKED", grund: "la recette n a rendu aucun verdict" };
      rendre(o, profil, id, v);
    }
    for (const r of rezepte) {
      if (!bekannt.has(r.id)) rendre(o, profil, r.id, { statut: "BLOCKED", grund: "recette inscrite au registre sans geste dans la sonde u-lnw-vorbereitung" });
    }
  },
};
