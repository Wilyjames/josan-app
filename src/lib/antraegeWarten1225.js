// ============================================================
//  Z1 · 25.12.2026 — « WIE VIELE ANTRÄGE WARTEN ? » : EINE ANTWORT FÜR ALLE SCHIRME.
//  Gesehen von COORD2 in Produktion, zur selben Minute : Stadt 8, Lage 7, Wily 7, Cockpit 6. Das Cockpit zählte nur « eingereicht » (ein Antrag in
//  Prüfung oder mit einer Rückfrage wartet auch), die Stadt zählte Glocken statt Anträge.
//  DIE REGEL : ein Antrag wartet, solange niemand entschieden hat (`abwesenheitUnentschieden`, `antragWartetAufEntscheidung`), er nicht gelöscht ist und nach
//  dem Stichtag kam. Ein Vorschuss gehört zum Lohn und zählt hier nicht (Wily und der Zwilling sagen ihn extra). Rein, ohne React.
//  Banc : src/__tests__/eine-zahl-1225/
// ============================================================
import { abwesenheitUnentschieden } from "../modules/abwesenheit/logic.js";
import { antragWartetAufEntscheidung } from "../modules/antraege/logic.js";
import { vorStichtag } from "../modules/notifications/stichtag.js";

/** Vor dem Stichtag (01.11.2026) zählt kein Schirm mehr. */
export const nachStichtag = (a) => !!a && !vorStichtag(a.createdAt);
const L = (x) => (Array.isArray(x) ? x : []), lebt = (a) => nachStichtag(a) && !a.deletedAt && !a.geloescht;
/** Aus `state:antraege` (Urlaub, Krankmeldung, Gespräch …). */
export const wartendeAntraegeVon = (antraege) => L(antraege).filter((a) => lebt(a) && abwesenheitUnentschieden(a.status));
/** Aus `state:sonstige_antraege` (Tausch …), ohne den Lohn. */
export const wartendeSonstigeVon = (sonstige) => L(sonstige).filter((a) => lebt(a) && a.typ !== "vorschuss" && antragWartetAufEntscheidung(a.status));
/** Die Kennungen aller Anträge, die noch warten, der Vorschuss eingeschlossen (seine Glocke ist deshalb nicht erledigt). */
export const offeneKennungen = (antraege, sonstige) => new Set([...L(antraege).filter((a) => a && !a.deletedAt && !a.geloescht && abwesenheitUnentschieden(a.status)),
  ...L(sonstige).filter((a) => a && !a.deletedAt && !a.geloescht && antragWartetAufEntscheidung(a.status))].map((a) => String(a.id ?? "").split(":")[0].trim()).filter(Boolean));
