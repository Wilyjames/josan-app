// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — LE NOYAU : un Tankbeleg angenommen → un Beleg (voucher) chez Lexware Office.
//  JS pur, SANS import : le même fichier est chargé par l'edge (Deno, index.ts) et par le banc (vitest),
//  comme supabase/functions/tagesbericht-anhang-loeschen/kern.js.
//
//  CE QUE FAIT UN AUFTRAG (verarbeiten) — une ligne de la file, déjà réclamée (claim) par le serveur :
//   ① MODE TROCKEN quand LEXOFFICE_API_KEY est absente/vide OU LEXOFFICE_MODUS = "trocken" : AUCUN appel réseau,
//      le journal reçoit la FORME du payload (contactName remplacé par « <name> »), le résultat est « trocken »
//      (jamais « gesendet »). Le staging n'a pas la clé : il ne parle jamais au vrai Lexware.
//      M9 (02.12) lexoffice-schluessel-app : env vide → la clé saisie dans l'app, si elle existe (schluesselAufloesen,
//      hier : env seule).
//   ② voucher déjà créé (lexoffice_voucher_id posé) → on ne recrée JAMAIS : seul l'upload du fichier est rejoué.
//   ③ pas encore de voucher et un essai précédent a existé (versuche > 1 : la réponse a pu se perdre après l'envoi)
//      → d'abord GET /v1/voucherlist?…&voucherNumber=<n> : trouvé = on reprend son id, sans nouveau POST.
//   ④ POST /v1/vouchers (purchaseinvoice, open, taxType gross, 19 %, useCollectiveContact + contactName).
//   ⑤ POST /v1/vouchers/{id}/files (multipart, champ « file », pdf/jpg/png, ≤ 5 Mo) pour chaque pièce ;
//      Lexware déduplique un fichier de même checksum : rejouer un upload ne double rien.
//   ⑥ ERREURS : 401/403 → « schluessel » (attendre que la propriétaire corrige la clé, pas de reprise rapide) ;
//      429, 5xx, réseau → « voruebergehend » (reprise avec backoff, côté SQL) ; 406/409/415/autre 4xx →
//      « dauerhaft » (rien ne sera rejoué pour ce payload). Le texte d'erreur stocké est ASSAINI : statut + clé
//      i18n/code courte, jamais la clé API, jamais un nom, jamais le payload.
//  Doc : docs/schalter/lexoffice-tankbeleg-1201.md (endpoints et ancres de la doc officielle).
// ============================================================

/** Base de l'API (doc #lexware-api-documentation-introduction : passerelle api.lexware.io depuis le 26.05.2025). */
export const LEXWARE_BASIS = "https://api.lexware.io";
/** « Fahrtkosten MA » (doc, liste des categoryId des purchase vouchers) — confirmé par la propriétaire (M3, 01.12) ;
 *  réglable par l'env non secrète LEXOFFICE_CATEGORY_ID. */
export const STANDARD_KATEGORIE = "3620798f-ae06-4492-b775-1c87eb99247c";
export const MWST_SATZ = 19;
/** Doc « files » : 5 MB pour les fichiers de vouchers. */
export const DATEI_MAX_BYTES = 5 * 1024 * 1024;
export const DATEI_TYPEN = Object.freeze(["application/pdf", "image/jpeg", "image/png"]);
export const FUNKTION_VERSION = "lexoffice-tankbeleg 2026-12-02.5";   // M9 (02.12) lexoffice-schluessel-app : la clé saisie dans l'app (hier : 2026-12-02.4, env seule)
/** Doc #api-rate-limits : « up to 2 requests per second » → au moins 500 ms entre deux appels. */
export const PAUSE_MS = 600;
// N7 / R3 (revues M3) : chaque appel — réponse ET lecture du corps — est coupé après ZEITLIMIT_MS (AbortController +
// délai propre, le corps compris). Un passage ne LANCE un appel que si cet appel, corps compris, finit avant
// LAUF_BUDGET_MS : 90 s au plus, TOUT compris (plafond dur, sous le délai pg_net du tic, 120 s, et la limite d'une Edge
// Function, 150 s ; très loin du bail de holen, 10 min). Aucun POST ne peut donc rester en vol après le bail.
export const ZEITLIMIT_MS = 20_000;
export const LAUF_BUDGET_MS = 90_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATUM_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Le mode : « trocken » sans clé (ou vide) ou si LEXOFFICE_MODUS = "trocken" ; sinon « echt ». */
export function modus(env) {
  const key = String((env && env.LEXOFFICE_API_KEY) || "").trim();
  const m = String((env && env.LEXOFFICE_MODUS) || "").trim().toLowerCase();
  return !key || m === "trocken" ? "trocken" : "echt";
}

