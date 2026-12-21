// ============================================================
//  W4 · 27.10.2026 — LA PART DU MITARBEITER DES CLÉS PARTAGÉES.
//
//  Depuis 20261027040300, quatre clés ne se lisent plus en entier que par les
//  profils Dispo (*.daten_lesen, 20261027040150). Le Mitarbeiter, lui, reçoit SA part par la RPC
//  `app_state_eigen_lesen` et écrit sur elle par `app_state_eigen_schreiben`,
//  que le serveur fond dans la valeur complète (supabase/migrations/
//  20261027040100_app_state_eigen.sql, docs/W4-RLS-LESEN.md).
//
//  OÙ ÇA SE BRANCHE : dans la porte du magasin (supabase.js) et NULLE PART
//  AILLEURS. Une ligne que la RLS cache revient « absente » ; pour ces clés-là
//  seulement, la porte demande alors la part. Un profil Dispo lit la ligne et
//  ne passe jamais ici — son chemin ne change pas d'un octet. Les écrans du
//  Mitarbeiter lisent et écrivent comme avant : `sGet`, `sSet`, la version et
//  le compare-and-swap restent ceux de la ligne.
//
//  LA MÉMOIRE est PAR COMPTE : une clé lue « en part » s'écrit « en part » —
//  pour ce compte-là seulement (un téléphone de chantier change de main).
// ============================================================

/** Les clés dont le Mitarbeiter ne lit que sa part — MIROIR de
 *  public.app_state_eigen_spec (20261027040100) ; le banc kv-eigen.test.js
 *  exige l'égalité. */
export const EIGEN_SCHLUESSEL = Object.freeze(["state:fuelreq", "state:notation", "state:fuhrpark", "state:verwaltung",
  // 27.10.2026 — sans montants par personne pour qui n'a pas lohn.betraege_lesen (20261027040400)
  "state:monatsabschluss", "state:zeitbefunde", "state:buerokonfig", "state:bueroabschluss", "state:lohnfreigabe",   // + QCM C3 b 30.10.2026 : Fixgehalt et photo Büro par personne (20261031138200)  + L-D7 v2 13.11.2026 : Freigabe sans Brutto sans lohn.freigabe_brutto_lesen (20261113433000)
  // 27.10.2026 — sans PIN ni part personnelle des autres fiches (20261027040750)
  "app:stammdaten",
  // notation-brett 07.11.2026 — Schwarzes Brett : sa Zielgruppe, sa signature (20261107132600)
  "state:anschlaege", "state:anschlag_lesungen",
  // 27.10.2026 — Anträge (MA : les siens, l'absence des autres), dispoprofiles (20261027040770)
  "state:antraege", "state:sonstige_antraege", "state:dispoprofiles",
  // 27.10.2026 — Personalakte pour personal.akte_lesen : sans santé ni € (20261027040820)
  "state:personalakte",
  // r35 27.10.2026 — le Mitarbeiter ne lit que ses lignes ; « * » : toute la famille (20261029180600)
  "state:msgs", "state:material", "state:anwesen", "state:ln", "state:psaq", "state:fahrgemeinschaften", "plan:week:*",
  // r35 Nachzug — die drei Schwesterschlüssel der Fahrgemeinschaft (20261029180700)
  "state:fahrgemeinschaft", "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme", "state:unterkunft_probleme",   // 12.11.2026 — Unterkunft : le MA ne lit que ses signalements (20261113432590)
  // Hotfix 03.11.2026 — Tankbeleg-Zuordnung : die Dispo liest die Zeile, der MA nur seine Belege (20261103160000)
  "state:tankbelegzuordnung",
  // LAUF 4 ln-l123 L-2 — Kanal SAKRA, LN-Klärung, LN-Anfragen : le MA lit ce qui le regarde (20261107192600)
  "state:sakrakanal", "state:lnklaerung", "state:lnanfragen",
  // KV-DROITS 06.11.2026 — Unterkunft (ses séjours) et Hinweise (ses Kästen) : la décision de 20261103180000 (20261108100000)
  "state:unterkunft", "state:hinweise",
  // KV-DROITS A10 07.11.2026 — fin du balayage KV : fils, pièces, accusés, écarts QM, registre — sa part (20261108100300)
  "state:chatindex", "state:fileindex", "state:notifstatus", "state:nichtkonformitaeten", "state:dokumentregister", "state:dokumentregister_zeiger",
  // DROITS-FUITES B1 06.11.2026 — le Mitarbeiter ne lit que ses lignes (20261106120000)
  "state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung",
  // doku-mineurs D-3 07.11.2026 — l'archive de la Dokumentation sans les entrées avec montants (20261107115200)
  "state:dokumentationen"]);
