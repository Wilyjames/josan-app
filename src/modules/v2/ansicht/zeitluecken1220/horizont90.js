// ============================================================
//  V2 · ANSICHT · zeitluecken1220/horizont90.js (compte 3, 20.12.2026) — concept §13.1 l. 935 (13-08) « 90 jours : fourchettes et
//  hypothèses, pas de précision à la vacation ». Clé concept:v2_horizont_90_1220 (AUS) ET concept:v2_echte_daten_1217 : sinon l'écran
//  Zeit rend ce qu'il rendait hier, à l'octet. SOURCE RÉELLE : les semaines déposées par le relais du Wochenplan (anschluss/appStand.js),
//  lues sans lib/woche.js (ziel/lesen/wocheEntpacken.js, personal/lesen/wocheLesen.js `schichtenAusWochen`, les lecteurs de la V2).
//  Le calcul (zeit/horizont90.js) et sa MÉTHODE sont écrits à l'écran ; l'hypothèse est nommée ; aucune valeur par Schicht.
//  PUR. Aucun id, aucun nom, aucune Baustelle, aucune écriture.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { datumText } from "../../anschluss/quellenZeitVoll.js";
import { montagVon } from "../../anschluss/echt.js";
import { wocheEntpacken } from "../../ziel/lesen/wocheEntpacken.js";
import { schichtenAusWochen } from "../../personal/lesen/wocheLesen.js";
import { stundenText, plusTage } from "../../kern/zeit.js";
import { horizont90, TAGE_90 } from "../../zeit/horizont90.js";

export const V2_HORIZONT_90 = "concept:v2_horizont_90_1220";
export const NICHT_GELESEN = "nicht gelesen";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict (toute erreur → AUS). */
export const horizont90An = () => { try { return schalterAn(V2_HORIZONT_90) === true && v2EchteDatenAn(); } catch { return false; } };
export const KEINE_SCHICHT = "keine Genauigkeit je Schicht: ohne Planung wäre sie irreführend";

/** Les Schichten et les lundis des semaines déposées, sans nom ni Baustelle. */
export function wochenDaten(weeks) {
  const liste = (Array.isArray(weeks) ? weeks : []).map((w) => { try { return wocheEntpacken(w); } catch { return null; } }).filter(Boolean);
  const wochen = liste.map((w) => { try { return montagVon(w); } catch { return ""; } }).filter(Boolean);
  let roh;
  try { roh = schichtenAusWochen(liste, { chronologisch: false }); } catch { roh = []; }
  const schichten = roh.map((s) => ({ datum: s.datum, von: s.von, bis: s.bis, posten: (s.personen || []).length + (s.offenePosten || []).length, storniert: !!s.storniert }));
  return { wochen, schichten };
}

/**
 * @param o { stand (appStand), L (lecteur), heute « AAAA-MM-JJ » }
 * @returns null (sans jour) | { art, text, methode, annahme, hinweis[] }
 */
export function horizont90Modell({ stand = null, L = null, heute } = {}) {
  const titel = `${TAGE_90} Tage`;
  const leer = (art, text) => ({ art, text, methode: null, annahme: null, hinweis: [KEINE_SCHICHT] });
  if (!L || L.gelesen === false) return leer("nicht_gelesen", `${titel}: ${NICHT_GELESEN} · Rechte ${NICHT_GELESEN}`);
  if (!L.darf || L.darf.plan !== true) return leer("kein_zugriff", `${titel}: keine Berechtigung für den Wochenplan, hier wird nichts angezeigt`);
  const { wochen, schichten } = wochenDaten(stand && stand.weeks);
  const h = horizont90({ schichten, wochen, heute });
  if (!h) return null;
  const zeitraum = `${titel} (${datumText(h.von)} – ${datumText(h.bis)})`;
  if (!h.spanne) return leer("nicht_gelesen", `${zeitraum}: Spanne ${NICHT_GELESEN} · keine Woche im Wochenplan gelesen`);
  const erste = h.jeWoche[0].montag, letzte = h.jeWoche[h.jeWoche.length - 1].montag;
  const hinweis = [KEINE_SCHICHT];
  if (h.ohneUhrzeit) hinweis.push(`${h.ohneUhrzeit} ${h.ohneUhrzeit === 1 ? "Schicht" : "Schichten"} ohne lesbare Uhrzeit: nicht in der Summe`);
  return {
    art: "spanne",
    text: `${zeitraum}: Spanne je Woche ${stundenText(h.spanne.min)} – ${stundenText(h.spanne.max)} · über ${TAGE_90} Tage ${stundenText(h.spanne90.min)} – ${stundenText(h.spanne90.max)}`,
    methode: `Methode: kleinste und größte Wochensumme (Dauer der Schicht × Posten im Plan, ohne stornierte Schichten) aus ${h.n} ${h.n === 1 ? "gelesenen Woche" : "gelesenen Wochen"} (${datumText(erste)} – ${datumText(plusTage(letzte, 6))}); ${TAGE_90} Tage = Wochenspanne × ${TAGE_90} / 7`,
    annahme: `Annahme: die kommenden Wochen bleiben in dieser Spanne · im Wochenplan gelesen: ${h.imFenster} von ${h.wochenImFenster} Wochen des Zeitraums`,
    hinweis,
  };
}