// M9 (02.12) lexoffice-schluessel-app : la clé API — l'env LEXOFFICE_API_KEY D'ABORD ; vide → celle que la propriétaire a
// saisie dans l'app (Vault « lexoffice_api_schluessel », RPC lexoffice_api_schluessel_lesen, service_role seul, 20261202000700) ;
// les deux vides → TROCKEN, comme hier (hier : env seule). RPC absente (migration pas encore jouée, ou son inverse) = pas
// de clé de l'app ; toute autre erreur de lecture arrête le passage AVANT holen (aucune ligne réclamée, aucune marquée
// trocken). La clé n'est jamais journalisée ni rendue.
const RPC_FEHLT = new Set(["PGRST202", "42883"]);
export async function schluesselAufloesen(env, lesen) {
  const eigen = String((env && env.LEXOFFICE_API_KEY) || "").trim();
  if (eigen || typeof lesen !== "function") return env;
  let wert = "";
  try {
    const v = await lesen();
    wert = typeof v === "string" ? v.trim() : "";
  } catch (e) {
    if (!(e && typeof e === "object" && RPC_FEHLT.has(String(e.code || "")))) throw e;
  }
  return wert ? { ...env, LEXOFFICE_API_KEY: wert } : env;
}

/** La catégorie : LEXOFFICE_CATEGORY_ID si c'est un uuid, sinon le défaut documenté. */
export function kategorie(env) {
  const c = String((env && env.LEXOFFICE_CATEGORY_ID) || "").trim();
  return UUID_RE.test(c) ? c.toLowerCase() : STANDARD_KATEGORIE;
}

/** Montant brut → centimes entiers ; null si illisible, ≤ 0 ou au-delà de 2 décimales. */
export function inCent(betrag) {
  const n = typeof betrag === "number" ? betrag : Number(String(betrag ?? "").trim());
  if (!Number.isFinite(n) || n <= 0) return null;
  const ct = Math.round(n * 100);
  if (Math.abs(ct - n * 100) > 1e-6) return null;
  return ct;
}

/** TVA incluse (19 %) : taxAmount = round(brut − brut/1,19 ; 2) = round(brut·19/119) en centimes. 119 est impair :
 *  aucun cas « ,5 » exact, l'arrondi est sans ambiguïté. */
export function steuerCent(bruttoCt) {
  return Math.round((bruttoCt * 19) / 119);
}

const zwei = (ct) => (ct / 100).toFixed(2);

/** Le payload JSON de POST /v1/vouchers (doc #vouchers-endpoint-create-a-voucher). Les montants sont des NOMBRES
 *  JSON à 2 décimales au plus ; le texte JSON est produit par voucherJson (2 décimales écrites). */
export function voucherDaten({ voucherNummer, datum, betrag, kontaktName, kategorieId }) {
  const ct = inCent(betrag);
  if (ct == null) throw new Error("betrag_ungueltig");
  if (!DATUM_RE.test(String(datum || ""))) throw new Error("datum_ungueltig");
  if (!/^TB-[0-9A-Za-z]{4,24}$/.test(String(voucherNummer || ""))) throw new Error("nummer_ungueltig");
  const name = String(kontaktName || "").trim();
  if (!name) throw new Error("name_fehlt");
  const st = steuerCent(ct);
  return {
    type: "purchaseinvoice",
    voucherStatus: "open",
    voucherNumber: voucherNummer,
    voucherDate: datum,
    totalGrossAmount: zwei(ct),
    totalTaxAmount: zwei(st),
    taxType: "gross",
    useCollectiveContact: true,
    contactName: name,
    remark: "Tankbeleg " + voucherNummer,
    voucherItems: [{ amount: zwei(ct), taxAmount: zwei(st), taxRatePercent: MWST_SATZ, categoryId: kategorieId }],
  };
}

