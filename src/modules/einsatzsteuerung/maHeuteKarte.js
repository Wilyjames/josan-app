// ============================================================
//  QCM MSK.A (30.10.2026, Entscheid des Inhabers) — DIE SCHREIBSEITE DER
//  HEUTE-KARTE DES MITARBEITERS.
//
//  Frage des QCM : « App allégée : afficher "Aujourd'hui" et la prochaine
//  mission ». Antwort : « a) Oui, après F4 et le correctif "téléphone
//  partagé" ».
//
//  WARUM EINE KARTE UND NICHT EIN AUFRUF. Der schlanke Einstieg
//  (`src/ma/MaSchlank.jsx`, F4) darf NICHTS aus `src/` importieren außer
//  `./maSchale.js` : jedes weitere Modul zöge den Chunk `geteilt` nach
//  (≈ 1,2 MB gz, ≈ 9 s bei 200 KB/s) und machte F4 zunichte — das steht so
//  im Kopf von MaSchlank.jsx. Er kann also weder den Plan lesen noch
//  rechnen. Die volle App legt ihm darum EINE kleine, fertig lesbare Karte
//  auf das Gerät ; die Schale liest sie nur noch vor.
//  DIESE Datei ist die Schreibseite und wird NUR von App.jsx importiert ;
//  die Leseseite wohnt in `ma/maSchale.js` und wird NUR von MaSchlank
//  importiert. Beide nennen denselben Schlüssel, und eine Bank hält die zwei
//  Konstanten aneinander (dieselbe Teilung wie bei `MA_REITER`, das die
//  Reiter von App.jsx l.19915 wiederholt).
//
//  « CORRECTIF TÉLÉPHONE PARTAGÉ » — DIE KARTE TRÄGT IHR KONTO UND IHREN TAG.
//  Ein Bautelefon geht von Hand zu Hand ; das Haus hat die Doktrin schon
//  zweimal geschrieben (`ausstand:fremd`, lib/storage.js, R24 · A10⑧ : « un
//  changement de compte ne perd rien et ne mélange rien » ; und
//  lib/geraete-konto.js). Hier gilt sie so : die Karte nennt das Konto, das
//  sie geschrieben hat, und den Tag, für den sie gilt. Die Leseseite zeigt
//  sie NUR, wenn beides zum angemeldeten Menschen und zum heutigen Tag
//  passt. Sonst zeigt sie nichts — nie die Schicht des Vorgängers, nie die
//  von gestern.
//
//  WAS IN DER KARTE STEHT, UND NICHTS DARÜBER HINAUS : der Ort und die
//  Uhrzeit seiner eigenen Schicht. Kein Kollege, kein Kunde, kein Lohn,
//  keine Bemerkung. Was nicht drinsteht, kann das Gerät nicht verlieren.
//  Kein Recht wird angefasst (MSK.A ist kein ⚠ retrait).
//  Bank : src/__tests__/qcm/mska-heute-und-naechste-schicht.test.js
// ============================================================

/** Derselbe Schlüssel wie `MA_HEUTE_KEY` in `ma/maSchale.js` — die Bank hält
 *  die beiden aneinander. Präfix `josan:ma:` (diagnose/sammler.js). */
export const MA_HEUTE_KEY = "josan:ma:heute";
export const MA_HEUTE_FASSUNG = 1;

const TAG = /^\d{4}-\d{2}-\d{2}$/;
const text = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();

/** Eine Zeile, auf das Nötige verkürzt — oder null, wenn sie nichts sagt. */
function zeile(e) {
  if (!e) return null;
  const tag = text(e.tag).slice(0, 10);
  if (!TAG.test(tag)) return null;
  const ort = text(e.ort);
  const zeit = text(e.zeit);
  if (!ort && !zeit) return null;
  return { tag, ort, zeit, von: uhr(e.von), bis: uhr(e.bis) };
}
/** « 6:00 » → « 06:00 » ; illisible → "". */
const uhr = (x) => { const m = /^(\d{1,2}):(\d{2})$/.exec(text(x)); return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, "0") + ":" + m[2] : ""; };
const gestern = (iso) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) - 1)).toISOString().slice(0, 10);
const kurz = (z) => (z ? { tag: z.tag, ort: z.ort, zeit: z.zeit } : null);

