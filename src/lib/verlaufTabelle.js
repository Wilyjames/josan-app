// ============================================================
//  P15 (audit Welle 2, 26.10.2026) — LE JOURNAL DANS SA TABLE.
//
//  POURQUOI. Mesuré en Production (lecture seule, pg_stat depuis le 22.10) :
//  `state:eventlog` réécrit 66 951 fois, `state:eventlog_stand` 55 898 fois,
//  des tranches d'archive de 5 Mo réécrites des centaines de fois ; les
//  lectures de app_state par clé = 53 % du temps de la base. Chaque geste
//  relisait et réécrivait la ligne ENTIÈRE.
//
//  CE QUE CE MODULE FAIT. Une entrée = une ligne de public.event_log, par deux
//  portes serveur (migration 20261026200700) :
//   · `verlauf_anhaengen` — append-only, idempotent par l'id de l'entrée (un
//     rejeu de la file hors ligne ne double jamais), auteur posé par le
//     serveur ;
//   · `verlauf_seite` — lecture paginée (keyset), même règle de lecture que
//     le KV du journal.
//
//  LE CHEMIN SE CHOISIT PAR `app_config.read_from.verlauf` (backendFlag.js,
//  `modusFuer`) : 'kv' (rien ne change), 'dual' (KV + table, lecture unie),
//  'tables' (la table seule). r35 (27.10.2026, Entscheid a) : en 'tables' le
//  KV du journal n'est plus LU — ni à la lecture, ni pour un doublon ; une
//  écriture refusée reste dans la file hors ligne, et seule une porte ABSENTE
//  (client plus neuf que la base) retombe au KV. L'ordre d'exploitation
//  (reprise du KV, drapeau, armement de la lecture) : docs/BETRIEB-VERLAUF-TABELLE.md.
//  Le retour en arrière = remettre le drapeau ; le KV n'est jamais vidé ici.
// ============================================================
import { istTeamModus, DEMO } from "./storage.js";
import { modusFuer, verlaufKvAus, schreibZeile, schalterAn } from "../data/backendFlag.js"; import { verlaufGanzAus } from "./verlaufGanzAus.js";   // HOTFIX 15.11 (propriétaire)

export const VERLAUF_DOMAENE = "verlauf";
/** Plafond d'une lecture entière (pages de 500) : au-delà, on le DIT. */
export const TABELLE_LESE_MAX = 5000;
/** La fenêtre vive (verlaufListe) couvre ces jours ; plus vieux = archive. */
export const LIVE_TAGE = 14;

let SB = null;   // 04.11.2026 · AUD-D04-G2-004 : un seul import() du client en vol (repris s'il tombe)
async function sb() {
  if (!SB) SB = import("../supabase.js").then((m) => m.supabase, (e) => { SB = null; throw e; });
  return SB;
}

/** ZUG5-KOLLISION (04.11.2026) : ce compte écrit-il le KV du journal ? S1 (20261103180000/180290 EIN) le
 *  ferme à la session qui ne le lit pas (MA, profils sans ansicht.verlauf) — elle le voit alors ABSENT et
 *  l'écrirait en aveugle (refus 42501). Demandé au serveur (app_state_schreibbar, la policy elle-même), une
 *  fois par compte ; réponse illisible ou en erreur : oui (le chemin d'avant). */
const kvJournalUrteil = new Map();
export async function kvJournalOffen() {
  let konto;
  try { konto = typeof window !== "undefined" && window.storage && typeof window.storage.kontoId === "function" ? window.storage.kontoId() : null; } catch { konto = null; }
  const fragen = async () => {
    try { const { data, error } = await (await sb()).rpc("app_state_schreibbar", { p_key: "state:eventlog" }); if (error) kvJournalUrteil.delete(k); return error || data !== false; }   // revue 11.11 (P001-5) : un « oui » obtenu sur ERREUR n'est pas un verdict — il ne se garde pas
    catch { kvJournalUrteil.delete(k); return true; }
  };
  const k = konto || "∅";   // hôte qui ne nomme pas le compte : retenu pour ce module (un compte change = modules relus)
  if (!kvJournalUrteil.has(k)) kvJournalUrteil.set(k, fragen());
  return kvJournalUrteil.get(k);
}

