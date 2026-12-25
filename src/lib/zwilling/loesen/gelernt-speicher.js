// ============================================================
//  DER MERKZETTEL DER DRÜCKE (ZWILLING-SMART-3, 25.12.2026 ; gelernt.js) : die Liste « loesungen » im Gedächtnis des Kontos (konto-liste.js).
//  Schlüssel zwilling:dossier_1225 aus : nichts gelesen, nichts gemerkt.
// ============================================================
import { dossierAn } from "./beweis-lauf.js";
import { anwenden, druckVon, gelerntesAus, vergessenVon, wortDer } from "./gelernt.js";
import { kontoListe, kontoVon } from "./konto-liste.js";
import { alleLoesungen, loesungenFuer } from "./register.js";

const LISTE = kontoListe({ art: "loesungen", ort: "josan:zwilling:loesungen", anwenden, an: dossierAn });
/** Nur für Bänke. */
export const speicherSetzen = LISTE.setzen, speicherWarten = LISTE.warten;
/** Was diese Person hier gewählt hat ; null : aus oder ohne Konto. Holt den Stand des Kontos einmal je Sitzung im Hintergrund : er gilt ab dem nächsten Zeichnen, kein Knopf springt unter dem Finger. */
export const merkzettel = LISTE.liste;
const { aendern } = LISTE;

/** VOR dem Druck : welche Wahl das wäre (danach ist die Sache gelöst, und die Knöpfe von eben gibt es nicht mehr). Nur, wo alle Knöpfe zu sehen sind. → die Änderung oder null */
export const druckPlan = ({ ursache, loesung, dinge, wer, zeile = false, geht = null }) => (!dossierAn() || !wer || !kontoVon(wer) ? null : druckVon(loesungenFuer(ursache, dinge, wer, { zeile, geht }), loesung, ursache, wer));
/** NACH dem Druck, wenn er etwas getan hat. → dieselbe Änderung, für « Rückgängig » ; null : nichts gemerkt */
export const druckMerken = (a, wer) => (a && aendern(wer, a) ? a : null);
/** « Rückgängig » nimmt auch die gemerkte Wahl zurück. */
export const druckZurueck = (a, wer) => (a && wer && kontoVon(wer) ? aendern(wer, { ...a, um: -1 }) : false);
/** « Vergessen ». */
export function druckVergessen({ ursache, dinge, wer, zeile = false, geht = null }) { return !dossierAn() || !wer || !kontoVon(wer) ? false : aendern(wer, vergessenVon(loesungenFuer(ursache, dinge, wer, { zeile, geht }), ursache, wer)); }

const wortVon = (id) => { const l = alleLoesungen().find((x) => x.id === id); return l ? wortDer(l) : null; };
/** Für das eine Gedächtnis (lib/gedaechtnisEins1224) : undefined = aus, nicht gefragt ; sonst [{ id, vorn, statt, n, am }] in Worten. Eine Lösung, die es nicht mehr gibt, fällt weg. */
export async function gelerntesLesen(wer) { if (!dossierAn() || !wer || !kontoVon(wer)) return undefined; merkzettel(wer); await speicherWarten(); return gelerntesAus(LISTE.lesen(wer), wer).map((x) => ({ id: x.weg, vorn: wortVon(x.nimmt), statt: wortVon(x.statt), n: x.n, am: x.am })).filter((x) => x.vorn && x.statt); }
/** « Vergessen » von dort. */
export const gelerntesWeg = (id, wer) => (dossierAn() && wer && kontoVon(wer) && id ? aendern(wer, { weg: String(id) }) : false);
