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

export const RUECKGABE_TUER = "material_rueckgabe_einreichen";
export const NACHHOLEN_SCHALTER = "material:rueckgabe_nachholen";
// K1-MATERIAL-FIX-2 : « wird nachgeholt » versprach, was der Schalter (Standard AUS) nicht hält — das Wort sagt, was IST.
export const NICHT_GESENDET_WORT = "Nicht gesendet — liegt nur auf diesem Gerät";
/** Die Grunde einer GEPARKTEN Eingabe (die Warteschlange sendet sie nicht mehr selbst) : in der Warteschlange
 *  zurückgehalten (teil_verweigert, verweigert) oder « automatisch beiseitegelegt » im Papierkorb — so in Prod, 3 × am 30.10. */
export const GEPARKT_GRUENDE = Object.freeze(["teil_verweigert", "verweigert", "beiseitegelegt"]);
const GESENDET_KEY = "material:rueckgaben:gesendet";
const GESENDET_MAX = 200;

const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404 || error.status === 404);
/** Kein Netz / keine Antwort : ein Fehler ohne Code und ohne HTTP-Status (fetch abgebrochen). */
const NETZ = (error, status) => !!error && !error.code && !(Number(status) >= 400) && !(Number(error.status) >= 400);

function lsLesen() {
  try { const v = typeof localStorage !== "undefined" ? localStorage.getItem(GESENDET_KEY) : null; const l = v ? JSON.parse(v) : []; return Array.isArray(l) ? l : []; }
  catch { return []; }
}
function lsSchreiben(l) { try { if (typeof localStorage !== "undefined") localStorage.setItem(GESENDET_KEY, JSON.stringify(l.slice(-GESENDET_MAX))); } catch { /* kein Platz : nur die Anzeige fehlt */ } }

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
export function geparkteRueckgaben(eintrag, { gesendet = gesendeteRueckgaben() } = {}) {
  if (!eintrag || !eintrag.json) return [];
  const amServer = new Set(liste(parse(eintrag.server)).map((r) => r.id));
  const schon = new Set((gesendet || []).map((r) => r && r.id));
  return liste(parse(eintrag.json)).filter((r) => r.status === "pruefung" && !amServer.has(r.id) && !schon.has(r.id));
}

/** Für die Anzeige des MA : ist DIESE Rückgabe nur auf dem Gerät ? */
export function nichtGesendetIds(eintrag, opt) { return new Set(geparkteRueckgaben(eintrag, opt).map((r) => r.id)); }

/** K1-MATERIAL-FIX-2 — was das Telefon des MA zu EINER Position sagt. Eine Rückgabe, die nur auf dem
 *  Gerät liegt, ist NIE « wird geprüft » : sie zählt nicht als eingereicht, sperrt den Knopf nicht (der MA
 *  kann sie über die enge Tür neu einreichen) und heißt NICHT_GESENDET_WORT.
 *  Rend { pending, ungesendet, gesperrt, knopf, zeile } — knopf/zeile sind die (deutschen) Wörter. */
export function maRueckgabeAnzeige({ rueckgaben = [], ungesendet = new Set(), artikelId, baustelle, maId, maName, menge = 0, offeneMenge } = {}) {
  const norm = (x) => String(x == null ? "" : x).trim().toLowerCase();
  const n = norm(maName);
  const passt = (r) => r && r.status === "pruefung" && (!artikelId || r.artikelId === artikelId)
    && (!baustelle || norm(r.baustelle) === norm(baustelle)) && (!maId || r.maId === maId) && (!n || norm(r.maName) === n);
  const summe = (l) => Math.round(l.reduce((s, r) => s + (Number(r.menge) || 0), 0) * 100) / 100;
  const eigene = (Array.isArray(rueckgaben) ? rueckgaben : []).filter(passt);
  const pending = typeof offeneMenge === "function" ? offeneMenge(eigene.filter((r) => !ungesendet.has(r.id))) : summe(eigene.filter((r) => !ungesendet.has(r.id)));
  const nichtGesendet = summe(eigene.filter((r) => ungesendet.has(r.id)));
  const gesperrt = pending >= menge && menge > 0;
  return { pending, ungesendet: nichtGesendet, gesperrt,
    knopf: gesperrt ? "Rückgabe wird geprüft" : "Ins Lager zurückbringen",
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
/** Die Rückgaben ohne die nur geparkten — für Zähler (« in Prüfung ») und die Mengenprüfung beim Einreichen. */
export function ohneUngesendete(rueckgaben, ungesendet = new Set()) {
  return (Array.isArray(rueckgaben) ? rueckgaben : []).filter((r) => !(r && ungesendet.has(r.id)));
}

/** Ergänzt den gelesenen Stand um die über die Tür gesendeten Rückgaben, die er
 *  (noch) nicht trägt — ein geparkter alter Stand kennt sie nicht. Fügt nur
 *  hinzu, ersetzt nie : was der Stand trägt, gilt. */
export function mitGesendeten(rueckgaben, gesendet = gesendeteRueckgaben()) {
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
