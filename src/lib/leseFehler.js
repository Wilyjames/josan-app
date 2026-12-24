// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE (Audit G6, 37-2) — EIN LESEFEHLER IST KEINE
//  LEERE LISTE.
//
//  `sGet` wirft nie : fällt eine Lesung (Netz, Zeitüberschreitung 408, 5xx,
//  Absage), gibt es den Spiegel oder den Standardwert `[]` zurück. Das bleibt
//  so (sehr viele Aufrufer verlassen sich darauf). Neu ist nur, dass `sGet`
//  den Ausfall HIER meldet und eine gelungene Lesung ihn wieder löscht.
//  Schirme fragen diesen Stand ab (`leseFehlerFuer`, `aufLeseFehler`, der
//  Hook in `components/LeseFehler.jsx`) und zeigen statt « Keine Einträge »
//  den Fehler mit « Erneut laden ».
//
//  Zusätzlich speist der Ausfall das vorhandene Band « Quelle fehlt »
//  (`kvEigen.js#quelleFehltMelden`, OfflineLeiste) — nur online : offline
//  sagt das Band « Offline » es schon. Gelöscht wird dort nur, was DIESES
//  Modul gemeldet hat ; eine leere Projektion (kvEigen selbst) bleibt stehen.
//
//  Kein Import von `storage.js` (Kreis) : `storage.js` reicht seinen Leser
//  über `leseFehlerLeserSetzen` herein.
// ============================================================
import { quelleFehltMelden, quelleWiederDa } from "./kvEigen.js";
import { weltFehlerFrageSetzen } from "./weltGuete1222.js";   // C2-PLAN-QUELLEN 1222 : une valeur posée sur une lecture tombée est reconnue (feuille, aucun cercle)
import { spaeterInGruppen } from "./wochenNachlesen1223.js"; import { lesungGefallenMerken } from "./lesungGefallen.js";   // LENTEUR T2 (M-1bis) : le signal collant

const FEHLER = new Map();          // key → { key, am, status, roh }
const HOERER = new Set();
const ABGELEHNT = new Map();       // MA-1 24.12 : key → { fehler, fragen } — leer angekommen, weil das Konto nicht lesen darf (lib/leseAbgelehnt.js). Nie im Band.
const VON_UNS_IM_BAND = new Set();
let leser = null;

// ============================================================
//  HOTFIX 10.11.2026 (Proprietaire, Prod, Telefon) — « QUELLE FEHLT » AUF « PROFIL
//  WÄHLEN ». Die Startwelle (ladeplan.js#BOOT_ZUSTAND) läuft, BEVOR ein Profil
//  gewählt ist — die Profilwahl wartet sogar auf ihre Daten (App.jsx, Router :
//  `if(!data)return`). Fiel sie (Netz, 408, 5xx ; ein 401 geht nie hierher),
//  stand das Band schon auf der Profilwahl, und nichts las diese Schlüssel
//  dort je wieder : keine Bildschirmdaten, nur ein alter Ausfall.
//  DIE REGEL : solange die App ein Profil ERWARTET und keines da ist
//  (`ohneProfil`, gesetzt von lib/leseFehlerProfil.js), wird ein Ausfall
//  gemerkt (FEHLER bleibt : die Schirme sehen ihn) und NICHT ans Band gegeben.
//  Kommt das Profil (`leseFehlerProfilDa`), werden genau diese Schlüssel neu
//  gelesen : gelingt es, ist nichts zu sagen ; fällt es wieder, sagt das Band
//  es — mit Profil gehört JEDER Ausfall sofort ans Band, wie vorher.
//  Ohne `ohneProfil` (Bänke, Werkzeuge) : alles wie vorher.
//  Bank : src/__tests__/hotfix-1011-quelle-fehlt-vor-profil.test.js
// ============================================================
const VOR_PROFIL = new Set();
let ohneProfil = () => false;
const profilFehlt = () => { try { return !!ohneProfil(); } catch { return false; } };
const insBand = (k) => { if (!online() || VON_UNS_IM_BAND.has(k)) return; VON_UNS_IM_BAND.add(k); try { quelleFehltMelden(k); } catch { /* Band fehlt */ } nachlesenPlanen(k); leseFehlerNetzRundePlanen(); };

