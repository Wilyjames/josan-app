// ============================================================
//  DIE ORDNUNG DER MODULE — Ausgabe und Rückgabe, je Baustelle, nach KW.
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) :
//  « on doit bien différencier le Ausgabe et le Rückgabe. … Et ça doit être
//  par Baustelle. … Tout doit être trié par Kalenderwoche. »
//  Und ~09:30Z : « je veux un système d'ordre dans les modules … Tout doit
//  être bien sortiert. Et on doit rapidement voir les requirements qui
//  viennent des Mitarbeiter dans ces modules-là. »
//  Frühere Fundstelle (30.10., als wörtlich zitiert) : #43 6534206218.
//
//  DIESE DATEI IST REIN : keine I/O, keine Uhr (ausser dem Standard `jetzt`
//  der KW, vom Aufrufer überschreibbar), kein React. Das Modul liefert seine
//  Einträge schon gelesen ; hier wird nur geordnet.
//
//  KEINE ZWEITE KW-RECHNUNG. Die Woche eines Eintrags ist `kwVon`, die
//  Wochenprüfung `inKw`, der Schlüssel `kwSchluessel`, das Etikett
//  `kwLabel` — alles aus `modulNavigation.js` (K1-NAVI, feat/modul-navigation),
//  derselbe Hausschlüssel wie die LN-Eingangstafel (7078fbc36). Der Name einer
//  Baustelle wird mit `suchFalten` verglichen (lib/maSuche.js), wie die Suche.
//
//  EIN EINTRAG hat die Form, die das Modul ihm gibt, und mindestens :
//    { id, baustelle, datum }    datum = « AAAA-MM-JJ », ein Instant oder Date
//  optional : status, typ, kws (mehrere Wochen, Schlüssel « 2026-W44 »).
// ============================================================
import { kwVon, kwAus, kwSchluessel, kwLabel, inKw } from "./modulNavigation.js";
import { suchFalten } from "../../lib/maSuche.js";

export const OHNE_BAUSTELLE = "__ohne__";
export const OHNE_BAUSTELLE_LABEL = "Ohne Baustelle";

const txt = (v) => String(v == null ? "" : v).trim();

/** Der Vergleichsschlüssel einer Baustelle : derselbe Name in anderer
 *  Schreibweise (« Mannheim Rbf » / « mannheim rbf ») ist dieselbe Baustelle. */
export function baustelleSchluessel(name) {
  const s = suchFalten(txt(name)).replace(/\s+/g, " ").trim();
  return s || OHNE_BAUSTELLE;
}

/** Das Datum eines Eintrags als Zeitwert (für die Sortierung) ; ohne Datum 0. */
function zeitwert(d) {
  if (d == null || d === "") return 0;
  const x = d instanceof Date ? d.getTime() : Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(String(d)) ? `${d}T12:00:00Z` : d);
  return Number.isFinite(x) ? x : 0;
}

/** Liegt der Eintrag in der KW ? Ein Eintrag mit `kws` (z. B. ein LN über
 *  zwei Wochen) steht in JEDER seiner Wochen. Ohne KW-Wahl : ja. */
export function eintragInKw(e, kw) {
  if (!kwAus(kw)) return true;
  if (e && Array.isArray(e.kws) && e.kws.length) return e.kws.includes(kwSchluessel(kw));
  return inKw(e && e.datum, kw);
}

/** Der Ordnungszustand : { kw, baustelle, status, typ }. Leere Felder filtern nicht. */
export function ordnungFiltern(liste, zustand = {}) {
  const { kw = null, baustelle = "", status = "", typ = "" } = zustand || {};
  const bs = txt(baustelle);
  return (Array.isArray(liste) ? liste : []).filter((e) => e
    && eintragInKw(e, kw)
    && (!bs || baustelleSchluessel(e.baustelle) === bs)
    && (!txt(status) || txt(e.status) === txt(status))
    && (!txt(typ) || txt(e.typ) === txt(typ)));
}

const DE = new Intl.Collator("de-DE", { sensitivity: "base", numeric: true });

/** Je Baustelle gruppiert, Baustellen alphabetisch, « Ohne Baustelle » zuletzt ;
 *  in der Gruppe das Neueste zuerst. Jede Gruppe : { schluessel, label, anzahl, eintraege }. */
