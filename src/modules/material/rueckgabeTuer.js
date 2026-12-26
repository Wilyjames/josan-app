// ============================================================
//  K1-MATERIAL-FIX · 31.10.2026 (Teil A) — DIE ENGE EINREICH-TÜR DER
//  MA-RÜCKGABE.
//
//  Inhaber, 31.10. ~08:45Z : « Actuellement, au niveau du Prüfung, au niveau
//  du Rückgabe, on dit keine Rückgabe. C'est pas vrai. Parce que il y a des
//  gens qui ont fait le Rückgabe, qui ont fait le Rückgabe hier, ça devrait
//  montrer. Il y a une erreur. »
//
//  BEFUND (#43 6541398645) : die Rückgabe vom MA-Gerät schrieb den GANZEN
//  Schlüssel state:material — den Stand, den das Gerät kannte, plus die eine
//  Rückgabe. trg_15 verwarf die ganze Schreibung (30.10, 28 Versuche), die
//  Warteschlange parkte sie nach drei Ablehnungen, und `sGet` legte dem Gerät
//  seither den geparkten Stand vor : « Rückgabe wird geprüft » auf dem
//  Telefon, 0 Rückgaben am Server.
//
//  Hier : (1) die Rückgabe geht über `material_rueckgabe_einreichen`
//  (Migration 20261031151000) — genau eine Zeile, idempotent je id, Rechte
//  unverändert ; fehlt die Tür am Server oder ist das Netz weg, bleibt der
//  bisherige Weg. (2) Was das Gerät erfolgreich eingereicht hat, merkt es sich
//  (Anzeige, solange ein alter Stand geparkt ist). (3) Das Nachholen der
//  geparkten Rückgaben — Schalter `read_from["material:rueckgabe_nachholen"]
//  = "an"`, Standard AUS, weil es echte Zeilen am Server anlegt.
// ============================================================

import { kontoAktuell } from "../../lib/storage.js";

export const RUECKGABE_TUER = "material_rueckgabe_einreichen";
export const NACHHOLEN_SCHALTER = "material:rueckgabe_nachholen";
// K1-MATERIAL-FIX-2 : « wird nachgeholt » versprach, was der Schalter (Standard AUS) nicht hält — das Wort sagt, was IST.
export const NICHT_GESENDET_WORT = "Nicht gesendet — liegt nur auf diesem Gerät";
/** Die Grunde einer GEPARKTEN Eingabe (die Warteschlange sendet sie nicht mehr selbst) : in der Warteschlange
 *  zurückgehalten (teil_verweigert, verweigert) oder « automatisch beiseitegelegt » im Papierkorb — so in Prod, 3 × am 30.10. */
export const GEPARKT_GRUENDE = Object.freeze(["teil_verweigert", "verweigert", "beiseitegelegt"]);
// K1-BAU-MAT3 (L2) : die Merker gehören dem KONTO, nicht dem Gerät — ein Baustellen-Telefon geht von Hand zu Hand.
export const GESENDET_BASIS = "material:rueckgaben:gesendet";
// K1-BAU-MAT3 (M2) : Rückgaben, die mit Netzfehler scheiterten — sie warten HIER (nie als ganzer Schlüssel in der Warteschlange)
// und gehen beim nächsten Online-Gang über die Tür, unabhängig vom Schalter (es ist die eigene, neue Eingabe des MA).
export const AUSSTAND_BASIS = "material:rueckgaben:ausstand";
const GESENDET_MAX = 200;
export const kontoSchluessel = (basis) => { let k; try { k = kontoAktuell(); } catch { k = null; } return `${basis}:${k || "ohne-konto"}`; };

const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404 || error.status === 404);
/** Kein Netz / keine Antwort : ein Fehler ohne Code und ohne HTTP-Status (fetch abgebrochen). */
const NETZ = (error, status) => !!error && !error.code && !(Number(status) >= 400) && !(Number(error.status) >= 400);