// ============================================================
//  HOTFIX 13.11.2026 (Prod, Telefon, Mitarbeiter, Plan) — « QUELLE FEHLT :
//  plan:praesenz:…, state:warueck, state:planungsfaelle, state:erinner ».
//  Gemessen : die vier Zeilen sind da ; ein Mitarbeiter liest sie nie (RLS,
//  kv_tabellen_lesen sagt « verweigert », die Part ist null) — eine GELUNGENE
//  Lesung macht daraus « abwesend », kein Band. Das Band kam von EINER
//  gefallenen Lesung (Netz/Frist beim Start, Bündel : alle Schlüssel des
//  Bündels fallen zusammen). Diese Schlüssel liest danach kein Schirm des
//  Mitarbeiters neu : der alte Ausfall blieb stehen, bis zum Neustart.
//  DIE REGEL : ein Schlüssel, der ans Band geht, wird von selbst neu gelesen
//  (nach 15 s, 60 s, 180 s ; nur online, nur solange er im Band steht).
//  Gelingt es, löscht `leseFehlerFrei` das Band ; fällt es wieder, bleibt
//  es — dann ist es wahr. Kein Recht wird geöffnet oder genommen.
//  Bank : src/__tests__/hotfix-1311-quelle-fehlt-nachlesen.test.js
// ============================================================
export const NACHLESEN_MS = Object.freeze([15000, 60000, 180000]);
const NACHLESEN = new Map();   // key → { versuch, uhr }
function nachlesenPlanen(k) {
  if (NACHLESEN.has(k) && NACHLESEN.get(k).uhr) return;
  const versuch = NACHLESEN.has(k) ? NACHLESEN.get(k).versuch : 0;
  if (versuch >= NACHLESEN_MS.length) return;
  const uhr = setTimeout(async () => {
    const e = NACHLESEN.get(k); if (!e) return; e.uhr = null; e.versuch = versuch + 1;
    if (!VON_UNS_IM_BAND.has(k)) { NACHLESEN.delete(k); schirmNachziehen(k); return; }
    if (online() && leser) { try { await leser(k, null); } catch { /* der Stand entscheidet */ } }
    if (VON_UNS_IM_BAND.has(k)) nachlesenPlanen(k); else { NACHLESEN.delete(k); schirmNachziehen(k); }
  }, NACHLESEN_MS[versuch]);
  NACHLESEN.set(k, { versuch, uhr });
}
// 23.12.2026 · MA-3 : das Band ging weg, der Schirm behielt aber den leeren Stand (« Heute frei » für jemanden, der gerade
// arbeitet). Ist ein Schlüssel wieder gelesen, holt die App ihn auch auf den Schirm — alle zusammen, eine Runde.
const NACHZIEHEN = new Set(); let nachziehUhr = null;
function schirmNachziehen(k) {
  if (FEHLER.has(k) || !relesen) return;
  NACHZIEHEN.add(k); if (nachziehUhr) return;
  nachziehUhr = setTimeout(() => { nachziehUhr = null; const keys = [...NACHZIEHEN]; NACHZIEHEN.clear(); zustandNeuLesen(keys); }, 200);
}
const nachlesenVergessen = (k) => { const e = NACHLESEN.get(k); if (e && e.uhr) clearTimeout(e.uhr); NACHLESEN.delete(k); };
// ============================================================
//  23.12.2026 (Chef, Telefon) — « QUELLE FEHLT » STAND NOCH ~15 S, NACHDEM DAS NETZ ZURÜCK WAR.
//  Das Ereignis « online » kommt, bevor das Netz wirklich trägt : die erste Lesung fällt, der
//  Schlüssel steht im Band, und das Nachlesen oben wartet 15 s. Geweckt wurde nur die Gnade.
//  DIE REGEL : kommt das Netz zurück, wird alles, was im Band steht, sofort neu gelesen ; was in den
//  30 s danach noch fällt, nach 1,5 s, 3 s und 6 s. Danach gilt wieder nur das Nachlesen oben.
//  Alle Schlüssel in EINER Runde. Ohne « online » ändert sich nichts ; was weiter fällt, bleibt im Band.
//  Die Abfragen (lib/lesefehlerKanal.js) machen über `leseFehlerNetzMitmachen` mit.
//  Bank : src/__tests__/quelle-fehlt-netz-zurueck-1223.test.js
// ============================================================
export const NETZ_RUNDEN_MS = Object.freeze([1500, 3000, 6000]);
export const NETZ_FENSTER_MS = 30000;
const NETZ_MIT = new Set();    // { offen: () => bool, lesen: () => Promise }
const RUNDE = { bis: 0, n: 0, uhr: null, laeuft: false };
const mitOffen = (m) => { try { return !!m.offen(); } catch { return false; } };
/** Ein zweiter Melder (die Abfragen) liest in denselben Runden mit ; gibt die Abmeldung zurück. */
export function leseFehlerNetzMitmachen(m) { NETZ_MIT.add(m); return () => NETZ_MIT.delete(m); }
/** Etwas steht neu im Band : im Fenster nach « online » bald wieder lesen, sonst nichts. */
export function leseFehlerNetzRundePlanen() {
  if (RUNDE.uhr || RUNDE.laeuft || Date.now() >= RUNDE.bis || RUNDE.n >= NETZ_RUNDEN_MS.length) return;
  RUNDE.uhr = setTimeout(() => { RUNDE.uhr = null; netzRunde(); }, NETZ_RUNDEN_MS[RUNDE.n++]);
}
async function netzRunde() {
  if (RUNDE.laeuft || !online()) return;
  const ziel = [...VON_UNS_IM_BAND], mit = [...NETZ_MIT].filter(mitOffen);
  if (!ziel.length && !mit.length) return;
  RUNDE.laeuft = true;
  try { await Promise.allSettled([ziel.length ? leseFehlerErneut(ziel) : null, ...mit.map(async (m) => m.lesen())]); } finally { RUNDE.laeuft = false; }
  if (VON_UNS_IM_BAND.size || [...NETZ_MIT].some(mitOffen)) leseFehlerNetzRundePlanen();
}
/** Das Netz ist zurück (« online », verdrahtet in lib/leseFehlerGnade.js). */
export function leseFehlerNetzZurueck() {
  if (RUNDE.uhr) clearTimeout(RUNDE.uhr);
  RUNDE.uhr = null; RUNDE.n = 0; RUNDE.bis = Date.now() + NETZ_FENSTER_MS;
  return netzRunde();
}
/** lib/leseFehlerProfil.js setzt hier « kein Profil, aber eines erwartet » ein (kein Importkreis über verlauf.js). */
export function leseFehlerProfilFrageSetzen(fn) { ohneProfil = typeof fn === "function" ? fn : () => false; }
/** Die Ausfälle, die vor dem Profil gemerkt und noch nicht ans Band gegeben wurden. */
export const leseFehlerVorProfil = () => [...VOR_PROFIL];
/** Das Profil ist da : die vorher gefallenen Schlüssel neu lesen ; was danach noch fällt, sagt das Band. */
export async function leseFehlerProfilDa() {
  if (!VOR_PROFIL.size || profilFehlt()) return;
  const ziel = [...VOR_PROFIL]; VOR_PROFIL.clear();
  try { await leseFehlerErneut(ziel); } catch { /* der Stand unten entscheidet */ }
  for (const k of ziel) {
    if (!FEHLER.has(k)) continue;              // neu gelesen : vorbei
    if (profilFehlt()) VOR_PROFIL.add(k); else insBand(k);
  }
}

