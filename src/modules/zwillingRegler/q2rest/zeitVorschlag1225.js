// ============================================================
//  Z1 · 25.12.2026 (ordre du Chef : « tt les parametres doivent etre bien regler ») — DIE FRISTEN UND ZIELE AUS DEM, WAS WIRKLICH PASSIERT IST.
//  Der Reiter « Schwellen » kannte nur die Schritte der Abläufe (schwellenVorschlag.js). Hier kommen alle anderen Fristen des Katalogs
//  (leitstand/fristenWirken.js) und die Ziele je Profil dazu. Messung : zwilling_zeiten_lesen_1225 (20261224018200), 90 Tage, nur Zahlen.
//  PUR : kein Netz, kein Schreiben. Jeder Vorschlag nennt seinen Grund mit den gezählten Fällen ; ohne Fälle kein Vorschlag, der Grund steht unter « Ohne Vorschlag ».
//
//  Fünf Regeln, je nachdem, wozu die Zahl da ist :
//   ziel        die kleinste Zahl, mit der 8 von 10 Fällen rechtzeitig gewesen wären (dieselbe Regel wie bei den Schritten ; offene Fälle über der Zahl zählen als zu spät) ;
//   erinnerung  erinnert wird, wenn die meisten von allein geantwortet haben : 8 von 10 für die erste, 19 von 20 für die zweite ;
//   vorwarnung  so früh warnen, dass 19 von 20 Fällen noch vor dem Ablauf erledigt waren ;
//   vorlauf     so viele Tage vor dem Montag, wie 8 von 10 Zusagen schon da waren ;
//   alter       eine Messung gilt als alt, wenn sie älter ist als 19 von 20 heute.
//  Vier Grenzen (gegen die echten Zahlen vom 25.12. geprüft : ohne sie hieß es « Tankbeleg in 14 Tagen » und « 47 Leistungsnachweise dürfen fehlen ») :
//   eine Frist wird höchstens doppelt so lang wie ihr Standard ; fehlen mehr Antworten als da sind, wird nicht später erinnert ;
//   unter 12 Fällen wird keine Vorwarnung kürzer ; ein Ziel über 0 gibt es nur bei mehr als 10 Fällen, und dann die Hälfte von heute.
// ============================================================
import { fristenKatalog } from "../leitstand/fristenWirken.js";
import { zieleDefinition } from "../leitstand/ziele.js";
import { istProfil, DROLE_LABEL } from "../../../lib/roles.js";
import { einordnung, KLASSEN, WEITERE, PLAN_KLASSE } from "../../signale1216/signalStandard.js";
import { ZIEL_ANTEIL, SICHER_AB } from "./schwellenVorschlag.js";

export const FAST_ALLE = 0.95;
/** Weiter als das Doppelte seines Standards wird eine Frist nicht : sonst meldet sie nichts mehr. */
export const HOECHSTENS = 2;
/** Bis hierher ist die Null in Reichweite, das Ziel bleibt 0. */
export const NULL_NAH = 10;
/** Ziele, bei denen jeder einzelne Fall ein Verstoß oder ein Schaden wäre : die Null bleibt, egal was gestern war. */
export const NULL_BLEIBT = Object.freeze({
  "verwaltung:nachweis_schicht": "Ohne gültigen Nachweis darf niemand arbeiten.",
  "fuhrpark:tuev": "Ein Fahrzeug ohne TÜV darf nicht fahren.",
  "lohn:monatsabschluss": "Der Lohn muss jeden Monat pünktlich stimmen.",
  "einsatzleiter:unbesetzt": "Eine Schicht ohne Person fällt aus.",
});

const zahl = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");
const EINHEIT = { stunden: ["Stunde", "Stunden"], tage: ["Tag", "Tagen"], werktage: ["Werktag", "Werktagen"] };
export const dauerText = (n, einheit) => `${zahl(n)} ${EINHEIT[einheit][Number(n) === 1 ? 0 : 1]}`;
const dauerNom = (n, einheit) => (Number(n) === 1 || einheit === "stunden" ? dauerText(n, einheit) : `${zahl(n)} ${{ tage: "Tage", werktage: "Werktage" }[einheit]}`);   // « 2 Tage vor », « 3 Werktage sind »
const liste = (v) => (Array.isArray(v) ? v : []);
const vonZahl = (a, n) => `${a} von ${n}`;