function lsLesen(basis = GESENDET_BASIS) {
  try { const v = typeof localStorage !== "undefined" ? localStorage.getItem(kontoSchluessel(basis)) : null; const l = v ? JSON.parse(v) : []; return Array.isArray(l) ? l : []; }
  catch { return []; }
}
function lsSchreiben(l, basis = GESENDET_BASIS) {
  try { if (typeof localStorage !== "undefined") localStorage.setItem(kontoSchluessel(basis), JSON.stringify(basis === GESENDET_BASIS ? l.slice(-GESENDET_MAX) : l)); return true; }
  catch { return false; /* kein Platz : beim Merker fehlt nur die Anzeige ; beim Ausstand meldet der Aufrufer es */ }
}

/** M2 — die Rückgaben, die auf das Netz warten (dieses Konto). */
// Deploy zu 0bd6d5df3 (M2) : eine vom Server ENDGÜLTIG abgelehnte zählt nicht mehr « in Prüfung » (sie sperrte sonst den Knopf und die Menge).
export function ausstehendeRueckgaben() { return lsLesen(AUSSTAND_BASIS).filter((x) => x && x.rueckgabe && x.rueckgabe.id && !x.abgelehnt).map((x) => ({ ...x.rueckgabe, status: "pruefung" })); }
/** Die endgültig abgelehnten (22023/42501/23514) — bleiben auf dem Gerät (nichts wird gelöscht), mit Grund, für die Anzeige. */
export function abgelehnteAusstehende() { return lsLesen(AUSSTAND_BASIS).filter((x) => x && x.rueckgabe && x.rueckgabe.id && x.abgelehnt).map((x) => ({ ...x.rueckgabe, status: "nicht gesendet / abgelehnt", grund: x.abgelehnt, code: x.code || null })); }
/** Nur diese Antworten des Servers sind endgültig ; 401, 5xx, Zeitüberschreitung und alles andere bleibt in der Liste und geht beim nächsten Mal erneut. */
export const ENDGUELTIG = Object.freeze(["22023", "42501", "23514"]);
/** L4 : die Meldungen (Verlauf, Glocke des Lagers) einer wartenden Rückgabe gehen erst NACH dem Senden — der Aufrufer legt sie hier ab. */
let nachSenden = null;
export function rueckgabeNachSendenSetzen(fn) { nachSenden = typeof fn === "function" ? fn : null; }
export function ausstehendMeldungSetzen(id, meldung) { const l = lsLesen(AUSSTAND_BASIS); const i = l.findIndex((y) => y && y.rueckgabe && y.rueckgabe.id === id); if (i < 0) return false; l[i] = { ...l[i], meldung }; return lsSchreiben(l, AUSSTAND_BASIS); }
/** M2 — legt EINE Rückgabe (und ihre Journal-Zeile) in die eigene Ausstandsliste. Rend false, wenn das Gerät sie nicht nahm. */
export function ausstehendMerken(rueckgabe, audit = null) {
  if (!rueckgabe || !rueckgabe.id) return false;
  const l = lsLesen(AUSSTAND_BASIS).filter((x) => x && x.rueckgabe && x.rueckgabe.id !== rueckgabe.id);
  l.push({ rueckgabe, audit, am: Date.now() });
  return lsSchreiben(l, AUSSTAND_BASIS);
}
let senden_laeuft = null;
/** M2 — sendet die wartenden Rückgaben über die Tür, eine nach der anderen ; eine gesendete (oder vom Server schon
 *  getragene) verlässt die Liste, bei Netzfehler oder fehlender Tür bleibt der Rest liegen, ein echter Refus wird
 *  an der Zeile vermerkt (abgelehnt) und nicht mehr von selbst wiederholt — nichts wird gelöscht.
 *  Rend { gesendet, offen, abgelehnt }. */