/** Le mode du journal pour CE poste : la table n'existe qu'en équipe. */
export function verlaufModus() {
  if (DEMO || !istTeamModus()) return "kv";
  try { return modusFuer(VERLAUF_DOMAENE); } catch { return "kv"; }
}

/** Ce que la table reçoit d'une entrée du client (mêmes champs, rien de plus). */
export function zeileAusEintrag(ev) {
  return {
    id: ev.id, ts: ev.ts, domaene: ev.domaene, aktion: ev.aktion,
    akteur: ev.akteur ?? null, rolle: ev.rolle ?? null, ref: ev.ref ?? null,
    vorher: ev.vorher ?? null, nachher: ev.nachher ?? null, grund: ev.grund ?? null,
    details: ev.details ?? null, dateien: ev.dateien ?? null, demo: !!ev.demo,
    ...(ev.wiederhergestellt === true ? { wiederhergestellt: true } : {}),   // K1-UMZUG-U1 v2 ⑤ : Rückspiel (nur die Tür setzt es, nur bei EIN)
  };
}

/** Une ligne de `verlauf_seite` redevient une entrée telle que les vingt
 *  lecteurs la connaissent (forme du KV). `_server` garde le curseur. */
export function eintragAusZeile(z) {
  const e = {
    id: z.id, ts: typeof z.ts === "string" ? new Date(z.ts).toISOString() : z.ts,
    domaene: z.domaene, aktion: z.aktion, akteur: z.akteur, rolle: z.rolle ?? null,
    ref: refAusText(z.ref), details: z.details ?? null, demo: !!z.demo,
  };
  if (z.vorher != null || z.nachher != null) { e.vorher = z.vorher; e.nachher = z.nachher; }
  if (z.grund) e.grund = z.grund;
  if (Array.isArray(z.dateien) && z.dateien.length) e.dateien = z.dateien;
  Object.defineProperty(e, "_server", { value: { id: z.server_id, ts: z.ts, domaeneBrut: z.domaene_brut }, enumerable: false });   // W1 (12.11.2026) : domaene_brut = l.domaene (porte verlauf_seite_brut, 20261112431200) ; absent par verlauf_seite
  return e;
}

/** r3638 TEMPO Folge (01.11.2026) — LA RÉFÉRENCE REDEVIENT UN OBJET.
 *  `verlauf_anhaengen` range `ref` en TEXTE (`ref_text` = e ->> 'ref') : un
 *  objet ({ korrigiert }, { weekTag, bi, tag }) revenait donc en chaîne JSON,
 *  et la marque de rectification (`richtigstellungenZu` : `ref.korrigiert`,
 *  `passt(quelle.ref)`) ne trouvait plus rien dès que l'entrée n'existait que
 *  dans la table — c'est-à-dire pour TOUTE entrée écrite sous
 *  read_from["verlauf:kv"] = "aus" (Prod depuis le 31.10, 23:50Z). La forme du
 *  KV est un objet : un texte qui EST un objet JSON redevient cet objet ; tout
 *  autre texte (une id, un libellé) reste tel quel. */
export function refAusText(r) {
  if (typeof r !== "string") return r ?? null;
  const t = r.trim();
  if (t.length < 2 || t[0] !== "{" || t[t.length - 1] !== "}") return r;
  try { const o = JSON.parse(t); return o && typeof o === "object" && !Array.isArray(o) ? o : r; } catch { return r; }
}

/** r3638 TEMPO Folge — qui veut savoir qu'une entrée vient de partir à la table
 *  (la marque de rectification jette ses caches : sous verlauf:kv = aus, aucune
 *  clé `state:eventlog*` n'est plus écrite, le bus `aufSchreiben` restait muet). */
const TABELLE_HORCHER = new Set();
export function aufTabellenEintrag(fn) {
  if (typeof fn !== "function") return () => {};
  TABELLE_HORCHER.add(fn);
  return () => TABELLE_HORCHER.delete(fn);
}

/** r3638 TEMPO Folge — les rectifications et les entrées qu'elles visent, de
 *  tout âge, par la porte `verlauf_richtigstellungen` (migration 20261101572000,
 *  même règle de lecture que verlauf_seite). Lève sur refus. */
