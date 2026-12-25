// ============================================================
//  23.12.2026 · MA-3 — EINE WOCHE, DIE NICHT GELESEN WURDE, IST KEINE FREIE WOCHE.
//
//  Gemessen (Bank, 360 px) : fällt nur das Lesen der Wochen, lässt der Start die
//  gefallene Woche still weg, und die App sagt « Heute frei · Erhol dich gut. »,
//  « keine Einsätze », « 0:00 h » — einem Menschen, der um 07:00 Schicht hat.
//
//  Hier steht, WELCHE Wochen zuletzt nicht gelesen werden konnten. Gemeldet und
//  gelöscht wird nur in data/repositories/planung.js (`readWeek`, `wochenLesen`).
//  Eine gemeldete Woche wird von selbst neu gelesen (15 s, 60 s, dann alle
//  180 s, nur bei Netz) ; gelingt es, verschwindet die Meldung.
//  Eigener Stand, nicht lib/leseFehler.js : dort löscht die gelungene Lesung der
//  KV-Kopie den Ausfall, auch wenn die Woche selbst weiter nicht kommt.
// ============================================================
import { zustandNeuLesen, leseFehlerOhneKopie, leseFehlerFuer, leseFehlerListe, abgelehnte, aufLeseFehler } from "./leseFehler.js";
import { montagVonWeekTag, berlinTag, berlinTagPlus, isoWeek } from "./dates.js";

// Die Schlüssel entstehen aus Wörtern : als Text im Quellcode hielte scripts/echtzeit-karte.mjs dieses Modul für einen Leser,
// und jeder Schirm, der es importiert, würde bei jeder Änderung neu geladen.
const aus = (raum, ...namen) => namen.map((n) => raum + ":" + n), Z = (...n) => aus("state", ...n), STAMM = aus("app", "stammdaten");
const INDEX = aus("plan", "index"), WOCHE = "plan" + ":week:";

export const PLAN_NACHLESEN_MS = Object.freeze([15000, 60000, 180000]);
export const PLAN_UNGELESEN_TEXT = "Dein Plan konnte gerade nicht geladen werden. Du kannst trotzdem eine Schicht haben. Tippe auf „Erneut laden“ oder frag die Disposition.";

const OFFEN = new Set();   // die Wochen (Tag), die nicht gelesen werden konnten
const HOERER = new Set();
let takte = () => PLAN_NACHLESEN_MS; export function planNachleseTakteSetzen(f) { takte = f; }   // 25.12 (netz:letzter_stand_1225) : planung.js stellt hier 5, 10, 20, 40, dann alle 60 s ein
let leerGekommen = false, jeGelesen = false;   // siehe planLeerMelden
let stand = 0, versuch = 0, uhr = null, heuteFehlte = false;
const sagen = () => { stand += 1; for (const f of [...HOERER]) { try { f(); } catch { /* ein Hörer bricht nichts */ } } };
const online = () => { try { return typeof navigator === "undefined" || navigator.onLine !== false; } catch { return true; } };

/** Eine Uhr für alle Wochen zusammen : ein langsamer Server bekommt nicht siebzehn Versuche auf einmal. */
function planen() {
  if (uhr || !(OFFEN.size || (leerGekommen && !jeGelesen))) return;
  uhr = setTimeout(async () => {
    versuch += 1;
    if (online()) { try { await planNeuLesen(); } catch { /* der Stand entscheidet */ } }
    uhr = null; planen();
  }, takte()[Math.min(versuch, takte().length - 1)]);
  if (uhr && typeof uhr.unref === "function") uhr.unref();   // nur Node (Bänke) : der Lauf wartet nicht darauf
}

export function wocheUngelesenMelden(tag) {
  if (!tag || OFFEN.has(tag)) return;
  OFFEN.add(tag);
  if (traegt(montagVonWeekTag(tag), berlinTag(new Date()))) heuteFehlte = true;
  planen(); sagen();
}
export function wocheGelesen(tag) {
  if (!OFFEN.delete(tag)) return;
  if (!OFFEN.size) { versuch = 0; if (uhr) clearTimeout(uhr); uhr = null; }
  sagen();
}
export const wochenUngelesen = () => [...OFFEN];