export function ausstehendeSenden({ senden = (a) => rueckgabeTuerSenden(a) } = {}) {
  if (senden_laeuft) return senden_laeuft;
  senden_laeuft = (async () => {
    const aus = { gesendet: 0, offen: 0, abgelehnt: 0 };
    for (const x of lsLesen(AUSSTAND_BASIS)) {
      if (x && x.rueckgabe && FLIEGT.has(x.rueckgabe.id)) continue; if (!x || !x.rueckgabe || !x.rueckgabe.id || x.abgelehnt) { if (x && x.abgelehnt) aus.abgelehnt++; continue; }   // eine endgültig abgelehnte geht nicht von selbst erneut
      let r;
      try { r = await senden({ rueckgabe: x.rueckgabe, audit: x.audit || null }); }
      catch (e) {
        if (!ENDGUELTIG.includes(String(e && e.code))) continue;   // M2 : 401/5xx/Zeit — bleibt, geht beim nächsten Online-Gang erneut ; audit A2 (30.11) : sautée, sie sperrt die folgenden nicht mehr (war : break)
        const l = lsLesen(AUSSTAND_BASIS).map((y) => (y && y.rueckgabe && y.rueckgabe.id === x.rueckgabe.id ? { ...y, abgelehnt: String((e && e.message) || e), code: String(e.code) } : y)); lsSchreiben(l, AUSSTAND_BASIS); aus.abgelehnt++; continue;
      }
      if (r && r.gesendet) {
        lsSchreiben(lsLesen(AUSSTAND_BASIS).filter((y) => !(y && y.rueckgabe && y.rueckgabe.id === x.rueckgabe.id)), AUSSTAND_BASIS); aus.gesendet++;
        if (x.meldung && nachSenden) { try { await nachSenden(x.meldung, x.rueckgabe); } catch { /* die Meldung fehlt, die Rückgabe ist am Server */ } }   // L4
      }
      else break;   // Netz weg oder Tür fehlt : beim nächsten Online-Gang
    }
    aus.offen = lsLesen(AUSSTAND_BASIS).filter((x) => x && x.rueckgabe && !x.abgelehnt).length;
    if (aus.gesendet) { schirmNeu(); try { (await import("../../data/queryClient.js")).queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ } }
    return aus;
  })().finally(() => { senden_laeuft = null; });
  return senden_laeuft;
}
if (typeof window !== "undefined" && window && typeof window.addEventListener === "function") {
  try { window.addEventListener("online", () => { ausstehendeSenden().catch(() => {}); }); } catch { /* ohne Fenster */ }
}

/** Die Rückgaben, die DIESES Gerät erfolgreich am Server eingereicht hat. */
export function gesendeteRueckgaben() { return lsLesen().filter((r) => r && typeof r === "object" && r.id); }
export function gesendetMerken(r) {
  if (!r || !r.id) return;
  const l = lsLesen().filter((x) => x && x.id !== r.id);
  l.push({ ...r, status: "pruefung" });
  lsSchreiben(l);
}
/** Ein frischer Server-Stand trägt die Rückgabe : das Gerät muss sie nicht mehr merken. */
export function gesendetAufraeumen(serverRueckgaben) {
  const am = new Set((Array.isArray(serverRueckgaben) ? serverRueckgaben : []).map((r) => r && r.id).filter(Boolean));
  const l = lsLesen();
  const rest = l.filter((x) => x && !am.has(x.id));
  if (rest.length !== l.length) lsSchreiben(rest);
}

/** Reicht EINE Rückgabe über die enge Tür ein.
 *  Rend { gesendet: true, schon } · { fehlt: true } (Tür nicht am Server) ·
 *  { netz: true } (keine Antwort) ; ein echter Refus (Recht, Inhalt) wirft. */
export async function rueckgabeTuerSenden({ rueckgabe, audit = null, client = null } = {}) {
  let sb = client;
  if (!sb) { try { sb = (await import("../../supabase.js")).supabase; } catch { return { fehlt: true }; } }
  if (!sb || typeof sb.rpc !== "function") return { fehlt: true };
  let antwort;
  try { antwort = await sb.rpc(RUECKGABE_TUER, { p_rueckgabe: rueckgabe, p_audit: audit }); }
  catch (e) { return { netz: true, fehler: e }; }
  const { data, error, status } = antwort || {};
  if (error) {
    if (OHNE_RPC(error, status)) return { fehlt: true };
    if (NETZ(error, status)) return { netz: true, fehler: error };
    const f = new Error(error.message || "Rückgabe abgelehnt"); f.code = error.code; f.status = status; throw f;
  }
  gesendetMerken(rueckgabe);
  return { gesendet: true, schon: !!(data && data.schon), version: data && data.version != null ? Number(data.version) : null };
}

