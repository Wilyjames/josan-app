// ============================================================
//  DER MERKZETTEL DER DRÜCKE (ZWILLING-SMART-3, 25.12.2026 ; gelernt.js) : im Gedächtnis des Kontos (public.josan_gedaechtnis, Liste « loesungen »), mit einer Kopie je Konto auf dem Gerät.
//  Geschrieben wird nur die Änderung, auf den frisch gelesenen Stand : zwei Geräte zählen zusammen. Ohne Netz, ohne die Migration oder mit josan.gedaechtnis aus bleibt sie auf dem Gerät und geht beim nächsten Mal mit.
//  Schlüssel zwilling:dossier_1225 aus : nichts gelesen, nichts gemerkt.
// ============================================================
import { dossierAn } from "./beweis-lauf.js";
import { anwenden, druckVon, gelerntesAus, vergessenVon, wortDer } from "./gelernt.js";
import { alleLoesungen, loesungenFuer } from "./register.js";
import { readFromKarte } from "../../schalterKarte.js";

const ORT = "josan:zwilling:loesungen", ART = "loesungen", WARTEND = 60;
const tuer = async (name, args) => { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; };
const schalterWert = () => { try { return readFromKarte()["josan.gedaechtnis"] === "ein"; } catch { return false; } };
let rpc = tuer, kontoAn = schalterWert, reihe = Promise.resolve(), geholt = null;
/** Nur für Bänke. */
export function speicherSetzen(x = {}) { rpc = x.rpc || tuer; kontoAn = x.kontoAn || schalterWert; geholt = null; reihe = Promise.resolve(); FLUECHTIG.clear(); }
export const speicherWarten = () => reihe;

/** Das angemeldete Konto, wie überall in der App ; `wer.id` ist beim Druck leer (die Sitzung trägt es nicht), es zählt nur, wo es keinen Speicher der App gibt (Bänke). */
const kontoVon = (wer) => { let id = null; try { id = window.storage.kontoId() || null; } catch { /* kein Speicher der App */ } return id || (wer && wer.id) || null; };
const LEER = { merk: [], offen: [] }, FLUECHTIG = new Map();
const ort = (wer) => `${ORT}@konto:${kontoVon(wer)}`;
function lesen(wer) {
  let t; try { t = globalThis.localStorage.getItem(ort(wer)); } catch { t = null; } if (t == null) return FLUECHTIG.get(ort(wer)) || LEER;
  try { const x = JSON.parse(t); return x && Array.isArray(x.merk) && Array.isArray(x.offen) ? x : LEER; } catch { return LEER; }
}
function legen(wer, x) { FLUECHTIG.set(ort(wer), x); try { globalThis.localStorage.setItem(ort(wer), JSON.stringify(x)); } catch { /* ohne Gerätespeicher : diese Sitzung */ } }

/** Was diese Person hier gewählt hat ; null : aus oder ohne Konto. Holt den Stand des Kontos einmal je Sitzung im Hintergrund : er gilt ab dem nächsten Zeichnen, kein Knopf springt unter dem Finger. */
export function merkzettel(wer) { if (!dossierAn() || !wer || !kontoVon(wer)) return null; const k = kontoVon(wer); if (geholt !== k) { geholt = k; abgleichen(wer); } return lesen(wer).merk; }

function abgleichen(wer) {
  reihe = reihe.then(async () => {
    if (!kontoAn()) return;
    for (let i = 0; i < 4; i += 1) {
      const da = await rpc("josan_gedaechtnis_lesen", { p_art: ART }), offen = lesen(wer).offen, server = Array.isArray(da && da.wert) ? da.wert : [], merk = offen.reduce((m, a) => anwenden(m, a, a.am), server);
      try { if (offen.length) await rpc("josan_gedaechtnis_schreiben", { p_art: ART, p_wert: merk, p_stand: Number(da && da.stand) || 0, p_leeren: false }); } catch (e) { if (e && ["PT409", "40001"].includes(e.code)) continue; throw e; }
      const seither = lesen(wer).offen.slice(offen.length); return legen(wer, { merk: seither.reduce((m, a) => anwenden(m, a, a.am), merk), offen: seither });
    }
  }).catch((e) => { console.warn("[gelernt]", (e && (e.code || e.message)) || ""); });
}
function aendern(wer, a) { if (!a) return false; const x = lesen(wer), mit = { ...a, am: new Date().toISOString() }; legen(wer, { merk: anwenden(x.merk, mit, mit.am), offen: [...x.offen, mit].slice(-WARTEND) }); abgleichen(wer); return true; }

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
export async function gelerntesLesen(wer) { if (!dossierAn() || !wer || !kontoVon(wer)) return undefined; merkzettel(wer); await reihe; return gelerntesAus(lesen(wer).merk, wer).map((x) => ({ id: x.weg, vorn: wortVon(x.nimmt), statt: wortVon(x.statt), n: x.n, am: x.am })).filter((x) => x.vorn && x.statt); }
/** « Vergessen » von dort. */
export const gelerntesWeg = (id, wer) => (dossierAn() && wer && kontoVon(wer) && id ? aendern(wer, { weg: String(id) }) : false);