export async function tabelleRichtigstellungen(ziele = []) { if (verlaufGanzAus()) return [];   // HOTFIX 15.11 (propriétaire) : journal éteint
  const supabase = await sb();
  const z = Array.isArray(ziele) ? [...new Set(ziele.filter((x) => typeof x === "string" && x))].slice(0, 500) : [];
  const { data, error } = await supabase.rpc("verlauf_richtigstellungen", z.length ? { p_ziele: z } : {});
  if (error) throw Object.assign(new Error("verlauf_richtigstellungen : " + (error.message || error.code)), { cause: error });
  return (Array.isArray(data) ? data : []).map(eintragAusZeile);
}

/** r3638 Folge · Lage-Bilanz : die Zeilen zu genau diesen Bezügen (ref oder ref.entscheidung), Leseregel wie verlauf_seite. */
export async function tabelleZuRefs(refs = []) { if (verlaufGanzAus()) return [];
  const supabase = await sb();
  const { data, error } = await supabase.rpc("verlauf_zu_refs", { p_refs: refs });
  if (error) throw Object.assign(new Error("verlauf_zu_refs : " + (error.message || error.code)), { cause: error });
  return (Array.isArray(data) ? data : []).map(eintragAusZeile);
}

/** Écrit des entrées dans la table. Lève sur refus : l'appelant décide du repli. */
export async function tabelleAnhaengen(eintraege) { if (verlaufGanzAus()) return { neu: 0, bereits: 0 };   // HOTFIX 15.11 (propriétaire, verlauf-aus)
  LESEN_IM_FLUG.clear(); LARGE_IM_FLUG.clear();   // AUD-D04-G2-004 : une lecture partie avant cette écriture ne sert personne après (dès l'appel, et encore à la réponse)
  const liste = (Array.isArray(eintraege) ? eintraege : [eintraege]).map(zeileAusEintrag);
  const supabase = await sb();
  const { data, error, status } = await supabase.rpc("verlauf_anhaengen", { p_eintraege: liste });
  LESEN_IM_FLUG.clear(); LARGE_IM_FLUG.clear();   // W1 : les lectures larges en vol aussi
  if (error) throw Object.assign(new Error("verlauf_anhaengen : " + (error.message || error.code)), { cause: error, ...(status ? { status } : {}) });   // 24.12 : le statut dit « serveur en panne » (5xx) ou « refus » (4xx)
  for (const fn of TABELLE_HORCHER) { try { fn(liste); } catch { /* un lecteur ne bloque pas l'écriture */ } }
  if (data && Number(data.konflikt) > 0) console.warn("[verlauf] " + data.konflikt + " Eintrag/Einträge mit schon vergebener id und anderem Inhalt : als Konflikt abgelegt, nichts verworfen (K1-UMZUG-U1)");
  return data || { neu: 0, bereits: 0 };
}

/** Lit la table, page après page, jusqu'à `max` entrées. Rend
 *  `{ eintraege, abgeschnitten }`, le plus récent d'abord. */
// 04.11.2026 · AUD-D04-G2-004 (lot perf-transverse) — au chargement du
// Wochenplan, `verlauf_seite` partait TROIS fois avec les mêmes paramètres
// (plusieurs lecteurs du Verlauf montés au même instant). Une lecture en vol
// est partagée (même domaine, période, ref, max) ; chaque appelant reçoit sa
// copie ; une écriture de cet onglet (`tabelleAnhaengen`) oublie les lectures
// en vol. Rien n'est gardé après la réponse : ce n'est pas un cache.
const LESEN_IM_FLUG = new Map();
export function tabelleLesen(arg = {}) { if (verlaufGanzAus()) return Promise.resolve({ eintraege: [], abgeschnitten: false });   // HOTFIX 15.11 (propriétaire, verlauf-aus)
  return tabelleLesenW1(arg);   // W1/H1 (12.11.2026, perf M3) : le corps est en FIN de fichier (ce fichier est cité par numéro de ligne)
  // Ce qu'il fait, AUS = exactement l'ancien corps : une lecture en vol est partagée (même clé
  // [domaene, von, bis, ref, max]), chaque appelant reçoit sa copie, une écriture oublie les vols.
  // EIN (read_from["verlauf.ein_lesen"] = "an") : une lecture d'UN domaine qui trouve en vol une
  // lecture LARGE qui la couvre la filtre au lieu de partir (règle exacte de verlauf_seite) ;
  // la lecture large passe par la porte verlauf_seite_brut (domaene_brut), repli verlauf_seite.
  // Porte absente (base plus ancienne) : un seul refus par session, puis verlauf_seite.
  // Une écriture de cet onglet oublie aussi les lectures larges en vol.
  // Fiche : docs/schalter/verlauf-ein-lesen.md. Banc : m3-w1/w1-verlauf-ein-lesen-pglite.
  // (lignes gardées pour que les suivantes ne bougent pas)
}

