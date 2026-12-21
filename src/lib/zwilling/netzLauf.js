// ============================================================
//  ZWILLING · UN PASSAGE DU MOTEUR (NETZ 1c, option A retenue par M3 le 28.11, conditions a–g).
//
//  La fonction edge `netz-vorschlaege` lit la LAGE en base (tagesbericht_netz_lage), appelle `netzLauf`, puis écrit
//  les lignes rendues par tagesbericht_netz_vorschlaege_schreiben. Ce fichier ne lit ni n'écrit rien : il calcule.
//  Il n'importe QUE le noyau pur (verdrahtungKern.js → netzBasis.js) : il se charge tel quel dans Deno.
//
//  CE QUE LE SERVEUR VOIT (et donc ce que ce passage traite) :
//   · glocke    les Glocken neuves : TYPE et id d'objet seulement (jamais le contenu, jamais le destinataire) ;
//   · kalender  les cadences : un créneau (semaine, mois, trimestre, semestre, année) est dû dès son 1er jour
//               ouvré ; il est reproposé à chaque passage, l'index unique en base empêche le doublon ;
//   · ende      un dossier `funktion_folge` dont toutes les étapes sont faites ;
//   · schritt   l'étape courante d'un dossier en cours (pour les sous-Abläufe) ;
//   · ereignis  les FAITS des groupes D2 (une fonction de lecture par groupe, tagesbericht_netz_ereignisse_<groupe>,
//               chacune derrière ses clés read_from AUS) : type technique et id d'objet seulement.
//  Les règles de la FILE des décisions (`regel:`) se calculent dans l'app, pas ici : leurs liens restent proposés
//  par l'app quand la file tourne. Ce passage ne les invente pas.
//
//  RIEN NE DÉMARRE SEUL (condition e) : une ligne est une PROPOSITION (stufe ≤ 1) ; la GF accepte par le départ
//  existant. Aucun nom, aucune paie : un lien de paie a stufe 0 et ne produit aucune ligne.
// ============================================================
import { verdrahten, reaktion, draehteMitEntscheidung, KALENDER, QUELLE, STUFE } from "./verdrahtungKern.js";
import { T2_ANTRAG_ARTEN, T2_KETTEN, T2_REGELN } from "./drahtVorschlaege.js";   // M10 (04.12) lot T2 : les listes fermées des démarreurs serveur (hier : —)

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
export const LAUF_VERSION = "netz-vorschlaege 2026-12-08.1";   // M3-LN (08.12) : témoin du redéploiement (accroches R39 + S109 sous ln:offenbach_signal_1208 ; clé AUS = le catalogue d'hier) (hier : 2026-12-06.1) ;   // M40-P8 (06.12) lot T15-bis : témoin du redéploiement (accroches S104–S108 sous netz:signale_server_plan_1204 ; clé AUS = le catalogue d'hier) (hier : 2026-12-04.1) ; M10 (04.12) lot T2 : témoin du redéploiement (démarreurs serveur derrière quatre clés AUS ; clés AUS = les lignes d'hier) (hier : 2026-11-30.2) ; M9 (30.11) : « oui les 7 », témoin du redéploiement (hier : .1) ; M9 L5b (30.11) : sources S05, S09 et B05 corrigées, filtre `art` du noyau ; les liens de paie restent à 0 — la réponse de l'edge redéployée le dit (hier : 2026-11-29.3)
/**
 * Les groupes D2 (décision de M3, 28.11) : la fonction edge appelle tagesbericht_netz_ereignisse_<groupe>() pour
 * chacun ; une fonction absente (groupe pas encore posé) ou éteinte est ignorée. Ordre = ordre de M3.
 */
