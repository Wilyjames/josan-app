// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — LE NOYAU : un Tankbeleg angenommen → un Beleg (voucher) chez Lexware Office.
//  JS pur (seul import : ../_shared/anlage.js, pur aussi) : le même fichier est chargé par l'edge (Deno, index.ts) et par le banc (vitest),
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

export { anlageOderNull } from "../_shared/anlage.js";   // la pièce : base ou stockage, empreinte vérifiée ; muet = lève (reprise)

/** Base de l'API (doc #lexware-api-documentation-introduction : passerelle api.lexware.io depuis le 26.05.2025). */
export const LEXWARE_BASIS = "https://api.lexware.io";
/** « Fahrtkosten MA » (doc, liste des categoryId des purchase vouchers) — confirmé par la propriétaire (M3, 01.12) ;
 *  réglable par l'env non secrète LEXOFFICE_CATEGORY_ID. */
export const STANDARD_KATEGORIE = "3620798f-ae06-4492-b775-1c87eb99247c";
export const MWST_SATZ = 19;
/** Doc « files » : 5 MB pour les fichiers de vouchers. */
export const DATEI_MAX_BYTES = 5 * 1024 * 1024;
export const DATEI_TYPEN = Object.freeze(["application/pdf", "image/jpeg", "image/png"]);
export const FUNKTION_VERSION = "lexoffice-tankbeleg 2026-12-24.2";   // M9 (02.12) lexoffice-schluessel-app : la clé saisie dans l'app (hier : 2026-12-02.4, env seule)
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
export function voucherDaten({ voucherNummer, datum, betrag, kontaktName, kategorieId, vorschau = null }) {
  const ct = inCent(betrag);
  if (ct == null) throw new Error("betrag_ungueltig");
  // AUTO-GELD 14.12 HOTFIX hotfix:lexoffice_vorschau_1214 : ce qui a été réglé dans « Vor dem Senden prüfen » part TEL QUEL
  // (colonne vorschau, 20261214161000). Sans surcharge (AUS, ou rien réglé) : le payload d'hier, à l'octet.
  const v = vorschauLesen(vorschau);
  const tag = v.datum || datum;
  if (!DATUM_RE.test(String(tag || ""))) throw new Error("datum_ungueltig");
  if (!/^TB-[0-9A-Za-z]{4,24}$/.test(String(voucherNummer || ""))) throw new Error("nummer_ungueltig");
  const name = String(kontaktName || "").trim();
  if (!name) throw new Error("name_fehlt");
  const satz = v.mwst_satz == null ? MWST_SATZ : v.mwst_satz;
  const st = v.steuer != null ? v.steuer : satz === MWST_SATZ ? steuerCent(ct) : Math.round((ct * satz) / (100 + satz));
  if (st < 0 || st >= ct || (satz === 0 && st !== 0)) throw new Error("steuer_ungueltig");
  return {
    type: "purchaseinvoice",
    voucherStatus: "open",
    voucherNumber: voucherNummer,
    voucherDate: tag,
    ...(v.leistung_datum ? { shippingDate: v.leistung_datum } : {}),
    ...(v.faellig ? { dueDate: v.faellig } : {}),
    totalGrossAmount: zwei(ct),
    totalTaxAmount: zwei(st),
    taxType: "gross",
    useCollectiveContact: true,
    contactName: name,
    remark: v.bemerkung || "Tankbeleg " + voucherNummer,
    voucherItems: [{ amount: zwei(ct), taxAmount: zwei(st), taxRatePercent: satz, categoryId: v.kategorie_id || kategorieId }],
  };
}

/** AUTO-GELD 14.12 HOTFIX : la surcharge lue (colonne vorschau) — seules les clés valides, montants en centimes ; une
 *  valeur illisible LÈVE (rien ne part autrement que réglé). null / {} → {} (le payload d'hier). */
