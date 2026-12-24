// EINE ZAHL, DIE NOCH WÄCHST, STEHT NIRGENDS ALS ECHTE ZAHL (COORD4, 24.12.2026). Beim Öffnen misst die App ihre Regeln, sobald eine Quelle kommt : der J-Knopf sagte « 1 »,
// dann « 17 », das Menü « Personal 5 », dann « 59 ». Bis alles da ist, zeigen J-Knopf, Menü und Entscheidungsliste die letzte ganze Zahl von heute (dieses Konto, dieses
// Profil), sonst « wird gezählt ». Einmal ganz bleibt es : was danach dazukommt, ist neu, nicht unfertig. Keine Lesung mehr ; nur Zahlen werden gemerkt, keine Namen.
// Schlüssel zwilling:nach_planspiel_1223 ; aus : wie gestern.
import { useEffect, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { queryClient } from "../../../data/queryClient.js";
import { abgleichStand, messungIstGanz, messungJetzt, sofortAbgleichAn, zustandAbonnieren, zustandStand } from "../../zwillingZustand/zustand.js";
import { werVon } from "./konto.js";
import { LAENGSTENS_MS, ruheAbwarten } from "./quellenStand.js";
import { berlinJetzt } from "./zeit.js";

export const MERK = "josan:zahl_ganz_1224", ZAEHLT = "Wird gezählt";
/** Alles ruht und dieses Profil hat nichts gemessen (nichts zu messen, oder eine Lesung fiel aus) : so lange noch, dann gilt der Stand des Servers. */
export const OHNE_MESSUNG_MS = 2500;
const lager = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const HOERER = new Set();
let Z = { wer: null, zaehlt: false }, G = null, R = null;   // G : { wer, tag, knopf, menue } ; R : seit wann die Liste selbst noch lädt
const setz = (z) => { if (z.wer === Z.wer && z.zaehlt === Z.zaehlt) return; Z = z; for (const f of [...HOERER]) f(); };
export const zaehltNoch = () => Z.zaehlt;
export const zaehlenAbonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
/** Für einen Schirm : wird gerade noch gezählt ? Ohne Schale (Bank, Worker) : nein. */
export const useZaehltNoch = () => useSyncExternalStore(zaehlenAbonnieren, zaehltNoch, () => false);

/** Um eine Zahl herum : solange gezählt wird, steht dort « Wird gezählt ». */
export function Gezaehlt({ children, kurz = false }) { return useZaehltNoch() ? (kurz ? "…" : tt(ZAEHLT)) : children; }

/** Die Öffnung eines Profils : zählt, bis die Quellen ruhen UND der Server die eigene Messung kennt ; nie länger als LAENGSTENS_MS. @returns stopp() */
export function zaehlenBeginnen(wer, cache, { warten = ruheAbwarten, uhr = setTimeout, halt = clearTimeout, abo = zustandAbonnieren, stand = zustandStand, abgleich = abgleichStand, ganz = messungIstGanz, gemessen = messungJetzt } = {}) {
  if (Z.wer === wer && !Z.zaehlt) return () => {};   // schon einmal ganz
  setz({ wer, zaehlt: true });
  let da = false, zu = false, ohne = false, t2 = null, weg = () => {};
  const fertig = () => { if (zu) return; zu = true; halt(t); halt(t2); weg(); stopp(); if (Z.wer === wer) setz({ wer, zaehlt: false }); };
  const sieh = () => { if (da && (gemessen() || ohne) && (abgleich() === "fehler" || (stand() && abgleich() === null))) fertig(); };   // « fehler » : der Server antwortet nicht, die eigene Messung ist alles, was es gibt
  const t = uhr(fertig, LAENGSTENS_MS), stopp = warten(cache, () => { da = true; ganz(); sieh(); if (!zu && !gemessen()) t2 = uhr(() => { ohne = true; ganz(); sieh(); }, OHNE_MESSUNG_MS); }, { abStart: true });
  weg = abo(sieh);
  return () => { if (zu) return; zu = true; halt(t); halt(t2); weg(); stopp(); if (Z.wer === wer && Z.zaehlt) setz({ wer: null, zaehlt: false }); };
}
export function useZaehlen(profil) {
  const an = !!profil && profil !== "mitarbeiter" && sofortAbgleichAn(), wer = an ? werVon(profil) || profil : null;
  useEffect(() => (wer ? zaehlenBeginnen(wer, queryClient.getQueryCache()) : undefined), [wer]);
  const zaehlt = useZaehltNoch();
  return !!wer && (Z.wer !== wer || zaehlt);   // auch im allerersten Bild, vor dem Effekt
}

function gemerkt(wer, tag) {
  if (!G || G.wer !== wer) { G = { wer, tag }; try { const x = JSON.parse(lager().getItem(MERK) || "null"); if (x && x.wer === wer) G = x; } catch { /* leer */ } }
  return G.tag === tag ? G : null;
}
/**
 *  `was` : « knopf » oder « menue ». Ganz : der Wert selbst, und er wird für heute gemerkt. Noch nicht ganz : der gemerkte von heute, sonst null.
 */
export function ganzOderLetzte(profil, was, wert, zaehlt, jetzt = Date.now()) {
  if (!sofortAbgleichAn()) return wert;   // Schlüssel aus : wie gestern, nichts gemerkt
  const wer = werVon(profil) || profil, tag = berlinJetzt(jetzt).tag, alt = gemerkt(wer, tag);
  if (zaehlt) return (alt && alt[was]) || null;
  const neu = JSON.stringify(wert); if (!alt || JSON.stringify(alt[was]) !== neu) { G = { ...(alt || { wer, tag }), [was]: JSON.parse(neu) }; try { lager().setItem(MERK, JSON.stringify(G)); } catch { /* kein Platz : beim nächsten Öffnen « wird gezählt » */ } }
  return wert;
}
/** Der J-Knopf : was `josanZahl`/`knopfVon` sagt, solange gezählt wird mit der letzten ganzen Zahl. `rechnet` : die Liste selbst lädt noch Fälle (höchstens LAENGSTENS_MS geglaubt : danach die Zahl, die es gibt). */
export function knopfGanz(profil, z, zaehlt, rechnet = false, jetzt = Date.now()) {
  if (!z || !sofortAbgleichAn()) return z;
  const wer = werVon(profil) || profil; if (!rechnet) R = null; else if (!R || R.wer !== wer) R = { wer, seit: jetzt };
  if (!zaehlt && !(rechnet && jetzt - R.seit < LAENGSTENS_MS)) { if (z.gelesen && !rechnet) ganzOderLetzte(profil, "knopf", { zahl: z.zahl, ...(z.zeilen === undefined ? {} : { zeilen: z.zeilen }), dringend: z.dringend }, false); return z; }
  const alt = ganzOderLetzte(profil, "knopf", null, true);
  return { ...z, gelesen: true, zaehlt: true, zahl: alt ? alt.zahl : null, zeilen: alt ? alt.zeilen : undefined, dringend: alt ? alt.dringend : null };
}
export function _zaehlenVergessen() { Z = { wer: null, zaehlt: false }; G = null; R = null; }
