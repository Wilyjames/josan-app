// ============================================================
//  r363.8 · 01.11.2026 — DIE STARTSEITE, WARM (K1-BAU-START).
//
//  Inhaber, 01.11.2026, über Deploy : « L'écran d'accueil sur le tél est très
//  très moche… même sur le desktop. L'accueil dans l'application doit être
//  chaleureux. Ça doit être une page très belle, très très rafraîchissante,
//  qui donne envie. Ça, c'est trop morose. »
//
//  NUR LESEN, NICHTS ERFINDEN. Diese Datei ordnet, was der Kompass
//  (`lib/kompass.js`) und die Lage (`lib/smart/lage.js`) schon geliefert
//  haben, für die Begrüßungsseite :
//   · die KACHELN : die offenen Aufgaben je Regel gezählt (eine Kachel je
//     Regel, die größten zuerst, bei Gleichstand die Reihenfolge des Kompass,
//     der schon nach Dringlichkeit ordnet). Jede Kachel trägt die erste
//     Aufgabe ihrer Regel, deren Tür (`aktion.view`) dorthin führt, wo man
//     handelt. Keine Zahl, die der Kompass nicht schon zählt.
//   · die DREI DRINGENDSTEN : die ersten drei Aufgaben des Kompass, in seiner
//     Reihenfolge (Schwerpunkt des Profils, dann Rang der Warteschlange).
//   · Tageszeit-Zeichen und Datum für die Begrüßung.
//  Ohne React und ohne DOM, damit eine Bank es ohne Browser lesen kann.
// ============================================================

/** Wie viele Kacheln die Startseite zeigt (einstellbar). */
export const START_KACHELN = 4;
/** Wie viele Aufgaben vor « Alle Aufgaben » stehen (einstellbar). */
export const START_DRINGEND = 3;

const txt = (v) => (v == null ? "" : String(v)).trim();
const gelesen = (k) => !!(k && k.gelesen === true && Array.isArray(k.aufgaben));

/**
 * Die Kacheln : offene Aufgaben je Regel.
 * @param kompass  was `kompassFuerProfil` rendert (über `lage.kompass`)
 * @returns [{ regel, ic, text, schwere, zahl, erste }] — leer, wenn der
 *          Kompass nicht gelesen wurde (dann zählt die Seite nichts).
 */
export function startKacheln(kompass, max = START_KACHELN) {
  if (!gelesen(kompass)) return [];
  const je = new Map();
  kompass.aufgaben.forEach((a, i) => {
    if (!a || !a.aktion || !txt(a.aktion.view)) return;
    const r = txt(a.regel) || txt(a.id);
    const g = je.get(r);
    if (g) { g.zahl += 1; return; }
    je.set(r, { regel: r, ic: a.ic || null, text: txt(a.text), schwere: a.schwere || null, zahl: 1, erste: a, pos: i });
  });
  return [...je.values()]
    .sort((x, y) => (y.zahl - x.zahl) || (x.pos - y.pos))
    .slice(0, Math.max(0, max))
    .map((k) => ({ regel: k.regel, ic: k.ic, text: k.text, schwere: k.schwere, zahl: k.zahl, erste: k.erste }));
}

/**
 * Die dringendsten Aufgaben, in der Reihenfolge des Kompass.
 * `namen` : Baustelle, Tag und Person, einmal je Name (wie die Karte des
 * Kompass sie zeigt).
 */
export function startDringend(kompass, n = START_DRINGEND) {
  if (!gelesen(kompass)) return [];
  return kompass.aufgaben.filter((a) => a && a.aktion && txt(a.aktion.view)).slice(0, Math.max(0, n)).map((a) => ({
    id: a.id, regel: a.regel, ic: a.ic || null, text: txt(a.text), schwere: a.schwere || null,
    aktion: a.aktion,
    namen: [...new Set([a.baustelle, a.tag, a.person].map(txt).filter(Boolean))].join(" · ") || null,
  }));
}

/** Das Zeichen der Tageszeit, zu `grussFuer` passend (gleiche Grenzen). */
export function startTageszeit(jetzt = new Date()) {
  const h = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt.getHours() : 12;
  return h < 5 ? "🌙" : h < 11 ? "🌅" : h < 18 ? "☀️" : "🌇";
}

/** Das Datum der Begrüßung : « Sonntag, 1. November » (Ortszeit des Geräts). */
export function startDatum(jetzt = new Date()) {
  if (!(jetzt instanceof Date) || Number.isNaN(jetzt.getTime())) return "";
  try { return jetzt.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }); }
  catch { return ""; }
}

/**
 * Die nächste Schicht des Mitarbeiters, für seine Begrüßung : was
 * `lageMitarbeiter` schon aus `nextShifts` gelesen hat (`lage.naechste`).
 * @returns { baustelle, tag, wochentag, uhrzeit, heute } oder null
 */
export function startNaechste(lage, jetzt = new Date()) {
  const n = lage && lage.naechste;
  if (!n || !txt(n.tag)) return null;
  const d = new Date(`${txt(n.tag)}T12:00:00`);
  const ok = !Number.isNaN(d.getTime());
  const p = (x) => String(x).padStart(2, "0");
  const heute = jetzt instanceof Date && !Number.isNaN(jetzt.getTime())
    ? `${jetzt.getFullYear()}-${p(jetzt.getMonth() + 1)}-${p(jetzt.getDate())}` : "";
  return {
    baustelle: txt(n.baustelle) || null,
    tag: txt(n.tag),
    wochentag: ok ? d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) : txt(n.tag),
    uhrzeit: txt(n.uhrzeit) || null,
    heute: txt(n.tag) === heute,
  };
}