// G2 (M3 t25p) : pas de groupe « antrag » — une fonction qui lirait les demandes toucherait Urlaub / Abwesenheit (paie).
export const NETZ_EREIGNIS_GRUPPEN = Object.freeze(["fuhrpark", "rechnung", "verwaltung", "projektierung", "plan"]);
/** M10 lots T4b + T5b (04.12) : le groupe « material » (tagesbericht_netz_ereignisse_material, 20261204200150 :
 *  Miete-Ende, Mindestbestand) n'est appelé que si l'une de ses deux clés serveur est AN (l'appelant la lit) ; il vient
 *  APRÈS les groupes d'hier. AUS : NETZ_EREIGNIS_GRUPPEN, le même objet (même ordre d'appels qu'hier). */
export const NETZ_EREIGNIS_GRUPPE_MATERIAL = "material";
const GRUPPEN_MIT_MATERIAL = Object.freeze([...NETZ_EREIGNIS_GRUPPEN, NETZ_EREIGNIS_GRUPPE_MATERIAL]);
export function netzEreignisGruppen(materialAn = false) {
  return materialAn === true ? GRUPPEN_MIT_MATERIAL : NETZ_EREIGNIS_GRUPPEN;
}
const EREIGNIS_TYP_RE = /^[a-z][a-z0-9_]{0,30}:[a-z][a-z0-9_]{0,40}$/;

