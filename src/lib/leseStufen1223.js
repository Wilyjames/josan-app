// ============================================================
//  23.12.2026 (COORD4) — BEIM ÖFFNEN WARTETEN VIER LESUNGEN AUFEINANDER, DIE NICHTS VONEINANDER WISSEN MÜSSEN.
//  Gemessen in der montierten App (Telefon, 2 s je Weg) : dreißig Quellen gehen im selben Augenblick hinaus, und keine ist vor neun Sekunden da. Eine Gruppe liest
//   ① die Tür der Tabellen, ② dann app_state für den Rest, ③ dann den eigenen Teil der verborgenen Zeilen, ④ dann noch einmal die Zeile, ob sie wirklich verborgen ist.
//  Hier : ① und ② gehen zusammen hinaus (dieselben zwei Anfragen, nicht eine mehr). Welche Zeilen diesem Konto verborgen sind, merkt sich das Gerät (nur die NAMEN der
//  Schlüssel, kein Inhalt) : beim nächsten Öffnen geht ③ gleich mit hinaus, und ④ entfällt, wie heute schon ab der zweiten Lesung einer Sitzung.
//  Die Zeile wird trotzdem jedes Mal gelesen : ist sie inzwischen lesbar, gilt sie, und der Name fällt weg. Kein Recht ändert sich, der Server entscheidet jedes Mal.
//  Schlüssel zwilling:nach_planspiel_1223 ; AUS : dieselbe Reihenfolge wie bisher, nichts wird gemerkt.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const STUFEN_SCHALTER = "zwilling:nach_planspiel_1223";
export const MERK = "josan:lese_stufen_1223";
const anNorm = () => schalterAn(STUFEN_SCHALTER) === true;

/** Zwei Gruppen einer Lesung, die auf verschiedene Türen gehen, gleichzeitig. `tuerVon(keys)` : welche über die Tabellen gehen (data/kvTabellenLesen.js). */
export function nebeneinander(speicher, tuerVon, { an = anNorm } = {}) {
  const viele = speicher.getViele; if (typeof viele !== "function") return;
  speicher.getViele = async function getViele(keys, ...rest) {
    if (!an()) return viele.call(this, keys, ...rest);
    const liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && k))], tuer = new Set(tuerVon(liste)), zeilen = liste.filter((k) => !tuer.has(k));
    if (!tuer.size || !zeilen.length) return viele.call(this, keys, ...rest);
    const [a, b] = await Promise.all([viele.call(this, [...tuer], ...rest), viele.call(this, zeilen, ...rest)]);
    return { ...a, ...b };
  };
}

const lager = () => { try { return globalThis.localStorage || null; } catch { return null; } };
/** Das Gedächtnis « nur in Teilen lesbar » (lib/kvEigen.js), über das Schließen der App hinaus. Ein anderes Konto fängt leer an. */
export function gemerkteTeile(gedaechtnis, { an = anNorm, speicher = lager, spaeter = (f) => setTimeout(f, 1000) } = {}) {
  let wer = null, art = new Map(), geplant = false;
  const lies = () => { try { const x = JSON.parse(speicher().getItem(MERK) || "null"); return x && x.wer === wer && x.art && typeof x.art === "object" ? new Map(Object.entries(x.art).filter(([, v]) => v === "t" || v === "z")) : new Map(); } catch { return new Map(); } };
  const ablegen = () => { geplant = false; if (!wer || !an()) return; try { speicher().setItem(MERK, JSON.stringify({ wer, art: Object.fromEntries(art) })); } catch { /* kein Platz : beim nächsten Mal wie bisher */ } };
  const setze = (konto, key, v) => { if (!konto || !an()) return; fuer(konto); if ((art.get(key) || null) === v) return; if (v) art.set(key, v); else art.delete(key); if (!geplant) { geplant = true; spaeter(ablegen); } };
  const g = { ...gedaechtnis };
  /** Vor jeder Lesung : was dieses Konto beim letzten Öffnen gesehen hat. */
  function fuer(konto) {
    if (!konto || konto === wer || !an()) return;
    wer = konto; art = lies();
    for (const [k, v] of art) { if (v === "z") gedaechtnis.sichtbarMerken(konto, k); else if (!gedaechtnis.hat(konto, k)) { gedaechtnis.leerMerken(konto, k); gedaechtnis.verborgenMerken(konto, k); } }
  }
  g.fuer = fuer;
  g.merken = (konto, key, teil) => { gedaechtnis.merken(konto, key, teil); setze(konto, key, "t"); };
  g.leerMerken = (konto, key) => { gedaechtnis.leerMerken(konto, key); setze(konto, key, "t"); };
  g.sichtbarMerken = (konto, key) => { gedaechtnis.sichtbarMerken(konto, key); setze(konto, key, "z"); };
  g.vergessen = (konto, key) => { gedaechtnis.vergessen(konto, key); if (art.get(key) === "t") setze(konto, key, null); };
  return g;
}