export function nachBaustelle(liste) {
  const m = new Map();
  for (const e of Array.isArray(liste) ? liste : []) {
    if (!e) continue;
    const s = baustelleSchluessel(e.baustelle);
    const g = m.get(s) || { schluessel: s, label: s === OHNE_BAUSTELLE ? OHNE_BAUSTELLE_LABEL : txt(e.baustelle), anzahl: 0, eintraege: [] };
    g.eintraege.push(e);
    g.anzahl += 1;
    m.set(s, g);
  }
  const gruppen = [...m.values()];
  for (const g of gruppen) g.eintraege.sort((a, b) => zeitwert(b.datum) - zeitwert(a.datum) || DE.compare(txt(a.id), txt(b.id)));
  return gruppen.sort((a, b) => (a.schluessel === OHNE_BAUSTELLE) - (b.schluessel === OHNE_BAUSTELLE) || DE.compare(a.label, b.label));
}

/** Die Baustellen-Auswahl : jede Baustelle aus allen Listen EINMAL, mit ihrer
 *  Zahl in der gewählten KW. Eine Baustelle ohne Eintrag in dieser KW bleibt
 *  wählbar (Zahl 0) : die Auswahl springt nicht, wenn man die Woche wechselt. */
export function baustellenOptionen(listen = [], kw = null) {
  const m = new Map();
  for (const liste of listen) {
    for (const e of Array.isArray(liste) ? liste : []) {
      if (!e) continue;
      const s = baustelleSchluessel(e.baustelle);
      if (s === OHNE_BAUSTELLE) continue;
      const o = m.get(s) || { wert: s, label: txt(e.baustelle), anzahl: 0 };
      if (eintragInKw(e, kw)) o.anzahl += 1;
      m.set(s, o);
    }
  }
  return [...m.values()].sort((a, b) => DE.compare(a.label, b.label));
}

/**
 *  AUSGABE UND RÜCKGABE, GETRENNT. Beide Seiten werden mit DEMSELBEN Zustand
 *  geordnet (KW, Baustelle, Status, Typ) und je Baustelle gruppiert.
 *  `offen` zählt die Ausgaben, die das Modul als « noch nicht zurück »
 *  markiert (`e.offen === true`) — das Modul sagt es, hier wird nicht geraten.
 */
export function ausgabeRueckgabe({ ausgabe = [], rueckgabe = [] } = {}, zustand = {}) {
  const a = ordnungFiltern(ausgabe, zustand);
  const r = ordnungFiltern(rueckgabe, zustand);
  return {
    kw: kwAus(zustand && zustand.kw),
    kwLabel: kwLabel(zustand && zustand.kw),
    ausgabe: { anzahl: a.length, offen: a.filter((e) => e.offen === true).length, gruppen: nachBaustelle(a),
      // FAUTE-A2-partiels-17 (décision M1 13.11) : le non-rendu d'une KW PASSÉE ne sort plus du compteur — « davon N aus früheren KW »
      offenFrueher: kwAus(zustand && zustand.kw) ? ordnungFiltern(ausgabe, { ...(zustand || {}), kw: null }).filter((e) => e.offen === true && vorKw(e, zustand.kw)).length : 0 },
    rueckgabe: { anzahl: r.length, gruppen: nachBaustelle(r) },
    baustellen: baustellenOptionen([ausgabe, rueckgabe], zustand && zustand.kw),
  };
}

/** Neue Anfragen von Mitarbeitern : geordnet nach Baustelle, dann KW (neueste
 *  Woche zuerst). Gruppen : { schluessel, label, anzahl, wochen: [{ kw, label, eintraege }] }. */
export function anfragenNachBaustelleUndKw(liste, zustand = {}) {
  const treffer = ordnungFiltern(liste, { ...zustand, kw: null });
  return nachBaustelle(treffer).map((g) => {
    const w = new Map();
    for (const e of g.eintraege) {
      const k = kwVon(e.datum);
      const s = k ? kwSchluessel(k) : "";
      const x = w.get(s) || { kw: s, label: k ? kwLabel(k) : "Ohne Datum", eintraege: [] };
      x.eintraege.push(e);
      w.set(s, x);
    }
    return { ...g, wochen: [...w.values()].sort((a, b) => (b.kw || "").localeCompare(a.kw || "")) };
  });
}

/** A2-partiels-17 : le Eintrag est-il ENTIÈREMENT avant la KW choisie ? (toutes ses semaines `kws`, sinon celle de sa date) */
function vorKw(e, kw) {
  const z = kwSchluessel(kw);
  if (!z) return false;
  const ks = e && Array.isArray(e.kws) && e.kws.length ? e.kws : [kwSchluessel(kwVon(e && e.datum))];
  return ks.length > 0 && ks.every((k) => !!k && k < z);
}