async function tabelleLesenRoh({ domaene, von, bis, ref, max }, porte = "verlauf_seite") {   // W1 : porte = "verlauf_seite_brut" pour la lecture large sous EIN
  const supabase = await sb();
  const out = [];
  let vorAm = null, vorId = null;
  for (;;) {
    const limit = Math.min(500, max - out.length);
    if (limit <= 0) return { eintraege: out, abgeschnitten: true };
    const { data, error } = await supabase.rpc(porte, {
      p_domaene: domaene, p_von: von, p_bis: bis, p_ref: ref, p_vor_am: vorAm, p_vor_id: vorId, p_limit: limit,
    });
    if (error) throw Object.assign(new Error(porte + " : " + (error.message || error.code)), { cause: error });
    const zeilen = Array.isArray(data) ? data : [];
    for (const z of zeilen) out.push(eintragAusZeile(z));
    if (zeilen.length < limit) return { eintraege: out, abgeschnitten: false };
    const letzte = zeilen[zeilen.length - 1];
    vorAm = letzte.ts; vorId = letzte.server_id;
  }
}

/** L'UNION des deux formes, sans doublon (l'id de l'entrée), le plus récent
 *  d'abord. À égalité d'horodatage, l'ordre du KV est gardé (il dit l'ordre
 *  d'écriture ; voir verlaufListe). */
export function vereinigen(ausKv, ausTabelle) {
  const gesehen = new Set();
  const kv = [];
  for (const e of ausKv || []) {
    if (!e) continue;
    if (e.id != null) gesehen.add(String(e.id));
    kv.push(e);
  }
  const neu = (ausTabelle || []).filter((e) => e && !gesehen.has(String(e.id)));
  if (!neu.length) return kv;
  const out = [];
  let i = 0, j = 0;
  const ts = (e) => String((e && e.ts) || "");
  while (i < kv.length || j < neu.length) {
    if (j >= neu.length || (i < kv.length && ts(kv[i]) >= ts(neu[j]))) out.push(kv[i++]);
    else out.push(neu[j++]);
  }
  return out;
}

/** La borne entre fenêtre vive et archive, côté table (ISO). */
export function liveGrenze(jetzt = Date.now()) {
  return new Date(Math.floor(jetzt / 60000) * 60000 - LIVE_TAGE * 86400000).toISOString();   // W1 (M3.vitesse, 12.11) : arrondie à la minute. Deux lecteurs montés à quelques ms d'écart ont la MÊME clé de partage en vol (tabelleLesen) : un seul verlauf_seite
}

/** r35 : la porte du journal MANQUE (client plus neuf que la base) — le seul
 *  cas où une écriture en 'tables' retombe encore au KV. Un refus de droit
 *  (42501) ou de forme (22023) n'en est pas un. */
export function tabelleFehlt(err) {
  const c = String((err && err.cause && err.cause.code) || (err && err.code) || "");
  return c === "PGRST202" || c === "42883";
}

/** r35 : l'id d'un refus d'accès, tirée de sa clé (zugriffSchluessel). Même
 *  refus, même minute → même id : `verlauf_anhaengen` (idempotent par l'id) ne
 *  l'écrit qu'une fois, sans relire le journal. Forme admise par la porte :
 *  [A-Za-z0-9_-]{4,64}. */
export function zugriffId(schluessel) {
  const s = String(schluessel || "");
  let a = 0x811c9dc5, b = 0x01000193 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0;
  }
  return "zv-" + a.toString(36) + "-" + b.toString(36);
}