import { basisMerken, basisNehmen, basisGeschrieben, eigenZeileNachfassen } from "./kvEigenZeile.js"; import { buerotageAnzeigeAn, BUERO_KEY } from "./buerotageAnzeige.js"; import { eigenEintragRuf, eigenEintragRefus } from "./kvEigenEintrag.js";   // SANS COLLISION 1 (10.11.2026) · LOT B (11.11.2026)
const grund = (key) => String(key || "").replace(/^demo:/, "");
export const eigenSchluessel = (key) => { const g = grund(key);
  return EIGEN_SCHLUESSEL.some((k) => (k.endsWith("*") ? g.startsWith(k.slice(0, -1)) : g === k)) || (g === BUERO_KEY && buerotageAnzeigeAn()); };   // T45.3 P60 (b) : state:buero (part « ma », 20261119100100) lu en part SEULEMENT sous ma:buerotage_anzeige AN ; AUS = la lecture d'aujourd'hui

const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404);
/** Das Bündel war dem Server zu schwer (statement timeout, 5xx) : stückeln statt aufgeben. */
const ZU_SCHWER = (error, status) => !!error && (error.code === "57014" || [500, 502, 503, 504].includes(Number(status != null ? status : error.status)));

/** La mémoire « lu en part » d'un magasin : `merken`, `hat`, `vergessen`. */
export function eigenGedaechtnis() {
  const gelesen = new Set(); const verborgen = new Set(); const basis = new Map(); const leer = new Set(); const sichtbar = new Set();   // Q11 (13.12.2026) : + « ligne vue LISIBLE » — sans elle, une clé encore inconnue part avec la part anticipée   // M3.perf-double (12.11.2026) : + « part constatée VIDE » — la prochaine lecture fait partir la part AVEC la ligne (prise seulement si la ligne revient absente)   // 046-1 (11.11.2026) : + « ligne constatée cachée » (ganzStattTeil) · SANS COLLISION 1 : + la part LUE (texte, version) — la base du rappel (lib/kvEigenZeile.js)
  const k = (konto, key) => String(konto || "") + "|" + key;
  return {
    merken: (konto, key, teil) => { gelesen.add(k(konto, key)); leer.delete(k(konto, key)); basisMerken(basis, k(konto, key), teil); },
    hat: (konto, key) => gelesen.has(k(konto, key)), basis: (konto, key, v) => basisNehmen(basis, k(konto, key), v), geschrieben: (konto, key, json, v) => basisGeschrieben(basis, k(konto, key), json, v),
    vergessen: (konto, key) => { gelesen.delete(k(konto, key)); basis.delete(k(konto, key)); verborgen.delete(k(konto, key)); leer.delete(k(konto, key)); }, leer: (konto, key) => leer.has(k(konto, key)), leerMerken: (konto, key) => { if (leer.size > 500) leer.clear(); leer.add(k(konto, key)); },   // M3.perf-double : ne change rien de ce qui est lu, seulement QUAND la part part
    verborgen: (konto, key) => verborgen.has(k(konto, key)), verborgenMerken: (konto, key) => { verborgen.add(k(konto, key)); }, sichtbar: (konto, key) => sichtbar.has(k(konto, key)), sichtbarMerken: (konto, key) => { if (sichtbar.size > 500) sichtbar.clear(); sichtbar.add(k(konto, key)); },
  };
}

/** Lit la part. Rend `{ value, version, da: true }` ou `null` (clé sans part,
 *  absente, RPC pas encore posée). Une erreur réelle remonte telle quelle. */