const weit = (t) => Math.abs((montagVonWeekTag(t) || new Date(0)).getTime() + 3 * 86400000 - Date.now());
const traegt = (montag, tag) => { const m = montag && berlinTag(montag); return !!(m && tag && tag >= m && tag <= berlinTagPlus(m, 6)); };

/** Fehlt der Plan für diesen Tag, WEIL er nicht gelesen wurde ? Hält der Schirm
 *  die Woche noch (früher gelesen), ist sie da : dann nein. */
export function planTagUngelesen(weeks, datum = new Date()) {
  const tag = berlinTag(datum);
  if (!tag || (weeks || []).some((w) => w && traegt(w.monday, tag))) return false;
  return !!leseFehlerFuer(INDEX) || wochenUngelesen().some((t) => traegt(montagVonWeekTag(t), tag));
}
/** Die Frage der Schirme, BEVOR sie « frei » oder « keine Einsätze » sagen : fehlt der Plan dieses Tages, oder fehlen die
 *  Bestätigungen (ohne sie bleibt eine Schicht unsichtbar) ? Nur fragen, wenn keine Schicht zu sehen ist. */
const BESTAETIGUNG = Z("conf", "conf2");
/** MA-1 24.12 : der Server hat keine einzige Woche gegeben (ein abgelehntes Recht kommt so an : leer, ohne Fehler). Gemeldet von planung.js nach
 *  jeder Lesung ; der Schirm hält keine Woche und die Lesung kam leer : nicht gelesen, nie « frei ». */
export function planLeerMelden(leer) { if (!leer) jeGelesen = true; if (leerGekommen === !!leer) return; leerGekommen = !!leer; planen(); sagen(); }   // hat diese Seite schon eine Woche gelesen, liest keine Uhr alles neu
export const planGanzUngelesen = (weeks) => !(weeks || []).length && (leerGekommen || !!leseFehlerFuer(INDEX));
export const freiUngewiss = (weeks, datum = new Date()) => planTagUngelesen(weeks, datum) || planGanzUngelesen(weeks) || !!leseFehlerFuer(BESTAETIGUNG);
/** MA-1 24.12 (gesehen von MA-3) : woraus die Stunden gerechnet werden. Fehlt eines davon ohne Kopie auf dem Gerät, ist « 0:00 h » erfunden. */
const STUNDEN = [...BESTAETIGUNG, ...Z("ist", "anwesen", "durchfuehrung", "zeitbefunde")];
export const stundenUngelesen = () => !!leseFehlerOhneKopie(STUNDEN);
/** Fehlt irgendeine Woche zwischen den beiden Tagen (Summen, Monate) ? */
export function planZeitraumUngelesen(weeks, von, bis) {
  if (leseFehlerFuer(INDEX) && !(weeks || []).length) return true;
  const a = berlinTag(von), z = berlinTag(bis);
  return wochenUngelesen().some((t) => {
    if ((weeks || []).some((w) => w && w.tag === t)) return false;
    const m = berlinTag(montagVonWeekTag(t));
    return !!m && (!z || m <= z) && (!a || berlinTagPlus(m, 6) >= a);
  });
}

/** A5 (23.12) : die fehlenden Wochen dieses Zeitraums beim Namen, die früheste zuerst : « KW 45 (02.11-08.11.26) ». Leer, wenn keine einzelne Woche bekannt ist. */
export function planUngeleseneKw(weeks, von, bis) {
  const a = berlinTag(von), z = berlinTag(bis);
  const l = wochenUngelesen().filter((t) => !(weeks || []).some((w) => w && w.tag === t)).map((t) => ({ t, d: montagVonWeekTag(t) })).filter((x) => x.d && berlinTag(x.d) <= z && berlinTagPlus(berlinTag(x.d), 6) >= a).sort((x, y) => x.d - y.d);
  return l.slice(0, 3).map((x) => `KW ${isoWeek(x.d)} (${x.t})`).join(", ") + (l.length > 3 ? ` und ${l.length - 3} weitere` : "");
}