/** Welche Messung zu welcher Frist gehört, nach welcher Regel, und wie die Fälle heißen. Die erste Quelle mit Fällen gilt. */
const Q = (regel, faelle, tun, quellen, mehr = {}) => Object.freeze({ regel, faelle, tun, quellen, ...mehr });
export const ZEITEN = Object.freeze({
  "objektiv:entscheidung_2t": Q("ziel", "Entscheidungen", "gefallen", ["objektiv:entscheidung_2t/liste"]),
  "objektiv:blockiert_2t": Q("ziel", "blockierten Aufgaben", "gelöst", ["objektiv:blockiert_2t/liste"]),
  "objektiv:abwesenheit_tag": Q("ziel", "Abwesenheiten", "geklärt", ["objektiv:abwesenheit_tag/liste"]),
  "objektiv:vorschuss_2t": Q("ziel", "Vorschuss-Anträgen", "entschieden", ["objektiv:vorschuss_2t/vorschuss"]),
  "objektiv:ln_3t": Q("ziel", "angekommenen Leistungsnachweisen", "nach dem Ende der Woche da", ["objektiv:ln_3t/ln"]),
  "objektiv:ruecklauf_2t": Q("ziel", "Leistungsnachweisen", "geprüft", ["objektiv:ruecklauf_2t/ln_geprueft", "objektiv:ruecklauf_2t/liste"]),
  "objektiv:beleg_48h": Q("ziel", "Tankbelegen", "geprüft", ["objektiv:beleg_48h/tankbelege_geprueft", "objektiv:beleg_48h/liste"]),
  "objektiv:nk_5t": Q("ziel", "Nichtkonformitäten", "bewertet", ["objektiv:nk_5t/liste"]),
  "objektiv:plan_bestaetigt": Q("vorlauf", "Zusagen", "da", []),
  "relance:bestaetigung:1": Q("erinnerung", "Zusagen", "da", ["relance:bestaetigung/zusagen"]),
  "relance:bestaetigung:2": Q("erinnerung", "Zusagen", "da", ["relance:bestaetigung/zusagen"], { zweite: "relance:bestaetigung:1" }),
  "relance:bestaetigung_einsatzplanung:1": Q("erinnerung", "Zusagen", "da", ["relance:bestaetigung/zusagen"]),
  "relance:bestaetigung_einsatzplanung:2": Q("erinnerung", "Zusagen", "da", ["relance:bestaetigung/zusagen"], { zweite: "relance:bestaetigung_einsatzplanung:1" }),
  "relance:aufgabe_eskalation": Q("erinnerung", "überfälligen Aufgaben", "erledigt", ["relance:aufgabe_eskalation/liste"]),
  "relance:nachtrag": Q("erinnerung", "Nachträgen", "entschieden", ["relance:nachtrag/nachtraege"]),
  "relance:ln_nachweis": Q("erinnerung", "Leistungsnachweisen", "nach der Schicht da", ["relance:ln_nachweis/ln"]),
  "vorwarnung:nachweis": Q("vorwarnung", "Nachweisen", "erneuert", ["vorwarnung:nachweis/liste"]),
  "vorwarnung:fahrzeug_tuev_laeuft_ab#2": Q("vorwarnung", "TÜV-Terminen", "erledigt", ["vorwarnung:fahrzeug_tuev_laeuft_ab#2/liste"]),
  "vorwarnung:fuehrerschein_laeuft_ab#2": Q("vorwarnung", "Führerscheinen", "erneuert", ["vorwarnung:fuehrerschein_laeuft_ab#2/liste"]),
  "vorwarnung:abfahrt": Q("vorwarnung", "Absagen und Tauschen", "geklärt", ["vorwarnung:abfahrt/liste"]),
  "veraltet:messung": Q("alter", "Messungen", "frisch", []),
});
/** Warum eine Frist des Katalogs keine eigene Messung hat. */
const OHNE_MASS = Object.freeze([
  [/^schritt:/, null],   // die Schritte der Abläufe : schwellenVorschlag.js
  [/^relance:netz:/, "Folgt den Fristen der Ablauf-Schritte, die oben eigene Vorschläge haben."],
  [/#1$/, "Nur ein früher Hinweis. Entscheidend ist die zweite Vorwarnung."],
  [/#3$/, "Nur der letzte Hinweis. Entscheidend ist die zweite Vorwarnung."],
  [/^relance:signal:(vortag|bericht)$/, "Hat eine feste Uhrzeit."],
]);

/** Die Reihe « unter » als sortierte Zahlen, nur ganze Werte ab 1. */
const stufen = (z) => Object.keys((z && z.unter) || {}).map(Number).filter((w) => Number.isInteger(w) && w >= 1).sort((a, b) => a - b);
/** Mehrere Meldungsarten einer Klasse → eine Messung. */
function zusammen(zeilen) {
  const l = zeilen.filter(Boolean); if (!l.length) return null;
  const sum = (feld) => Object.fromEntries(stufen(l[0]).map((w) => [w, l.reduce((n, z) => n + (Number((z[feld] || {})[w]) || 0), 0)]));
  return { fertig: l.reduce((n, z) => n + Number(z.fertig), 0), offen: l.reduce((n, z) => n + Number(z.offen), 0), unter: sum("unter"), offen_ab: sum("offen_ab") };
}

function basisVon(k, m) {
  const f = liste(m.fristen).find((x) => x[0] === k.art && x[1] === k.element && x[2] === "firma" && x[4] === k.einheit);
  return { schwelle: k.wo, ziel: "", art: "zeit", fristArt: k.art, element: k.element, einheit: k.einheit, gesetzt: !!f, aktuell: f ? Number(f[3]) : k.hier };
}
const nichts = (b, grund, stichprobe = 0) => ({ ohne: { ...b, grund, stichprobe } });
function fertig(b, wert, begruendung, stichprobe) {
  return { vorschlag: { ...b, id: `zeit:${b.fristArt}:${b.element}:${zahl(b.aktuell)}>${wert}`, vorschlag: wert, richtung: wert < b.aktuell ? "enger" : "weiter", begruendung, stichprobe, sicher: stichprobe >= SICHER_AB } };
}

/** Der Vorschlag für eine Frist des Katalogs. `m` : die Antwort von zwilling_zeiten_lesen_1225 ; `vorher` : die schon berechneten (für die zweite Erinnerung). */
export function zeitVorschlag(k, m, vorher = new Map()) {
  const b = basisVon(k, m), key = `${k.art}:${k.element}`, zeiten = liste(m.zeiten);
  let R = ZEITEN[key], z = null;
  const sig = /^relance:signal:([a-z]+)$/.exec(key);
  if (!R && sig && !/^(vortag|bericht)$/.test(sig[1]) && KLASSEN[sig[1]]) {
    R = Q("ziel", `Meldungen „${KLASSEN[sig[1]].name}“`, "erledigt", []);
    z = zusammen(zeiten.filter((x) => x.quelle === "meldungen" && x.einheit === k.einheit && klasseVon(String(x.element).slice(7)) === sig[1]));
  }
  if (!R) { const o = OHNE_MASS.find(([re]) => re.test(key)); return o && o[1] == null ? null : nichts(b, o ? o[1] : "Dafür gibt es noch keine Messung."); }
  if (R.regel === "alter") {
    const F = m.frische || {}, n = Number(F.n) || 0, alt = Number(F.p95_std);
    if (!n || F.p95_std == null) return nichts(b, "Kein offener Fall, dessen Alter messbar wäre.");
    const w = [6, 12, 24, 36, 48, 72, 96, 168].find((x) => x >= alt);
    if (!w || w === b.aktuell || w > k.hier * HOECHSTENS) return nichts(b, w === b.aktuell ? `Passt: 19 von 20 Messungen sind höchstens ${dauerNom(alt, "stunden")} alt.` : `19 von 20 Messungen sind bis zu ${dauerText(alt, "stunden")} alt. Hier fehlen neue Messungen, keine andere Grenze.`, n);
    return fertig(b, w, `19 von 20 der ${n} offenen Fälle wurden in den letzten ${dauerText(alt, "stunden")} neu gemessen. Was älter ist als ${dauerText(w, "stunden")}, ist wirklich alt.`, n);
  }
  if (R.regel === "vorlauf") {
    const l = liste(m.vorlauf).map(([tage, , da, alle]) => ({ tage: Number(tage), da: Number(da), alle: Number(alle) })), n = l.length ? l[0].alle : 0;
    if (!n) return nichts(b, "In den letzten 90 Tagen wurde kein Plan gesendet.");
    const ok = l.filter((x) => x.tage >= 1 && x.da / x.alle >= ZIEL_ANTEIL).sort((a, c) => c.tage - a.tage)[0], jetzt = l.find((x) => x.tage === b.aktuell);
    if (!ok) { const eins = l.find((x) => x.tage === 1); return nichts(b, `Nur ${vonZahl(eins ? eins.da : 0, n)} Zusagen waren einen Tag vor dem Montag da. Hier hilft früheres Senden, keine andere Frist.`, n); }
    if (ok.tage === b.aktuell) return nichts(b, `Passt: ${vonZahl(ok.da, n)} Zusagen waren ${dauerNom(ok.tage, "tage")} vor dem Montag da.`, n);
    return fertig(b, ok.tage, `${vonZahl(ok.da, n)} Zusagen waren ${dauerNom(ok.tage, "tage")} vor dem Montag da${jetzt ? `, ${jetzt.da} waren es ${dauerNom(b.aktuell, "tage")} vorher` : ""}.`, n);
  }
  z = z || R.quellen.map((q) => { const [el, qu] = [q.slice(0, q.lastIndexOf("/")), q.slice(q.lastIndexOf("/") + 1)]; return zeiten.find((x) => x.element === el && x.quelle === qu && x.einheit === k.einheit); }).find((x) => x && Number(x.fertig) + Number(x.offen) > 0) || null;
  const n = z ? Number(z.fertig) : 0;
  if (!n) return nichts(b, z && Number(z.offen) ? `Noch keiner der ${z.offen} Fälle ist erledigt, es gibt noch keine Dauer.` : "In den letzten 90 Tagen kein gemessener Fall.");
  const W = stufen(z), da = (w) => Number(z.unter[w]) || 0;
  const alle = (w) => n + (R.regel === "ziel" ? Number((z.offen_ab || {})[w]) || 0 : 0);
  const soll = R.regel === "vorwarnung" || R.zweite ? FAST_ALLE : ZIEL_ANTEIL;
  const erste = R.zweite ? (vorher.get(R.zweite) != null ? vorher.get(R.zweite) : 0) : 0;
  const w = W.find((x) => x > erste && da(x) / alle(x) >= soll);
  const satz = (x) => `${vonZahl(da(x), alle(x))} ${R.faelle} waren in weniger als ${dauerText(x, k.einheit)} ${R.tun}`;
  const grenze = k.hier * HOECHSTENS;
  if (R.regel === "ziel" && (!w || w > grenze)) {   // so weit wie erlaubt, wenn dann wenigstens die Hälfte rechtzeitig ist
    const x = [...W].reverse().find((y) => y <= grenze && da(y) / alle(y) >= 0.5);
    if (x === b.aktuell && da(x)) return nichts(b, `Bleibt: ${satz(x)}. Länger als das Doppelte des Standards wird eine Frist nicht.`, n);
    if (x && x > b.aktuell && da(x) > da(b.aktuell)) return fertig(b, x, `${satz(x)}, mit ${dauerText(b.aktuell, k.einheit)} nur ${da(b.aktuell)}. Länger als das Doppelte des Standards wird eine Frist nicht.`, n);
  }
  if (R.regel === "erinnerung" && w > b.aktuell && Number(z.offen) > n) return nichts(b, `Bleibt: ${z.offen} von ${n + Number(z.offen)} ${R.faelle} fehlen noch. Später erinnern hilft hier nicht.`, n);
  if (w > grenze) return nichts(b, `Erst nach ${dauerText(w, k.einheit)} waren genug ${R.faelle} ${R.tun}. Hier fehlt etwas anderes als Zeit.`, n);
  if (R.regel === "vorwarnung" && w < b.aktuell && n < SICHER_AB) return nichts(b, `Bleibt: Erst ${n} gemessene Fälle. Das ist zu wenig, um später zu warnen.`, n);
  if (!w) { const max = W[W.length - 1]; return nichts(b, `Auch nach ${dauerText(max, k.einheit)} waren erst ${vonZahl(da(max), alle(max))} ${R.faelle} ${R.tun}. Hier fehlt etwas anderes als Zeit.`, n); }
  if (w === b.aktuell) return nichts(b, `Passt: ${satz(w)}.`, n);
  return fertig(b, w, `${satz(w)}. ${R.regel === "ziel" ? (w < b.aktuell ? `${dauerNom(b.aktuell, k.einheit)} sind länger als nötig.` : z.unter[b.aktuell] != null ? `Mit ${dauerText(b.aktuell, k.einheit)} wären es nur ${vonZahl(da(b.aktuell), alle(b.aktuell))}.` : "")
    : R.regel === "vorwarnung" ? "So bleibt vor dem Ablauf genug Zeit." : R.zweite ? "Wer dann noch fehlt, braucht einen Anruf." : "Wer dann noch fehlt, meldet sich meist nicht von allein."}`.trim(), n);
}
const klasseVon = (typ) => (PLAN_KLASSE[typ] ? PLAN_KLASSE[typ] : Object.prototype.hasOwnProperty.call(WEITERE, typ) ? einordnung(typ).klasse : null);

/** Der Vorschlag für ein Ziel je Profil : wie viele Fälle zugleich zu spät sein dürfen. Gemessen an den letzten 28 Tagen, jeden Tag um Mitternacht. */
export function profilzielVorschlag([profil, ziel, wert, standard], m) {
  const d = zieleDefinition(profil), z = d && (d.ziele.find((x) => x.id === ziel) || (d.def.ziele || []).find((x) => x.id === ziel)), key = `${profil}:${ziel}`, aktuell = Number(wert);
  const b = { schwelle: z ? z.text : ziel, ziel: istProfil(profil) ? DROLE_LABEL[profil] : profil, art: "profilziel", profil, zielId: ziel, einheit: "faelle", aktuell, gesetzt: true, standard: standard === true };
  if (NULL_BLEIBT[key]) return aktuell === 0 ? nichts(b, `Bleibt bei 0. ${NULL_BLEIBT[key]}`) : fertigZiel(b, 0, NULL_BLEIBT[key], 28);
  const seit = Math.min(28, Math.max(0, Math.floor((Date.parse(m.am) - Date.parse(`${m.liste_seit}T00:00:00Z`)) / 86400000)));
  const Z = m.ziele_spaet, spaet = Z ? Z[`objektiv:${ziel}`] : null, reihen = spaet ? [spaet] : liste(z && z.regeln).map((r) => (m.ziele || {})[r]).filter(Array.isArray);
  if (!reihen.length || !seit) return nichts(b, "Dieses Ziel wird erst auf dem Schirm gezählt, ein Verlauf fehlt noch.");
  const tage = reihen[0].map((_, i) => reihen.reduce((n, r) => n + (Number(r[i]) || 0), 0)).slice(-seit), n = tage.length, heute = tage[n - 1], art = spaet ? "zu spät" : "offen";
  const wort = (x) => (x === 0 ? `nichts ${art}` : x === 1 ? `1 Fall ${art}` : `${x} Fälle ${art}`), w = heute > NULL_NAH ? Math.ceil(heute / 2) : 0;
  if (w === aktuell) return nichts(b, `Passt: Zuletzt ${heute > 1 ? "waren" : "war"} ${wort(heute)}${aktuell === 0 && heute ? ", die 0 ist in Reichweite" : ""}.`, n);
  if (aktuell > 0 && w > aktuell) return nichts(b, `Bleibt: Zuletzt ${wort(heute)}. Ein Ziel wird nicht leichter, weil es verfehlt wird.`, n);
  return fertigZiel(b, w, w > 0 ? `Zuletzt ${wort(heute)}, ${tage.some((x) => x === 0) ? "0 war selten" : "0 wurde nie erreicht"}. Der erste Schritt ist die Hälfte.` : `Zuletzt ${wort(heute)}. Die 0 ist in Reichweite.`, n);
}
const fertigZiel = (b, wert, begruendung, n) => ({ vorschlag: { ...b, id: `profilziel:${b.profil}:${b.zielId}:${b.aktuell}>${wert}`, vorschlag: wert, richtung: wert < b.aktuell ? "enger" : "weiter", begruendung, stichprobe: n, sicher: n >= 14 } });

/** Alle Vorschläge aus einer Messung : { vorschlaege, ohne }. Nicht gelesen : beide leer. */
export function zeitVorschlaege(m, katalog = fristenKatalog()) {
  const aus = { vorschlaege: [], ohne: [] }; if (!m || m.fehler || !Array.isArray(m.zeiten) && !m.am) return aus;
  const gerechnet = new Map(), nimm = (r) => { if (r && r.vorschlag) aus.vorschlaege.push(r.vorschlag); else if (r && r.ohne) aus.ohne.push(r.ohne); };
  for (const k of katalog) { if (/[<>]/.test(k.element)) continue; const r = zeitVorschlag(k, m, gerechnet); nimm(r); const x = r && (r.vorschlag || r.ohne); if (x) gerechnet.set(`${k.art}:${k.element}`, r.vorschlag ? x.vorschlag : x.aktuell); }
  for (const p of liste(m.profilziele)) nimm(profilzielVorschlag(p, m));
  aus.vorschlaege.sort((x, y) => (y.sicher - x.sicher) || (y.stichprobe - x.stichprobe) || x.id.localeCompare(y.id));
  return aus;
}