export async function eigenLesen(client, key, { abbruch = (q) => q, mitStatus = (e) => e, teilen = null } = {}) {
  if (!eigenSchluessel(key) || !client || typeof client.rpc !== "function") return null;
  // LOT C (03.11.2026) : dieselbe Part, die für DASSELBE Konto gerade unterwegs ist, wird nicht
  // ein zweites Mal gelesen — der zweite Leser wartet auf die laufende Antwort (nichts wird
  // gemerkt : ist sie da, liest der nächste wieder). Nur mit `teilen` = Konto und ohne eigenen
  // Abbruch (der Aufrufer entscheidet) ; ein anderes Konto teilt nie.
  const unterwegs = teilen ? UNTERWEGS.get(client) || new Map() : null;
  const merk = teilen ? String(teilen) + "|" + key : null;
  if (unterwegs && unterwegs.has(merk)) return unterwegs.get(merk);
  const lauf = (async () => {
    const { data, error, status } = await abbruch(client.rpc("app_state_eigen_lesen", { p_key: key }));
    if (error) { if (OHNE_RPC(error, status)) return null; throw mitStatus(error, status); }
    return teilAusAntwort(key, data);
  })();
  if (!unterwegs) return lauf;
  UNTERWEGS.set(client, unterwegs);
  unterwegs.set(merk, lauf);
  try { return await lauf; } finally { if (unterwegs.get(merk) === lauf) unterwegs.delete(merk); }
}
const UNTERWEGS = new WeakMap();
function teilAusAntwort(key, data) {
  if (!data || data.value == null) return null;
  if (data.quelle_fehlt) quelleFehltMelden(key); else quelleWiederDa(key);
  return { value: data.value, version: data.version == null ? null : Number(data.version), da: true };
}

// ============================================================
//  R3.5.5 · EXT-27 · H4 (28.10.2026) — DIE PARTS GEBÜNDELT.
//  Gemessen (scripts/r355/boot-zeit.mjs, mitarbeiter/390) : je Part ein
//  `app_state_eigen_lesen` — 8 + 25 beim Boot, 10 Wellen. Hier EIN Aufruf
//  `app_state_eigen_viele_lesen` je 64 Schlüssel (20261030350000) ; der
//  Server ruft je Schlüssel das Original (keine zweite Prüfung). Je Schlüssel
//  dieselbe Form wie eigenLesen. Server ohne die Tür : einzeln, wie vorher.
//  Banc : src/__tests__/w4/r355-eigen-viele-client.test.js (+ -pglite).
// ============================================================
export const EIGEN_VIELE_MAX = 64;
let vieleFehlt = false;
export async function eigenVieleLesen(client, keys, { abbruch = (q) => q, mitStatus = (e) => e, einzeln = (k) => eigenLesen(client, k, { abbruch, mitStatus }), vorab = null } = {}) {
  let liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && eigenSchluessel(k)))];
  const aus = {};
  if (!liste.length || !client || typeof client.rpc !== "function") return aus;
  if (vorab) { const gedeckt = typeof vorab.deckt === "function" ? liste.filter((k) => vorab.deckt(k)) : liste; const v = gedeckt.length ? await vorab.nehmen(gedeckt) : null; if (v) { Object.assign(aus, v); liste = liste.filter((k) => !gedeckt.includes(k)); if (!liste.length) return aus; } }   // M3.perf-double (12.11.2026) : la part anticipée est prise pour les clés qu'elle couvre ; seules les AUTRES sont lues ici (avant : tout le lot relu dès qu'une clé manquait)   // AUD-D20-G5-003 : la part lue AVEC les lignes (lib/eigenVorab.js) ; non couverte ou en échec → ci-dessous, comme avant
  const alleEinzeln = async (l) => { await Promise.all(l.map(async (k) => { aus[k] = await einzeln(k); })); return aus; };
  if (vieleFehlt) return alleEinzeln(liste);
  const teile = [];
  for (let i = 0; i < liste.length; i += EIGEN_VIELE_MAX) teile.push(liste.slice(i, i + EIGEN_VIELE_MAX));
  const rest = [];
  // K1-FEHLER-EIGEN-VIELE (30.10.2026) : ein Bündel, das am Server scheitert (statement timeout 57014 / 5xx),
  // wird halbiert und erneut gelesen, zuletzt einzeln (je Schlüssel ein eigenes Budget) — nichts fällt weg ;
  // erst ein Fehler des Einzelaufrufs kommt beim Aufrufer an. Andere Fehler wie bisher.
  const lesen = async (teil) => {
    if (vieleFehlt) { rest.push(...teil); return; }
    const { data, error, status } = await abbruch(client.rpc("app_state_eigen_viele_lesen", { p_keys: teil }));
    if (error) {
      if (OHNE_RPC(error, status)) { vieleFehlt = true; rest.push(...teil); return; }
      if (!ZU_SCHWER(error, status)) throw mitStatus(error, status);
      if (teil.length === 1) { aus[teil[0]] = await einzeln(teil[0]); return; }
      const h = Math.ceil(teil.length / 2);
      await lesen(teil.slice(0, h)); await lesen(teil.slice(h));
      return;
    }
    for (const k of teil) aus[k] = teilAusAntwort(k, data && typeof data === "object" ? data[k] : null);
  };
  await Promise.all(teile.map(lesen));
  if (rest.length) await alleEinzeln(rest);
  return aus;
}
/** Pour les bancs. */
export function _eigenVieleVergessen() { vieleFehlt = false; }

