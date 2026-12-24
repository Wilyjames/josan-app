// ============================================================
//  24.12.2026 · A5 — « FERTIG » ERST, WENN DER SERVER ES HAT.
//
//  Gemessen (Server antwortet 503 beim « Ja ») : « Antrag genehmigt », « ✓ Antrag bearbeitet », « Rückgabe freigegeben » ; der Server
//  hatte nichts. `sSet` legt die Eingabe in die Warteschlange und kehrt ohne Fehler zurück, also sagt der Aufrufer « fertig ».
//  Jede Meldung der App geht durch `toast` (App.jsx). Dort wird einmal gefragt : liegt die Eingabe, die gerade entstand, noch in der
//  Schlange ?  nein → die Meldung, wie sie ist · ja → « Noch nicht beim Server: „…“ » · noch unterwegs → warten, dann sagen.
//  Kein Band, keine neue Schreibung, kein Recht. Fehler und Warnungen gehen unverändert durch.
//  Banc : __tests__/a5-ja-erst-server-1224.test.js
// ============================================================
import { ausstandEintrag, ausstehendeSchreibungen } from "./storage.js";
import { tt } from "../i18n.js";

/** Eine Eingabe gehört zur Meldung, wenn sie höchstens so alt ist. */
export const FRISCH_MS = 8000;
/** So lange wartet die Meldung auf eine Antwort, die noch unterwegs ist. */
export const GEDULD_MS = 4000;
const TAKT_MS = 150;
/** Was von allein läuft (Glocken, Spur, Anwesenheit) ist nicht die Entscheidung. */
export const NEBENBEI = /notif|eventlog|anwesen|praesenz|diagnose|geraet|lesestand|gelesen/i;
/** Diese Meldungen sagen es schon selbst, oder sie betreffen den Server nicht. */
const SAGT_ES_SCHON = /noch nicht|sobald|offline|ohne netz|wartet|kopiert|heruntergeladen/i;

/** Die gerade entstandenen Eingaben in der Schlange : « » (keine), « unterwegs » (Antwort steht aus), « wartet » (der Server hat sie nicht). */
export function schlangeJetzt(jetzt = Date.now()) {
  let offen;
  try { offen = ausstehendeSchreibungen(); } catch { return ""; }
  const frisch = (Array.isArray(offen) ? offen : []).filter((o) => o && (o.grund === "netz" || o.grund === "sitzung") && !NEBENBEI.test(o.key) && Number.isFinite(o.ts) && jetzt - o.ts < FRISCH_MS);
  if (!frisch.length) return "";
  return frisch.some((o) => { try { const e = ausstandEintrag(o.key); return !!e && !e.vorab; } catch { return true; } }) ? "wartet" : "unterwegs";
}
const kern = (msg) => msg.replace(/^[\s✓✔✅]+/u, "").replace(/[\s.]+$/, "");
export const wartetSatz = (msg) => `${tt("Noch nicht beim Server")}: „${kern(msg)}“. ${tt("Es wird gesendet, sobald er wieder antwortet.")}`;

/** `zeigen(msg, type)` wird genau einmal gerufen : sofort, oder sobald feststeht, was der Server hat. */
export function ehrlichZeigen(msg, type, zeigen, { stand = schlangeJetzt, geduld = GEDULD_MS, takt = TAKT_MS } = {}) {
  if (typeof msg !== "string" || type !== "ok" || msg.startsWith("⏳") || SAGT_ES_SCHON.test(msg)) return zeigen(msg, type);
  const anfang = Date.now();
  const pruefen = () => {
    const s = stand();
    if (!s) return zeigen(msg, type);
    if (s === "wartet" || Date.now() - anfang >= geduld) return zeigen(wartetSatz(msg), "warn");
    setTimeout(pruefen, takt);
  };
  pruefen();
}