const parse = (json) => { try { return typeof json === "string" ? JSON.parse(json) : json || null; } catch { return null; } };
const liste = (v) => (v && Array.isArray(v.rueckgaben) ? v.rueckgaben.filter((r) => r && typeof r === "object" && r.id) : []);

/** Die Rückgaben « in Prüfung » eines geparkten Stands, die der letzte
 *  bekannte Server-Stand (Spiegel) nicht trägt und die das Gerät nicht schon
 *  über die Tür eingereicht hat — also die, die nie angekommen sind. */
export function geparkteRueckgaben(eintrag, { gesendet = gesendeteRueckgaben(), ohneUeberholte = false } = {}) {
  if (!eintrag || !eintrag.json) return [];
  const serverListe = liste(parse(eintrag.server));
  const amServer = new Set(serverListe.map((r) => r.id));
  const schon = new Set((gesendet || []).map((r) => r && r.id));
  if (ohneUeberholte) {
    // K1-BAU-MAT3 (L3) : hat der MA dieselbe Position seither ERFOLGREICH neu eingereicht (gleicher Artikel, Baustelle, MA,
    // später, mindestens dieselbe Menge), ist die geparkte erledigt — der Hinweis « Nicht gesendet » verschwindet. Jede
    // neue Rückgabe deckt höchstens EINE geparkte. Nur die Anzeige : der geparkte Stand selbst bleibt unangetastet.
    const n = (x) => String(x == null ? "" : x).trim().toLowerCase();
    const neu = [...serverListe, ...(gesendet || []).filter((r) => r && r.id && !amServer.has(r.id))];
    const verbraucht = new Set();
    const roh = geparkteRueckgaben(eintrag, { gesendet });
    return roh.filter((r) => {
      const t = Date.parse(r.createdAt) || 0;
      const d = neu.find((x) => x && !verbraucht.has(x.id) && x.id !== r.id && x.artikelId === r.artikelId && n(x.baustelle) === n(r.baustelle)
        && (r.maId ? x.maId === r.maId : n(x.maName) === n(r.maName)) && (Date.parse(x.createdAt) || 0) > t && (Number(x.menge) || 0) >= (Number(r.menge) || 0)
        && x.status !== "abgelehnt");
      if (d) { verbraucht.add(d.id); return false; }
      return true;
    });
  }
  // K1-BAU-MAT3 (M1) : auch die früheren Beiseitelegungen desselben Schlüssels (eintrag.alle), je id einmal
  const gesehen = new Set();
  return [eintrag.json, ...(Array.isArray(eintrag.alle) ? eintrag.alle : [])].flatMap((j) => liste(parse(j)))
    .filter((r) => r.status === "pruefung" && !amServer.has(r.id) && !schon.has(r.id) && !gesehen.has(r.id) && gesehen.add(r.id));
}

/** Für die Anzeige des MA : ist DIESE Rückgabe nur auf dem Gerät ? */
export function nichtGesendetIds(eintrag, opt) { return new Set(geparkteRueckgaben(eintrag, opt).map((r) => r.id)); }
/** L3 — die geparkten, für die der Hinweis « Nicht gesendet » noch gilt (ohne die seither erfolgreich neu eingereichten). */
export function nichtGesendetHinweisIds(eintrag, opt) { return new Set(geparkteRueckgaben(eintrag, { ...(opt || {}), ohneUeberholte: true }).map((r) => r.id)); }

/** K1-MATERIAL-FIX-2 — was das Telefon des MA zu EINER Position sagt. Eine Rückgabe, die nur auf dem
 *  Gerät liegt, ist NIE « wird geprüft » : sie zählt nicht als eingereicht, sperrt den Knopf nicht (der MA
 *  kann sie über die enge Tür neu einreichen) und heißt NICHT_GESENDET_WORT.
 *  Rend { pending, ungesendet, gesperrt, knopf, zeile } — knopf/zeile sind die (deutschen) Wörter. */
