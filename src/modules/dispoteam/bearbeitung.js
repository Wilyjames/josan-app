// ============================================================
//  11.11.2026 · LOT E — « <Vorname> bearbeitet gerade ».
//
//  Wer im Büro eine Fiche zum Bearbeiten öffnet, meldet das im SELBEN Kanal
//  wie die Präsenz des Dispo-Teams (`dispo-praesenz`, hooks.js) : ein Feld
//  mehr in der eigenen Präsenz-Nutzlast, `b`. Kein zweiter Kanal, keine
//  Zeile in der Datenbank, kein Schlüssel.
//
//  WAS IM KANAL STEHT : `b = "<kennung>[,<kennung>]|<takt>"`. Die Kennung ist
//  ein Fingerabdruck von Art + Id der Fiche (`ficheKennung`) — nie ein Name,
//  nie ein Text der Fiche, nichts Medizinisches, nichts vom Lohn. Wer die
//  Fiche nicht selbst offen hat, kann die Kennung keiner Fiche zuordnen.
//
//  WER ES SIEHT : nur, wer im Kanal ist — also nie eine Mitarbeiter-Sitzung
//  (Policy 20261103140000 auf realtime.messages ; und nur die Dispo-Schale
//  baut den Kanal auf). Der Hinweis erscheint nur IN der Fiche selbst : wer
//  sie nicht öffnen darf, sieht ihn nie.
//
//  ERLISCHT VON SELBST : Tab zu → Realtime nimmt die Präsenz weg. Tab
//  eingefroren → der Takt (alle 20 s, nur solange ICH bearbeite UND der Tab
//  sichtbar ist) bleibt aus ; 60 s ohne neuen Takt und der Hinweis ist weg.
//  Gemessen wird mit der Uhr des EMPFÄNGERS (wann kam der Takt bei mir an),
//  nie mit der des Senders : zwei verstellte Uhren ändern nichts.
//
//  NULL KOSTEN, WENN NIEMAND BEARBEITET : kein Takt, keine Uhr, kein Feld.
//  NIE EINE SPERRE : der Hinweis ist ein Satz, er hält keine Eingabe auf.
// ============================================================
const clean = (s) => String(s == null ? "" : s).trim();

/** Takt des Senders und Frist des Empfängers. */
export const BEARBEITUNG_TAKT_MS = 20000;
export const BEARBEITUNG_AUS_MS = 60000;
/** Höchstens so viele Fiches je Sitzung im Kanal (ein Mensch bearbeitet nicht zehn zugleich). */
export const BEARBEITUNG_MAX = 4;

