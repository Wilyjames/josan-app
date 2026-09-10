// ============================================================
//  VT2609 · LOHN-MONAT CONTRE L'ORACLE — l'argent du monde, au centime, à l'écran.
//
//  Copie généralisée de vt10f-lohn-monat-oracle pour le second monde (15
//  Mitarbeiter m01…m15, même fenêtre 2026-09/2026-10). L'oracle
//  (src/__tests__/vt2609/welt/orakel.json) a été DÉRIVÉ des moteurs par les
//  bancs à blanc, jamais posé : Brutto, Abzüge et Auszahlung de chaque
//  Mitarbeiter pour chaque mois de la période. Cette sonde relit le
//  Lohn-Monat sous la session du couloir et compare, ligne par ligne, ce que
//  l'écran imprime à ce que l'oracle dit. Elle ne sème rien et n'écrit rien.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

const ORAKEL = JSON.parse(readFileSync(fileURLToPath(new URL("../../../../src/__tests__/vt2609/welt/orakel.json", import.meta.url)), "utf8"));
const DATENSATZ = JSON.parse(readFileSync(fileURLToPath(new URL("../../../../src/__tests__/vt2609/welt/datensatz.json", import.meta.url)), "utf8"));
const NAME = Object.fromEntries((DATENSATZ.mitarbeiter || []).map((m) => [m.id, m.name]));
const MA_IDS = (DATENSATZ.mitarbeiter || []).map((m) => m.id);
const MONATE = ORAKEL.periode.monate; // ["2026-09", "2026-10"] — jamais recopiés en dur.
// L'écran écrit « 2915,20 € » (sans séparateur de milliers) et « −25,00 € » (signe moins typographique).
const eur = (n) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", useGrouping: false }).format(Number(n));
const norm = (t) => String(t || "").replace(/[\s  ]+/g, " ").trim();
const sansSigne = (t) => norm(t).replace(/^[−-]\s*/, "");
/** « 2026-09 » → « September 2026 » — le libellé que la barre des mois affiche. */
const moisLabel = (cle) => {
  const [jj, mm] = cle.split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date(Date.UTC(jj, mm - 1, 1)));
};
/** DEUX portes différentes sur la même Lohnart 2000 (décision S52) : le
 *  Vorschuss (accordé après le 15, retenu le mois suivant) et la
 *  Belegdifferenz du Kraftstoff, chacun avec SON propre mois de retenue
 *  (`monat_vorschuss` / `monat_kraftstoff`) — contrairement à VT10F où
 *  `abzuege[id]` ne portait qu'un seul motif et un seul `monat`. */
const abzugFuerMonat = (id, monat) => {
  const a = ORAKEL.abzuege[id];
  if (!a) return 0;
  let somme = 0;
  if (typeof a.vorschuss === "number" && a.monat_vorschuss === monat) somme += a.vorschuss;
  if (typeof a.kraftstoff === "number" && a.monat_kraftstoff === monat) somme += a.kraftstoff;
  return somme;
};

const lieLmRow = (page, nomMuster) => page.evaluate((nomMuster) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const tr = [...s.querySelectorAll("tr.lm-row")].find((r) => ((r.querySelector("td") || {}).innerText || "").includes(nomMuster));
  if (!tr) return null;
  return [...tr.querySelectorAll("td")].map((td) => td.innerText.trim());
}, nomMuster);

async function moisPruefen(page, o, monat, label) {
  const auf = await monatSuchenNachLabel(page, o, label);
  o.mesure(`monat_${monat}`, auf);
  o.ok(auf.trouve, auf.trouve ? `la barre des mois s'ouvre sur ${label.source}` : monatFehlschlagSatz(label.source, auf));
  if (!auf.trouve) return;
  for (const id of MA_IDS) {
    const nom = NAME[id]; if (!nom) continue;
    const ligne = await lieLmRow(page, nom);
    o.mesure(`ligne_${monat}_${id}`, ligne);
    const brutto = eur(ORAKEL.bruttoJeMitarbeiter[id][monat]);
    const aus = eur(ORAKEL.auszahlung[id][monat]);
    o.ok(Array.isArray(ligne) && ligne.length >= 8, `${nom} · ${monat} : la ligne du Lohn-Monat porte ses colonnes (lu ${ligne ? ligne.length : "aucune ligne"})`);
    if (!Array.isArray(ligne)) continue;
    o.ok(norm(ligne[5]) === norm(brutto), `${nom} · ${monat} : Brutto = ${brutto} (oracle) — lu ${ligne[5]}`);
    o.ok(norm(ligne[7]) === norm(aus), `${nom} · ${monat} : Auszahlung = ${aus} (oracle) — lu ${ligne[7]}`);
    const abz = abzugFuerMonat(id, monat);
    if (abz) o.ok(sansSigne(ligne[6]) === norm(eur(abz)), `${nom} · ${monat} : Abzüge = ${eur(abz)} (oracle) — lu ${ligne[6]}`);
  }
}

export const probe = {
  nom: "vt2609-lohn-monat-oracle",
  braucht: "sitzung",
  origine: "VT2609 · orakel.json (bruttoJeMitarbeiter, abzuege, auszahlung) — cahier §2/§3 module Lohn",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1800);
    for (const monat of MONATE) await moisPruefen(page, o, monat, new RegExp(moisLabel(monat)));
  },
};