// ============================================================
//  13.11.2026 · TRAIN 37 (Prod, Telefon, Chats) — « QUELLE FEHLT — Chat (6) »
//  BEI GESUNDEM SERVER. Server 02:55–03:05Z : alle kv_tabellen_lesen in 200,
//  0 Postgres-Fehler. Gefallen war eine Lesung beim CLIENT : ein Android
//  wacht auf, die Fetches im Flug brechen ab (« Failed to fetch », Status 0),
//  werden abgebrochen (AbortError) oder laufen in die Leseborne (408 des
//  Clients, storage.js#mitLeseFrist, `frist`). navigator.onLine bleibt wahr :
//  das Band blieb stehen, bis jemand « Erneut laden » drückte.
//  DIE REGEL (Schalter read_from["lesen:fehler_gnade"] = "an", AUS = wie
//  vorher, Bit für Bit) : ein VORÜBERGEHENDER Ausfall (Status 0, Abbruch,
//  Client-408) geht nicht sofort ans Band. Er wird gemerkt (FEHLER bleibt :
//  die Schirme sehen ihn, wie beim Hotfix 10.11) und nach GNADE_MS einmal neu
//  gelesen — sofort, wenn die Seite wieder sichtbar wird oder das Netz
//  zurückkommt (`leseFehlerGnadeWecken`, verdrahtet in lib/leseFehlerGnade.js).
//  Versteckt oder offline wird gewartet, bis die Seite sichtbar und online ist.
//  Gelingt die Neulesung : nichts zu sagen. Fällt sie wieder (gleich womit) :
//  das Band, sofort. Ein ECHTER Ausfall (5xx, 4xx, Server-408, Ablehnung) geht
//  wie vorher sofort ans Band : eine echte Panne wird nie versteckt.
//  Bank : src/__tests__/s-chat37-1113/quelle-fehlt-gnade.test.jsx
// ============================================================
export const GNADE_SCHALTER = "lesen:fehler_gnade";
export const GNADE_MS = 3000;
const GNADE = new Map();           // key → Uhr (oder null : wartet auf sichtbar / online)
const GNADE_NACHLESEN = new Set();       // Schlüssel, deren Gnaden-Neulesung gerade läuft
let gnadeAn = () => false;
const gnadeGilt = () => { try { return !!gnadeAn(); } catch { return false; } };
/** lib/leseFehlerGnade.js setzt hier den Schalter ein (kein Importkreis über backendFlag.js → storage.js). */
export function leseFehlerGnadeFrageSetzen(fn) { gnadeAn = typeof fn === "function" ? fn : () => false; }
/** Vorübergehend : kein HTTP-Status (Netz weg, « Failed to fetch »), ein Abbruch, oder die Leseborne des CLIENTS. */
export function leseFehlerVoruebergehend(e) {
  if (!e || typeof e !== "object") return !Number(e && e.status);
  if (e.frist === true || e.name === "AbortError") return true;
  return !(Number(e.status) || 0);
}
const sichtbar = () => { try { return typeof document === "undefined" || document.visibilityState !== "hidden"; } catch { return true; } };
const gnadeUhrWeg = (k) => { const u = GNADE.get(k); if (u != null) { try { clearTimeout(u); } catch { /* */ } } };
const gnadeAus = (k) => { gnadeUhrWeg(k); GNADE.delete(k); };
function inGnade(k) {
  if (GNADE.has(k)) return;                  // schon gemerkt : die Neulesung entscheidet
  GNADE.set(k, null);
  if (sichtbar() && online()) GNADE.set(k, setTimeout(() => { GNADE.set(k, null); leseFehlerGnadeWecken().catch(() => { /* */ }); }, GNADE_MS));
}
/** Die Schlüssel in Gnade jetzt neu lesen (Uhr abgelaufen, Seite sichtbar, Netz zurück).
 *  Versteckt oder offline : nichts, sie warten. Was danach noch fällt, sagt das Band. */