// ------------------------------------------------------------
//  R4 (M3 n1cs, 28.11) — CHAQUE LIGNE RENDUE PASSE LE CONTRÔLE DE tagesbericht_netz_vorschlaege_schreiben.
//  Le staging rejetait 6 lignes sur 28 : l'id d'objet d'une Glocke (quelle_id) porte des signes hors du motif
//  d'Anlass. Le noyau assainit l'id (tout signe hors [A-Za-z0-9_:./-] devient « _ », 120 signes au plus) puis
//  contrôle chaque ligne avec les MÊMES motifs que la base ; une ligne refusée est comptée par motif, jamais envoyée.
// ------------------------------------------------------------
export const ZEILE_MUSTER = Object.freeze({
  tun: ["starten", "melden", "beenden"],
  ablauf_id: /^[a-z0-9_]{2,40}$/,
  anlass: /^[A-Za-z0-9_:#./-]{1,200}$/,
  quelle: /^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$/,
  draht_id: /^[A-Z][0-9]{2,3}$/,
});
/** L'id d'objet d'une Glocke, assaini pour la clé d'Anlass (stable : le même id donne la même clé). */
export function objektSauber(roh) {
  const t = text(roh).replace(/[^A-Za-z0-9_:./-]/g, "_").slice(0, 120);
  return /[A-Za-z0-9]/.test(t) ? t : null;
}
/** Le motif refusé d'une ligne (« tun », « ablauf_id », « nr », « anlass », « quelle », « draht_id », « stufe »), ou null. */
export function zeileFehler(z) {
  if (!z || typeof z !== "object") return "form";
  if (!ZEILE_MUSTER.tun.includes(z.tun)) return "tun";
  if (!ZEILE_MUSTER.ablauf_id.test(text(z.ablauf_id))) return "ablauf_id";
  if (!(z.nr == null || (Number.isInteger(z.nr) && z.nr >= 1 && z.nr <= 8))) return "nr";
  if (!ZEILE_MUSTER.anlass.test(text(z.anlass))) return "anlass";
  if (!ZEILE_MUSTER.quelle.test(text(z.quelle))) return "quelle";
  if (!(z.draht_id == null || ZEILE_MUSTER.draht_id.test(text(z.draht_id)))) return "draht_id";
  if (!(z.stufe === 0 || z.stufe === 1)) return "stufe";
  return null;
}
const OBJEKT_RE = /^[A-Za-z0-9_.-]{1,80}$/;

/**
 * Réunit les réponses des fonctions de groupe ({ gruppe, data, error }) en une liste de faits { typ, objekt }.
 * Une réponse en erreur, éteinte ({ aus }) ou mal formée ne compte pas ; un fait illisible est écarté ;
 * un type doit appartenir à son groupe (« fuhrpark:… » pour le groupe fuhrpark).
 */
export function ereignisseSammeln(antworten, gruppen = NETZ_EREIGNIS_GRUPPEN) {   // M10 (04.12) lot T2 : + gruppen (T2_GRUPPEN) ; lots T4b + T5 : `gruppen` = netzEreignisGruppen(…) (hier : NETZ_EREIGNIS_GRUPPEN seul)
  const ereignisse = []; const gesehen = new Set(); const zaehler = { gruppen: 0, aus: 0, fehlt: 0, verworfen: 0 };
  const erlaubt = Array.isArray(gruppen) ? gruppen : NETZ_EREIGNIS_GRUPPEN;
  for (const a of liste(antworten)) {
    const g = text(a.gruppe);
    if (!erlaubt.includes(g)) continue;   // M10 (04.12) lots T2 et T4b + T5, même ligne (hier : NETZ_EREIGNIS_GRUPPEN.includes(g))
    if (a.error || !Array.isArray(a.data)) { if (a.data && a.data.aus) zaehler.aus += 1; else zaehler.fehlt += 1; continue; }
    zaehler.gruppen += 1;
    for (const e of a.data) {
      const typ = text(e && e.typ); const objekt = text(e && e.objekt);
      if (!EREIGNIS_TYP_RE.test(typ) || !typ.startsWith(`${g}:`) || !OBJEKT_RE.test(objekt)) { zaehler.verworfen += 1; continue; }
      const k = `${typ}|${objekt}`;
      if (gesehen.has(k)) continue;
      gesehen.add(k); ereignisse.push({ typ, objekt });
    }
  }
  return { ereignisse, zaehler };
}
// ------------------------------------------------------------
//  M10 (04.12) · LOT T2 — LES DÉMARREURS VUS DU SERVEUR (drahtVorschlaege.js, T2_SCHALTER ; hier : aucun). Fonctions PURES :
//  la fonction edge les appelle seulement sous la clé de chaque famille ; clé AUS = rien n'est appelé, la lage d'hier.
// ------------------------------------------------------------
/** Les groupes D2 du lot T2 à lire pour ces clés (t2Schalter) : « kette » (20261204200210), « regel » (20261204200220). */
export function t2Gruppen(t2) {
  const s = t2 && typeof t2 === "object" ? t2 : {};
  return [...(s.ketteStart === true ? ["kette"] : []), ...(s.regelServer === true ? ["regel"] : [])];
}
const ANTRAG_OBJEKT_RE = /^antrag:([A-Za-z0-9_.-]{1,80})(?::|$)/;
/** Les ids des demandes que les Glocken antrag_neu du passage citent (« antrag:<id>[:<profil>] ») : au plus 500, sans doublon. */
export function antragIdsAus(glocken) {
  const ids = new Set();
  for (const g of liste(glocken)) {
    if (text(g && g.typ) !== "antrag_neu") continue;
    const m = ANTRAG_OBJEKT_RE.exec(text(g.objekt));
    if (m) ids.add(m[1]);
    if (ids.size >= MAX_ZEILEN) break;
  }
  return [...ids].sort();
}
/**
 * netz:antrag_art_1204 : la SORTE rejoint chaque Glocke antrag_neu, et l'objet devient la DEMANDE (« antrag:<id> » : une Glocke
 * par profil ne fait plus plusieurs objets). `arten` : ce que rend tagesbericht_netz_antrag_arten ({ <id>: <sorte> }) ; null =
 * non lu → les Glocken d'hier, telles quelles (aucune sorte devinée : un lien à `art` ne répond pas). Une sorte hors de la liste
 * fermée, ou une demande absente : pas de sorte. Les autres Glocken : inchangées (mêmes objets).
 */
export function antragArtAnwenden(glocken, arten) {
  if (!arten || typeof arten !== "object" || Array.isArray(arten)) return liste(glocken);
  return liste(glocken).map((g) => {
    if (text(g && g.typ) !== "antrag_neu") return g;
    const m = ANTRAG_OBJEKT_RE.exec(text(g.objekt));
    if (!m) return g;
    const art = text(arten[m[1]]);
    return { typ: "antrag_neu", objekt: `antrag:${m[1]}`, ...(T2_ANTRAG_ARTEN.includes(art) ? { art } : {}) };
  });
}
/** netz:urlaub_storno_ende_1204 (B05) : l'objet de la fin (« urlaub-storno:<id> ») → l'objet du départ (« antrag:<id> »), ou null. */
export function urlaubStornoBezug(objekt) {
  const m = /^urlaub-storno:([A-Za-z0-9_.-]{1,80})$/.exec(text(objekt));
  return m ? `antrag:${m[1]}` : null;
}
/** Les faits des groupes T2 (ereignisseSammeln) → { ketten, regeln } pour la lage, selon les clés ; un cas hors liste fermée est écarté. */
export function t2FaktenAufteilen(ereignisse, t2) {
  const s = t2 && typeof t2 === "object" ? t2 : {};
  const ketten = []; const regeln = [];
  for (const e of liste(ereignisse)) {
    const [g, fall] = text(e && e.typ).split(":");
    if (g === "kette" && s.ketteStart === true && T2_KETTEN.includes(fall)) ketten.push({ typ: fall, objekt: text(e.objekt) });
    else if (g === "regel" && s.regelServer === true && T2_REGELN.includes(fall)) regeln.push({ typ: fall, objekt: text(e.objekt) });
  }
  return { ...(s.ketteStart === true ? { ketten } : {}), ...(s.regelServer === true ? { regeln } : {}) };
}

/** Garde-fou de volume : au plus tant de lignes par passage (le reste attend le passage suivant). */
export const MAX_ZEILEN = 500;

/** La clé d'un Anlass, comme tagesbericht/ablauf.js `kennungAus` (banc de concordance : netz-lauf.test.js). */
export function anlassKennung(roh) {
  const s = text(roh).toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40).replace(/_+$/g, "");
  return s.length >= 2 ? s : "";
}