// AUD-D20-G5-003 (04.11.2026) — la lecture ANTICIPÉE (lib/eigenVorab.js) : la réponse brute
// d'UN appel, sans effet ; `null` = pas de réponse utilisable (erreur, porte absente) → le
// chemin d'avant lit. L'évaluation (`teilAusAntwort`) n'a lieu que pour les clés prises.
export async function eigenVieleRoh(client, keys, { abbruch = (q) => q } = {}) {
  if (vieleFehlt || !client || typeof client.rpc !== "function") return null;
  const { data, error } = await abbruch(client.rpc("app_state_eigen_viele_lesen", { p_keys: keys }));
  if (error || !data || typeof data !== "object") return null;
  return data;
}
export function eigenVieleRohAuswerten(keys, data) {
  const aus = {};
  for (const k of keys) aus[k] = teilAusAntwort(k, data[k]);
  return aus;
}

/** Écrit sur la part. `json` = la valeur sérialisée que l'écran a construite.
 *  Version périmée (PT409) → l'erreur porte `kollision` (la file relit et rejoue) ;
 *  toucher ce qui n'est pas à soi → 42501, avec son statut. */
export async function eigenSchreiben(client, key, json, erwartung, { mitStatus = (e) => e, merk = null, konto = null, streng = true } = {}) {
  const v = erwartung && erwartung.v != null ? erwartung.v : null; const fertig = (r) => { if (merk) merk.geschrieben(konto, key, json, r.version); return r; };
  const { data, error, status } = await eigenEintragRuf(client, key, json, v, merk ? merk.basis(konto, key, v) : null);   // LOT B (11.11.2026) : fuelreq / antraege / sonstige_antraege, base connue → la porte « une demande = une ligne » d'abord (lib/kvEigenEintrag.js) ; sinon, ou porte absente : l'ancienne, comme avant
  if (error) {   // SANS COLLISION 1 (10.11.2026) : la CLÉ a bougé, SA part peut-être pas — le rappel avec la part lue (lib/kvEigenZeile.js) ; refus maintenu, porte absente ou AUS → la collision d'avant
    if (error.code === "PT409" || error.status === 409 || status === 409) { const z = merk && !eigenEintragRefus(error) ? await eigenZeileNachfassen(client, key, json, v, merk.basis(konto, key, v), { mitStatus }) : null; if (z) return fertig(z); const f = new Error("Kollision: " + key); f.kollision = true; throw f; }
    throw mitStatus(error, status);
  }
  if (streng && merk && data && data.unveraendert === true) { const b = merk.basis(konto, key, v);   // P044-1 (11.11.2026) : « unveraendert » sur une valeur qui N'EST PAS la part lue = rien n'a été écrit — jamais un succès, et la mémoire ne retient pas l'envoi
    if (b != null && !gleicherWert(b, json)) { const f = new Error("Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte erneut speichern."); f.nichtUebernommen = true; f.schluessel = key; try { console.warn("[nicht uebernommen]", key); } catch { /* console absente */ } throw f; } }   // n°203 (21.11) : la clé reste sur l'erreur et à la console, plus à l'écran
  return fertig({ version: data && data.eintrag === true ? v : data && data.version != null ? Number(data.version) : null });   // LOT B : « eintrag » = écrit dans la part de MAINTENANT (autre chose que l'envoi) → l'écran reste daté de SA version lue : le geste suivant repasse par la fusion par ligne, et une ancienne porte le refuserait (PT409) au lieu de prendre un envoi périmé
}

