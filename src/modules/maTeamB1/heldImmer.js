// 09.11.2026 · FIX-TEAM · ORDRE DE PROPRIETAIRE (A 00:17Z / 00:31Z) : la carte verte du haut de Team est TOUJOURS là —
// « c'est ce qui rendait Team beau ». Sans Einsatz aujourd'hui : « Heute kein Einsatz », le prochain Einsatz s'il y en a un,
// et le Chat de la Disposition. Son pied dit toujours où il en est : offene Punkte, sinon Anträge en attente, sinon rien d'ouvert.
// Pur : aucune lecture, aucune écriture.
import { traegtLn } from "../ln/logic.js";
import { schichtFindetStatt } from "../antraege/logic.js"; import { lesbarAn } from "../../lib/lesbarErledigt1215.js";

const tag0 = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

/** Le prochain Schicht APRÈS aujourd'hui (qui a lieu), ou null. */
export function naechsteSchicht(schichten = [], heute = new Date()) {
  const morgen = tag0(heute).getTime() + 86400000;
  return (schichten || []).filter((s) => s && s.datum && schichtFindetStatt(s) && tag0(s.datum).getTime() >= morgen)
    .sort((a, b) => new Date(a.datum) - new Date(b.datum))[0] || null;
}

/** La carte sans Einsatz aujourd'hui. */
export function heldOhneEinsatz(naechste, heute = new Date()) {
  const wann = naechste ? new Date(naechste.datum).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }) : "";
  return { keinEinsatz: true, konvId: null, zeit: "", titel: "Heute kein Einsatz",
    datum: heute.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" }),
    ort: naechste ? `Nächster Einsatz: ${wann}${naechste.uhrzeit ? " · " + naechste.uhrzeit : ""} · ${naechste.baustelle || ""}`.replace(/ · $/, "") : "Kein Einsatz geplant" };
}

/** MA-1 (23.12) : le plan n'a pas été lu → jamais « Heute kein Einsatz » ; le dernier plan connu s'il y en a un. */
export const heldPlanFehlt = (letzter = "") => ({ planFehlt: true, titel: "Plan nicht geladen", ort: letzter || "Du kannst trotzdem eine Schicht haben. Frag die Disposition." });

/** 26.12 (ZWILLING-SMART-4) : la Baustelle où l'on est Sakra AUJOURD'HUI, ou null. Le Sakra-Kanal disait « Du bist Sakra auf Heute kein Einsatz ». */
export const sakraHeuteAuf = (held) => (held && !held.keinEinsatz && !held.planFehlt && traegtLn(held.ort) && held.titel) || null;

/** Le pied de la carte, toujours présent : { zahl, text, warn }. */
export function heldFuss({ offen = 0, ueberfaellig = 0, antraegeOffen = 0, unbekannt = null } = {}) {
  if (offen > 0) return { zahl: offen, text: "offene Punkte", ueberfaellig };
  if (unbekannt) return { zahl: 0, text: unbekannt === "fehler" ? "Offene Punkte nicht geladen" : "Offene Punkte werden geladen …", ueberfaellig: 0 };   // rev-mateam : jamais « Keine » sans savoir
  if (antraegeOffen > 0) return { zahl: antraegeOffen, text: antraegeOffen === 1 ? "Antrag wartet auf Antwort" : "Anträge warten auf Antwort", ueberfaellig: 0 };
  return { zahl: 0, text: "Keine offenen Punkte", ueberfaellig: 0 };
}

// FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 6) : au bureau le volet droit ne reste pas vide — il ouvre UNE fois,
// à l'arrivée, le fil du chantier du jour ; sans Einsatz, il garde l'accueil (qui reprend la carte : jour + prochain Einsatz).
// A 01:04Z (décision) : sans Einsatz, le fil Disposition s'ouvre d'office (la carte y mène déjà) ; l'accueil ne reste que
// si le MA n'a AUCUN fil (ni message ni non-lu).
/** Le fil à ouvrir d'office au bureau, ou null (téléphone, pas de héros, aucun fil, ligne pas encore lue). */
export function standardFaden(held, breit, zeilen = []) {
  if (!breit || !held) return null;
  if (held.keinEinsatz) return (zeilen || []).some((x) => x && !x.archiviert && !x.leer) ? { art: "dispo" } : null;
  if (!held.konvId) return null;
  const z = (zeilen || []).find((x) => x && x.art === "bau" && x.konvId === held.konvId);
  return z ? { art: "bau", konvId: held.konvId, titel: z.titel } : null;
}

// mod-mateam 4 : la carte verte dit le MÊME chiffre que la pilule « Für dich » (Anforderungen + Tausch an mich + TS-1) et le suit
// après chaque réponse. Tant que Für dich n'est pas lu (chargement, échec, Nur-Ansicht : daten null), la carte garde sa lecture.
// rev-mateam : la carte n'a plus de lecture à elle (une seule lecture team_fuer_dich_lesen, celle de Für dich) — pendant la lecture
// ou après un échec sans rien de lu, elle le DIT (`unbekannt`) au lieu de « Keine offenen Punkte » ; un échec partiel montre ce qui est lu.
export function heldMitFuerDich(held, daten) {
  if (!held || !daten) return held && lesbarAn() ? { ...held, offen: 0, ueberfaellig: 0, unbekannt: "fehler" } : held;
  if (daten.laedt || (daten.fehler && !(daten.n > 0))) return { ...held, offen: 0, ueberfaellig: 0, unbekannt: daten.laedt ? "laedt" : "fehler" };
  return { ...held, offen: daten.n, ueberfaellig: Math.min(Number(daten.ue) || 0, daten.n), unbekannt: null };
}

// rev-mateam (X3, correctifs antraege 7a7de5daf2) : une Schicht de nuit commencée la VEILLE (22:00-06:00) et pas finie pointe encore
// après minuit — la carte la prend AVANT celle du jour (avant : à 00:05, « Heute kein Einsatz » ou la Schicht de 07:00, et
// « Check-in nur am Tag der Schicht »). L'horaire { von, bis } se lit dans `uhrzeit` (« 22:00-06:00 », tiret ou demi-cadratin).
export function schichtZeit(s) {
  const m = /(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/.exec(String((s && s.uhrzeit) || ""));
  return m ? { von: m[1].padStart(2, "0") + ":" + m[2], bis: m[3].padStart(2, "0") + ":" + m[4] } : null;
}
export function laufendeSchicht(schichten, heute = new Date(), { tagFehler, findetStatt, heutige }) {
  const nacht = (schichten || []).find((s) => s && s.datum && findetStatt(s) && tagFehler(s.datum, heute) !== "" && tagFehler(s.datum, heute, schichtZeit(s)) === "");
  return nacht || heutige(schichten, heute);
}