/**
 * MSK.A — baut die Karte aus den SCHON verkürzten Zeilen seiner kommenden
 * Schichten (`{ tag, ort, zeit }`, aufsteigend ; App.jsx bildet sie aus
 * `nextShifts`). Rein, ohne Uhr und ohne Speicher.
 *
 * `heute` ist der Tag, für den die Karte gilt. Ohne Konto oder ohne Tag gibt
 * es keine Karte : eine Karte ohne Konto wäre genau die, die auf einem
 * geteilten Telefon dem Falschen gehörte.
 */
export function heuteKarteBauen({ zeilen = [], konto = null, heute = null } = {}) {
  const id = text(konto);
  const tag = text(heute).slice(0, 10);
  if (!id || !TAG.test(tag)) return null;
  const gut = (Array.isArray(zeilen) ? zeilen : []).map(zeile).filter(Boolean)
    .sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));
  const heuteZeile = gut.find((z) => z.tag === tag) || null;
  const naechste = kurz(gut.find((z) => z.tag > tag));
  // Z4 23.12 : la Schicht de nuit commencée HIER et pas finie (22:00-06:00). `bis` dit à la coque jusqu'à quand elle la montre.
  const vor = gestern(tag), nacht = gut.find((z) => z.tag === vor && z.von && z.bis && z.bis !== "00:00" && z.bis < z.von) || null;
  return {
    v: MA_HEUTE_FASSUNG,
    konto: id,
    tag,
    heute: heuteZeile ? { ort: heuteZeile.ort, zeit: heuteZeile.zeit } : null,
    naechste,
    ...(nacht ? { nacht: { ort: nacht.ort, zeit: nacht.zeit, bis: nacht.bis } } : {}),
  };
}

/** L'INTERRUPTEUR de MSK.A — ÉTEINT par défaut (`read_from["ma:heute_karte"] = "an"`).
 *  Il est tenu ICI, du côté qui ÉCRIT : éteint, rien n'est posé sur le
 *  téléphone, la coque ne trouve donc rien et montre exactement ce qu'elle
 *  montrait avant MSK.A. Toute erreur de lecture vaut AUS. */
export const HEUTE_KARTE_SCHALTER = "ma:heute_karte";
/** T44 · kastenKarte (16.11.2026, DIAG) : App.jsx lisait la clé par `kastenKarte(clé) === "an"`,
 *  toujours faux (kastenKarte = readFromKarte, sans argument). Lue désormais par schalterAn,
 *  derrière une clé de LECTURE neuve, AUS par défaut (V5 pose déjà ma:heute_karte « an » :
 *  sans elle, le correctif allumerait au déploiement un geste jamais essayé). */
export const HEUTE_KARTE_LESUNG = "ma:heute_karte_lesung";
/** `lese` = schalterAn (ou un lecteur de banc). Allumé seulement si les DEUX clés valent « an ». */
export function heuteKarteSchalterLesen(lese) {
  try { return lese(HEUTE_KARTE_SCHALTER) === true && lese(HEUTE_KARTE_LESUNG) === true; } catch { return false; }
}
/** `schalter` vient de l'appelant (App.jsx lit `schalterAn(HEUTE_KARTE_SCHALTER)`,
 *  une bank passe un booléen). Rien de lisible = AUS : jamais d'allumage par défaut. */
export function heuteKarteAn(schalter) { return schalter === true; }

/** Legt die Karte auf das Gerät. Ein gesperrter Speicher kostet nichts.
 *  Ohne eingeschalteten Schalter (`ma:heute_karte`) wird NICHTS gelegt. */
export function heuteKarteSchreiben(karte, speicher = (typeof localStorage !== "undefined" ? localStorage : null), { schalter = null } = {}) {
  if (!heuteKarteAn(schalter)) return false;
  if (!karte || !speicher) return false;
  try { speicher.setItem(MA_HEUTE_KEY, JSON.stringify(karte)); return true; }
  catch { return false; /* Quota, privates Fenster : die Schale zeigt dann nichts */ }
}
