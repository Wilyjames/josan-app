// ============================================================
//  VT10F · LES ZUSCHLÄGE ET LES ABSENCES PAYÉES CONTRE L'ORACLE — ce que le
//  Lohn-Monat écrit dans la colonne « Zuschläge » et dans la puce « Abw. bez. ».
//
//  L'oracle porte quatre faits nommés du calendrier (`zuschlaege`) : le
//  dimanche 27.09 (T01 145,20 · T04 132,00), la nuit du 01.10 (T02 45,00), le
//  dimanche 04.10 (T02 138,60) et le Feiertag du 03.10 (T05 330,00) — 790,80 €
//  en tout. Et la part du Brutto qui n'a AUCUN chantier (`absenzenBezahlt`) :
//  T01 403,20 en octobre, T04 172,80 en septembre, T06 345,60 les deux mois.
//  La sonde relit, pour les six hommes et les deux mois, la colonne
//  Zuschläge (« – » quand il n'y en a pas) et la puce « Abw. bez. » de la
//  colonne du nom (absente quand la part vaut 0). Puis elle déplie les lignes
//  qui portent un Zuschlag et vérifie que la Lohnart y est NOMMÉE avec son
//  montant. Lecture seule. (Les montants se comparent NORMALISÉS : `eur()`
//  écrit une espace insécable avant le €, l'écran relu par `norm` une espace.)
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { ORAKEL, NAME, eur, norm, zahl, gleich, anfang } from "./_vt10f-gemeinsam.mjs";

const IDS = ["t01", "t02", "t03", "t04", "t05", "t06"];

const lieLmRow = (page, nomMuster) => page.evaluate((nomMuster) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const tr = [...s.querySelectorAll("tr.lm-row")].find((r) => ((r.querySelector("td") || {}).innerText || "").includes(nomMuster));
  if (!tr) return null;
  return [...tr.querySelectorAll("td")].map((td) => td.innerText.trim());
}, nomMuster);

/** Déplie la ligne de `nom` et rend le texte des lignes de détail qui la suivent (jusqu'à la prochaine lm-row). */
const detailAufklappen = (page, nomMuster) => page.evaluate((nomMuster) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const rows = [...s.querySelectorAll("tbody tr")];
  const i = rows.findIndex((r) => r.classList.contains("lm-row") && ((r.querySelector("td") || {}).innerText || "").includes(nomMuster));
  if (i < 0) return null;
  const tr = rows[i];
  // Un détail ouvert est une suite de tr.lm-det. Tester « pas une lm-row » ne
  // suffit pas : la ligne Summe (tr.st-sum) suit le DERNIER homme dans le même
  // tbody, et la sonde le croyait déjà déplié (M15, répétition du 10.09).
  const dejaOffen = !!(rows[i + 1] && rows[i + 1].classList.contains("lm-det"));
  if (!dejaOffen) { tr.scrollIntoView({ block: "center" }); tr.click(); }
  return { geklickt: !dejaOffen };
}, nomMuster);
const detailText = (page, nomMuster) => page.evaluate((nomMuster) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const rows = [...s.querySelectorAll("tbody tr")];
  const i = rows.findIndex((r) => r.classList.contains("lm-row") && ((r.querySelector("td") || {}).innerText || "").includes(nomMuster));
  if (i < 0) return null;
  let t = "";
  for (let j = i + 1; j < rows.length && rows[j].classList.contains("lm-det"); j++) t += " " + rows[j].innerText;
  return t.replace(/\s+/g, " ").trim();
}, nomMuster);

async function moisPruefen(page, o, monat, label) {
  const auf = await monatSuchenNachLabel(page, o, label);
  o.mesure(`monat_${monat}`, auf);
  o.ok(auf.trouve, auf.trouve ? `la barre des mois s'ouvre sur ${label.source}` : monatFehlschlagSatz(label.source, auf));
  if (!auf.trouve) return;
  const Z = ORAKEL.zuschlaege[monat] || {};
  for (const id of IDS) {
    const nom = NAME[id]; if (!nom) continue;
    const ligne = await lieLmRow(page, nom);
    o.mesure(`ligne_${monat}_${id}`, ligne);
    if (!Array.isArray(ligne) || ligne.length < 8) { o.ok(false, `${nom} · ${monat} : la ligne du Lohn-Monat porte ses colonnes (lu ${ligne ? ligne.length : "aucune ligne"})`); continue; }
    // Colonne 4 — Zuschläge : la somme des Lohnarten de majoration, ou « – ».
    const zus = Object.values(Z[id] || {}).reduce((s, v) => s + Number(v || 0), 0);
    if (zus > 0) o.ok(gleich(zahl(ligne[4]), zus), `${nom} · ${monat} : Zuschläge = ${eur(zus)} (oracle) — lu ${ligne[4]}`);
    else o.ok(/^[–-]$/.test(norm(ligne[4])) || gleich(zahl(ligne[4]), 0), `${nom} · ${monat} : aucun Zuschlag (oracle) — la colonne écrit « – » (lu ${ligne[4]})`);
    // Colonne 0 — la puce « Abw. bez. » : la part du Brutto sans chantier.
    const abw = Number((ORAKEL.absenzenBezahlt[id] || {})[monat] || 0);
    const kopf = norm(ligne[0]).toLowerCase();
    if (abw > 0) o.ok(kopf.includes("abw. bez.") && kopf.includes(norm(eur(abw)).toLowerCase()), `${nom} · ${monat} : la puce « Abw. bez. ${eur(abw)} » est à l'écran (oracle absenzenBezahlt) — lu « ${ligne[0]} »`);
    else o.ok(!kopf.includes("abw. bez."), `${nom} · ${monat} : aucune absence payée (oracle) — pas de puce « Abw. bez. » (lu « ${ligne[0]} »)`);
    // Les Lohnarten NOMMÉES dans le détail déplié.
    if (zus > 0) {
      await detailAufklappen(page, nom);
      await o.attendre(600);
      const det = norm(await detailText(page, nom));
      o.mesure(`detail_${monat}_${id}`, det.slice(0, 400));
      for (const [art, betrag] of Object.entries(Z[id])) {
        const wort = art.split(" ")[0];
        o.ok(det.includes(wort), `${nom} · ${monat} : la Lohnart « ${wort} » est nommée dans le détail`);
        o.ok(det.includes(norm(eur(betrag))), `${nom} · ${monat} : « ${wort} » porte ${eur(betrag)} (oracle)`);
      }
    }
  }
}

export const probe = {
  nom: "vt10f-zuschlaege-absenzen-oracle",
  braucht: "sitzung",
  origine: "VT10F · orakel.json zuschlaege (790,80 €), absenzenBezahlt (1 267,20 €) — CONTRAT.md §3",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1800);
    await moisPruefen(page, o, "2026-09", /September 2026/);
    await moisPruefen(page, o, "2026-10", /Oktober 2026/);
  },
};
