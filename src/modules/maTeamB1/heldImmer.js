// 09.11.2026 · FIX-TEAM · ORDRE DE WILFRID (A 00:17Z / 00:31Z) : la carte verte du haut de Team est TOUJOURS là —
// « c'est ce qui rendait Team beau ». Sans Einsatz aujourd'hui : « Heute kein Einsatz », le prochain Einsatz s'il y en a un,
// et le Chat de la Disposition. Son pied dit toujours où il en est : offene Punkte, sinon Anträge en attente, sinon rien d'ouvert.
// Pur : aucune lecture, aucune écriture.
import { schichtFindetStatt } from "../antraege/logic.js";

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

/** Le pied de la carte, toujours présent : { zahl, text, warn }. */
export function heldFuss({ offen = 0, ueberfaellig = 0, antraegeOffen = 0 } = {}) {
  if (offen > 0) return { zahl: offen, text: "offene Punkte", ueberfaellig };
  if (antraegeOffen > 0) return { zahl: antraegeOffen, text: antraegeOffen === 1 ? "Antrag wartet auf Antwort" : "Anträge warten auf Antwort", ueberfaellig: 0 };
  return { zahl: 0, text: "Keine offenen Punkte", ueberfaellig: 0 };
}

// FIX-TEAM 09.11 · ORDRE DE WILFRID (A 00:31Z, point 6) : au bureau le volet droit ne reste pas vide — il ouvre UNE fois,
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
export function heldMitFuerDich(held, daten) {
  if (!held || !daten || daten.laedt || daten.fehler) return held;
  return { ...held, offen: daten.n, ueberfaellig: Math.min(Number(daten.ue) || 0, daten.n) };
}