/** K4-KOLL-EVENTLOG (30.10.2026, #43 6521833843) — LE JOURNAL EN INSERT SEUL.
 *  Vrai en 'dual' quand `read_from["verlauf:kv"] = "aus"` : la ligne part à la
 *  table seule (`verlauf_anhaengen`), plus jamais en réécrivant `state:eventlog`
 *  (et ses archives, et son compteur) — la tranche que TOUS les postes
 *  réécrivaient entière à chaque acte, d'où les collisions. Absent : 'dual'
 *  inchangé. Runbook : docs/schalter/verlauf-nur-insert.md. */
export function verlaufNurEinfuegen() {
  if (verlaufModus() !== "dual") return false;
  try { return verlaufKvAus() || schreibZeile("eventlog"); } catch { return false; }
}

/** K1-UMZUG-U1 (31.10.2026, #43 6541726201) — `read_from["schreib_zeile.eventlog"] = "ein"`
 *  (Schalter des KERNS, Standard AUS), nur in 'dual' wie `verlauf:kv`. Dazu
 *  das Insert seul ci-dessus : JEDE Schreibung der Familie state:eventlog*
 *  (Kaskade, Backup, Warteschlange) geht durch die Tür `verlauf_anhaengen`
 *  (storage.js zeilenTuerSetzen, lib/verlauf.js), und der Server zieht die
 *  KV-Kopie nach (trg_u1_eventlog_kv_satz, 20261031161400). v2 : EIN verlangt
 *  zusätzlich `read_from["verlauf:kv"] = "aus"` — dann schreibt kein Client mehr
 *  den KV, der Server ist sein einziger Schreiber. */
export function verlaufZeileSchreiben() {
  const modus = verlaufModus(); if (modus === "tables") return true;   // PERF-0311 Zusatz ⑤ (03.11.2026) : en « tables », AUCUNE écriture de la famille ne va au KV — la file d'avant le passage aussi part par verlauf_anhaengen (storage.js, fin du fichier)
  if (modus !== "dual") return false;
  try { return schreibZeile("eventlog") && verlaufKvAus(); } catch { return false; }   // v2 (Deploy-Review ③) : wie der Server (eventlog_schreib_zeile_an) — auch verlauf:kv = aus
}

/** 04.11.2026 · AUD-D08-421 (Lot B, migration 20261104120500) — LA LECTURE
 *  CIBLÉE DE LA TABLE. L'encart « Erfahrung » du LN lisait toute la fenêtre
 *  vive (≈ 20 × `verlauf_seite`, ≈ 1 Mo) pour n'en garder que des codes
 *  d'action fermés et les ids cités par les leçons. `verlauf_gezielt` feuillette
 *  `verlauf_seite` CÔTÉ SERVEUR (même règle de lecture, c'est elle) et ne rend
 *  que ces lignes : une requête. Porte absente (base plus ancienne que le
 *  client) : la lecture d'hier, filtrée de même — plus chère, jamais fausse.
 *  Rend `{ eintraege, abgeschnitten }` comme `tabelleLesen`. */
export async function tabelleGezielt({ aktionen = [], ids = [], von = null, bis = null, max = TABELLE_LESE_MAX } = {}) { if (verlaufGanzAus()) return { eintraege: [], abgeschnitten: false };
  const akt = [...new Set((Array.isArray(aktionen) ? aktionen : []).filter(Boolean).map(String))];
  const idl = [...new Set((Array.isArray(ids) ? ids : []).filter(Boolean).map(String))];
  if (!akt.length && !idl.length) return { eintraege: [], abgeschnitten: false };
  const supabase = await sb();
  const { data, error } = await supabase.rpc("verlauf_gezielt", { p_aktionen: akt, p_ids: idl, p_von: von, p_bis: bis, p_max: max });
  if (error && (error.code === "PGRST202" || error.code === "42883")) {
    const a = new Set(akt), i = new Set(idl);
    const r = await tabelleLesen({ von, bis, max });
    return { eintraege: r.eintraege.filter((e) => a.has(e.aktion) || (e.id != null && i.has(String(e.id)))), abgeschnitten: r.abgeschnitten };
  }
  if (error) throw Object.assign(new Error("verlauf_gezielt : " + (error.message || error.code)), { cause: error });
  const zeilen = data && Array.isArray(data.zeilen) ? data.zeilen : [];
  return { eintraege: zeilen.map(eintragAusZeile), abgeschnitten: !!(data && data.abgeschnitten) };
}