// ------------------------------------------------------------
//  Le calendrier (jours ouvrés : lundi–vendredi hors `feiertage`, passés par la base — réglage de l'app)
// ------------------------------------------------------------
const utc = (tag) => { const [y, m, d] = tag.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const iso = (dt) => dt.toISOString().slice(0, 10);
const plusTage = (tag, n) => { const dt = utc(tag); dt.setUTCDate(dt.getUTCDate() + n); return iso(dt); };
const istWerktag = (tag, frei) => { const w = utc(tag).getUTCDay(); return w !== 0 && w !== 6 && !frei.has(tag); };
const ersterWerktagAb = (tag, frei) => { let t = tag; for (let i = 0; i < 15 && !istWerktag(t, frei); i += 1) t = plusTage(t, 1); return t; };
function isoWoche(tag) {
  const dt = utc(tag); const w = (dt.getUTCDay() + 6) % 7;   // lundi = 0
  const donnerstag = new Date(dt); donnerstag.setUTCDate(dt.getUTCDate() - w + 3);
  const jahr = donnerstag.getUTCFullYear();
  const erster = new Date(Date.UTC(jahr, 0, 4));
  const nr = 1 + Math.round(((donnerstag - erster) / 86400000 - 3 + ((erster.getUTCDay() + 6) % 7)) / 7);
  return { jahr, nr, montag: iso(new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate() - w))) };
}

/**
 * Les créneaux de calendrier DUS le jour `heute` : un créneau est dû dès son premier jour ouvré, jusqu'à sa fin.
 * Rend [{ kadenz, objekt }] — objekt : « 2026-W49 », « 2026-12 », « 2026-Q4 », « 2026-H2 », « 2026 ».
 */
