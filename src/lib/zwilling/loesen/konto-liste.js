// ============================================================
//  EINE LISTE IM GEDÄCHTNIS DES KONTOS (ZWILLING-SMART-3, 25.12.2026) : public.josan_gedaechtnis, mit einer Kopie je Konto auf dem Gerät. Benutzt von gelernt-speicher.js und geprueft-speicher.js.
//  Geschrieben wird nur die Änderung, auf den frisch gelesenen Stand : zwei Geräte zählen zusammen. Ohne Netz, ohne die Migration oder mit josan.gedaechtnis aus bleibt sie auf dem Gerät und geht beim nächsten Mal mit.
//  Schlüssel zwilling:dossier_1225 aus : nichts gelesen, nichts gemerkt.
// ============================================================
import { readFromKarte } from "../../schalterKarte.js";

const WARTEND = 60;
const tuer = async (name, args) => { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; };
const schalterWert = () => { try { return readFromKarte()["josan.gedaechtnis"] === "ein"; } catch { return false; } };
/** Das angemeldete Konto, wie überall in der App ; `wer.id` ist beim Druck leer (die Sitzung trägt es nicht), es zählt nur, wo es keinen Speicher der App gibt (Bänke). */
export const kontoVon = (wer) => { let id = null; try { id = window.storage.kontoId() || null; } catch { /* kein Speicher der App */ } return id || (wer && wer.id) || null; };

/**
 * @param art      der Name der Liste auf dem Server
 * @param anwenden (liste, änderung, am) => liste   PUR
 * @param an       der Schalter
 * @param tausch   (rpc, offen) => liste   statt des Gedächtnisses des Kontos eine gemeinsame Liste (geprueft-speicher.js) ; `frisch` : so oft (ms) wird sie neu geholt
 */
export function kontoListe({ art, ort: ORT, anwenden, an, tausch = null, frisch = Infinity }) {
  const auf = tausch ? an : schalterWert; let rpc = tuer, kontoAn = auf, um = 0, reihe = Promise.resolve(), geholt = null;
  const LEER = { merk: [], offen: [] }, FLUECHTIG = new Map(), hoerer = new Set(), ort = (wer) => `${ORT}@konto:${kontoVon(wer)}`;
  function lesen(wer) {
    let t; try { t = globalThis.localStorage.getItem(ort(wer)); } catch { t = null; } if (t == null) return FLUECHTIG.get(ort(wer)) || LEER;
    try { const x = JSON.parse(t); return x && Array.isArray(x.merk) && Array.isArray(x.offen) ? x : LEER; } catch { return LEER; }
  }
  function legen(wer, x) { FLUECHTIG.set(ort(wer), x); try { globalThis.localStorage.setItem(ort(wer), JSON.stringify(x)); } catch { /* ohne Gerätespeicher : diese Sitzung */ } for (const f of [...hoerer]) f(); }
  function abgleichen(wer) {
    reihe = reihe.then(async () => {
      if (!kontoAn()) return;
      if (tausch) { const offen = lesen(wer).offen, merk = await tausch(rpc, offen), seither = lesen(wer).offen.slice(offen.length); return legen(wer, { merk: seither.reduce((m, a) => anwenden(m, a, a.am), merk), offen: seither }); }
      for (let i = 0; i < 4; i += 1) {
        const da = await rpc("josan_gedaechtnis_lesen", { p_art: art }), offen = lesen(wer).offen, server = Array.isArray(da && da.wert) ? da.wert : [], merk = offen.reduce((m, a) => anwenden(m, a, a.am), server);
        try { if (offen.length) await rpc("josan_gedaechtnis_schreiben", { p_art: art, p_wert: merk, p_stand: Number(da && da.stand) || 0, p_leeren: false }); } catch (e) { if (e && ["PT409", "40001"].includes(e.code)) continue; throw e; }
        const seither = lesen(wer).offen.slice(offen.length); return legen(wer, { merk: seither.reduce((m, a) => anwenden(m, a, a.am), merk), offen: seither });
      }
    }).catch((e) => { console.warn(`[${art}]`, (e && (e.code || e.message)) || ""); });
  }
  const bereit = (wer) => an() && !!wer && !!kontoVon(wer);
  return {
    bereit, lesen: (wer) => lesen(wer).merk,
    /** Der Stand ; null : aus oder ohne Konto. Holt den Stand des Kontos einmal je Sitzung im Hintergrund. */
    liste(wer) { if (!bereit(wer)) return null; const k = kontoVon(wer); if (geholt !== k || Date.now() - um > frisch) { geholt = k; um = Date.now(); abgleichen(wer); } return lesen(wer).merk; },
    aendern(wer, a) { if (!a) return false; const x = lesen(wer), mit = { ...a, am: a.am || new Date().toISOString() }; legen(wer, { merk: anwenden(x.merk, mit, mit.am), offen: [...x.offen, mit].slice(-WARTEND) }); abgleichen(wer); return true; },
    warten: () => reihe, abonnieren(f) { hoerer.add(f); return () => hoerer.delete(f); },
    /** Nur für Bänke. */
    setzen(x = {}) { rpc = x.rpc || tuer; kontoAn = x.kontoAn || auf; geholt = null; reihe = Promise.resolve(); FLUECHTIG.clear(); },
  };
}