// ============================================================
//  r35 (27.10.2026) — « QUELLE FEHLT » STATT STILLER LEERE.
//
//  Ein Dispo-Profil ohne das Menü eines Schlüssels liest seine benannte
//  Projektion (app_state_eigen_spec.dispo, 20261029180500). Kommt sie LEER
//  zurück, obwohl der Schlüssel Daten trägt, setzt der Server `quelle_fehlt` :
//  das Band (OfflineLeiste) sagt es, statt dass ein Schirm « nichts da » zeigt.
// ============================================================
const QUELLE_FEHLT = new Set();
const QUELLE_HOERER = new Set();
const quelleMelden = () => { for (const f of QUELLE_HOERER) { try { f([...QUELLE_FEHLT]); } catch { /* ein Hörer bricht nichts */ } } };
export function quelleFehltMelden(key) {
  const k = grund(key);
  if (QUELLE_FEHLT.has(k)) return;
  QUELLE_FEHLT.add(k);
  console.warn("[kv] Quelle fehlt : die Projektion von " + k + " ist leer, der Schlüssel trägt Daten");
  quelleMelden();
}
export function quelleWiederDa(key) { if (QUELLE_FEHLT.delete(grund(key))) quelleMelden(); }
export const quelleFehltListe = () => [...QUELLE_FEHLT];
/** Hört auf « Quelle fehlt » ; rend la fonction qui se désabonne. */
export function aufQuelleFehlt(f) { QUELLE_HOERER.add(f); return () => QUELLE_HOERER.delete(f); }

// ============================================================
//  K3-COCKPIT-08 · K08.3b (30.10.2026) — DIE ERSTE SCHREIBUNG EINES
//  TEIL-SCHLÜSSELS, DESSEN ZEILE NOCH FEHLT.
//
//  Gemessen am Schirm (Staging, Einsatzleitung) : state:zeitbefunde fehlte,
//  app_state_eigen_lesen rendet `null`, `eigenGelesen` blieb leer — `set` nahm
//  REST (`insert … select("version")`), das RETURNING scheiterte an der
//  SELECT-Policy (Lesematrix scharf) : 403, Herkunft und Korrekturen verloren.
//  Der Server legt die Zeile über die Part selbst an (20261029180600). Die
//  Regel : nur ein Teil-Schlüssel, nur wenn die Sitzung die Zeile NICHT ganz
//  gelesen hat, nur nach einem Rechte-Refus (42501/403) — sonst bleibt er.
//  Banc : src/__tests__/cockpit-k08/k08-3b-zusatz-erstschreiben-*.test.js
// ============================================================
export function teilRueckfall(key, fehler, erwartung) {
  if (!eigenSchluessel(key) || !fehler || fehler.kollision) return false;
  if (erwartung && erwartung.da) return false;
  return fehler.code === "42501" || fehler.status === 403;
}

