// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · T6 + M.6 — PROGNOSE GEGEN IST, GARE PAR GARE (concept V2 §13.1, §13.4). PUR.
//  Source : l'historique de la chaîne que la ville a déjà lu (zwilling_kette_woche : [{ montag, glied 1..7, stunden|null }]).
//
//  LA RÈGLE, la même partout et dite à l'écran : la prévision d'une semaine = la médiane des 8 dernières semaines lues AVANT elle,
//  dès la première (ordre du Chef, 24.12.2026 : plus de minimum ; hier : au moins 3), et la phrase dit toujours sur combien de semaines elle s'appuie (`basis`). Une semaine ÉCRITE après l'heure de la prévision (geschrieben_am, soir du lundi où elle est émise) est masquée dans la
//  relecture : `nachgetragen` les compte, `eingang: false` = la date d'écriture n'est pas lue, donc pas vérifiable. Rien de ce qui est arrivé après n'entre dans le calcul. Trois portées : la semaine suivante, les 4 semaines
//  suivantes (environ 30 jours), les 13 suivantes (environ 90 jours).
//  L'ERREUR est mesurée en rejouant la règle sur chaque semaine passée ; elle est comparée à la règle la plus simple (« comme la
//  semaine d'avant »). Une portée jamais encore vérifiable le dit, avec la date de la première comparaison possible.
//  La fourchette : vérifiée au moins 4 fois → prévision ± la plus grande erreur mesurée ; sinon la plus petite et la plus grande
//  semaine lues, et c'est dit ; avec une seule semaine lue il n'y a pas de fourchette (null). Une semaine non lue reste un trou : jamais 0, jamais devinée. Ces calculs sont REFAITS après coup
//  (`nachgerechnet`) : aucune prévision n'avait été affichée ce jour-là.
//
//  prognoseJeGare(zeilen, { heute, laufend }) →
//    { gelesen, grund, seit (lundi ISO de la première semaine lue), wochen, gares: [{ nr, seit, wochen, letzte, horizonte: [HORIZONT] }] }
//    letzte   = { montag, prognose, ist, fehler (ist − prognose), gestern (la règle simple) } | null : la dernière semaine close, prévue sans la connaître
//    HORIZONT = { key: "7t"|"30t"|"90t", wochen, titel, von, bis (lundis), wert, basis (semaines lues dont elle vient), spanne: { von, bis, geprueft } | null, geprueft (nombre de comparaisons),
//                 fehler (écart absolu moyen), verzerrung (moyenne ist − prognose), fehlerEinfach, besser (true|false|null), ersterVergleich (ISO|null), satz }
// ============================================================
import { berlinTeile, istIsoTag, plusTage } from "../../../../v2/kern/zeit.js";
import { liste } from "./weltStoerung.js";

export const PROGNOSE_REGEL = Object.freeze({ fenster: 8, mindestens: 1, spanneAb: 4, text: "Mitte der letzten 8 gelesenen Wochen" });
export const HORIZONTE = Object.freeze([
  { key: "7t", wochen: 1, titel: "nächste Woche" },
  { key: "30t", wochen: 4, titel: "nächste 4 Wochen (rund 30 Tage)" },
  { key: "90t", wochen: 13, titel: "nächste 13 Wochen (rund 90 Tage)" },
].map(Object.freeze));