export function vorschauLesen(vorschau) {
  if (vorschau == null) return {};
  if (typeof vorschau !== "object" || Array.isArray(vorschau)) throw new Error("vorschau_ungueltig");
  const aus = {};
  for (const k of ["datum", "leistung_datum", "faellig"]) {
    if (vorschau[k] == null) continue;
    if (!DATUM_RE.test(String(vorschau[k]))) throw new Error("vorschau_ungueltig");
    aus[k] = String(vorschau[k]);
  }
  if (vorschau.mwst_satz != null) {
    if (![0, 7, 19].includes(Number(vorschau.mwst_satz))) throw new Error("vorschau_ungueltig");
    aus.mwst_satz = Number(vorschau.mwst_satz);
  }
  if (vorschau.steuer != null) {
    const c = inCent(vorschau.steuer);
    if (c == null && Number(vorschau.steuer) !== 0) throw new Error("vorschau_ungueltig");
    aus.steuer = c == null ? 0 : c;
  }
  if (vorschau.kategorie_id != null) {
    if (!UUID_RE.test(String(vorschau.kategorie_id))) throw new Error("vorschau_ungueltig");
    aus.kategorie_id = String(vorschau.kategorie_id);
  }
  if (vorschau.bemerkung != null) {
    const b = String(vorschau.bemerkung).trim();
    if (!b || b.length > 250 || /[\r\n\t]/.test(b)) throw new Error("vorschau_ungueltig");
    aus.bemerkung = b;
  }
  return aus;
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
export function neuerTakt({ jetzt = () => Date.now(), warte = (ms) => new Promise((r) => setTimeout(r, ms)), budgetMs = LAUF_BUDGET_MS, pauseMs = PAUSE_MS } = {}) {   // pauseMs : M3 08.12 schon-da (le Abgleich à blanc va à 1 req/s ; défaut = PAUSE_MS, hier)
  let naechst = -Infinity;
  const start = jetzt();
  return {
    jetzt,
    /** N7 : reste-t-il le temps d'un appel complet (budget du passage) ? */
    zeitFuer(ms) { return jetzt() + ms <= start + budgetMs; },
    async vor() {
      const w = naechst - jetzt();
      if (w > 0) await warte(w);
      naechst = jetzt() + pauseMs;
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
export async function verarbeiten({ auftrag, env, fetch: f, laden = async () => null, protokoll = () => {}, takt = neuerTakt(), zeitlimitMs = ZEITLIMIT_MS, schonDa = null }) {   // schonDa : M3 08.12 kraftstoff:lexoffice_schon_da_1208 (AUS : null, hier)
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
      kontaktName: auftrag.kontakt_name, kategorieId: kategorie(env), vorschau: auftrag.vorschau || null });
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
    if (d.ohneZuschnitt) return aus({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:nicht_zugeschnitten" });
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

  // M3 08.12 kraftstoff:lexoffice_schon_da_1208 (AUS : schonDa null, rien de ce bloc) : avant tout POST, le même
  // montant (au cent) à ±1 jour déjà chez Lexware (téléversé à la main, autre numéro) → AUCUN voucher, la ligne devient
  // « bereits_in_lexoffice » ; « Doch senden » (doch_senden) passe outre. Liste mise en cache pour le passage.
  if (!voucherId && schonDa && auftrag.doch_senden !== true) {
    const p = await schonDa.pruefen({ betrag: daten.totalGrossAmount, datum: daten.voucherDate, nummer: daten.voucherNumber, name: daten.contactName });
    if (p.fehler) {
      protokoll({ fn: "lexoffice-tankbeleg", modus: "echt", nummer: auftrag.voucher_nummer, schritt: "schon_da", klasse: p.klasse });
      return aus({ ergebnis: "fehler", klasse: p.klasse, fehler: p.fehler });
    }
    if (p.treffer.length) {
      protokoll({ fn: "lexoffice-tankbeleg", modus: "echt", nummer: auftrag.voucher_nummer, schritt: "schon_da", treffer: p.treffer.length });
      return aus({ ergebnis: "bereits_in_lexoffice", schon_da: schonDaMeldung(p.treffer) });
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
export async function lauf({ menge = 10, holen, ergebnis, laden, env, fetch: f, protokoll = () => {}, takt = neuerTakt(), schonDaPruefen = false }) {
  const n = Math.min(Math.max(Math.trunc(Number(menge)) || 10, 1), 50);
  const auftraege = (await holen(n)) || [];
  const zaehler = { geholt: auftraege.length, gesendet: 0, trocken: 0, fehler: 0, modus: modus(env), version: FUNKTION_VERSION };
  // M3 08.12 kraftstoff:lexoffice_schon_da_1208 (AUS : schonDaPruefen false → schonDa null, le passage d'hier)
  let schonDa = null;
  if (schonDaPruefen && modus(env) === "echt") {
    schonDa = neueSchonDaSuche({ key: String(env.LEXOFFICE_API_KEY || "").trim(), fetch: f, takt });
    await schonDa.vorladen(auftraege.filter((a) => a && !a.lexoffice_voucher_id && a.doch_senden !== true).map((a) => a.beleg_datum));
  }
  for (const a of auftraege) {
    const r = await verarbeiten({ auftrag: a, env, fetch: f, laden, protokoll, takt, ...(schonDa ? { schonDa } : {}) });
    await ergebnis(a.id != null ? a.id : a.beleg_id, r);   // l'unité Lexoffice (Beleg ou Teil) : la clé de la ligne de suivi
    zaehler[r.ergebnis] = (zaehler[r.ergebnis] || 0) + 1;
  }
  if (schonDa) zaehler.schon_da_abrufe = schonDa.abrufe;   // M3 08.12 schon-da (AUS : jamais posé)
  return zaehler;
}

// ============================================================
//  M3 (08.12.2026) HOTFIX — clé kraftstoff:beleg_zuschneiden_1208 (read_from, lue par index.ts une fois par passage).
//  AN : pour chaque pièce, le PDF ROGNÉ déposé par le Leitstand sous `file:<id>-zuschnitt` part à la place de l'original
//  (l'original reste au magasin, datei_ids et `hochgeladen` gardent l'id d'origine). Pas de Zuschnitt : RIEN ne part (24.12,
//  réponse du Chef : « au préalable le ticket doit être rogné ») ; la ligne dit pourquoi et se renvoie après le rognage. Une lecture du Zuschnitt qui LÈVE lève (« datei:nicht_lesbar », reprise) : jamais l'original à sa place par erreur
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
/** `laden(id)` → la pièce rognée si la clé est AN ; pas rognée : le drapeau, jamais l'original. */
export function mitZuschnitt(laden, an) {
  if (!an) return laden;
  return async (id) => {
    const z = await laden(String(id) + ZUSCHNITT_SUFFIX);
    return z && typeof z.data === "string" ? z : { ohneZuschnitt: true };
  };
}

// ============================================================
//  M3 (08.12.2026) — « les Tankbeleg qui sont déjà dans Lexoffice doivent être signalés dans l'app ». Clé
//  kraftstoff:lexoffice_schon_da_1208 (read_from, lue par index.ts dans la MÊME lecture que la clé Zuschnitt).
//  AUS : rien de ce qui suit n'est appelé (verarbeiten reçoit schonDa null, lauf schonDaPruefen false).
//  AN, mode réel seulement (TROCKEN : aucun appel réseau, comme hier) :
//   · AVANT de créer un voucher, GET /v1/voucherlist?voucherType=purchaseinvoice,purchasecreditnote&voucherStatus=any
//     &voucherDateFrom=<date − 3 j>&voucherDateTo=<date + 3 j> (pages de 250, 8 au plus) ; un voucher du MÊME montant
//     (totalAmount, au cent) daté à ±1 jour = « déjà dans Lexoffice » (téléversé à la main, autre numéro) → AUCUN POST,
//     la ligne devient « bereits_in_lexoffice » (numéro, date, montant trouvés ; jamais le nom). Exclus : les vouchers
//     annulés (voided) et ceux d'UN AUTRE Tankbeleg de l'app (numéro TB-… différent : deux pleins de 50 € le même jour
//     sont deux Belege). Le nom (contactName) n'est qu'un indice (name_gleich), jamais exigé : la pièce manuelle porte
//     la station, l'app le nom de la personne ;
//   · la liste est mise en CACHE pour le passage (une fenêtre couvrant tous les auftraege si l'écart ≤ 45 jours) ; le
//     métronome du passage (2 req/s) vaut aussi pour ces appels ;
//   · une erreur de la recherche n'envoie RIEN : « suche:… », passagère (401/403 : schluessel), reprise par le backoff ;
//   · abgleichLauf : le ABGLEICH À BLANC demandé par le Büro (bouton « Mit Lexoffice abgleichen ») — même recherche,
//     jamais un POST ; il ne fait que marquer (melden).
//  JS pur, testable (src/__tests__/lexoffice-schon-da-1208/).
// ============================================================
export const SCHON_DA_SCHALTER = "kraftstoff:lexoffice_schon_da_1208";
export const SCHON_DA_FENSTER_TAGE = 3;      // la requête : date ± 3 jours
export const SCHON_DA_TOLERANZ_TAGE = 1;     // le rapprochement : date ± 1 jour
export const SCHON_DA_SEITE = 250;           // doc voucherlist : size ≤ 250
export const SCHON_DA_SEITEN_MAX = 8;
export const SCHON_DA_SPANNE_MAX = 45;       // au-delà, une fenêtre par date (toujours en cache)
export const SCHON_DA_TYPEN = "purchaseinvoice,purchasecreditnote";
export const ABGLEICH_PAUSE_MS = 1000;       // le Abgleich à blanc : 1 req/s (il peut croiser un passage d'envoi)

/** La carte read_from (objet, ou texte JSON) → la clé schon-da est-elle « an » ? */
export function schonDaAn(readFrom) {
  let k = readFrom;
  if (typeof k === "string") { try { k = JSON.parse(k); } catch { k = null; } }
  return !!k && typeof k === "object" && k[SCHON_DA_SCHALTER] === "an";
}

const TAG_MS = 86_400_000;
/** 'yyyy-MM-dd' (ou le début d'un horodatage Lexware « 2026-12-07T00:00:00.000+01:00 ») → n° de jour UTC ; null sinon. */
export function tagNummer(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(t);
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return null;
  return Math.round(t / TAG_MS);
}
export function tagIso(nr) { return new Date(nr * TAG_MS).toISOString().slice(0, 10); }

/** Un montant (nombre ou texte) → centimes arrondis ; null si illisible. */
export function centRund(x) {
  if (x == null || x === "") return null;
  const n = typeof x === "number" ? x : Number(String(x).trim());
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

/** Nom → forme comparable (minuscules, sans accents, lettres et chiffres). */
export function nameForm(s) {
  return String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
/** Deux noms « semblables » : égaux une fois normalisés, ou l'un contient l'autre (≥ 4 signes). */
export function nameAehnlich(a, b) {
  const x = nameForm(a); const y = nameForm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const [k, l] = x.length <= y.length ? [x, y] : [y, x];
  return k.length >= 4 && l.includes(k);
}
/** Le numéro trouvé chez Lexware (texte libre) → signes sûrs, 40 au plus ; null si vide. */
export function nummerSicher(s) {
  const t = String(s == null ? "" : s).replace(/[^A-Za-z0-9 _./#-]/g, "").trim().slice(0, 40).trim();
  return t || null;
}
const TB_NUMMER = /^TB-[0-9a-f]{10,16}$/i;

/**
 * PUR : les vouchers de la liste qui sont « déjà ce Beleg » — même montant au cent, date à ±1 jour, ni annulé, ni un
 * AUTRE Tankbeleg de l'app. Triés : son propre numéro d'abord, puis nom semblable, puis l'écart de date, puis le numéro.
 * Rend [{ voucher_id, nummer, datum, betrag, tage, name_gleich, eigen, typ }] — jamais le nom trouvé.
 */
export function schonDaTreffer(liste, { betrag, datum, nummer = null, name = null } = {}) {
  const ct = centRund(betrag);
  const tag = tagNummer(datum);
  if (ct == null || ct <= 0 || tag == null) return [];
  const out = [];
  for (const v of Array.isArray(liste) ? liste : []) {
    if (!v || typeof v !== "object") continue;
    if (String(v.voucherStatus || "").toLowerCase() === "voided") continue;
    const typ = String(v.voucherType || "");
    if (typ && typ !== "purchaseinvoice" && typ !== "purchasecreditnote") continue;
    const nr = typeof v.voucherNumber === "string" ? v.voucherNumber.trim() : "";
    const eigen = !!nummer && nr === nummer;
    if (!eigen && TB_NUMMER.test(nr)) continue;   // un autre Tankbeleg envoyé par l'app : pas un doublon de celui-ci
    if (centRund(v.totalAmount) !== ct) continue;
    const t = tagNummer(v.voucherDate);
    if (t == null || Math.abs(t - tag) > SCHON_DA_TOLERANZ_TAGE) continue;
    out.push({ voucher_id: typeof v.id === "string" && UUID_RE.test(v.id) ? v.id.toLowerCase() : null, nummer: nummerSicher(nr),
      datum: tagIso(t), betrag: zwei(ct), tage: Math.abs(t - tag),
      name_gleich: name && typeof v.contactName === "string" ? nameAehnlich(name, v.contactName) : null, eigen, typ: typ || null });
  }
  return out.sort((a, b) => (Number(b.eigen) - Number(a.eigen)) || (Number(b.name_gleich === true) - Number(a.name_gleich === true))
    || (a.tage - b.tage) || String(a.nummer || "").localeCompare(String(b.nummer || "")));
}

/** Ce que le serveur reçoit (kraftstoff_lexoffice_schon_da_melden) : le meilleur voucher et le nombre de candidats. */
export function schonDaMeldung(treffer) {
  const t = treffer[0];
  return { voucher_id: t.voucher_id, nummer: t.nummer, datum: t.datum, betrag: t.betrag, name_gleich: t.name_gleich,
    eigen: t.eigen, anzahl: Math.min(treffer.length, 99) };
}

/** Un appel Lexware sous le métronome et le délai du passage (même forme que `rufe` de verarbeiten). */
async function rufeLexware(f, takt, zeitlimitMs, url, init) {
  const r = await rufeLexwareEinmal(f, takt, zeitlimitMs, url, init);
  // F3 (24.12.2026) : une LECTURE perdue en route (réseau, délai, 502/503/504) est redemandée une fois ; un POST jamais.
  const verloren = r.res === null || (r.res && [502, 503, 504].includes(r.res.status));
  return verloren && init.method === "GET" ? rufeLexwareEinmal(f, takt, zeitlimitMs, url, init) : r;
}
async function rufeLexwareEinmal(f, takt, zeitlimitMs, url, init) {
  if (takt.zeitFuer && !takt.zeitFuer(zeitlimitMs)) return { res: "zeit", k: null };
  await takt.vor();
  if (takt.zeitFuer && !takt.zeitFuer(zeitlimitMs)) return { res: "zeit", k: null };
  const ac = typeof AbortController === "function" ? new AbortController() : null;
  let uhr = null;
  const frist = new Promise((_, nein) => { uhr = setTimeout(() => { if (ac) ac.abort(); nein(new Error("zeit")); }, zeitlimitMs); });
  try {
    const res = await Promise.race([f(url, ac ? { ...init, signal: ac.signal } : init), frist]);
    const k = await Promise.race([koerperLesen(res), frist]);
    return { res, k };
  } catch { return { res: null, k: null }; }
  finally { clearTimeout(uhr); }
}

/** La recherche d'un passage, avec son cache de fenêtres { von, bis, liste }. */
export function neueSchonDaSuche({ key, fetch: f, takt = neuerTakt(), zeitlimitMs = ZEITLIMIT_MS, seitenMax = SCHON_DA_SEITEN_MAX }) {
  const fenster = [];
  let abrufe = 0;
  const fehlerVon = (res, k) => {
    if (res === "zeit") return { fehler: "suche:zeit", klasse: "voruebergehend" };
    const status = res ? res.status : null;
    const kl = fehlerKlasse(status);
    // le contenu du Beleg n'y est pour rien : jamais « dauerhaft » (rien ne part, la ligne reviendra)
    return { fehler: "suche:" + fehlerText(status, k, key), klasse: kl === "dauerhaft" ? "voruebergehend" : kl };
  };
  async function holen(von, bis) {
    const liste = [];
    for (let seite = 0; ; seite++) {
      if (seite >= seitenMax) return { fehler: "suche:umfang", klasse: "voruebergehend" };
      const q = new URLSearchParams({ voucherType: SCHON_DA_TYPEN, voucherStatus: "any", voucherDateFrom: von, voucherDateTo: bis,
        page: String(seite), size: String(SCHON_DA_SEITE) });
      abrufe += 1;
      const { res, k } = await rufeLexware(f, takt, zeitlimitMs, `${LEXWARE_BASIS}/v1/voucherlist?${q.toString()}`, { method: "GET", headers: koepfe(key, false) });
      if (!res || res === "zeit" || !res.ok) return fehlerVon(res, k);
      const c = k && Array.isArray(k.content) ? k.content : null;
      if (!c) return { fehler: "suche:antwort", klasse: "voruebergehend" };
      liste.push(...c);
      // la fin : « last » de Lexware d'abord, sinon totalPages, sinon une page incomplète
      const tp = k.totalPages == null ? NaN : Number(k.totalPages);
      const letzte = typeof k.last === "boolean" ? k.last : Number.isFinite(tp) ? seite + 1 >= tp : c.length < SCHON_DA_SEITE;
      if (letzte) break;
    }
    const w = { von, bis, liste };
    fenster.push(w);
    return w;
  }
  return {
    get abrufe() { return abrufe; },
    /** Une fenêtre unique pour toutes les dates du passage (si l'écart le permet) ; une erreur ici ne coûte rien. */
    async vorladen(daten) {
      const t = (daten || []).map(tagNummer).filter((x) => x != null);
      if (!t.length) return;
      const min = Math.min(...t); const max = Math.max(...t);
      if (max - min > SCHON_DA_SPANNE_MAX) return;
      await holen(tagIso(min - SCHON_DA_FENSTER_TAGE), tagIso(max + SCHON_DA_FENSTER_TAGE));
    },
    /** { treffer: [...] } ou { fehler, klasse }. */
    async pruefen({ betrag, datum, nummer = null, name = null }) {
      const tag = tagNummer(datum);
      if (tag == null) return { treffer: [] };
      const von = tagIso(tag - SCHON_DA_FENSTER_TAGE); const bis = tagIso(tag + SCHON_DA_FENSTER_TAGE);
      let w = fenster.find((x) => x.von <= von && x.bis >= bis);
      if (!w) { const r = await holen(von, bis); if (r.fehler) return r; w = r; }
      return { treffer: schonDaTreffer(w.liste, { betrag, datum, nummer, name }) };
    },
  };
}

/**
 * LE ABGLEICH À BLANC (bouton « Mit Lexoffice abgleichen », action « abgleichen » de index.ts) : pour chaque ligne en
 * attente rendue par kraftstoff_lexoffice_abgleich_holen, la même recherche ; `melden(id, meldung | null)` marque la ligne.
 * JAMAIS un POST. Rend des NOMBRES seulement.
 */
export async function abgleichLauf({ auftraege, env, fetch: f, melden, protokoll = () => {}, takt = neuerTakt({ pauseMs: ABGLEICH_PAUSE_MS }) }) {
  const liste = Array.isArray(auftraege) ? auftraege : [];
  const z = { aktion: "abgleichen", modus: modus(env), offen: liste.length, geprueft: 0, treffer: 0, ohne: 0, fehler: 0, abrufe: 0, version: FUNKTION_VERSION };
  if (z.modus === "trocken") return z;   // pas de clé Lexoffice : on ne peut rien comparer, rien n'est marqué
  const suche = neueSchonDaSuche({ key: String(env.LEXOFFICE_API_KEY || "").trim(), fetch: f, takt });
  await suche.vorladen(liste.map((a) => a && a.beleg_datum));
  for (const a of liste) {
    if (!a || a.id == null) continue;
    if (takt.zeitFuer && !takt.zeitFuer(ZEITLIMIT_MS)) break;   // budget du passage : le reste attend le prochain clic
    const p = await suche.pruefen({ betrag: a.betrag, datum: a.beleg_datum, nummer: a.voucher_nummer, name: a.kontakt_name });
    if (p.fehler) {
      z.fehler += 1;
      protokoll({ fn: "lexoffice-tankbeleg", aktion: "abgleichen", nummer: a.voucher_nummer, klasse: p.klasse });
      if (p.klasse === "schluessel") break;
      continue;
    }
    await melden(a.id, p.treffer.length ? schonDaMeldung(p.treffer) : null);
    z.geprueft += 1;
    if (p.treffer.length) z.treffer += 1; else z.ohne += 1;
  }
  z.offen = liste.length - z.geprueft;
  z.abrufe = suche.abrufe;
  return z;
}

// ============================================================
//  M3 (08.12.2026) — « à l'envoi du Tankbeleg ça doit prüfen si le même Tankbeleg est déjà à Lexoffice, sinon ça doit
//  refuser ». Clé kraftstoff:lexoffice_streng_1208 (read_from), effective SEULEMENT avec kraftstoff:lexoffice_schon_da_1208
//  (strengAn). AUS : rien de ce qui suit n'est appelé (index.ts : le 401 d'hier pour tout appel sans la clé de la
//  plateforme ; le drapeau « Doch senden » lu comme hier).
//  AN :
//   · action {"aktion":"pruefen","beleg_id","teil_id"?,"betrag"?} appelée PAR LE NAVIGATEUR (jeton de l'utilisateur) juste
//     avant la Freigabe : jeton vérifié (auth.getUser), droit jugé par le SERVEUR (RPC kraftstoff_lexoffice_streng_auftrag,
//     exécutée AVEC le jeton de l'utilisateur : clé, compte, kraftstoff.bearbeiten ou sonder.vollzugriff), puis la même
//     recherche voucherlist que le passage d'envoi (même montant au cent, ±1 jour) ;
//     treffer → la ligne est marquée bereits_in_lexoffice (melden, quelle « abgleich ») et la réponse dit schon_da ;
//     Lexware injoignable / en erreur → 502 : le client REFUSE (jamais un envoi non vérifié) ;
//   · « Doch senden » ignoré par le passage d'envoi (index.ts) : la recherche avant le POST vaut pour toutes les lignes ;
//   · (2e ordre, « EN AMONT ») {"vorab":true} : la vérification d'avance demandée par le Leitstand dès qu'une unité
//     s'affiche — une unité déjà vérifiée et inchangée (geprueft_aktuell) n'appelle PAS Lexware ; « pas trouvé » est noté
//     (melden null → abgleich_am) pour ne plus être redemandé ; vorabLauf fait de même pour le passage (cron) ;
//   · une unité bereits_in_lexoffice ou gesendet → toujours « schon_da » (jamais libérée).
//  Rend { status, body } — jamais le nom, jamais la clé. JS pur, banc src/__tests__/lexoffice-streng-1208/.
// ============================================================
export const STRENG_SCHALTER = "kraftstoff:lexoffice_streng_1208";
export const STRENG_ZEITLIMIT_MS = 20_000;
/** La carte read_from → le mode strict est-il effectif (les DEUX clés « an ») ? */
export function strengAn(readFrom) {
  let k = readFrom;
  if (typeof k === "string") { try { k = JSON.parse(k); } catch { k = null; } }
  return schonDaAn(k) && !!k && typeof k === "object" && k[STRENG_SCHALTER] === "an";
}
/** « Authorization: Bearer <jeton> » → le jeton ; "" sinon. */
export function bearerToken(kopf) {
  const m = /^Bearer\s+(\S+)\s*$/i.exec(String(kopf || ""));
  return m ? m[1] : "";
}
const ID_RE = /^[A-Za-z0-9_.:-]{1,120}$/;
/** Le code SQL d'une erreur PostgREST → le statut HTTP de la réponse. */
/** S2 (24.12.2026) : essais répétés. `frei(uid)` compte les recherches et les refus de droit ; false = 429. */
const ZU_VIELE = Object.freeze({ status: 429, body: { fehler: "zu_viele_anfragen" } });
function torStatus(e) {
  const c = e && typeof e === "object" ? String(e.code || "") : "";
  if (c === "42501") return 403;
  if (c === "55000") return 409;
  if (c === "22023") return 404;
  if (c === "PGRST301" || c === "PGRST302" || c === "PGRST303") return 401;
  return 500;
}

/**
 * L'action « pruefen » (une unité, synchrone). Dépendances injectées (index.ts / banc) :
 *   nutzer(token)            → { id } ou null (auth.getUser) ;
 *   auftrag(token, b, t)     → la ligne (RPC kraftstoff_lexoffice_streng_auftrag AVEC le jeton ; lève { code }) ;
 *   melden(id, meldung)      → marque bereits_in_lexoffice (service_role) ;
 *   env, fetch, takt.
 */
export async function pruefenAnfrage({ token, body, env, fetch: f, nutzer, auftrag, melden, frei = async () => true, protokoll = () => {},
  takt = neuerTakt(), zeitlimitMs = STRENG_ZEITLIMIT_MS }) {
  if (!token) return { status: 401, body: { fehler: "jwt_fehlt" } };
  let u = null;
  try { u = await nutzer(token); } catch { u = null; }
  if (!u || !u.id) return { status: 401, body: { fehler: "jwt_ungueltig" } };
  const b = body && typeof body === "object" ? body : {};
  const belegId = typeof b.beleg_id === "string" && ID_RE.test(b.beleg_id) ? b.beleg_id : null;
  const teilId = b.teil_id == null || b.teil_id === "" ? null : typeof b.teil_id === "string" && ID_RE.test(b.teil_id) ? b.teil_id : undefined;
  if (!belegId || teilId === undefined) return { status: 400, body: { fehler: "eingabe" } };
  let a;
  try { a = await auftrag(token, belegId, teilId); } catch (e) {
    const st = torStatus(e);
    if (st === 403 && !(await frei(u.id))) return ZU_VIELE;   // un compte sans droit qui insiste
    return { status: st, body: { fehler: st === 403 ? "recht" : st === 409 ? "aus" : st === 404 ? "unbekannt" : st === 401 ? "jwt_ungueltig" : "auftrag" } };
  }
  if (!a || typeof a !== "object" || a.id == null) return { status: 404, body: { fehler: "unbekannt" } };
  // déjà dans Lexoffice : jamais (ré)envoyée, aucune recherche
  if (a.status === "bereits_in_lexoffice") return { status: 200, body: { schon_da: true, nummer: a.schon_da_nummer || null, datum: a.schon_da_datum || null,
    betrag: a.schon_da_betrag != null ? String(a.schon_da_betrag) : null, anzahl: 1, markiert: true, bereits: true } };
  if (a.status === "gesendet") return { status: 200, body: { schon_da: true, nummer: a.voucher_nummer || null, datum: a.beleg_datum || null,
    betrag: a.betrag != null ? String(a.betrag) : null, anzahl: 1, markiert: true, gesendet: true } };
  const vorab = b.vorab === true;
  if (vorab && (a.geprueft_aktuell === true || a.abgleichbar === false)) return { status: 200, body: { schon_da: false, vorab: true, uebersprungen: true } };
  if (a.hat_voucher === true) return { status: 200, body: { schon_da: false, eigener_voucher: true } };   // le passage n'en créera pas un second
  const md = modus(env);
  if (md !== "echt") return { status: 200, body: { schon_da: false, geprueft: false, modus: md } };   // TROCKEN : rien ne part chez Lexware
  const ct = b.betrag != null && b.betrag !== "" ? centRund(b.betrag) : null;
  const betrag = ct != null && ct > 0 ? zwei(ct) : a.betrag;
  if (!(await frei(u.id))) return ZU_VIELE;
  const suche = neueSchonDaSuche({ key: String(env.LEXOFFICE_API_KEY || "").trim(), fetch: f, takt, zeitlimitMs });
  const p = await suche.pruefen({ betrag, datum: a.beleg_datum, nummer: a.voucher_nummer || null, name: a.kontakt_name || null });
  if (p.fehler) {
    protokoll({ fn: "lexoffice-tankbeleg", aktion: "pruefen", nummer: a.voucher_nummer || null, klasse: p.klasse });
    return { status: 502, body: { fehler: "lexoffice", klasse: p.klasse } };
  }
  if (!p.treffer.length) {
    try { await melden(a.id, null); } catch { /* noter « nicht vorhanden » n'est qu'un confort : la réponse reste juste */ }
    protokoll({ fn: "lexoffice-tankbeleg", aktion: "pruefen", nummer: a.voucher_nummer || null, treffer: 0 });
    return { status: 200, body: { schon_da: false, geprueft: true } };
  }
  const m = schonDaMeldung(p.treffer);
  let markiert = false;
  try { markiert = (await melden(a.id, m)) === "bereits_in_lexoffice"; } catch { markiert = false; }
  protokoll({ fn: "lexoffice-tankbeleg", aktion: "pruefen", nummer: a.voucher_nummer || null, treffer: p.treffer.length, markiert });
  return { status: 200, body: { schon_da: true, nummer: m.nummer, datum: m.datum, betrag: m.betrag, anzahl: m.anzahl, markiert } };
}

/** (2e ordre) LA VÉRIFICATION D'AVANCE du passage (cron, clé streng AN) : les unités jamais vérifiées
 *  (kraftstoff_lexoffice_vorab_holen), même recherche que le Abgleich, au métronome DU PASSAGE (2 req/s, budget
 *  partagé) ; jamais un POST. */
export async function vorabLauf({ auftraege, env, fetch: f, melden, protokoll = () => {}, takt }) {
  const r = await abgleichLauf({ auftraege, env, fetch: f, melden, protokoll, takt });
  return { ...r, aktion: "vorab" };
}

// ============================================================
//  AUTO-GELD 14.12 HOTFIX — clé hotfix:lexoffice_vorschau_1214 (AUS = le passage d'hier, à l'octet).
//  AN : la fonction de bord lit, pour les lignes réclamées, les surcharges réglées avant l'envoi
//  (kraftstoff_lexoffice_vorschau_werte, 20261214161000) et les joint à chaque auftrag (`vorschau`) ; voucherDaten les applique.
// ============================================================
export const VORSCHAU_SCHALTER = "hotfix:lexoffice_vorschau_1214";
export function vorschauAn(readFrom) {
  let k = readFrom;
  if (typeof k === "string") { try { k = JSON.parse(k); } catch { k = null; } }
  return !!k && typeof k === "object" && k[VORSCHAU_SCHALTER] === "an";
}
/** Joint à chaque ligne sa surcharge ({ "<id>": vorschau }) ; une ligne sans surcharge reste telle quelle. Pure. */
export function mitVorschau(zeilen, werte) {
  const w = werte && typeof werte === "object" ? werte : {};
  return (Array.isArray(zeilen) ? zeilen : []).map((z) => (z && w[String(z.id)] ? { ...z, vorschau: w[String(z.id)] } : z));
}

/** La réponse de GET /v1/posting-categories → les catégories d'ACHAT (type « outgo ») : [{ id, name, gruppe }]. Pure ;
 *  une entrée illisible est ignorée ; jamais un id inventé. */
export function kategorienLesen(antwort) {
  return (Array.isArray(antwort) ? antwort : [])
    .filter((c) => c && c.type === "outgo" && typeof c.id === "string" && UUID_RE.test(c.id) && typeof c.name === "string" && c.name.trim())
    .map((c) => ({ id: c.id, name: c.name.trim().slice(0, 120), gruppe: typeof c.groupName === "string" ? c.groupName.trim().slice(0, 120) : null }));
}
/** Une fois par jour (alter en heures, null = jamais), mode réel seulement : GET /v1/posting-categories (LECTURE seule) puis
 *  `melden(liste)`. Rend { kategorien: n } ou { kategorien: "frisch" | "trocken" | "fehler" }. Jamais de POST. */
export async function kategorienLauf({ env, fetch: f, alter, melden }) {
  if (modus(env) === "trocken") return { kategorien: "trocken" };
  if (alter != null && Number(alter) < 24) return { kategorien: "frisch" };
  try {
    const res = await f(LEXWARE_BASIS + "/v1/posting-categories", { method: "GET",
      headers: { Authorization: "Bearer " + env.LEXOFFICE_API_KEY, Accept: "application/json" } });
    if (!res || !res.ok) return { kategorien: "fehler" };
    const liste = kategorienLesen(await res.json());
    if (!liste.length) return { kategorien: "fehler" };
    await melden(liste);
    return { kategorien: liste.length };
  } catch { return { kategorien: "fehler" }; }
}

// ============================================================
//  A4 (24.12.2026) — RÉPONSE DU CHEF : « au préalable le ticket doit être rogné et il doit y avoir une vérification que le
//  Beleg n'est pas déjà dans Lexoffice ; s'il n'y est pas, l'envoi doit se faire ».
//  En mode réel, le passage d'envoi ne prend une ligne que si les deux contrôles sont en marche : rognage et recherche.
//  Une clé éteinte, ou une carte illisible : rien n'est réclamé, rien ne part, la ligne attend. Hier, elle partait sans contrôle.
//  En TROCKEN rien ne va chez Lexware : le passage reste celui d'hier.
// ============================================================
export function versandBereit(readFrom, env) {
  if (modus(env) !== "echt") return { bereit: true, fehlt: [] };
  const fehlt = [zuschnittAn(readFrom) ? "" : "zuschnitt", schonDaAn(readFrom) ? "" : "schon_da"].filter(Boolean);
  return { bereit: !fehlt.length, fehlt };
}