/** Der Fingerabdruck einer Fiche (cyrb53, 53 Bit, base36). Leer ohne Art oder Id. */
export function ficheKennung(art, id) {
  const a = clean(art), i = clean(id);
  if (!a || !i) return "";
  const s = a + "\u0000" + i;
  let h1 = 0xdeadbeef ^ 0x6a05, h2 = 0x41c6ce57 ^ 0x6a05;
  for (let n = 0; n < s.length; n++) {
    const c = s.charCodeAt(n);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const KENNUNG = /^[0-9a-z]{1,12}$/;

/** `b` lesen : { kennungen: [...], takt } — oder null, wenn es nicht unser Format ist. */
export function bearbeitungLesen(b) {
  const roh = clean(b);
  if (!roh || roh.length > 80) return null;
  const [links, takt = ""] = roh.split("|");
  const kennungen = links.split(",").filter((k) => KENNUNG.test(k)).slice(0, BEARBEITUNG_MAX);
  if (!kennungen.length || !/^\d{1,9}$/.test(takt)) return null;
  return { kennungen, takt: Number(takt) };
}

/** Der Vorname für den Satz : das erste Wort des Namens ; nie eine Adresse ; sonst « Jemand ». */
export function vornameFuer(name) {
  const n = clean(name);
  if (!n || n.includes("@")) return "Jemand";
  return n.split(/\s+/)[0].slice(0, 30) || "Jemand";
}

/** Der Satz : « Anna bearbeitet gerade » · « Anna und Ben bearbeiten gerade » · « Anna, Ben und 2 weitere bearbeiten gerade ». */
export function bearbeitetSatz(namen) {
  const l = [...new Set((Array.isArray(namen) ? namen : []).map(vornameFuer))];
  if (!l.length) return "";
  if (l.length === 1) return l[0] + " bearbeitet gerade";
  if (l.length === 2) return l[0] + " und " + l[1] + " bearbeiten gerade";
  return l[0] + ", " + l[1] + " und " + (l.length - 2) + (l.length === 3 ? " weitere Person" : " weitere") + " bearbeiten gerade";
}

/** Das Feld in die Präsenz-Nutzlast legen — nur, wenn ich gerade bearbeite. */
export function mitBearbeitung(nutzlast, b) {
  return clean(b) ? { ...nutzlast, b: clean(b) } : nutzlast;
}

// ------------------------------------------------------------
//  ① WAS ICH BEARBEITE (dieser Tab). Gezählt je Kennung : zwei Schirme
//  derselben Fiche melden sie einmal, und erst der letzte nimmt sie zurück.
// ------------------------------------------------------------
const meine = new Map();          // kennung → Anzahl offener Formulare
const meineHoerer = new Set();    // der Kanal (hooks.js) — sonst niemand
let takt = 0, taktUhr = null, meinB = "", sichtHoert = false;

const sichtbar = () => typeof document === "undefined" || document.visibilityState !== "hidden";

function meineRechnen() {
  // Ein verborgener Tab bearbeitet nicht « gerade » : das Feld fällt weg, bis er wieder da ist.
  const k = sichtbar() ? [...meine.keys()].slice(0, BEARBEITUNG_MAX) : [];
  const neu = k.length ? k.join(",") + "|" + takt : "";
  const anders = neu !== meinB;
  meinB = neu;
  // Die Uhr läuft nur, wenn ein Kanal zuhört UND etwas zu melden ist.
  const soll = k.length > 0 && meineHoerer.size > 0;
  if (soll && !taktUhr) taktUhr = setInterval(() => { takt = (takt + 1) % 1000000000; meineRechnen(); }, BEARBEITUNG_TAKT_MS);
  if (!soll && taktUhr) { clearInterval(taktUhr); taktUhr = null; }
  if (anders) for (const f of [...meineHoerer]) { try { f(); } catch { /* der Kanal bricht nie den Speicher */ } }
}
const sichtWechsel = () => meineRechnen();
function sichtHoeren(an) {
  if (typeof document === "undefined" || an === sichtHoert) return;
  sichtHoert = an;
  if (an) document.addEventListener("visibilitychange", sichtWechsel);
  else document.removeEventListener("visibilitychange", sichtWechsel);
}

/** Für useSyncExternalStore im Kanal-Hook : mein `b` ("" = ich bearbeite nichts). */
export function meineBearbeitungJetzt() { return meinB; }
export function meineBearbeitungAbonnieren(f) {
  meineHoerer.add(f); sichtHoeren(true); meineRechnen();
  return () => { meineHoerer.delete(f); if (!meineHoerer.size) sichtHoeren(false); meineRechnen(); };
}

/** Ich öffne eine Fiche zum Bearbeiten. Rendet die Rücknahme (einmal wirksam). */
export function bearbeitungBeginnen(art, id) {
  const k = ficheKennung(art, id);
  if (!k) return () => {};
  meine.set(k, (meine.get(k) || 0) + 1);
  meineRechnen();
  let fertig = false;
  return () => {
    if (fertig) return;
    fertig = true;
    const n = (meine.get(k) || 0) - 1;
    if (n > 0) meine.set(k, n); else meine.delete(k);
    meineRechnen();
  };
}

// ------------------------------------------------------------
//  ② WAS DIE ANDEREN BEARBEITEN (aus `presenceState()`).
// ------------------------------------------------------------
const gesehen = new Map();        // "<konto>#<sitzung>" → { konto, name, roh, kennungen, ts }
const hoerer = new Set();
let stand = Object.freeze({});    // kennung → "Name\u0001Name" (ein String je Fiche : stabiler Snapshot)
let ausUhr = null;

function standRechnen(jetzt = Date.now()) {
  const je = new Map();
  let naechste = Infinity;
  for (const [s, e] of gesehen) {
    const bis = e.ts + BEARBEITUNG_AUS_MS;
    if (bis <= jetzt) { gesehen.delete(s); continue; }
    if (bis < naechste) naechste = bis;
    for (const k of e.kennungen) {
      const m = je.get(k) || new Map();
      if (!m.has(e.konto)) m.set(e.konto, e.name);
      je.set(k, m);
    }
  }
  const neu = {};
  for (const [k, m] of je) neu[k] = [...m.values()].join("\u0001");
  const alt = stand;
  const gleich = Object.keys(neu).length === Object.keys(alt).length && Object.keys(neu).every((k) => alt[k] === neu[k]);
  if (ausUhr) { clearTimeout(ausUhr); ausUhr = null; }
  // Eine einzige Frist, auf das nächste Erlöschen — und keine, wenn niemand bearbeitet.
  if (naechste !== Infinity) ausUhr = setTimeout(() => { ausUhr = null; standRechnen(); }, Math.max(50, naechste - jetzt + 20));
  if (gleich) return;
  stand = Object.freeze(neu);
  for (const f of [...hoerer]) { try { f(); } catch { /* ein Schirm bricht nie den Speicher */ } }
}

/** Der Kanal hat sich bewegt (sync/join/leave). `meinKonto` : ich zähle nie zu « den anderen ». */
export function bearbeitungAusKanal(state, meinKonto = "", jetzt = Date.now()) {
  const ich = clean(meinKonto);
  const da = new Set();
  for (const [konto, metas] of Object.entries(state && typeof state === "object" ? state : {})) {
    const kid = clean(konto);
    if (!kid || kid === ich) continue;
    (Array.isArray(metas) ? metas : []).forEach((meta, i) => {
      const roh = clean(meta && meta.b);
      const gelesen = bearbeitungLesen(roh);
      if (!gelesen) return;
      const s = kid + "#" + (clean(meta && meta.presence_ref) || i);
      da.add(s);
      const alt = gesehen.get(s);
      // Derselbe Takt wie vorhin : kein neues Lebenszeichen, die Frist läuft weiter.
      if (alt && alt.roh === roh) { alt.name = clean(meta && meta.name) || alt.name; return; }
      gesehen.set(s, { konto: kid, name: clean(meta && meta.name), roh, kennungen: gelesen.kennungen, ts: jetzt });
    });
  }
  for (const s of [...gesehen.keys()]) if (!da.has(s)) gesehen.delete(s);
  standRechnen(jetzt);
}

/** Abbau der Schale, Abweisung des Kanals : nichts bleibt. */
export function bearbeitungLeeren() {
  gesehen.clear();
  standRechnen();
}

export function bearbeitungAbonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
/** Wer (außer mir) bearbeitet diese Fiche gerade ? Ein stabiler String ("" = niemand). */
export function bearbeiterRoh(kennung) { return (kennung && stand[kennung]) || ""; }
/** Dasselbe als Liste von Namen (für den Satz). */
export function bearbeiterVon(art, id) {
  const roh = bearbeiterRoh(ficheKennung(art, id));
  return roh ? roh.split("\u0001") : [];
}

/** Nur für die Bancs : alles auf Anfang. */
export function bearbeitungZuruecksetzenFuerBank() {
  meine.clear(); gesehen.clear(); takt = 0; meinB = "";
  if (taktUhr) { clearInterval(taktUhr); taktUhr = null; }
  if (ausUhr) { clearTimeout(ausUhr); ausUhr = null; }
  stand = Object.freeze({});
}
