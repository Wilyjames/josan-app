// ============================================================
//  Z1 · Q2 ligne 83 (13.12.2026, clé zwilling:q2_konzept_1213) — 5.G1 « la bande Zwilling en tête : état, PRÉVISION,
//  meilleure action ». La bande avait l'état et l'action ; la prévision manquait.
//  Rien n'est recalculé : le Vorausblick de la Lage (étape 6, vorausblickRechnen) DÉPOSE ici son dernier résultat, et la
//  bande de chaque écran en lit la part qui le concerne :
//   · Planung (plan, Bestätigung, Fahrgemeinschaft, Unterkunft) → la Abdeckung des 4 prochaines KW ;
//   · Abwesenheit (abwesenheiten, urlaubverw, antr) → la prévision des absences connues (Q2 6.P4) ;
//   · Nachweise (dokumente, stamm, schulungen, Führerschein) → les pièces qui expirent avant une Schicht planifiée ;
//   · Projekte (projekte, Statistik par Baustelle) → les LV-Budgets qui s'épuisent avant la fin (si le Vorausblick les a).
//  Écran de paie, ou écran sans prévision : rien. Profil qui n'atteint pas la Lage : rien (même droit que le Vorausblick).
//  Pas encore calculé sur cet appareil : la bande le DIT (« noch nicht berechnet ») ; source non lue : « nicht gemessen ».
//  Jamais de nom de personne, jamais de motif d'absence : des nombres et des KW.
// ============================================================
import { useEffect, useState } from "react";
import { q2An } from "./schalter.js"; import { planWochenFehlen } from "../../../lib/planUngelesen.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { verwaltungLesestand } from "../../verwaltung/leseFehlerUrteil.js"; import { nichtLesbar } from "../../../lib/nichtLesbar1223.js"; import { vorausblickSicht } from "../../../lib/fixProfileSicht1216.js";   // FIX-PROFILS G2 : dans la bande aussi (AUS : le même objet)
 import { chiffresEinsatzAn, prognoseAbdeckung, planAbdeckungLetzte, planAbdeckungAbonnieren } from "../../../lib/hotfixChiffresEinsatz1215.js";   // hotfix:chiffres_einsatz_1215 (AUS : rien)

// --- le dépôt : le dernier résultat du Vorausblick (ce navigateur) -------------------------------------------------
let LETZTER = null;
const HOERER = new Set();
export function vorausblickMelden(r, am = Date.now()) {
  LETZTER = r && typeof r === "object" && !r.fehler ? Object.freeze({ r: vorausblickSicht(r), am }) : null;
  for (const f of [...HOERER]) { try { f(); } catch { /* rien */ } }
}
export const vorausblickLetzter = () => LETZTER;
export function _vorausblickZuruecksetzen() { LETZTER = null; }
function abonnieren(f) { HOERER.add(f); return () => { HOERER.delete(f); }; } export const vorausAbonnieren = abonnieren;

// --- quelle part pour quel écran -----------------------------------------------------------------------------------
const ART = Object.freeze({
  plan: "abdeckung", unbest: "abdeckung", bestaetigungen: "abdeckung", fahrgemeinschaft: "abdeckung", unterkunft: "abdeckung",
  abwesenheiten: "abwesenheit", urlaubverw: "abwesenheit", antr: "abwesenheit",
  dokumente: "ablauf", stamm: "ablauf", schulungen: "ablauf", fzfuehrerschein: "ablauf",
  projekte: "lv", finanzen: "lv", rentab: "lv", kosten: "lv", statkosten: "lv", defizit: "lv",
});
export const prognoseArt = (view) => ART[view] || null;

const QUELLE = { abwesenheit: ["state:antraege"], ablauf: ["state:qualis", "state:verwaltung"], lv: ["state:projekte"] };
const NICHT_DA = { abwesenheit: "Prognose nicht gemessen — die Anträge sind nicht geladen.", ablauf: "Prognose nicht gemessen — die Nachweise sind nicht geladen.", lv: "Prognose nicht gemessen — die Projekte sind nicht geladen." };
const NG = "nicht_gemessen";
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** La phrase de prévision de la bande : { art, ton, text } ; null = pas de prévision ici.
 *  `letzter` : { r, am } (le dépôt) ou null. `ton` : gefahr | warn | ok | offen (pas calculé / pas mesuré). */
