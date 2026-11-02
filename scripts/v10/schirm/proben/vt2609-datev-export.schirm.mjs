// ============================================================
//  VT2609 · L'EXPORT DATEV DU MONDE — la porte de sortie de chaque mois de la
//  période.
//
//  Copie généralisée de vt10f-datev-export. Le monde VT2609 a les deux mêmes
//  mois de paie que VT10F (2026-09, 2026-10, `orakel.json periode.monate`)
//  que l'oracle chiffre au centime, mais pour QUINZE Mitarbeiter. La sonde se
//  pose sur chacun, vérifie que le bouton « DATEV » du Lohn-Monat est offert
//  (le mois a des données, il n'est pas « nur lesen »), le clique et lit le
//  toast : « DATEV-Export erstellt », jamais une erreur. Le contenu du
//  fichier reste hors du canal de mesure (doctrine n°275/276, comme TEST 53) :
//  seul le Brutto total affiché par la ligne Summe est comparé à l'oracle.
//  Aucune clôture n'est actionnée.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { ORAKEL, MA_IDS, eur, norm, anfang } from "./_vt2609-gemeinsam.mjs";
import { freigabeFrageBeantworten } from "./_lohn-freigabe-frage.mjs";

const SEKTION = "LOHN-MONAT — AUTOMATISCH";
/** « 2026-09 » → « September 2026 » — le libellé que la barre des mois affiche. */
const moisLabel = (cle) => {
  const [jj, mm] = cle.split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date(Date.UTC(jj, mm - 1, 1)));
};

const datevKnopf = (page) => page.evaluate((titel) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => new RegExp(titel).test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { section: false };
  const b = [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
  if (!b) return { section: true, knopf: false };
  return { section: true, knopf: true, disabled: !!b.disabled, title: b.title || "" };
}, SEKTION);
const datevKlicken = (page) => page.evaluate((titel) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => new RegExp(titel).test((x.querySelector(".sec-t") || {}).innerText || ""));
  const b = s && [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, SEKTION);
// Les toasts s'empilent : le dernier du DOM est celui du clic qui vient d'avoir lieu.
const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});
const summeZeile = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const tr = s && s.querySelector("tr.st-sum");
  return tr ? [...tr.querySelectorAll("td,th")].map((c) => c.innerText.trim()) : null;
});

async function monatExportieren(page, o, monat, label) {
  const auf = await monatSuchenNachLabel(page, o, label);
  o.mesure(`monat_${monat}`, auf);
  o.ok(auf.trouve, auf.trouve ? `la barre des mois s'ouvre sur ${label.source}` : monatFehlschlagSatz(label.source, auf));
  if (!auf.trouve) return;
  await o.attendre(800);
  // Le Brutto total du mois, tel que l'oracle le somme — ce que DATEV emporte.
  const brutto = Object.entries(ORAKEL.bruttoJeMitarbeiter).filter(([k]) => MA_IDS.includes(k)).reduce((s, [, m]) => s + Number(m[monat] || 0), 0);
  const sum = await summeZeile(page);
  o.mesure(`summe_${monat}`, sum);
  o.ok(Array.isArray(sum) && norm(sum.join(" ")).includes(norm(eur(brutto))), `${monat} : la ligne Summe porte le Brutto total ${eur(brutto)} (oracle) — lu ${sum ? sum.join(" | ") : "aucune ligne Summe"}`);
  const k = await datevKnopf(page);
  o.mesure(`knopf_${monat}`, k);
  o.ok(k.section && k.knopf && !k.disabled, `${monat} : le bouton DATEV du Lohn-Monat est offert et actif (lu ${JSON.stringify(k)})`);
  if (!(k.section && k.knopf && !k.disabled)) return;
  const geklickt = await datevKlicken(page);
  await o.attendre(900);
  // Les lignes VT2609 ne sont pas « freigegeben » : la porte pose sa question
  // (« Zeilen ohne Lohn-Freigabe bleiben draußen ») et attend « Datei jetzt
  // erstellen ». La sonde répond oui — c'est l'export, pas la clôture.
  const frage = await freigabeFrageBeantworten(page, 0);
  o.mesure(`frage_${monat}`, frage);
  if (frage.gestellt) o.ok(/ohne Lohn-Freigabe/.test(frage.texte), `${monat} : la porte a demandé « Zeilen ohne Lohn-Freigabe bleiben draußen » avant d'exporter — lu ${JSON.stringify(frage.texte)}`);
  await o.attendre(1200);
  const toast = await liesToast(page);
  o.mesure(`toast_${monat}`, toast);
  o.ok(geklickt && !!toast && /DATEV-Export erstellt/.test(toast.texte) && !/err/.test(toast.type),
    `${monat} : l'export DATEV se déclenche et le toast dit « DATEV-Export erstellt » sans erreur — lu ${JSON.stringify(toast)}`);
  await o.attendre(2800);
}

export const probe = {
  nom: "vt2609-datev-export",
  braucht: "sitzung",
  origine: "VT2609 · orakel.json bruttoJeMitarbeiter (2026-09, 2026-10) · TEST 53 (porte DATEV du Lohn-Monat) — cahier §3",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1800);
    for (const monat of ORAKEL.periode.monate) await monatExportieren(page, o, monat, new RegExp(moisLabel(monat)));
  },
};