export async function leseFehlerGnadeWecken() {
  if (!GNADE.size || !sichtbar() || !online()) return;
  const ziel = [...GNADE.keys()];
  for (const k of ziel) { gnadeAus(k); GNADE_NACHLESEN.add(k); }
  try { await leseFehlerErneut(ziel); } catch { /* der Stand unten entscheidet */ }
  for (const k of ziel) {
    GNADE_NACHLESEN.delete(k);
    if (!FEHLER.has(k)) continue;              // neu gelesen : vorbei, kein Band
    if (profilFehlt()) VOR_PROFIL.add(k); else if (FEHLER.get(k).kurz && netzGeradeZurueck()) inGnade(k); else insBand(k);
  }
}
/** Die Schlüssel, die gerade auf ihre Gnaden-Neulesung warten. */
export const leseFehlerInGnade = () => [...GNADE.keys()];
// MA-TELEFON 23.12.2026 — DAS NETZ IST « ZURÜCK », ABER ES TRÄGT NOCH NICHT (Tunnelende ; MA-RECETTE, Schnitt von 25 s : « Quelle fehlt —
// Wochen-Bestätigung, Bestätigungen » bis 3,7 s lang, dann war alles da). In den ersten NACH_NETZ_MS nach `online` bleibt ein
// VORÜBERGEHENDER Ausfall in der Gnade und wird alle GNADE_MS neu gelesen ; danach, oder bei einem echten Ausfall, das Band wie vorher.
export const NACH_NETZ_MS = 20000;
let netzSeit = 0;
try { if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("online", () => { netzSeit = Date.now(); }); } catch { /* hors navigateur */ }
export const netzGeradeZurueck = () => netzSeit > 0 && Date.now() - netzSeit < NACH_NETZ_MS;