export function maRueckgabeAnzeige({ rueckgaben = [], ungesendet = new Set(), hinweis = ungesendet, wartend = new Set(), artikelId, baustelle, maId, maName, menge = 0, offeneMenge } = {}) {   // L3 : hinweis ⊆ ungesendet — nur sie heißen « Nicht gesendet »
  const norm = (x) => String(x == null ? "" : x).trim().toLowerCase();
  const n = norm(maName);
  const passt = (r) => r && r.status === "pruefung" && (!artikelId || r.artikelId === artikelId)
    && (!baustelle || norm(r.baustelle) === norm(baustelle)) && (!maId || r.maId === maId) && (!n || norm(r.maName) === n);
  const summe = (l) => Math.round(l.reduce((s, r) => s + (Number(r.menge) || 0), 0) * 100) / 100;
  const eigene = (Array.isArray(rueckgaben) ? rueckgaben : []).filter(passt);
  const pending = typeof offeneMenge === "function" ? offeneMenge(eigene.filter((r) => !ungesendet.has(r.id))) : summe(eigene.filter((r) => !ungesendet.has(r.id)));
  const nichtGesendet = summe(eigene.filter((r) => ungesendet.has(r.id) && hinweis.has(r.id) && !wartend.has(r.id)));
  // MA-TELEFON 23.12 — wartet auf das Netz ≠ beiseitegelegt : sie geht von allein raus. « Bitte erneut zurückgeben » ließ dasselbe Material zweimal zurückgeben.
  const wartet = summe(eigene.filter((r) => wartend.has(r.id)));
  const gesperrt = pending + wartet >= menge && menge > 0;
  return { pending, ungesendet: nichtGesendet, wartet, gesperrt,
    knopf: gesperrt ? (wartet > 0 ? "Rückgabe wartet auf Netz" : "Rückgabe wird geprüft") : "Ins Lager zurückbringen",
    zeile: nichtGesendet > 0 ? NICHT_GESENDET_WORT : pending > 0 ? "zur Prüfung eingereicht — Bestand noch unverändert" : null };
}
/** Die Liste des MA-Telefons : was der Stand trägt, plus die geparkten, die er nicht trägt (eine im Papierkorb
 *  « beiseitegelegte » Eingabe legt sGet dem Gerät NICHT vor — ohne dies sähe der MA seine Rückgabe gar nicht). */
export function mitGeparkten(rueckgaben, eintrag) {
  const l = Array.isArray(rueckgaben) ? rueckgaben : [];
  const da = new Set(l.map((r) => r && r.id));
  const dazu = geparkteRueckgaben(eintrag).filter((r) => !da.has(r.id));
  return dazu.length ? [...l, ...dazu] : l;
}
/** MA-TELEFON 23.12 — für die Mengenprüfung : dazu die, die auf das Netz warten (sie gehen von allein raus, das Material ist schon zurückgegeben). */
export function mitWartenden(rueckgaben) { const l = Array.isArray(rueckgaben) ? rueckgaben : []; const da = new Set(l.map((r) => r && r.id)); return [...l, ...ausstehendeRueckgaben().filter((r) => !da.has(r.id))]; }
/** Die Rückgaben ohne die nur geparkten — für Zähler (« in Prüfung ») und die Mengenprüfung beim Einreichen. */
export function ohneUngesendete(rueckgaben, ungesendet = new Set()) {
  return (Array.isArray(rueckgaben) ? rueckgaben : []).filter((r) => !(r && ungesendet.has(r.id)));
}

/** Ergänzt den gelesenen Stand um die über die Tür gesendeten Rückgaben, die er
 *  (noch) nicht trägt — ein geparkter alter Stand kennt sie nicht. Fügt nur
 *  hinzu, ersetzt nie : was der Stand trägt, gilt. */
export function mitGesendeten(rueckgaben, gesendet = [...gesendeteRueckgaben(), ...ausstehendeRueckgaben()]) {   // M2 : auch was auf das Netz wartet (wie bisher der lokale Stand nach sSet)
  const l = Array.isArray(rueckgaben) ? rueckgaben : [];
  const da = new Set(l.map((r) => r && r.id));
  const dazu = (gesendet || []).filter((r) => r && r.id && !da.has(r.id));
  return dazu.length ? [...l, ...dazu] : l;
}