// ============================================================
//  H2 (perf-plan-2, M4 T40 · 14.11.2026) — LA LECTURE DE DOMAINE SE SERT DE
//  LA LECTURE ENTIÈRE DÉJÀ EN VOL, MÊME QUAND SA BORNE `von` EST PLUS RÉCENTE.
//
//  W1-37 (l.163) partageait la lecture large seulement à fenêtre IDENTIQUE.
//  Au Wochenplan, la marque de rectification lit tous les domaines et le style
//  du plan lit « plan » au même rendu, mais sa borne `von` est calculée une
//  milliseconde plus tard : deux clés, donc deux `verlauf_seite`. Une lecture
//  large dont la borne `von` est ANTÉRIEURE OU ÉGALE (même `bis`, même `max`
//  au moins, sans `ref`) contient tout ce que la lecture de domaine demande :
//  on la filtre ici comme le serveur (`domaene` rendu = coalesce(roh, domaene),
//  d'où le refus de « app » à la l.163) et on coupe à `am >= von`.
//  Les deux garde-fous de W1-37 restent : large coupée (`abgeschnitten`) ou en
//  ÉCHEC → la lecture propre, comme avant. Et si le domaine a plus de lignes
//  que SA borne `max` (A.chef-lib), il relit pour lui seul : `breitGefiltert`
//  rend alors `null`, que la l.163 transforme en lecture propre.
//  Écrit en bas du fichier : les lignes du haut sont citées par numéro
//  (verlaufTabelle.js:160, :163) par les documents de la campagne.
// ============================================================
/** La lecture large en vol qui couvre `{ von, bis, max }`, avec sa borne `von`
 *  (`ab`) — ou null. Même `bis`, `max` au moins aussi grand, sans `ref`. */
function breiteLesungImFlug({ von, bis, max }) {
  for (const [gk, gp] of LESEN_IM_FLUG) {
    let gd, gv, gb, gr, gm;
    try { [gd, gv, gb, gr, gm] = JSON.parse(gk); } catch { continue; }
    if (gd !== null || gr !== null || gb !== bis || gm < max) continue;
    if (gv !== null && (von === null || Date.parse(gv) > Date.parse(von))) continue;
    return { p: gp, ab: von };
  }
  return null;
}
/** Le domaine tiré de la lecture large : son filtre serveur et sa borne `von`.
 *  Plus de lignes que `max` → null (la lecture propre est refaite). */