const R1 = (x) => Math.round(x * 10) / 10;
const mitte = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mittel = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const zahl = (n) => String(R1(n)).replace(".", ",");
const montagVon = (iso) => { const [y, m, d] = iso.split("-").map(Number); return plusTage(iso, -((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7)); };

/** La prévision d'une semaine à partir des valeurs connues avant elle (null = trou). */
export function vorhersagen(vorher) {
  const l = vorher.filter((x) => x != null).slice(-PROGNOSE_REGEL.fenster);
  return l.length >= PROGNOSE_REGEL.mindestens ? mitte(l) : null;
}

/** Les valeurs déjà écrites le soir du lundi montage[i] ; une semaine écrite (ou corrigée) plus tard est un trou : sa valeur d'alors n'est pas lisible. */
const damals = (werte, eingang, montage, i) => werte.slice(0, i).map((x, j) => (eingang[j] && eingang[j] > montage[i] ? null : x));
const tagVon = (ts) => { const ms = ts ? Date.parse(ts) : NaN; return Number.isFinite(ms) ? berlinTeile(Math.floor(ms / 60000)).tag : null; };

function horizont(h, werte, montage, naechster, eingang) {
  const n = h.wochen, jetzt = vorhersagen(werte), gelesen = werte.filter((x) => x != null);
  const paare = [];
  for (let i = 0; i + n <= werte.length; i += 1) {                 // émise juste avant la semaine i, pour les semaines i … i+n−1
    const vorher = damals(werte, eingang, montage, i), p = vorhersagen(vorher), ist = werte.slice(i, i + n);
    if (p == null || ist.some((x) => x == null)) continue;
    const alt = vorher.filter((x) => x != null).at(-1);
    paare.push({ p: p * n, ist: ist.reduce((a, b) => a + b, 0), einfach: alt * n });
  }
  const f = paare.map((x) => x.ist - x.p), fehler = f.length ? mittel(f.map(Math.abs)) : null, einfach = f.length ? mittel(paare.map((x) => Math.abs(x.ist - x.einfach))) : null;
  const geprueft = f.length >= PROGNOSE_REGEL.spanneAb, groesster = f.length ? Math.max(...f.map(Math.abs)) : 0;
  const wert = jetzt == null ? null : jetzt * n, basis = Math.min(gelesen.length, PROGNOSE_REGEL.fenster);
  const spanne = wert == null || gelesen.length < 2 ? null : geprueft ? { von: R1(Math.max(0, wert - groesster)), bis: R1(wert + groesster), geprueft: true } : { von: R1(Math.min(...gelesen) * n), bis: R1(Math.max(...gelesen) * n), geprueft: false };
  // la première comparaison possible : une première prévision, puis toute la portée écoulée
  let erster = null;
  if (!f.length) {
    const start = werte.findIndex((_, i) => vorhersagen(werte.slice(0, i + 1)) != null);
    const ab = start >= 0 ? plusTage(montage[start], 7) : plusTage(naechster, 7 * (PROGNOSE_REGEL.mindestens - gelesen.length));
    const ende = plusTage(ab, 7 * n);
    erster = ende > naechster ? ende : plusTage(naechster, 7 * n);  // un trou dans les semaines lues : on recommence à partir d'aujourd'hui
  }
  const satz = wert == null ? "Noch keine Prognose: Es ist noch keine Woche gelesen."
    : `${zahl(wert)} Std. erwartet, gestützt auf ${basis === 1 ? "1 Woche" : `${basis} Wochen`}, ${spanne ? `Spanne ${zahl(spanne.von)} bis ${zahl(spanne.bis)} Std.` : "noch ohne Spanne."} ${f.length ? `${f.length} Mal nachgerechnet, im Mittel ${zahl(fehler)} Std. daneben${geprueft ? "" : "; für eine geprüfte Spanne noch zu wenig"}.` : `Noch nie prüfbar; erster Vergleich ab ${datum(erster)}.`}`;
  return { key: h.key, wochen: n, titel: h.titel, von: naechster, bis: plusTage(naechster, 7 * (n - 1)), wert: wert == null ? null : R1(wert), basis, spanne, geprueft: f.length,
    fehler: fehler == null ? null : R1(fehler), verzerrung: f.length ? R1(mittel(f)) : null, fehlerEinfach: einfach == null ? null : R1(einfach), besser: f.length && R1(fehler) !== R1(einfach) ? fehler < einfach : null, ersterVergleich: erster, satz };
}

export function prognoseJeGare(zeilen, { heute } = {}) {
  const leer = (grund) => ({ gelesen: false, grund, seit: null, wochen: 0, gares: [] });
  if (!istIsoTag(heute)) return leer("Der heutige Tag fehlt.");
  if (!Array.isArray(zeilen)) return leer("Verlauf der Kette: nicht gelesen.");
  const dieser = montagVon(heute), je = new Map();
  for (const z of liste(zeilen)) {
    const roh = String((z && z.montag) || "").slice(0, 10), nr = Number(z && z.glied);
    if (!istIsoTag(roh) || !(nr >= 1 && nr <= 7)) continue;
    const mo = montagVon(roh), v = z.stunden == null || z.stunden === "" ? null : Number(z.stunden);
    if (mo >= dieser) continue;                                    // la semaine en cours n'est pas finie : elle ne juge rien
    if (!je.has(nr)) je.set(nr, new Map());
    je.get(nr).set(mo, { v: Number.isFinite(v) && v >= 0 ? v : null, am: tagVon(z.geschrieben_am) });
  }
  const alle = [...je.values()].flatMap((m) => [...m].filter(([, x]) => x.v != null).map(([mo]) => mo)).sort();
  if (!alle.length) return leer("Noch keine abgeschlossene Woche im Verlauf.");
  const gares = [1, 2, 3, 4, 5, 6, 7].map((nr) => {
    const m = je.get(nr) || new Map(), gelesen = [...m].filter(([, x]) => x.v != null).map(([mo]) => mo).sort();
    if (!gelesen.length) return { nr, seit: null, wochen: 0, letzte: null, horizonte: [], satz: "Verlauf dieses Bahnhofs: nicht gelesen." };
    const montage = [];
    for (let t = gelesen[0]; t < dieser; t = plusTage(t, 7)) montage.push(t);   // chaque semaine du calendrier, trous compris
    const werte = montage.map((t) => (m.has(t) ? m.get(t).v : null)), eingang = montage.map((t) => (m.has(t) ? m.get(t).am : null));
    // écrite plus d'une semaine après sa fin : aucune prévision de la semaine suivante ne pouvait la connaître
    const nachgetragen = montage.filter((t, k) => werte[k] != null && eingang[k] && eingang[k] > plusTage(t, 7)).length, eingangGelesen = montage.every((t, k) => werte[k] == null || eingang[k] != null);
    const i = montage.indexOf(gelesen.at(-1)), vorher = damals(werte, eingang, montage, i), p = vorhersagen(vorher), gestern = vorher.filter((x) => x != null).at(-1);
    const letzte = { montag: montage[i], prognose: p == null ? null : R1(p), ist: R1(werte[i]), fehler: p == null ? null : R1(werte[i] - p), gestern: gestern == null ? null : R1(gestern) };
    return { nr, seit: gelesen[0], wochen: gelesen.length, letzte, nachgetragen, eingang: eingangGelesen, horizonte: HORIZONTE.map((h) => horizont(h, werte, montage, dieser, eingang)),
      satz: `Gemessen seit ${datum(gelesen[0])}, ${gelesen.length} ${gelesen.length === 1 ? "Woche" : "Wochen"}. ${p == null ? `Woche ab ${datum(montage[i])}: ${zahl(werte[i])} Std., dafür war noch keine Prognose möglich.`
        : `Woche ab ${datum(montage[i])}: ${zahl(p)} Std. vorhergesagt, ${zahl(werte[i])} Std. eingetroffen, ${R1(werte[i] - p) === 0 ? "genau getroffen" : `${zahl(Math.abs(werte[i] - p))} Std. ${werte[i] < p ? "weniger" : "mehr"}`}.`}` };
  });
  return { gelesen: true, grund: null, nachgerechnet: true, regel: PROGNOSE_REGEL.text, seit: alle[0], wochen: new Set(alle).size, gares };
}