/** Holt die geparkten Rückgaben über die Tür nach — idempotent (die Tür kennt
 *  die id), ohne den geparkten Stand anzufassen. Nur mit Schalter.
 *  Rend { an, gesendet, schon, fehler, offen }. */
export async function geparkteNachholen({ eintrag, an = false, senden = (a) => rueckgabeTuerSenden(a), noch = null } = {}) {
  const offen = geparkteRueckgaben(eintrag);
  const aus = { an: !!an, gesendet: 0, schon: 0, ueberholt: 0, fehler: [], offen: offen.length };
  if (!an || !offen.length) return aus;
  for (const r of offen) {
    // K1-MATERIAL-FIX-2 : hat der MA seither neu eingereicht (oder das Lager zurückgebucht), trägt er die Menge
    // nicht mehr offen — die alte geparkte käme als Dublette. Sie bleibt dann auf dem Gerät, nichts wird gesendet.
    if (typeof noch === "function" && !(noch(r) >= (Number(r.menge) || 0))) { aus.ueberholt++; continue; }
    try {
      const x = await senden({ rueckgabe: r });
      if (x && x.gesendet) { if (x.schon) aus.schon++; else aus.gesendet++; }
      else if (x && x.fehlt) { aus.fehler.push({ id: r.id, art: "fehlt" }); break; }
      else aus.fehler.push({ id: r.id, art: "netz" });
    } catch (e) { aus.fehler.push({ id: r.id, art: "refus", text: String((e && e.message) || e) }); }
  }
  return aus;
}

// Beim Öffnen : `useMaterial` ruft dies bei jeder Lesung des Magasins ; es läuft
// höchstens einmal je Minute und, sobald der Schalter an war, nur einmal je
// Sitzung. Nur eine GEPARKTE Eingabe (teil_verweigert) wird angesehen — was
// normal in der Warteschlange wartet, schickt die Warteschlange selbst.
let nachholenFertig = false;
let letzterBlick = 0;
export async function rueckgabenNachholenBeimOeffnen({ an, eintrag, jetzt = Date.now() } = {}) {
  if (nachholenFertig || jetzt - letzterBlick < 60000) return null;
  letzterBlick = jetzt;
  try {
    const e = eintrag !== undefined ? eintrag : (await import("../../lib/storage.js")).ausstandEintrag("state:material");
    if (!e || !GEPARKT_GRUENDE.includes(e.grund)) return { an: false, gesendet: 0, schon: 0, ueberholt: 0, fehler: [], offen: 0 };
    const schalter = an !== undefined ? !!an : (await import("../../data/backendFlag.js")).schalterAn(NACHHOLEN_SCHALTER);
    const noch = schalter ? await nochOffenRechner(e) : null;
    const r = await geparkteNachholen({ eintrag: e, an: schalter, noch });
    if (schalter) nachholenFertig = true;
    if (r.gesendet || r.schon) {
      try { (await import("../../data/queryClient.js")).queryClient.invalidateQueries({ queryKey: ["material"] }); }
      catch { /* hors React */ }
    }
    return r;
  } catch { return null; }
}
/** Wie viel der MA laut dem letzten Server-Stand (Spiegel) + den über die Tür gesendeten Rückgaben von einer
 *  Position noch offen trägt — die Regel von rueckgabeEinreichen (meinMaterial − eingereicht). */
async function nochOffenRechner(eintrag) {
  const L = await import("./logic.js");
  const S = parse(eintrag && eintrag.server) || {};
  return (r) => {
    const rueck = mitGesendeten(Array.isArray(S.rueckgaben) ? S.rueckgaben : []);   // je Aufruf : was die Schleife eben gesendet hat, zählt mit
    const pos = L.meinMaterial(S.inventar || [], S.bewegungen || [], r.maName)
      .find((x) => x.artikelId === r.artikelId && L.normName(x.baustelle) === L.normName(r.baustelle));
    return pos ? pos.menge - L.offeneRueckgabeMenge(rueck, { artikelId: r.artikelId, baustelle: r.baustelle, maId: r.maId, maName: r.maName }) : 0;
  };
}
/** Pour les bancs. */
export function _nachholenFuerBank() { nachholenFertig = false; letzterBlick = 0; }