export function kalenderFaellig(heute, feiertage = []) {
  if (!TAG_RE.test(text(heute))) return [];
  const frei = new Set(liste(feiertage).map((t) => text(t).slice(0, 10)));
  const [y, m] = heute.split("-").map(Number);
  const out = [];
  const w = isoWoche(heute);
  if (heute >= ersterWerktagAb(w.montag, frei)) out.push({ kadenz: "woechentlich", objekt: `${w.jahr}-W${String(w.nr).padStart(2, "0")}` });
  const monatsAnfang = `${y}-${String(m).padStart(2, "0")}-01`;
  if (heute >= ersterWerktagAb(monatsAnfang, frei)) out.push({ kadenz: "monatlich", objekt: `${y}-${String(m).padStart(2, "0")}` });
  const q = Math.floor((m - 1) / 3);
  if (heute >= ersterWerktagAb(`${y}-${String(q * 3 + 1).padStart(2, "0")}-01`, frei)) out.push({ kadenz: "quartal", objekt: `${y}-Q${q + 1}` });
  const h = m <= 6 ? 0 : 1;
  if (heute >= ersterWerktagAb(`${y}-${h ? "07" : "01"}-01`, frei)) out.push({ kadenz: "halbjaehrlich", objekt: `${y}-H${h + 1}` });
  if (heute >= ersterWerktagAb(`${y}-01-01`, frei)) out.push({ kadenz: "jaehrlich", objekt: `${y}` });
  return out.filter((k) => KALENDER.includes(k.kadenz));
}

// ------------------------------------------------------------
//  Les dossiers en cours (state:ketten, `funktion_folge`) : seulement ids, clé d'Anlass, étapes et leurs états
// ------------------------------------------------------------
const ZU = ["erledigt"];
/** dossiers : [{ id, modell, anlass (clé), abgebrochen, schritte: [{ nr, stand }] }] → { laufend, fakten } */
export function dossierFakten(dossiers) {
  const laufend = []; const fakten = [];
  for (const d of liste(dossiers)) {
    const modell = text(d.modell); const anlass = anlassKennung(d.anlass);
    if (!modell || !anlass || d.abgebrochen) continue;
    const st = liste(d.schritte).map((s) => ({ nr: Number(s.nr), stand: text(s.stand) })).filter((s) => Number.isInteger(s.nr)).sort((a, b) => a.nr - b.nr);
    if (!st.length) continue;
    const offen = st.find((s) => !ZU.includes(s.stand));
    if (!offen) { fakten.push({ quelle: QUELLE.ENDE, typ: modell, objekt: anlass }); continue; }
    laufend.push({ ablauf: modell, anlass });
    fakten.push({ quelle: QUELLE.SCHRITT, typ: `${modell}#${offen.nr}`, objekt: anlass });
  }
  return { laufend, fakten };
}

/**
 * UN PASSAGE. `lage` : ce que tagesbericht_netz_lage rend ; `register` : l'instantané du registre des signaux
 * (netzKern.gen.json) ; `vorschlaege` : DRAHT_VORSCHLAEGE (le code). Rend les lignes à écrire et des nombres.
 */