const grund = (key) => String(key || "").replace(/^demo:/, "");
const melden = () => { const l = leseFehlerListe(); for (const f of HOERER) { try { f(l); } catch { /* ein Hörer bricht nichts */ } } };
const online = () => { try { return typeof navigator === "undefined" || navigator.onLine !== false; } catch { return true; } };

/** Eine Lesung von `key` ist gefallen. Der Originaltext bleibt für die Diagnose. */
export function leseFehlerMelden(key, e, kopie = false) {
  const k = grund(key);
  if (!k) return;
  lesungGefallenMerken();
  const neu = !FEHLER.has(k);
  FEHLER.set(k, { key: k, am: Date.now(), status: Number(e && e.status) || 0, roh: String((e && e.message) || e || ""), kurz: leseFehlerVoruebergehend(e), kopie: kopie === true });
  if (online() && !VON_UNS_IM_BAND.has(k)) { if (profilFehlt()) VOR_PROFIL.add(k); else if (gnadeGilt() && leseFehlerVoruebergehend(e) && (!GNADE_NACHLESEN.has(k) || netzGeradeZurueck())) { if (!GNADE_NACHLESEN.has(k)) inGnade(k); } else insBand(k); }   // HOTFIX 10.11 : vor dem Profil gemerkt, nicht gemeldet · TRAIN 37 (lesen:fehler_gnade) : vorübergehend → einmal neu lesen, erst dann das Band
  if (neu) melden();
}

/** Eine Lesung von `key` ist gelungen : der Fehler ist vorbei. */
export function leseFehlerFrei(key) {
  const k = grund(key);
  VOR_PROFIL.delete(k); gnadeAus(k);
  if (VON_UNS_IM_BAND.delete(k)) { try { quelleWiederDa(k); } catch { /* Band fehlt */ } }
  if (!(NACHLESEN.get(k) || {}).uhr) NACHLESEN.delete(k);   // HOTFIX 13.11 : gelesen — kein Nachlesen mehr (ein laufender Versuch räumt selbst auf)
  if (FEHLER.delete(k)) melden();
}

export const leseFehlerListe = () => [...FEHLER.values()];

/** Die Vermerke « abgelehnt » (gleiche Form wie ein Lesefehler). */
export const abgelehnte = () => [...ABGELEHNT.values()].map((a) => a.fehler);
/** Leer, weil abgelehnt : `fragen` fragt den Server noch einmal (« Erneut laden ») ; `null` nimmt den Vermerk weg. */
export function leseAblehnungSetzen(key, fragen) {
  const k = grund(key), alt = ABGELEHNT.get(k);
  if (!k || (!fragen && !alt)) return;
  if (!fragen) ABGELEHNT.delete(k); else ABGELEHNT.set(k, { fragen, fehler: alt ? alt.fehler : { key: k, am: Date.now(), status: 403, roh: "abgelehnt", kurz: false, kopie: false, abgelehnt: true } });
  if (!fragen || !alt) melden();
}

/** Der Fehler zu einem der Schlüssel (`string` oder Liste ; `*` am Ende = Familie), sonst `null`. */
export function leseFehlerFuer(keys) {
  const liste = (Array.isArray(keys) ? keys : [keys]).filter((k) => typeof k === "string" && k).map(grund);
  if (!liste.length || !(FEHLER.size || ABGELEHNT.size)) return null;
  for (const f of [...FEHLER.values(), ...abgelehnte()])
    if (liste.some((k) => (k.endsWith("*") ? f.key.startsWith(k.slice(0, -1)) : f.key === k))) return f;
  return null;
}

/** MA-1 24.12 : gefallen UND keine Kopie auf dem Gerät — der Schirm hält nur den leeren Vorgabewert, jede « 0 » daraus ist erfunden. */
export const leseFehlerOhneKopie = (keys) => { const l = [].concat(keys).map(grund); for (const f of [...FEHLER.values(), ...abgelehnte()]) if (!f.kopie && l.includes(f.key)) return f; return null; };