/** Le texte JSON envoyé : les montants (chaînes « 12.34 » dans voucherDaten) deviennent des nombres JSON écrits
 *  avec exactement 2 décimales (« 50.00 », pas « 50 »). */
export function voucherJson(daten) {
  const marke = (s) => `@@${s}@@`;
  const d = JSON.parse(JSON.stringify(daten));
  d.totalGrossAmount = marke(d.totalGrossAmount);
  d.totalTaxAmount = marke(d.totalTaxAmount);
  d.voucherItems = d.voucherItems.map((i) => ({ ...i, amount: marke(i.amount), taxAmount: marke(i.taxAmount) }));
  return JSON.stringify(d).replace(/"@@(-?\d+\.\d{2})@@"/g, "$1");
}

/** La forme du payload pour le journal : le nom remplacé, rien d'autre de personnel n'y est. */
export function voucherFuerProtokoll(daten) {
  return voucherJson({ ...daten, contactName: "<name>" });
}

/** Les en-têtes JSON (doc : Authorization Bearer, Accept ; Content-Type obligatoire sinon 415). */
export function koepfe(key, json = true) {
  const h = { Authorization: `Bearer ${key}`, Accept: "application/json" };
  if (json) h["Content-Type"] = "application/json";
  return h;
}

/** Une data-URL (forme du magasin de fichiers de l'app : { name, type, data: "data:<mime>;base64,…" }) → octets. */
export function dataUrlBytes(data) {
  const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(String(data || ""));
  if (!m) return null;
  const mime = (m[1] || "").toLowerCase();
  let bytes;
  if (m[2]) {
    const bin = atob(m[3].replace(/\s+/g, ""));
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else {
    bytes = new TextEncoder().encode(decodeURIComponent(m[3]));
  }
  return { mime, bytes };
}

/** Le type d'un fichier pour l'upload : celui de la data-URL, sinon celui du fichier ; jpg normalisé. */
export function dateiTyp(datei, mime) {
  const t = String(mime || (datei && datei.type) || "").toLowerCase().replace("image/jpg", "image/jpeg");
  return DATEI_TYPEN.includes(t) ? t : null;
}

const ENDUNG = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

/** Une erreur ASSAINIE : « <statut>:<clé courte> », caractères sûrs seulement, ≤ 80. Jamais la clé, jamais un nom. */
export function fehlerText(status, koerper, key) {
  let code = "";
  try {
    const k = koerper && typeof koerper === "object" ? koerper : JSON.parse(String(koerper || "null"));
    const issue = k && Array.isArray(k.IssueList) && k.IssueList[0];
    code = (issue && (issue.i18nKey || issue.type)) || (k && (k.i18nKey || k.error)) || "";
  } catch { code = ""; }
  let t = `${status == null ? "netz" : status}:${String(code || "").replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 60)}`;
  if (key && String(key).length >= 4) t = t.split(String(key)).join("***");
  return t.slice(0, 80);
}

/** Le genre d'un statut HTTP raté. */
export function fehlerKlasse(status) {
  if (status == null) return "voruebergehend";            // réseau, délai
  if (status === 401 || status === 403) return "schluessel";
  if (status === 429 || status >= 500) return "voruebergehend";
  return "dauerhaft";                                       // 400, 404, 406, 409, 415, …
}

async function koerperLesen(res) {
  try { return await res.json(); } catch { return null; }
}

/** Le métronome d'un passage (doc #api-rate-limits : 2 requêtes/s) : deux appels sont toujours espacés d'au moins
 *  PAUSE_MS, à travers TOUS les auftraege d'un même passage. `jetzt` et `warte` sont injectables (banc). */
export function neuerTakt({ jetzt = () => Date.now(), warte = (ms) => new Promise((r) => setTimeout(r, ms)), budgetMs = LAUF_BUDGET_MS } = {}) {
  let naechst = -Infinity;
  const start = jetzt();
  return {
    jetzt,
    /** N7 : reste-t-il le temps d'un appel complet (budget du passage) ? */
    zeitFuer(ms) { return jetzt() + ms <= start + budgetMs; },
    async vor() {
      const w = naechst - jetzt();
      if (w > 0) await warte(w);
      naechst = jetzt() + PAUSE_MS;
    },
  };
}

/** N1 (revue M3) : un voucher trouvé par numéro est comparé à ce qui AURAIT été envoyé — montant (totalAmount de la
 *  voucherlist) et contactName. Rend { betrag (ce que Lexware porte, ou null), name_abweichend, grund } ; JAMAIS le nom. */
export function adoptionVergleich(treffer, daten) {
  const dort = treffer && treffer.totalAmount != null ? inCent(treffer.totalAmount) : null;
  const hier = inCent(daten.totalGrossAmount);
  const betragAb = dort == null || dort !== hier;
  const nameDort = treffer && typeof treffer.contactName === "string" ? treffer.contactName.trim() : null;
  const nameAb = nameDort == null || nameDort !== String(daten.contactName || "").trim();
  const teile = [betragAb ? (dort == null ? "betrag_unbekannt" : "betrag") : null, nameAb ? "name" : null].filter(Boolean);
  return { betrag: dort == null ? null : zwei(dort), name_abweichend: nameAb, grund: ["uebernommen", ...teile].join("_") };
}

/**
 * Traite UN auftrag. `auftrag` = une entrée rendue par public.kraftstoff_lexoffice_holen :
 *   { id (la ligne de suivi), beleg_id, teil_id, voucher_nummer, betrag, beleg_datum ('yyyy-MM-dd'), kontakt_name, lexoffice_voucher_id,
 *     datei_ids: [id…], hochgeladen: { <id>: <file id Lexware | true> }, versuche, suchen }
 * `suchen` (holen, 20261201005140) : un POST a PU partir avant (drapeau persistant post_versucht) — la recherche par
 * numéro est alors OBLIGATOIRE avant tout POST, et un voucher trouvé est adopté (jamais un second).
 * `laden(id)` rend la pièce { name, type, data: dataURL } (ou null) ; `env` = { LEXOFFICE_API_KEY, LEXOFFICE_MODUS,
 * LEXOFFICE_CATEGORY_ID } ; `fetch` injecté ; `protokoll(objet)` ne reçoit ni nom ni clé ; `takt` = neuerTakt() du
 * passage (2 req/s).
 * Rend { ergebnis: 'gesendet'|'trocken'|'fehler', klasse?, fehler?, voucher_id, hochgeladen: {<id>: …} (les NOUVELLES) }.
 */
export async function verarbeiten({ auftrag, env, fetch: f, laden = async () => null, protokoll = () => {}, takt = neuerTakt(), zeitlimitMs = ZEITLIMIT_MS }) {
  const key = String((env && env.LEXOFFICE_API_KEY) || "").trim();
  const md = modus(env);
  const ids = [...new Set((Array.isArray(auftrag.datei_ids) ? auftrag.datei_ids : []).map(String).filter(Boolean))];
  const schon = auftrag.hochgeladen && typeof auftrag.hochgeladen === "object" ? auftrag.hochgeladen : {};
  const neu = {};
  let voucherId = auftrag.lexoffice_voucher_id || null;
  let adoption = null;   // N1 : un voucher TROUVÉ (jamais créé par ce passage) — l'écran demande toujours de le vérifier
  const aus = (x) => ({ voucher_id: voucherId, hochgeladen: neu, ...(adoption ? { adoption } : {}), ...x });
  let daten;
  try {
    daten = voucherDaten({ voucherNummer: auftrag.voucher_nummer, datum: auftrag.beleg_datum, betrag: auftrag.betrag,
      kontaktName: auftrag.kontakt_name, kategorieId: kategorie(env) });
  } catch (e) {
    return aus({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "daten:" + String(e && e.message).replace(/[^a-z_]/g, "") });
  }
  if (md === "trocken") {
    protokoll({ fn: "lexoffice-tankbeleg", modus: "trocken", nummer: auftrag.voucher_nummer,
      payload: voucherFuerProtokoll(daten), dateien: ids.length });
    return aus({ ergebnis: "trocken" });
  }
  // R3 : budget du passage épuisé → on ne lit même plus les pièces (erreur passagère, la ligne revient plus tard)
  if (takt.zeitFuer && !takt.zeitFuer(zeitlimitMs)) return aus({ ergebnis: "fehler", klasse: "voruebergehend", fehler: "voucher:zeit" });   // code déjà repris par erneut_moeglich (005150)

  // R3 : rend { res, k } — la réponse ET son corps lu, sous UN SEUL délai (AbortController + course contre une échéance) :
  // un corps qui ne vient jamais est abandonné comme une réponse perdue (res null), jamais une attente sans fin.
  const rufe = async (url, init) => {
    // N7 / R3 : plus le temps d'un appel complet (corps compris) dans ce passage → on n'appelle pas
    if (takt.zeitFuer && !takt.zeitFuer(zeitlimitMs)) return { res: "zeit", k: null };
    await takt.vor();
    if (takt.zeitFuer && !takt.zeitFuer(zeitlimitMs)) return { res: "zeit", k: null };   // l'attente du métronome a pu manger la marge
    const ac = typeof AbortController === "function" ? new AbortController() : null;
    let uhr = null;
    const frist = new Promise((_, nein) => { uhr = setTimeout(() => { if (ac) ac.abort(); nein(new Error("zeit")); }, zeitlimitMs); });
    try {
      const res = await Promise.race([f(url, ac ? { ...init, signal: ac.signal } : init), frist]);
      const k = await Promise.race([koerperLesen(res), frist]);
      return { res, k };
    } catch { return { res: null, k: null }; }   // réseau/délai/coupure/corps bloqué : la réponse a pu se perdre
    finally { clearTimeout(uhr); }
  };
  const scheitern = (res, koerper, schritt) => {
    if (res === "zeit") return aus({ ergebnis: "fehler", klasse: "voruebergehend", fehler: schritt + ":zeit" });
    const status = res ? res.status : null;
    const r = aus({ ergebnis: "fehler", klasse: fehlerKlasse(status), fehler: schritt + ":" + fehlerText(status, koerper, key) });
    protokoll({ fn: "lexoffice-tankbeleg", modus: "echt", nummer: auftrag.voucher_nummer, schritt, status, klasse: r.klasse });
    return r;
  };

  // ② TOUTES les pièces à monter sont lues et jugées AVANT le POST du voucher (revue M3, D3) : une pièce manquante,
  //    d'un type refusé ou de plus de 5 Mo → aucun POST, aucun voucher sans pièce.
  if (!ids.length) return aus({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:fehlt" });
  const bereit = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (schon[id]) continue;
    let d = null;
    try { d = await laden(id); } catch { d = null; }
    if (!d) return aus({ ergebnis: "fehler", klasse: "voruebergehend", fehler: "datei:nicht_lesbar" });
    const roh = dataUrlBytes(d.data);
    const typ = roh && dateiTyp(d, roh.mime);
    if (!roh || !typ) return aus({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:typ" });
    if (roh.bytes.length > DATEI_MAX_BYTES) return aus({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:zu_gross" });
    bereit.push({ id, i, roh, typ });
  }

  // ③ un POST a pu partir (drapeau serveur `suchen`, ou un essai d'avant) : on cherche par numéro avant tout POST.
  if (!voucherId && (auftrag.suchen === true || Number(auftrag.versuche || 0) > 1)) {
    const q = new URLSearchParams({ voucherType: "purchaseinvoice", voucherStatus: "any", voucherNumber: daten.voucherNumber });
    const { res, k } = await rufe(`${LEXWARE_BASIS}/v1/voucherlist?${q.toString()}`, { method: "GET", headers: koepfe(key, false) });
    if (!res || res === "zeit" || !res.ok) return scheitern(res, k, "suche");
    const treffer = (k && Array.isArray(k.content) ? k.content : [])
      .filter((v) => v && v.voucherNumber === daten.voucherNumber && v.voucherType === "purchaseinvoice");
    if (treffer.length > 1) return aus({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "suche:mehrdeutig" });
    if (treffer.length === 1) {
      voucherId = treffer[0].id;
      adoption = adoptionVergleich(treffer[0], daten);
      protokoll({ fn: "lexoffice-tankbeleg", modus: "echt", nummer: auftrag.voucher_nummer, schritt: "uebernommen", grund: adoption.grund });
    }
  }

  // ④ création, une seule fois.
  if (!voucherId) {
    const { res, k } = await rufe(`${LEXWARE_BASIS}/v1/vouchers`, { method: "POST", headers: koepfe(key, true), body: voucherJson(daten) });
    if (!res || res === "zeit" || !(res.status === 200 || res.status === 201) || !k || typeof k.id !== "string") return scheitern(res, k, "voucher");
    voucherId = k.id;
    protokoll({ fn: "lexoffice-tankbeleg", modus: "echt", nummer: auftrag.voucher_nummer, schritt: "voucher", status: res.status });
  }

  // ⑤ TOUTES les pièces (déjà lues et jugées en ②) sur le MÊME voucher ; une pièce déjà montée ne repart pas.
  for (const { id, i, roh, typ } of bereit) {
    const fd = new FormData();
    fd.append("file", new Blob([roh.bytes], { type: typ }), `${auftrag.voucher_nummer}-${i + 1}.${ENDUNG[typ]}`);
    // Content-Type multipart posé par fetch lui-même (avec la frontière) : ne pas l'écrire à la main.
    const { res, k } = await rufe(`${LEXWARE_BASIS}/v1/vouchers/${encodeURIComponent(voucherId)}/files`,
      { method: "POST", headers: koepfe(key, false), body: fd });
    if (!res || res === "zeit" || !(res.status === 200 || res.status === 201 || res.status === 202)) return scheitern(res, k, "datei");
    neu[id] = k && typeof k.id === "string" && /^[0-9a-f-]{36}$/i.test(k.id) ? k.id : true;
  }
  return aus({ ergebnis: "gesendet" });
}

/** UN PASSAGE : réclame, traite, rend compte. `holen(n)` / `ergebnis(id, r)` / `laden(id)` sont la colle SQL
 *  (index.ts). Rend des NOMBRES seulement. */
export async function lauf({ menge = 10, holen, ergebnis, laden, env, fetch: f, protokoll = () => {}, takt = neuerTakt() }) {
  const n = Math.min(Math.max(Math.trunc(Number(menge)) || 10, 1), 50);
  const auftraege = (await holen(n)) || [];
  const zaehler = { geholt: auftraege.length, gesendet: 0, trocken: 0, fehler: 0, modus: modus(env), version: FUNKTION_VERSION };
  for (const a of auftraege) {
    const r = await verarbeiten({ auftrag: a, env, fetch: f, laden, protokoll, takt });
    await ergebnis(a.id != null ? a.id : a.beleg_id, r);   // l'unité Lexoffice (Beleg ou Teil) : la clé de la ligne de suivi
    zaehler[r.ergebnis] = (zaehler[r.ergebnis] || 0) + 1;
  }
  return zaehler;
}

// ============================================================
//  M3 (08.12.2026) HOTFIX — clé kraftstoff:beleg_zuschneiden_1208 (read_from, lue par index.ts une fois par passage).
//  AN : pour chaque pièce, le PDF ROGNÉ déposé par le Leitstand sous `file:<id>-zuschnitt` part à la place de l'original
//  (l'original reste au magasin, datei_ids et `hochgeladen` gardent l'id d'origine). Pas de Zuschnitt : l'original, comme
//  hier. Une lecture du Zuschnitt qui LÈVE lève (« datei:nicht_lesbar », reprise) : jamais l'original à sa place par erreur
//  de réseau. AUS : `laden` tel quel. Miroir client : src/modules/kraftstoff/belegZuschnitt.js (ZUSCHNITT_SUFFIX).
// ============================================================
export const ZUSCHNITT_SCHALTER = "kraftstoff:beleg_zuschneiden_1208";
export const ZUSCHNITT_SUFFIX = "-zuschnitt";
/** La carte read_from (objet, ou texte JSON) → la clé est-elle « an » ? */
export function zuschnittAn(readFrom) {
  let k = readFrom;
  if (typeof k === "string") { try { k = JSON.parse(k); } catch { k = null; } }
  return !!k && typeof k === "object" && k[ZUSCHNITT_SCHALTER] === "an";
}
/** `laden(id)` → la pièce rognée si la clé est AN et qu'elle existe, sinon l'original. */
export function mitZuschnitt(laden, an) {
  if (!an) return laden;
  return async (id) => {
    const z = await laden(String(id) + ZUSCHNITT_SUFFIX);
    return z && typeof z.data === "string" ? z : laden(id);
  };
}