export function netzLauf({ lage = {}, register = [], vorschlaege = [], t2 = null } = {}) {   // M10 (04.12) lot T2 : + t2 (t2Schalter : seul urlaubStornoEnde est lu ici) (hier : —)
  const l = lage && typeof lage === "object" ? lage : {};
  const heute = TAG_RE.test(text(l.heute)) ? text(l.heute) : null;
  // G1 (M3 t25p) : un lien dont la condition n'est pas jugeable au serveur ne vaut jamais dans ce passage
  const serverDraehte = liste(vorschlaege).filter((d) => d && d.serverPruefbar !== false);
  const ent = draehteMitEntscheidung(serverDraehte, Array.isArray(l.entscheidungen) ? l.entscheidungen : null);
  if (!heute || !ent.gelesen) return { version: LAUF_VERSION, zeilen: [], zaehler: { grund: !heute ? "ohne_tag" : "entscheidungen_ungelesen" } };
  const v = verdrahten({ funktionen: l.funktionen, aufgaben: l.aufgaben, ablaeufe: l.ablaeufe, draehte: ent.geltend,
    stichtag: heute, register });
  const { laufend, fakten: dossierF } = dossierFakten(l.dossiers);
  const glocken = [];
  const gesehen = new Set();
  for (const g of liste(l.glocken)) {
    const typ = text(g.typ); const objekt = objektSauber(g.objekt);
    if (!/^[a-z][a-z0-9_]{0,60}$/.test(typ)) continue;
    const k = `${typ}|${objekt}`;
    if (gesehen.has(k)) continue;
    const art = T2_ANTRAG_ARTEN.includes(text(g.art)) ? text(g.art) : null;   // M10 (04.12) lot T2 : la sorte, si la lage la porte (netz:antrag_art_1204) (hier : —)
    gesehen.add(k); glocken.push({ quelle: QUELLE.GLOCKE, typ, objekt, ...(art ? { art } : {}) });   // M10 (04.12) lot T2 (hier : { quelle, typ, objekt })
  }
  const kalender = kalenderFaellig(heute, l.feiertage).map((k) => ({ quelle: QUELLE.KALENDER, typ: k.kadenz, objekt: k.objekt }));
  // les faits des groupes D2 (la fonction edge les a réunis par ereignisseSammeln) : relus ici, par prudence
  const ereignisF = []; const gesehenE = new Set();
  for (const e of liste(l.ereignisse)) {
    const typ = text(e && e.typ); const objekt = text(e && e.objekt);
    if (!EREIGNIS_TYP_RE.test(typ) || !OBJEKT_RE.test(objekt) || gesehenE.has(`${typ}|${objekt}`)) continue;
    gesehenE.add(`${typ}|${objekt}`); ereignisF.push({ quelle: QUELLE.EREIGNIS, typ, objekt });
  }
  // M10 (04.12) lot T2 : les départs de Kette (netz:kette_start_d2_1204) et les règles calculées en SQL (netz:regel_server_1204),
  // seulement si la lage les porte (la fonction edge les y met sous leur clé) (hier : —)
  const t2F = []; const gesehenT2 = new Set();
  for (const [quelle, roh, erlaubt] of [[QUELLE.KETTE, l.ketten, T2_KETTEN], [QUELLE.REGEL, l.regeln, T2_REGELN]]) {
    for (const e of liste(roh)) {
      const typ = text(e && e.typ); const objekt = text(e && e.objekt);
      if (!erlaubt.includes(typ) || !OBJEKT_RE.test(objekt) || gesehenT2.has(`${quelle}|${typ}|${objekt}`)) continue;
      gesehenT2.add(`${quelle}|${typ}|${objekt}`); t2F.push({ quelle, typ, objekt });
    }
  }
  const fakten = [...glocken, ...kalender, ...dossierF, ...ereignisF, ...t2F];   // M10 (04.12) lot T2 : + t2F (hier : sans)
  const bezugAn = !!(t2 && t2.urlaubStornoEnde === true);   // M10 (04.12) lot T2 : B05 (hier : —)

  // Un Ablauf par objet : les dossiers rangent leur Anlass sous la CLÉ (anlassKennung, 40 signes au plus) ; on
  // compare sous la clé. CONVENTION (D2) : un dossier ouvert depuis une proposition prend pour Anlass l'id d'OBJET
  // (clé courte, unique) ; la clé de l'Anlass complet ne compte que si elle n'a pas été COUPÉE — coupée, deux objets
  // voisins (« …re_2026_101 » et « …re_2026_102 ») auraient la même clé et l'un passerait pour l'autre.
  const KENNUNG_MAX = 40;
  const laeuft = (ablauf, anlass, objekt) => {
    const voll = anlassKennung(anlass); const ob = objekt ? anlassKennung(objekt) : "";
    return laufend.some((x) => x.ablauf === ablauf
      && ((voll.length < KENNUNG_MAX && x.anlass === voll) || (!!ob && (x.anlass === ob || (ob.length < KENNUNG_MAX && x.anlass.endsWith(`_${ob}`))))));
  };
  const zeilen = []; const doppelt = new Set(); const abgewiesen = {};
  for (const f of fakten) {
    const r = reaktion(v, f, { einstellungen: ent.einstellungen, laufend: [] });
    // M10 (04.12) lot T2 (B05) : la fin « urlaub-storno:<id> » vaut pour le départ « antrag:<id> » (correspondance explicite) (hier : —)
    const bezug = bezugAn && f.quelle === QUELLE.GLOCKE && f.typ === "urlaub_storniert" ? urlaubStornoBezug(f.objekt) : null;
    for (const p of r.vorschlaege) {
      if (f.quelle === QUELLE.REGEL && (!p.draht || (p.tun === "melden" && !laeuft(p.ablauf, p.anlass, f.objekt)))) continue;   // M10 (04.12) lot T2 : une règle du serveur ne vaut que par ses LIENS (pas de « melden » dérivé de l'Aufgabe) (hier : aucune règle au serveur)   // AUTO-1214 (14.12, DOK) : un « melden » de règle seulement sur l'Ablauf qui TOURNE pour cet objet (relance NK)
      if (p.tun === "starten" && laeuft(p.ablauf, p.anlass, f.objekt)) continue;
      // D2 (B08) : clore un Ablauf qui ne tourne pas pour cet objet n'a pas de sens — pas de proposition
      if (p.tun === "beenden" && !laeuft(p.ablauf, p.anlass, f.objekt) && !(bezug && laeuft(p.ablauf, "", bezug))) continue;   // M10 (04.12) lot T2 : + le bezug (hier : sans)
      const stufe = p.tun === "melden" ? STUFE.VORSCHLAGEN : p.stufe;
      if (!(stufe >= STUFE.VORSCHLAGEN)) continue;
      const z = { tun: p.tun, ablauf_id: p.ablauf, nr: Number.isInteger(p.nr) ? p.nr : null, anlass: p.anlass,
        quelle: r.fakt, draht_id: p.draht || null, stufe: Math.min(stufe, STUFE.VORSCHLAGEN) };
      const fehler = zeileFehler(z);
      if (fehler) { abgewiesen[fehler] = (abgewiesen[fehler] || 0) + 1; continue; }
      const k = `${z.tun}|${z.ablauf_id}|${z.nr}|${z.anlass}`;
      if (doppelt.has(k)) continue;
      doppelt.add(k); zeilen.push(Object.freeze(z));
    }
  }
  const gekappt = zeilen.length > MAX_ZEILEN;
  return { version: LAUF_VERSION, zeilen: zeilen.slice(0, MAX_ZEILEN),
    zaehler: { fakten: fakten.length, glocken: glocken.length, kalender: kalender.length, dossiers: dossierF.length, ereignisse: ereignisF.length,
      ...(Array.isArray(l.ketten) ? { ketten: t2F.filter((x) => x.quelle === QUELLE.KETTE).length } : {}),   // M10 (04.12) lot T2 (hier : —)
      ...(Array.isArray(l.regeln) ? { regeln: t2F.filter((x) => x.quelle === QUELLE.REGEL).length } : {}),   // M10 (04.12) lot T2 (hier : —)
      laufend: laufend.length, zeilen: Math.min(zeilen.length, MAX_ZEILEN), gekappt, links: ent.geltend.length,
      // R4 : les lignes refusées par le noyau, par motif — des nombres seulement (clés ^[a-z_]{1,30}$ pour p_zaehler)
      abgewiesen: Object.values(abgewiesen).reduce((a, b) => a + b, 0),
      ...Object.fromEntries(Object.entries(abgewiesen).map(([m, n]) => [`abgewiesen_${m}`, n])) } };
}
