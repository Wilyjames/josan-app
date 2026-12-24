// ============================================================
//  MA-1 · 23.12.2026 (ordre du Chef, 22:43 : « Pour le concept doit être complet, même sur la paye ») — LE LOHN DU MITARBEITER dans
//  « Alles, was über dich läuft » : pour le mois passé et le mois en cours, où en sont SES heures, si le mois est abgeschlossen, si SON
//  Abrechnung est là, et qui est dran. PUR : rien n'est lu ni écrit ici, aucune heure ni aucun montant calculé.
//  · Les états sont ceux de l'écran Stunden (maDesign2/stunden) ; l'Abrechnung vient de meine_lohnabrechnungen(), le mois de sperrStand().
//  · Le montant se lit dans le PDF, le seul endroit où son app le montre ; ses Abzüge restent dans leurs propres lignes.
//  · Aucune date promise : la maison n'en a pas dans l'app. Pas lu ≠ pas là.
// ============================================================
import { monthLabel } from "../../lib/dates.js";
import { istStand, istAbgelehnt } from "../maDesign2/stunden/gemeldet.js";
import { istGeprueft } from "../zeitbefund/maRecht.js";
import { geprueftNichtFrei } from "../zeitbefund/maLohnSicht.js";

const txt = (v) => String(v == null ? "" : v).trim(), L = (v) => (Array.isArray(v) ? v : []);
export const PROFIL_LOHN = "mitarbeiter-lohnabrechnung";
/** Une case de state:ist → « fehlt », « abgelehnt », « pruef » ou « erfasst » (la même question que Stunden.jsx wirdGeprueft). */
export function istLage(roh) {
  if (!roh || typeof roh !== "object") return "fehlt";
  if (istAbgelehnt(roh)) return "abgelehnt";
  if (((roh.meldung || (istStand(roh) === "offen" && roh.von && roh.bis)) && !istGeprueft(roh)) || geprueftNichtFrei(roh)) return "pruef";
  return "erfasst";
}
/** Ses Schichten passées d'un mois, comptées par état. `tage` : [{ datum, ist, konstatOffen }] ; konstatOffen : la paie la retient (lib/lohn.js), le plan n'y compte pas. */
export function monatZaehlen(tage, monat, heute) {
  const z = { alle: 0, fehlt: 0, abgelehnt: 0, pruef: 0, erfasst: 0, haelt: 0 };
  for (const t of L(tage)) if (t && txt(t.datum).slice(0, 7) === monat && txt(t.datum) < heute) { z.alle += 1; z[istLage(t.ist)] += 1; if (t.konstatOffen === true) z.haelt += 1; }
  return z;
}
export const vormonat = (heute) => { const j = +heute.slice(0, 4), m = +heute.slice(5, 7); return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`; };
const satz = (z) => [`${z.alle} ${z.alle === 1 ? "Schicht" : "Schichten"}`, z.erfasst ? `${z.erfasst} erfasst` : "", z.pruef ? `${z.pruef} in Prüfung` : "", z.abgelehnt ? `${z.abgelehnt} abgelehnt` : "", z.fehlt ? `${z.fehlt} ohne Ist-Zeit` : ""].filter(Boolean).join(", ");
const KOMMT = "Sobald sie da ist, steht sie in deinem Profil.";

/**
 * @param d  { tage: [{ datum, ist }] | null, abrechnungen: [{ monat, fileId, ts }] | null, stand: { "AAAA-MM": "zu" | "offen" | "unbekannt" } }
 * @returns les fils (kette.js `faden`), au plus trois : Abrechnung la plus récente ou manquante, le mois passé, le mois en cours
 */
export function lohnFaeden(d, { heute }) {
  const out = [], jetzt = heute.slice(0, 7), vor = vormonat(heute), stand = (d && d.stand) || {}, tage = d && Array.isArray(d.tage) ? d.tage : null, ab = d && Array.isArray(d.abrechnungen) ? d.abrechnungen : null;
  const zumProfil = { text: "Lohnabrechnung ansehen", ziel: { tab: "heute", profil: PROFIL_LOHN } }, zuStunden = { text: "Stunden ansehen", ziel: { tab: "stunden" } };
  const neu = (f) => out.push({ bereich: "lohn", detail: "", ton: "blau", am: null, wer: null, seit: null, grund: null, geste: null, ...f });
  if (!ab) neu({ id: "lohn:ungelesen", titel: "Lohnabrechnungen", zustand: "nicht gelesen", ton: "grau", grund: "Ob eine da ist, lässt sich gerade nicht sagen.", geste: { ...zumProfil, text: "Im Profil nachsehen" } });
  const letzte = L(ab).filter((x) => x && txt(x.monat)).sort((a, b) => txt(b.monat).localeCompare(txt(a.monat)))[0] || null;
  if (letzte) neu(letzte.fileId ? { id: `lohn:da:${letzte.monat}`, titel: `Lohnabrechnung ${monthLabel(letzte.monat)}`, zustand: "ist da", ton: "gruen", seit: letzte.ts, geste: zumProfil }
    : { id: `lohn:da:${letzte.monat}`, titel: `Lohnabrechnung ${monthLabel(letzte.monat)}`, zustand: "Datei nicht mehr vorhanden", ton: "orange", grund: "Frag die Lohnbuchhaltung im Team.", geste: { ...zumProfil, text: "Im Profil nachsehen" } });
  for (const m of [vor, jetzt]) {
    const z = tage ? monatZaehlen(tage, m, heute) : null, hier = L(ab).some((x) => x && txt(x.monat) === m), monat = monthLabel(m);
    if (!z) { if (m === jetzt) neu({ id: "lohn:stunden-ungelesen", titel: "Deine Stunden", zustand: "nicht gelesen", ton: "grau", geste: zuStunden }); continue; }
    if (hier || !z.alle) continue;   // l'Abrechnung dit tout ; sans Schicht passée, rien à attendre
    const s = stand[m] || "unbekannt", f = { id: `lohn:monat:${m}`, titel: `Stunden ${monat}`, detail: satz(z), geste: zuStunden }, deins = z.fehlt + z.abgelehnt;
    if (s === "zu") neu(ab ? { ...f, titel: `Lohnabrechnung ${monat}`, zustand: "Monat abgeschlossen, Abrechnung noch nicht da", am: "buero", wer: "Lohnbuchhaltung", grund: KOMMT }
      : { ...f, zustand: "Monat abgeschlossen" });   // Abrechnungen pas lues : elle est peut-être là, on n'en dit rien ici
    else if (deins) neu({ ...f, zustand: !z.fehlt ? (deins === 1 ? "eine Ist-Zeit abgelehnt" : `${deins} Ist-Zeiten abgelehnt`) : deins === 1 ? "eine Ist-Zeit fehlt" : `${deins} Ist-Zeiten fehlen`, ton: "orange", am: "ma", wer: "Du", grund: `${z.haelt ? "Eine Schicht ohne gültige Ist-Zeit zählt erst, wenn das Büro sie geprüft hat." : "Bis du sie einträgst, zählt der Plan."} Ist der Monat abgeschlossen, kannst du sie nicht mehr eintragen.` });
    else if (z.pruef) neu({ ...f, zustand: "wird geprüft", am: "buero", wer: "Büro", grund: z.haelt ? "Eine Schicht zählt erst, wenn das Büro sie geprüft hat." : "Bis zur Prüfung zählt der Plan." });
    else if (m === jetzt) neu({ ...f, zustand: "vollständig bis gestern", ton: "gruen" });
    else if (s === "offen") neu({ ...f, zustand: "Monat noch nicht abgeschlossen", am: "buero", wer: "Lohnbuchhaltung", grund: `Danach kommt deine Abrechnung. ${KOMMT}` });
    else neu({ ...f, zustand: "Abschluss nicht gelesen", ton: "grau" });
  }
  return out;
}