/** Fehlen dem Schirm Wochen, WEIL sie nicht gelesen wurden (Büro) ? Eine Woche, die er noch hält, fehlt nicht. */
const fehlend = (weeks) => wochenUngelesen().filter((t) => !(weeks || []).some((w) => w && w.tag === t));
/** Die Wochen für eine Vorschau ab heute, oder `null`, wenn eine davon nicht gelesen wurde : die Rechner sagen dann selbst « nicht gemessen ». */
export const wochenGelesen = (weeks, tage = 35) => (planZeitraumUngelesen(weeks, new Date(), berlinTagPlus(berlinTag(new Date()), tage)) ? null : weeks);
export const planWochenFehlen = (weeks = []) => fehlend(weeks).length > 0 || (!(weeks || []).length && !!leseFehlerFuer(INDEX));
export function planFehltText(weeks = []) {
  const f = fehlend(weeks).sort((a, b) => weit(a) - weit(b)), kw = f.slice(0, 3).map((t) => montagVonWeekTag(t)).filter(Boolean).sort((a, b) => a - b).map((m) => "KW " + isoWeek(m));
  if (!(weeks || []).length || !kw.length) return "Der Wochenplan konnte gerade nicht geladen werden. Zahlen und Listen dazu fehlen hier. Bitte keine neue Woche anlegen.";
  return `${kw.join(", ")}${f.length > 3 ? ` und ${f.length - 3} weitere Wochen` : ""} ${f.length === 1 ? "konnte" : "konnten"} gerade nicht geladen werden. Zahlen und Listen dazu fehlen hier.`;
}
/** Woraus eine Zahl gemacht ist (COORD4 23.12) : fällt etwas anderes aus, bleibt eine echte 0 eine 0. « plan:* » meint auch die Wochen. */
const BESETZUNG = [...aus("plan", "*"), ...Z("conf", "conf2"), ...STAMM];
export const QUELLE = Object.freeze({
  plan: BESETZUNG,
  antraege: Z("antraege"),
  bestaetigung: [...BESETZUNG, ...Z("conf*")],
  nachrichten: [...aus("chat", "*"), ...Z("msgs", "dispomsgs", "showroom")],
  ketten: Z("ketten*"),
  material: [...BESETZUNG, ...Z("material*")],
  kraftstoff: [...BESETZUNG, ...Z("fuel*", "tankbeleg*", "fuhrpark", "kraftstoff")],
  fuhrpark: [...BESETZUNG, ...Z("fuhrpark*", "verwaltung")],
  fahrgemeinschaft: [...BESETZUNG, ...Z("fahrgemeinschaft*")],
  warnungen: [...BESETZUNG, ...Z("qualis", "msgs", "verf")],
  aufgaben: Z("koordination"),
  abwesend: [...Z("antraege", "verf"), ...STAMM],
  projektierung: [...BESETZUNG, ...aus("projektierung", "*"), ...Z("projektierung*")],
  unterkunft: [...BESETZUNG, ...Z("unterkunft*", "distanzmatrix", "antraege")],
  abweichungen: Z("nichtkonformitaeten"),
  notation: [...BESETZUNG, ...Z("notation")],
  kosten: Z("verwaltung"),
  personal: [...BESETZUNG, ...Z("verwaltung", "qualis", "antraege")],
  rechnungen: Z("rechnreg"),
  lohn: [...BESETZUNG, ...Z("ist", "lohn*", "buero*", "antraege", "verwaltung", "monatsabschluss", "sonstige_antraege", "fuelreq"), ...aus("lohn", "einstellungen")],
});
/** Diese Lesungen machen keine Zahl eines Fachschirms : Chat, Brett, Glocke, Verlauf, Bedienung. */
const NEBEN = /^(chat:|josan|app:(ui|modulnav)|state:(brett|brettack|msgs|dispomsgs|showroom|wa|hinweise|notif|eventlog))/;
const zahlUngewiss = (quelle) => (quelle ? nichtAllesGeladen(quelle) : wochenUngelesen().length > 0 || [...leseFehlerListe(), ...abgelehnte()].some((f) => !NEBEN.test(f.key)));
/** Lage, Kompass, Abend : ihre Zahl kommt aus vielen Quellen ; eine gefallene reicht (Chat, Brett, Glocke zählen nicht). */
export const zahlenUngewiss = () => zahlUngewiss(null);
/** Büro : irgendeine Lesung ist gefallen. Dann ist « nichts offen » keine Aussage, sondern eine Lücke. `quelle` : nur diese Schlüssel. */
export const nichtAllesGeladen = (quelle = null) => (quelle ? !!leseFehlerFuer(quelle) || (quelle.includes("plan" + ":*") && wochenUngelesen().length > 0) : leseFehlerListe().length > 0 || abgelehnte().length > 0 || wochenUngelesen().length > 0);
/** N6 24.12 : was fehlt, fehlt nur, weil dieses Profil es nicht sehen darf (keine gefallene Lesung dabei). */
export const nurOhneRecht = () => { const l = [...leseFehlerListe(), ...abgelehnte()]; return l.length > 0 && !wochenUngelesen().length && l.every((f) => f.abgelehnt === true || f.status === 403 || /42501|permission denied/i.test(f.roh || "")); };
export const LUECKE_TEXT = "Gerade ist nicht alles geladen. Hier kann etwas fehlen.";
/** Der Satz, wenn alles gelesen ist, sonst die Lücke. */
export const oderLuecke = (satz, quelle = null) => (nichtAllesGeladen(quelle) ? LUECKE_TEXT : satz);
/** MA-3 23.12 — EINE Regel für alle Schirme : solange etwas nicht gelesen ist, steht nirgends « 0 » oder « keine ».
 *  Rein auf dem angezeigten Wert ; eine echte Zahl bleibt, wie sie ist, und ohne gefallene Lesung ändert sich nichts. */