// ============================================================
//  Z3 26.12.2026 · netz:nicht_warten_1226 — DIE RÜCKGABE LIEGT AUF DEM GERÄT, BEVOR SIE LOSGEHT.
//  Gemessen : im Tunnel (« online », nichts antwortet) wartete der Knopf 30 s ; die App in dieser Zeit geschlossen, war die Rückgabe nirgends.
//  Kam sie an und nur die Antwort fehlte, stand sie am Server, aber ohne Zeile im Verlauf und ohne Glocke für das Lager.
//  Jetzt : merken (mit ihrer Meldung), senden, streichen. Nach 2,5 s ohne Antwort sagt der Schirm « Nicht gesendet », das Senden läuft weiter.
//  AUS : der Ruf von gestern. Bank : __tests__/rueckgabe-zuerst-gelegt-1226.test.js
// ============================================================
import { gesteHoechstens } from "../../lib/storage.js";
import { schalterWertGemerkt } from "../../lib/schalterKarte.js";
const FLIEGT = new Set();   // was diese Seite gerade selbst sendet : das Nachholen fasst es nicht an
const streichen = (id) => lsSchreiben(lsLesen(AUSSTAND_BASIS).filter((y) => !(y && y.rueckgabe && y.rueckgabe.id === id)), AUSSTAND_BASIS);
/** die Antwort kam, als der Schirm schon « wartet auf Netz » sagte : er liest neu, sonst bleibt der Satz falsch stehen (gemessen) */
let ausstandNr = 0; const ausstandHoerer = new Set();
export const ausstandStand = () => ausstandNr;
export function ausstandBeobachten(f) { ausstandHoerer.add(f); return () => ausstandHoerer.delete(f); }
const schirmNeu = () => { ausstandNr++; for (const f of ausstandHoerer) { try { f(); } catch { /* ein Schirm hält die anderen nicht auf */ } }
  import("../../data/queryClient.js").then((q) => q.queryClient.invalidateQueries({ queryKey: ["material"] })).catch(() => {}); };
const vorabAn = () => { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } };
export async function rueckgabeZuerstGelegt({ rueckgabe, audit = null, meldung = null, client = null }) {
  const senden = () => rueckgabeTuerSenden({ rueckgabe, audit, client }), id = rueckgabe && rueckgabe.id;
  if (!vorabAn() || !ausstehendMerken(rueckgabe, audit)) return senden();
  ausstehendMeldungSetzen(id, meldung); FLIEGT.add(id); let zuSpaet = false;
  const flug = senden().then(async (r) => {
    if (r.netz) return r;                       // sie liegt schon da
    streichen(id);
    if (zuSpaet && r.gesendet && nachSenden && meldung) { try { await nachSenden(meldung, rueckgabe); } catch { /* wie beim Nachholen */ } }
    if (zuSpaet) schirmNeu();
    return r;
  }, (e) => {
    if (!zuSpaet) { streichen(id); throw e; }   // die Person sieht die Absage, wie bisher
    if (ENDGUELTIG.includes(String(e && e.code))) lsSchreiben(lsLesen(AUSSTAND_BASIS).map((y) => (y && y.rueckgabe && y.rueckgabe.id === id ? { ...y, abgelehnt: String((e && e.message) || e), code: String(e.code) } : y)), AUSSTAND_BASIS);
    schirmNeu(); return { netz: true, fehler: e };
  }).finally(() => FLIEGT.delete(id));
  const r = await gesteHoechstens(flug, null); if (r && !r.netz) return r;
  zuSpaet = true; nochmal(); return r || { netz: true };
}
let uhr = null;
/** « online » kommt nie, wenn das Netz nur schweigt : solange eine wartet, alle 30 s ein Versuch. */
function nochmal() { if (!uhr && ausstehendeRueckgaben().length) uhr = setTimeout(async () => { uhr = null; await ausstehendeSenden().catch(() => {}); nochmal(); }, 30000); }
