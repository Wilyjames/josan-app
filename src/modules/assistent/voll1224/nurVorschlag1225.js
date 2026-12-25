// ============================================================
//  PLANUNG UND LOHN SIND IMMER EIN VORSCHLAG (Chef, 25.12.2026) — Schlüssel `planung:nur_einsatzleitung_1225`, derselbe wie auf dem Server ; aus : wie gestern.
//  Personal, Fahrzeug, Bett, Fahrt, Material im Plan : nur die Einsatzleitung (und der Administrator) entscheidet. Jede Karte wartet auf ihren
//  eigenen Druck : ein « Ja » im selben Satz, ein Knopf davor oder ein « Ja zu allen » führt sie nicht aus. Lohn : ebenso ; wer dort « Ja » sagt, bleibt gleich.
//  Gelesen wird die TÜR des Schritts, nicht der Satz. Was der Mitarbeiter für sich selbst tut (ma…), Nachrichten und Erinnerungen gehören nicht dazu. PUR.
// ============================================================
import { darfPlanen, planungNurAn as nurVorschlagAn, tuerArt } from "../../../lib/planungNurEl1225.js"; import { alleLoesungen } from "../../../lib/zwilling/loesen/register.js"; import { antwortBauen } from "./rechnen.js";
import { ohneEndpunkt } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";

/** Diese Karten nennt schon ihr Name, bevor etwas gelesen ist (ein Profil ohne das Recht liest nichts). */
const PLAN_ID = /^(?:fahrt|fahrtunterkunft|fahrzeug|plan-senden|plan-fremd|ziel|pl_\w+|po_(?:dazu|ein|ersatz|frei|funktion|person_tag|person_zeit|posten|posten_weg|storno|tag|versatz|wieder|zeit|zurueck)|fz_(?:ab|tausch|tausch_zwei|statt|fahrt|frei)|fg_(?:woche|tag)|uk_(?:buchen|bett|bett_tausch|umzug|verlaengern|auszug|einzug|storno|storno_haus))$/u;

/** « planung », « lohn », « nebenan » (ausgeben, mieten : das Fach sagt Ja) oder null : die strengere Sache zuerst. */
export function vorschlagArt(befehl) {
  const l = ((befehl && befehl.auftrag && befehl.auftrag.schritte) || []).map((s) => tuerArt(s && s.porte));
  return l.includes("planung") ? "planung" : l.includes("lohn") ? "lohn" : l.includes("nebenan") ? "nebenan" : null;
}
export { darfPlanen, nurVorschlagAn };

/** Diese Karte wartet auf ihren eigenen Druck. */
export const nurMitDruck = (befehl) => nurVorschlagAn() && !!vorschlagArt(befehl);
/** « Mach das » nach einer Antwort : ein Knopf des Zwillings, der plant oder den Lohn berührt, wird selbst gedrückt. */
export const knopfWartet = (id) => { if (!nurVorschlagAn()) return false; try { const l = alleLoesungen().find((x) => x.id === id); return !!l && !!tuerArt(l.porte); } catch { return false; } };
/** Ein Profil, das nicht plant, vor einer Planungskarte. Ohne Profil (Mitarbeiter) entscheidet der Server. */
export const planVerboten = (befehl, kontext) => { const d = (kontext && kontext.drole) || null; return nurVorschlagAn() && !!d && !darfPlanen(d) && (vorschlagArt(befehl) === "planung" || (!!befehl && !!befehl.buero && PLAN_ID.test(befehl.buero.id))); };   // auch eine Karte, der noch etwas fehlt
export const NUR_EL = Object.freeze({ code: "nur_einsatzleitung", text: "Das entscheidet die Einsatzleitung. Es ist nichts passiert." });

/** « Das entscheidet die Einsatzleitung », mit dem Vorschlag als fertiger Aufgabe. Das Qualitätsmanagement weist keine Aufgaben zu : es fragt. */
export function anEinsatzleitung({ satz, zeilen = [], kontext, jetzt = new Date() }) {
  const was = ohneEndpunkt(satz).replace(/:\s/gu, ", "), qm = kontext && kontext.drole === "qm", z = (zeilen || []).filter((x) => Array.isArray(x) && x[0] && x[1]).slice(0, 4).map((x) => `${x[0]}: ${x[1]}`);
  return antwortBauen("Das entscheidet die Einsatzleitung", { mehr: [z.length ? `Dein Vorschlag: ${z.join(", ")}` : null, "Es ist nichts passiert. Soll ich deinen Vorschlag weitergeben?"],
    chips: was ? [{ text: qm ? "Einsatzleitung fragen" : "Aufgabe an Einsatzleitung", frage: qm ? `Frag die Einsatzleitung: Könnt ihr das bitte entscheiden? ${was}` : `Weise der Einsatzleitung eine Aufgabe zu: Bitte entscheiden, ${was}, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2))}` }] : [] });
}
/** Vor dem Lesen : die Planungskarte eines fremden Profils nennt gleich die Einsatzleitung (sonst null, wie gestern). */
export const fremdePlanung = (id, o) => (nurVorschlagAn() && PLAN_ID.test(id) && o.kontext && o.kontext.drole && !darfPlanen(o.kontext.drole) ? anEinsatzleitung(o) : null);
/** Die gelesene Karte, oder an ihrer Stelle die Antwort. Dieselbe Karte (dasselbe Objekt), wenn nichts dagegen spricht. */
export function nurAlsVorschlag(befehl, { satz, kontext, jetzt } = {}) {
  if (!befehl || befehl.antwort || !planVerboten(befehl, kontext)) return befehl;
  return { ...befehl, blockiert: true, antwort: anEinsatzleitung({ satz: (befehl.buero && befehl.buero.satz) || satz, zeilen: (befehl.entwurf && befehl.entwurf.zeilen) || [], kontext, jetzt }) };
}
/** « Ja zu allen » : was allein laufen darf, und was seinen eigenen Druck braucht. */
export function jaAufteilen(liste) { const warten = (liste || []).filter((x) => nurMitDruck(x && x.befehl)); return { los: (liste || []).filter((x) => !warten.includes(x)), warten }; }
/** Die Karte sagt, warum sie noch steht. */
export const EINZELN = Object.freeze({ art: "einzeln", stand: "offen", text: "Planung und Lohn bestätigst du einzeln. Tipp bitte auf „Ja“ auf dieser Karte." });
export const mitEinzeln = (b) => ((b.pruefungen || []).some((p) => p && p.art === EINZELN.art) ? b : { ...b, pruefungen: [EINZELN, ...(b.pruefungen || [])] });