weltFehlerFrageSetzen((k) => leseFehlerFuer([k]));

/** Hört auf Änderungen ; gibt die Abmeldung zurück. */
export function aufLeseFehler(f) { HOERER.add(f); return () => HOERER.delete(f); }

/** Die App setzt hier ihre gezielte Neulesung ein (`refresh({keys})`, App.jsx :
 *  Zustand UND Abfragen). Ohne sie entscheidet `danach` allein. */
let relesen = null;
export function leseFehlerRelesenSetzen(fn) { relesen = typeof fn === "function" ? fn : null; }
/** M3 10.12 (sync:server_gewonnen_neu_lesen_1210) : remet l'état de l'écran sur ces clés (la même relecture ciblée). */
export function zustandNeuLesen(keys) { if (!relesen) return Promise.resolve(false); return Promise.resolve().then(() => relesen(keys)).then(() => true, () => false); }

/** 24.12.2026 (A6) — nach dem eigenen Schreiben : der Schirm liest einen Schlüssel 1,6 s lang nicht neu (`kuerzlichGeschrieben`, gegen das eigene Echo). Sofort gelesen
 *  blieb darum das Alte stehen : Wily nannte nach der Änderung noch die alte Telefonnummer. Also gleich (für die anderen Schlüssel) und noch einmal nach dieser Frist. */
export const NACH_SCHREIBEN_MS = 1800;
export function nachSchreibenNeuLesen(keys) { const jetzt = zustandNeuLesen(keys); setTimeout(() => { zustandNeuLesen(keys); }, NACH_SCHREIBEN_MS); return jetzt; }

/** `storage.js` setzt hier `sGet` ein (kein Importkreis). */
export function leseFehlerLeserSetzen(fn) { leser = typeof fn === "function" ? fn : null; }

/** « Erneut laden » : die gefallenen Schlüssel neu lesen (eine gelungene Lesung
 *  löscht den Fehler) und `danach` aufrufen (z. B. die Abfragen invalidieren).
 *  Gibt zurück, ob danach noch ein Fehler für diese Schlüssel besteht. */
export async function leseFehlerErneut(keys, danach) {
  const muster = keys == null ? null : (Array.isArray(keys) ? keys : [keys]).filter((k) => typeof k === "string" && k).map(grund);
  const passt = (fk) => !muster || muster.some((g) => (g.endsWith("*") ? fk.startsWith(g.slice(0, -1)) : fk === g));
  const ziel = [...new Set([...leseFehlerListe(), ...abgelehnte()].map((f) => f.key))].filter(passt);
  const spaeter = spaeterInGruppen(ziel, !!relesen), einzeln = (l) => (leser ? Promise.all(l.map((k) => Promise.resolve().then(() => leser(k, null)).catch(() => null))) : null);   // K11 23.12 (perf:wochen_nachlesen_1223, AUS : tout d'abord, comme avant)
  await einzeln(ziel.filter((k) => !spaeter.has(k)));
  if (relesen && ziel.length) { try { await relesen(ziel); } catch { /* der Stand bleibt sichtbar */ } }
  if (spaeter.size) await einzeln([...spaeter].filter((k) => FEHLER.has(k)));
  await Promise.all([...ABGELEHNT].filter(([k]) => ziel.includes(k)).map(([, a]) => Promise.resolve().then(a.fragen).catch(() => null)));
  if (typeof danach === "function") { try { await danach(ziel); } catch { /* der Schirm entscheidet */ } }
  return [...leseFehlerListe(), ...abgelehnte()].some((f) => passt(f.key));
}

/** Nur für Bänke. */
export function _leseFehlerVergessen() {
  for (const k of [...NACHLESEN.keys()]) nachlesenVergessen(k);   // HOTFIX 13.11
  for (const k of VON_UNS_IM_BAND) { try { quelleWiederDa(k); } catch { /* */ } }
  for (const k of [...GNADE.keys()]) gnadeAus(k); GNADE_NACHLESEN.clear();
  if (RUNDE.uhr) clearTimeout(RUNDE.uhr); Object.assign(RUNDE, { bis: 0, n: 0, uhr: null, laeuft: false });
  VON_UNS_IM_BAND.clear(); VOR_PROFIL.clear(); FEHLER.clear(); ABGELEHNT.clear(); melden();
}