function breitGefiltert(r, { domaene, von, max }) {
  const ab = von === null ? -Infinity : Date.parse(von);
  const eigen = r.eintraege.filter((e) => e.domaene === domaene && Date.parse((e._server && e._server.ts) || e.ts) >= ab);
  return eigen.length > max ? null : { eintraege: eigen, abgeschnitten: false };
}
//  W1 (12.11.2026, perf M3) — À L'OUVERTURE DU WOCHENPLAN, verlauf_seite PARTAIT DEUX FOIS.
//  RichtigstellungMarke lit le journal LARGE (verlaufListe(), domaine null) ; PlanEdit lit ensuite
//  verlaufListe("plan") pour le style. La seconde lecture est un sous-ensemble de la première, mais le
//  partage « même clé » ne joue pas : liveGrenze() change à la milliseconde. Interrupteur
//  read_from["verlauf.ein_lesen"] = "an" (AUS par défaut = l'ancien corps de tabelleLesen, à l'identique) :
//  une lecture d'UN domaine qui trouve EN VOL une lecture large qui la couvre (même `bis`, `ref`, `max`,
//  `von` large ≤ `von` étroit) la filtre au lieu de partir, avec la règle EXACTE du serveur :
//  l.am >= p_von, et l.domaene = d OU domaene_roh = d (la ligne rend coalesce(roh, domaene) ; la lecture
//  large passe alors par la porte verlauf_seite_brut, 20261112431200, qui rend en plus domaene_brut =
//  l.domaene). Seulement si la lecture large est COMPLÈTE et que chaque ligne porte domaene_brut ; sinon
//  (porte absente, coupe, échec, lecteur étroit parti avant), sa propre lecture, comme avant.
//  Code ajouté EN FIN de fichier : les lignes au-dessus sont citées par numéro (règle LIENS ⑦).
// ============================================================
const LARGE_IM_FLUG = new Map();   // promesse → { von, bis, ref, max }
let PORTE_BRUT_FEHLT = false;      // une fois par session : la base n'a pas encore 20261112431200
function eineLesungAn() { try { return schalterAn("verlauf.ein_lesen"); } catch { return false; } }
const porteAbsente = (e) => { const c = e && e.cause && e.cause.code; return c === "PGRST202" || c === "42883"; };
function largeQuiCouvre({ von, bis, ref, max }) {
  for (const [p, b] of LARGE_IM_FLUG) {
    if (b.bis === bis && b.ref === ref && b.max === max && (b.von == null || (von != null && Date.parse(b.von) <= Date.parse(von)))) return p;
  }
  return null;
}
function ausLarge(r, { domaene, von }) {
  if (r.abgeschnitten || !r.eintraege.every((e) => e._server && e._server.domaeneBrut !== undefined)) return null;
  const ab = von == null ? null : Date.parse(von);
  return {
    eintraege: r.eintraege.filter((e) => (e.domaene === domaene || e._server.domaeneBrut === domaene)
      && (ab == null || Date.parse(e._server.ts) >= ab)),
    abgeschnitten: false,
  };
}
const kopie = (r) => ({ eintraege: r.eintraege.map((e) => ({ ...e })), abgeschnitten: r.abgeschnitten });
//  AUS, et EIN sans lecture large qui couvre : le partage de W1-37 (l.163, gel 39) et
//  de H2 (M4 T40) est GARDÉ MOT POUR MOT — ce sont des corrections de défaut, sans
//  interrupteur : une lecture de domaine se sert de la lecture large en vol dont la
//  borne `von` est antérieure ou égale, avec le filtre du serveur et `am >= von` ;
//  large coupée, en échec, ou domaine plus long que son `max` → sa propre lecture.
//  La lecture LARGE, elle, passe par la porte brute seulement sous EIN (`lesenRoh`).
function eigeneLesung(k, a) {
  let p = LESEN_IM_FLUG.get(k);
  if (!p) {
    const breit = a.domaene != null && a.domaene !== "app" && a.ref == null ? breiteLesungImFlug({ von: a.von, bis: a.bis, max: a.max }) : null;
    p = breit ? breit.p.then((r) => (r.abgeschnitten ? lesenRoh(a) : breitGefiltert(r, { domaene: a.domaene, von: breit.ab, max: a.max })), () => lesenRoh(a)).then((r) => (r === null ? lesenRoh(a) : r)) : lesenRoh(a);
    LESEN_IM_FLUG.set(k, p);
    if (a.domaene == null) LARGE_IM_FLUG.set(p, { von: a.von, bis: a.bis, ref: a.ref, max: a.max });
    const weg = () => { if (LESEN_IM_FLUG.get(k) === p) LESEN_IM_FLUG.delete(k); LARGE_IM_FLUG.delete(p); };
    p.then(weg, weg);
  }
  return p;
}
/** La lecture elle-même : sous EIN, elle passe par verlauf_seite_brut (domaene_brut), large ou d'un domaine ;
 *  porte absente (base plus ancienne) : un seul refus par session, puis verlauf_seite, comme avant. */
function lesenRoh(a) {
  return !PORTE_BRUT_FEHLT && eineLesungAn()   // Z1 24.12.2026 : aussi la lecture d'UN domaine ; mêmes lignes, et la porte brute remplit la page par fenêtres de temps (20261224006000)
    ? tabelleLesenRoh(a, "verlauf_seite_brut").catch((e) => { if (!porteAbsente(e)) throw e; PORTE_BRUT_FEHLT = true; return tabelleLesenRoh(a); })
    : tabelleLesenRoh(a);
}
function tabelleLesenW1(arg = {}) {
  const { domaene = null, von = null, bis = null, ref = null, max = TABELLE_LESE_MAX } = arg || {};
  const k = JSON.stringify([domaene, von, bis, ref, max]);
  const a = { domaene, von, bis, ref, max };
  if (domaene != null && !LESEN_IM_FLUG.has(k) && eineLesungAn()) {
    const large = largeQuiCouvre(a);
    if (large) return large.then((r) => ausLarge(r, a) || eigeneLesung(k, a), () => eigeneLesung(k, a)).then(kopie);
  }
  return eigeneLesung(k, a).then(kopie);
}