export function bandPrognose(view, letzter, { schutz = null, ansichten = null } = {}) {
  const art = prognoseArt(view);
  if (!art || schutz === "lohn") return null;
  if (Array.isArray(ansichten) && !ansichten.includes("lage")) return null;
  const offen = (text) => ({ art, ton: "offen", text });
  const pa = art === "abdeckung" && chiffresEinsatzAn() ? planAbdeckungLetzte() : null;   // hotfix:chiffres_einsatz_1215 : la carte du Wochenplan, plus récente, compte pour la bande du même écran
  if (pa && (!letzter || !letzter.r || !(letzter.am > pa.am))) letzter = { r: { ...((letzter && letzter.r) || {}), abdeckung: pa.a }, am: pa.am };
  if (art === "abdeckung" && (!letzter || !letzter.r) && verwaltungLesestand() === "laedt") return offen("Prognose wird geladen …");   // R24 (23.12.2026)
  if (!letzter || !letzter.r) return offen("Prognose noch nicht berechnet — sie entsteht im Vorausblick der Lage.");
  const r = letzter.r;
  if (art !== "lv" && planWochenFehlen([])) return offen("Prognose nicht gemessen — der Wochenplan ist nicht geladen.");   // MA-3 23.12 : aus einem leeren Plan folgt kein « kein Bedarf »
  if (QUELLE[art] && leseFehlerFuer(QUELLE[art])) return offen(NICHT_DA[art]);
  if (art === "abdeckung") {
    const a = r.abdeckung;
    if (nichtLesbar(a)) return offen(`Prognose ${nichtLesbar(a).kurz}`);   // R13 (23.12.2026)
    if (!a || a.stand === NG) return offen("Prognose nicht gemessen — der Wochenplan ist nicht geladen.");
    const luecke = (a.wochen || []).filter((w) => w.defizit > 0);
    const teil = a.stand === "teilweise" ? " (teilweise gemessen)" : "";
    const ch = chiffresEinsatzAn() ? prognoseAbdeckung(a, { teil }) : null;   // hotfix:chiffres_einsatz_1215 : comptée comme la carte, avec l'unité (AUS : la phrase d'aujourd'hui)
    if (ch) return { art, ...ch };
    if (luecke.length) {
      const w = luecke[0];
      const f = (w.funktionen || []).slice(0, 2).map((x) => x.funktion).filter(Boolean);
      return { art, ton: "gefahr", text: `Prognose: KW ${w.kw} fehlen ${w.defizit}${f.length ? ` (${f.join(", ")})` : ""}${luecke.length > 1 ? ` · ${zahl(luecke.length, "Woche", "Wochen")} mit Lücke` : ""}${teil}` };
    }
    if (!(a.wochen || []).length) return { art, ton: "ok", text: `Prognose: kein Bedarf in den nächsten 4 Wochen geplant${teil}` };
    return { art, ton: a.stand === "teilweise" ? "warn" : "ok", text: `Prognose: die nächsten 4 Wochen sind gedeckt${teil}` };
  }
  if (art === "abwesenheit") {
    const p = r.abwesenheit;
    if (!p) return null;
    if (p.stand !== "gemessen") return offen("Prognose nicht gemessen — die Anträge sind nicht geladen.");
    const wochen = Array.isArray(p.wochen) ? p.wochen : [];
    const betroffen = wochen.filter((w) => w.schichten);
    if (betroffen.length) {
      const w = betroffen[0];
      return { art, ton: "gefahr", text: `Prognose: KW ${w.kw} — ${w.sicher.personen} abwesend, ${zahl(w.schichten, "Schicht", "Schichten")} betroffen` };
    }
    const beantragt = wochen.reduce((n, w) => n + ((w.moeglich && w.moeglich.personen) || 0), 0);
    if (beantragt) return { art, ton: "warn", text: `Prognose: ${beantragt} beantragt in den nächsten 4 Wochen, keine Schicht betroffen${p.planGelesen ? "" : " (Plan nicht geladen)"}` };
    return { art, ton: "ok", text: `Prognose: keine bekannte Abwesenheit trifft eine Schicht${p.planGelesen ? "" : " (Plan nicht geladen)"}` };
  }
  if (art === "ablauf") {
    const a = r.ablauf;
    if (!a || a.stand === NG) return offen("Prognose nicht gemessen — Dokumente oder Plan nicht geladen.");
    const t = Array.isArray(a.treffer) ? a.treffer : [];
    if (!t.length) return { art, ton: "ok", text: "Prognose: kein Nachweis läuft vor einem geplanten Einsatz ab" };
    const schichten = t.reduce((n, x) => n + (Number(x.schichten) || 0), 0);
    const erste = t[0] && /^\d{4}-(\d{2})-(\d{2})/.exec(String(t[0].ersteTag || ""));
    return { art, ton: t.some((x) => x.sperrt) ? "gefahr" : "warn", text: `Prognose: ${zahl(t.length, "Nachweis läuft", "Nachweise laufen")} vor ${zahl(schichten, "geplanten Schicht", "geplanten Schichten")} ab${erste ? ` · ab ${erste[2]}.${erste[1]}.` : ""}` };
  }
  // lv
  const lv = r.lv;
  if (!lv) return null;   // le Vorausblick ne lit pas les LV sur cet appareil (clé des sens éteinte) : rien n'est affirmé
  if (lv.stand === NG) return offen("Prognose nicht gemessen — die Projekte sind nicht geladen.");
  const n = Array.isArray(lv.alarme) ? lv.alarme.length : 0;
  return n ? { art, ton: "warn", text: `Prognose: ${zahl(n, "LV-Budget läuft", "LV-Budgets laufen")} vor Projektende aus` }
    : { art, ton: "ok", text: "Prognose: kein LV-Budget läuft vor Projektende aus" };
}

/** Le crochet de la bande : clé AUS ou bande éteinte → null, rien n'est lu. */
export function useBandPrognose(ein, view, { schutz = null, ansichten = null } = {}) {
  const [, neu] = useState(0);
  useEffect(() => abonnieren(() => neu((n) => n + 1)), []); useEffect(() => planAbdeckungAbonnieren(() => neu((n) => n + 1)), []);   // hotfix:chiffres_einsatz_1215 : le dépôt de la carte (AUS : jamais rempli)
  if (!ein || !q2An()) return null;
  return bandPrognose(view, LETZTER, { schutz, ansichten });
}