// ============================================================
//  046-1 · P096-04 · P044-1 (11.11.2026) — UNE LIGNE NÉE PENDANT LA LECTURE
//  N'EST PAS UNE PART.
//
//  Mesuré (parcours 046, 096, 044 ; monde de banc, compte verwaltung, base où
//  `state:verwaltung` n'existe pas encore) : la lecture des lignes ne trouve
//  rien, le client crée la ligne, puis la lecture des PARTS (partie après)
//  la trouve — la clé était marquée « lue en part » pour toute la session
//  d'un profil qui LIT LA LIGNE ENTIÈRE. Ses écritures partaient par
//  `app_state_eigen_schreiben` : 42501 en français brut (« maDokumente ne
//  reçoit pas d'entrée ici »), ou 200 `unveraendert` — « ✓ gespeichert »,
//  rien d'écrit.
//
//  LA RÈGLE : seul le serveur sait qui lit la ligne (RLS). Une part revenue
//  PLEINE pour une ligne revenue absente est donc revérifiée UNE fois par
//  REST : ligne lisible → c'est une lecture normale (jamais marquée) ; ligne
//  toujours cachée → part, et on s'en souvient (plus aucune revérification
//  pour ce compte et cette clé). Le profil Mitarbeiter ne lit jamais ces
//  lignes (lib/eigenVorab.js) : pas de revérification, pas un aller-retour de
//  plus. Aucun droit ne bouge : REST juge comme avant.
//  Bancs : src/__tests__/l-supakv-1111/.
// ============================================================
const stabil = (v) => (Array.isArray(v) ? v.map(stabil) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v);
/** Deux textes JSON portent-ils le MÊME contenu ? (la part revient dans l'ordre de jsonb, l'écran envoie JSON.stringify) */
export function gleicherWert(a, b) {
  if (a === b) return true;
  if (typeof a !== "string" || typeof b !== "string") return false;
  try { return JSON.stringify(stabil(JSON.parse(a))) === JSON.stringify(stabil(JSON.parse(b))); } catch { return false; }
}
/** `teile` = { clé: part } tout juste lues pour des lignes revenues absentes. Rend { clé: ligne } pour
 *  celles que ce compte lit EN ENTIER (à ne pas marquer « part »). Erreur ou coupure : rien (la part reste, comme avant). */
export async function ganzStattTeil(client, teile, { abbruch = (q) => q, merk = null, konto = null, mitarbeiter = false } = {}) {
  const pruefen = Object.keys(teile || {}).filter((k) => teile[k] && !(merk && merk.verborgen(konto, k)));
  if (mitarbeiter || !pruefen.length || !client || typeof client.from !== "function") return {};
  let antwort; try { antwort = await abbruch(client.from("app_state").select("key,value,version,updated_at").in("key", pruefen)); } catch { return {}; }
  if (!antwort || antwort.error || !Array.isArray(antwort.data)) return {};
  const aus = {};
  for (const z of antwort.data) if (z && pruefen.includes(z.key)) aus[z.key] = { value: z.value, version: z.version, am: z.updated_at || null, da: true };
  if (merk) for (const k of pruefen) if (!aus[k]) merk.verborgenMerken(konto, k);
  return aus;
}
/** Le filet à l'ÉCRITURE : une écriture en part refusée (42501/403) ou non prise (`nichtUebernommen`) pour une clé
 *  que ce compte lit pourtant en entier. La marque tombe ; rend l'attente REST `{ da, v }` quand la part lue ÉTAIT la
 *  ligne (même version, même contenu) — l'appelant rejoue par REST, CAS sur la version LUE ; sinon lève une collision
 *  (la valeur de l'écran est bâtie sur une part : storage.js la retient, elle ne couvre jamais la ligne entière).
 *  Ligne cachée ou illisible : `null` — le refus reste le refus. */
export async function ganzNachRefus(client, key, fehler, erwartung, { merk = null, konto = null } = {}) {
  if (!fehler || fehler.kollision || !merk || !(fehler.nichtUebernommen || fehler.code === "42501" || fehler.status === 403)) return null;
  if (!client || typeof client.from !== "function") return null;
  let antwort; try { antwort = await client.from("app_state").select("value,version").eq("key", key).maybeSingle(); } catch { return null; }
  if (!antwort || antwort.error || !antwort.data) return null;
  const v = erwartung && erwartung.v != null ? Number(erwartung.v) : null; const b = merk.basis(konto, key, v);
  merk.vergessen(konto, key);
  if (v != null && Number(antwort.data.version) === v && b != null && gleicherWert(b, antwort.data.value)) return { da: true, v: antwort.data.version };
  const k = new Error("Kollision: " + key); k.kollision = true; k.teilWarGanz = true; throw k;
}
