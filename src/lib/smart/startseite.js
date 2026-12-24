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
import { KOMPASS_SCHWERPUNKT } from "../kompass.js";
import { isoWeek, formatFuer } from "../dates.js"; import { nurSehenRang } from "../nurSehen.js";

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
    const n = /:gesamt$|^rechnung_fehlt:aelter\|/.test(txt(a.id)) && Number.isInteger(a.anzahl) && a.anzahl > 0 ? a.anzahl : 1; if (g) { g.zahl += n; return; }   // P033-F2 : une source qui n'est qu'un compte (« …:gesamt ») apporte son nombre
    je.set(r, { regel: r, ic: a.ic || null, text: txt(a.text), schwere: a.schwere || null, zahl: n, erste: a, pos: i });
  });
  return [...je.values()]
    .sort((x, y) => (nurSehenRang(x.erste) - nurSehenRang(y.erste)) || (y.zahl - x.zahl) || (x.pos - y.pos))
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
  try { return formatFuer("de-DE", { weekday: "long", day: "numeric", month: "long" }).format(jetzt); }
  catch { return ""; }
}

/** Hotfix 02.11. (Inhaber) : « la KW affichée est toujours la KW actuelle » —
 *  aus der Uhr (Berlin), nie aus einer gewählten Woche. */
export function startKw(jetzt = new Date()) {
  if (!(jetzt instanceof Date) || Number.isNaN(jetzt.getTime())) return "";
  const kw = isoWeek(jetzt);
  return Number.isFinite(kw) ? `KW ${kw}` : "";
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
    wochentag: ok ? formatFuer("de-DE", { weekday: "long", day: "numeric", month: "long" }).format(d) : txt(n.tag),
    uhrzeit: txt(n.uhrzeit) || null,
    heute: txt(n.tag) === heute,
  };
}

// ============================================================
//  r363.8 · 02.11.2026 — HOTFIX EMPFANG : DIE ZAHLEN, DIE FÜR DIESES PROFIL
//  ZÄHLEN. Inhaber, 02.11. : « c'est très beau, mais ça doit être plus
//  imposant… et les chiffres doivent être vrais et s'actualiser » ; « les
//  chiffres là doivent être des chiffres importants qui renseignent sur
//  quelque chose de très wichtig selon le profil qui se connecte ».
//
//  NICHTS ERFUNDEN. Die Kennzahlen sind die offenen Aufgaben des Kompass je
//  Regel, und zwar NUR die Regeln, die `KOMPASS_SCHWERPUNKT` für dieses
//  Profil an die Spitze stellt (der Schwerpunkt des Berufs, §9 / SMART v1
//  §5), in dieser Reihenfolge. Eine Regel ohne offene Aufgabe erscheint
//  nicht : ein fehlender Eintrag ist kein gemessenes « 0 ». Profile ohne
//  Schwerpunkt (oder ohne offenen Schwerpunkt-Punkt) bekommen keine
//  Kennzahl — der Kopf zeigt dann groß, was offen und was fällig ist.
// ============================================================
/** Wie viele Kennzahlen der Kopf höchstens trägt (einstellbar). */
export const START_KENNZAHLEN = 3;

/**
 * Die Kennzahlen des Profils : offene Aufgaben je Schwerpunkt-Regel.
 * @returns [{ regel, ic, text, schwere, zahl, erste }] in der Reihenfolge des
 *          Schwerpunkts ; leer, wenn nichts gelesen oder nichts offen ist.
 */
export function startKennzahlen(kompass, profil, max = START_KENNZAHLEN) {
  const liste = KOMPASS_SCHWERPUNKT[txt(profil)];
  if (!Array.isArray(liste) || !liste.length) return [];
  const alle = startKacheln(kompass, Number.MAX_SAFE_INTEGER);
  const je = new Map(alle.map((k) => [k.regel, k]));
  return liste.map((r) => je.get(r)).filter(Boolean).slice(0, Math.max(0, max));
}

/** Die Kacheln OHNE die Regeln, die schon als Kennzahl oben stehen. */
export function startKachelnOhne(kompass, ohne = [], max = START_KACHELN) {
  const weg = new Set((ohne || []).map((k) => (k && typeof k === "object" ? k.regel : k)));
  return startKacheln(kompass, Number.MAX_SAFE_INTEGER).filter((k) => !weg.has(k.regel)).slice(0, Math.max(0, max));
}

/** « Stand 10:42 » : wann die Zahlen zuletzt gerechnet wurden (Ortszeit). */
export function startStand(jetzt = new Date()) {
  const d = jetzt instanceof Date ? jetzt : new Date(jetzt);
  if (Number.isNaN(d.getTime())) return "";
  const p = (x) => String(x).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * Die Kennzahlen des Mitarbeiters, aus dem, was `lageMitarbeiter` gelesen hat :
 * Schichten in den nächsten 7 Tagen, Nachweise, die in 30 Tagen ablaufen
 * (« heute offen » trägt schon die Kachel « Heute zu tun »). Ein nicht
 * gelesener Horizont liefert keine Zahl.
 * @returns [{ id, zahl, wort, schwere }]
 */
export function startMaKennzahlen(lage) {
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const von = (id) => hz.find((h) => h && h.id === id) || null;
  const gelesenH = (h) => !!(h && h.stand !== "nicht_gelesen");
  const out = [];
  const woche = von("woche");
  if (gelesenH(woche)) {
    const n = woche.schichten || 0;
    out.push({ id: "woche", zahl: n, wort: n === 1 ? "Schicht in 7 Tagen" : "Schichten in 7 Tagen", schwere: "info" });
  }
  const monat = von("monat");
  if (gelesenH(monat) && monat.nachweise && monat.nachweise.gelesen) {
    const n = (monat.nachweise.liste || []).length;
    if (n > 0) out.push({ id: "nachweise", zahl: n, wort: n === 1 ? "Nachweis läuft ab" : "Nachweise laufen ab", schwere: "rot" });
  }
  return out;
}