const NULL_WERT = /^[-−]?0([.,]0+)?(\s*(€|h|Std\.?|%))?$|^0:00(\s*h)?$/;
export const zahlOderStrich = (v, quelle = null) => (NULL_WERT.test(String(v ?? "").replace(/\u00a0/g, " ").trim()) && zahlUngewiss(quelle) ? "–" : v);
/** « Keine Einsätze … » → « Gerade ist nicht alles geladen … ». Ein Satz über die Suche oder die Rechte bleibt stehen. */
const LEER_SATZ = /(^|[\s:—✓])(kein(e|en|er|em)?|nichts|niemand|alle|alles)(?=[\s.,]|$)/i, KEIN_LEER = /such|filter|gewählt(?!en)|auswähl|passt|sichtbar|Profil|(^|\s)(gelesen|geladen)(?![a-z])/i;
/** Dieselbe Regel für Bausteine mit Zahl und Wort daneben : « 0 Std. · kein Engpass » → « – · nicht gelesen ». */
export const zahlenOhneNull = (zahlen, quelle = null) => (zahlUngewiss(quelle) ? (zahlen || []).map((z) => (z && zahlOderStrich(z.n, quelle) !== z.n ? { ...z, n: "–", ton: "info", text: LEER_SATZ.test(z.text || "") ? "nicht gelesen" : z.text } : z)) : zahlen);
export const leerSatz = (t, quelle = null) => (typeof t === "string" && LEER_SATZ.test(t) && !KEIN_LEER.test(t) ? oderLuecke(t, quelle) : t);

/** Dieselbe Regel für eine Überschrift mit ihrer Zahl : « OFFEN (0) » → « OFFEN (–) », « geplant · 0 bestätigt » → « geplant · – bestätigt », « 0 offen » → « – offen ». */
export const titelOhneNull = (t, quelle = null) => (typeof t === "string" && /^0 |\(0\)|· 0(:00)? /.test(t) && nichtAllesGeladen(quelle) ? t.replace(/^0 /, "– ").replace(/\(0\)/g, "(–)").replace(/· 0(:00)? /g, "· – ") : t);

