// ============================================================
//  VT2609 · LES ZUSCHLÄGE ET LES ABSENCES PAYÉES CONTRE L'ORACLE — ce que le
//  Lohn-Monat écrit dans la colonne « Zuschläge » et dans la puce « Abw. bez. ».
//
//  Copie généralisée de vt10f-zuschlaege-absenzen-oracle pour les QUINZE
//  Mitarbeiter du monde. L'oracle porte, par mois, les Lohnarten de
//  majoration de chaque homme (`zuschlaege`, 18 393,90 € en tout — deux
//  dimanches, trois nuits, le Feiertag du 03.10) et la part du Brutto qui
//  n'a AUCUN chantier (`absenzenBezahlt`, 16 848 € en tout). La sonde relit,
//  pour CHAQUE Mitarbeiter et chaque mois de la période, la colonne
//  Zuschläge (« – » quand il n'y en a pas) et la puce « Abw. bez. » de la
//  colonne du nom (absente quand la part vaut 0). Puis elle déplie les lignes
//  qui portent un Zuschlag et vérifie que la Lohnart y est NOMMÉE avec son
//  montant. Lecture seule. (Les montants se comparent NORMALISÉS : `eur()`
//  écrit une espace insécable avant le €, l'écran relu par `norm` une espace.)
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { ORAKEL, NAME, MA_IDS, eur, norm, zahl, gleich, anfang } from "./_vt2609-gemeinsam.mjs";

/** « 2026-09 » → « September 2026 » — le libellé que la barre des mois affiche. */
const moisLabel = (cle) => {
  const [jj, mm] = cle.split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date(Date.UTC(jj, mm - 1, 1)));
};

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
  for (const id of MA_IDS) {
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
        // AUDIT 8, 08.10.2026 : le détail déplié écrit la majoration PAR
        // EINSATZ (LohnBereich.jsx l.1226 : `${nom} ${eur(z.eur)}` sur chaque
        // ligne lm-det), jamais le total du mois que l'oracle porte. Un homme
        // qui a deux Einsätze majorés dans le mois montre deux montants dont
        // aucun n'égale le total. La lecture additionne donc les montants que
        // le détail écrit derrière ce nom de Lohnart ; le chiffre attendu ne
        // change pas.
        const esc = wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const lus = [...det.matchAll(new RegExp(`${esc} (\\d+(?:\\.\\d{3})*,\\d{2}) ?€`, "g"))]
          .map((m) => Number(m[1].replace(/\./g, "").replace(",", ".")));
        const summeLu = Math.round(lus.reduce((s, v) => s + v, 0) * 100) / 100;
        o.mesure(`detail_${monat}_${id}_${wort}`, { lus, summeLu, oracle: betrag });
        o.ok(det.includes(norm(eur(betrag))) || gleich(summeLu, Number(betrag)),
          `${nom} · ${monat} : « ${wort} » porte ${eur(betrag)} (oracle), lu ${lus.length} montant(s), somme ${summeLu}`);
      }
    }
  }
}

export const probe = {
  nom: "vt2609-zuschlaege-absenzen-oracle",
  braucht: "sitzung",
  origine: "VT2609 · orakel.json zuschlaege (18 393,90 €), absenzenBezahlt (16 848 €) — cahier §3",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1800);
    for (const monat of ORAKEL.periode.monate) await moisPruefen(page, o, monat, new RegExp(moisLabel(monat)));
  },
};