/** Anlegen : diese Woche steht vielleicht schon auf dem Server. Ist das Wochenverzeichnis gefallen, gilt das für jede. */
export const wocheNichtGelesen = (tag) => OFFEN.has(tag) || !!leseFehlerFuer(INDEX);
export const WOCHE_NICHT_GELADEN_TEXT = "Diese Woche ist gerade nicht geladen. Sie kann schon Schichten haben und wird deshalb nicht neu angelegt. Bitte zuerst „Erneut laden“.";
/** « Keine Woche vorhanden. » nur, wenn das gelesen ist. */
export const keineWocheText = () => (planWochenFehlen([]) ? "Der Wochenplan ist gerade nicht geladen." : "Keine Woche vorhanden.");

/** Fehlte beim Start die Woche von heute, steht der Schirm auf irgendeiner anderen (der ältesten). Kommt sie nach,
 *  gehört er zu ihr zurück (lib/ladeplan.js#wocheNeuVerankern). */
export const heuteFehlteImPlan = () => heuteFehlte;

/** planung.js hängt hier storage.js#abwesendVergessen ein : dieses Modul läuft auch im Rechner nebenan (Worker), dort ohne storage.js. */
let vorNeuLesen = () => {};
export function planVorNeuLesenSetzen(fn) { vorNeuLesen = typeof fn === "function" ? fn : () => {}; }
/** « Erneut laden ». */
export function planNeuLesen() {
  vorNeuLesen();   // MA-RECETTE 24.12 : nach einem Tipp, während der Server leer antwortete, kam der Plan nie zurück
  const keys = wochenUngelesen().sort((a, b) => weit(a) - weit(b)).map((t) => WOCHE + t);   // diese Woche zuerst
  if (leseFehlerFuer(INDEX)) keys.push(...INDEX);
  for (const k of STUNDEN) if (leseFehlerFuer([k])) keys.push(k);
  return keys.length ? zustandNeuLesen(keys).then((ok) => { zuHeute(); return ok; }) : zustandNeuLesen([]);   // 24.12 (MA-1) : keine Woche beim Namen bekannt (abgelehnt kommt leer an) → der ganze Plan
}
/** Die App (App.jsx) stellt hier ihren Schritt « auf die Woche von heute » ein. Die nachgelesenen Wochen kommen eine nach
 *  der anderen ; erst wenn alle da sind, steht fest, an welcher Stelle die von heute liegt. Einmal, dann nie wieder. */
let heuteZeigen = null;
export function heuteZeigenSetzen(fn) { heuteZeigen = typeof fn === "function" ? fn : null; }
function zuHeute() {
  const h = berlinTag(new Date());
  if (!heuteFehlte || !heuteZeigen || wochenUngelesen().some((t) => traegt(montagVonWeekTag(t), h))) return;
  heuteFehlte = false; setTimeout(() => { if (heuteZeigen) heuteZeigen(); }, 400);
}

export const planUngelesenAbonnieren = (f) => { HOERER.add(f); const ab = aufLeseFehler(f); return () => { HOERER.delete(f); ab(); }; };
export const planUngelesenLesen = () => stand + (leseFehlerFuer(INDEX) ? 0.5 : 0) + (leseFehlerFuer(BESTAETIGUNG) ? 0.25 : 0) + (stundenUngelesen() ? 0.125 : 0);
// Der Hook steht in planUngelesenHook.js : dieses Modul bleibt ohne React (t40 : der Graph der Lohnregel liest planung.js).

/** Für die Bänke. */
export function _planUngelesenVergessen() { if (uhr) clearTimeout(uhr); uhr = null; versuch = 0; heuteFehlte = false; leerGekommen = false; jeGelesen = false; OFFEN.clear(); sagen(); }
