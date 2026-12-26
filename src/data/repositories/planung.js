// ============================================================
//  Repository Planung — point de passage UNIQUE des semaines.
//  PLAN-V2 §4.1 palier 2 + §6 (double-écriture par domaine).
//
//  Interface : readWeek(tag) / writeWeek(tag, week) / listWeeks()
//  (+ writeIndex(tags), pendant que plan:index existe encore).
//  `week` est toujours la forme DÉPLIÉE (unpackWeek) ; le repository
//  gère pack/unpack et le mapping vers les tables P1.
//
//  Backends, sélectionnés par flag (défaut 'kv' = code path actuel) :
//    'kv'     → window.storage / app_state (délégation pure, STRICTEMENT
//               identique au comportement historique — y compris démo/local
//               via sGet/sSet qui gèrent déjà MEM et localStorage).
//    'dual'   → KV d'abord (source de vérité), PUIS tables best-effort
//               (erreurs -> console + journal local de réconciliation).
//    'tables' → lit/écrit les tables P1 (baustellen/schichten/zuweisungen/
//               material_bewegungen) via supabase-js.
//
//  Flag : localStorage 'v2:read_from', sinon app_config 'read_from' (objet
//  par domaine, PLAN-V2 §6 — clé 'planung', lu une fois, best-effort),
//  sinon 'kv'. En mode DÉMO : toujours 'kv' (= l'implémentation mémoire
//  actuelle, aucune requête réseau).
// ============================================================
import { tagGeplant } from "../../lib/tagMarken.js"; import { demoWeltOhneNetz } from "../../lib/demoWeltNetz.js";   // FIX-TANK 08.11
import { sGet, sSet, DEMO, dualSchreiben, istTeamModus, schreibungVormerken, sSeriell, frischGelesen,
  ausstehendeSchreibungen } from "../../lib/storage.js";
import { torWache, mitWache } from "../../lib/torwache.js"; import { fondLesenOhneCasAn, fondLesen, fondUebernehmen } from "./planFondCas.js";   // M10-B1 (04.12, planung:fond_lesen_ohne_cas_1204, AUS) : une lecture de fond n'avance pas les empreintes CAS
import { packWeek, unpackWeek, emptyBlock, zusatzNormalisieren, markenNormalisieren } from "../../lib/woche.js";
// S1 (29.09.2026, clause 231) : la porte unique du Nachweis de Kasten et la
// lettre du gabarit. Les tables sont le SECOND chemin d'enregistrement de la
// semaine ; sans ces deux-là, ce que la porte d'écriture vient de poser
// partirait en silence dès qu'une semaine passe par le backend.
import { nachweisNormalisieren, buchstabeVon } from "../../lib/nachweis.js";
import { kastenEigentumNormalisieren } from "../../modules/einsatzsteuerung/zusatz.js";
import { sollNormalisieren } from "../../lib/sollBesetzung.js";
// W2 (29.09.2026, clause 241 ②) — la fusion à trois voies, PURE et à part :
// ce fichier-ci tient la porte, `planMerge.js` tient la règle.
import { arbzgServerText } from "../../lib/arbzgWorte.js"; import { planZusammenfuehren, konfliktAnwenden, gleichwertig } from "../../lib/planMerge.js";
// F1 / update 15 (28.09.2026) : le second chemin d'enregistrement de la
// semaine. Il porte les mêmes champs que `packWeek`, sous la MÊME règle —
// une semaine passée par le backend tables ne doit pas perdre en silence ce
// que la porte d'écriture vient de poser (la leçon de U0.1, l.180 plus bas).
import { abgeleiteteSid } from "../../lib/schichtId.js";
import { matNormalisieren, istAtws, boxenZahl } from "../../lib/atws.js";
import { leereZeile } from "../../modules/einsatzsteuerung/logic.js";
import { clean, isX, slug, splitUhrzeit } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { verlaufAkteur, logEreignis, akteurPerson } from "../../lib/verlauf.js";
// 07.10.2026 · Wortlaut 410 ① : chaque Schicht changée est datée à l'écriture.
import { planStandStempeln, ohneStand } from "../../lib/planStand.js"; import { kopieTragen, kopieAus } from "../../lib/planKopie.js";
import { standNormalisieren } from "../../lib/schichtStand.js";
import { darfSchreiben, schreibRechteAktuell, DROLE_LABEL } from "../../lib/roles.js";
import { abgleichBeimLesen } from "../quellenRegister.js"; import { abgleichZaehlen } from "../abgleichBilanz.js";   // 26.10.2026 · S01/S02
// ------------------------------------------------------------
//  Flag de sélection du backend
// ------------------------------------------------------------
export const FLAG_KEY = "v2:read_from";
const BACKENDS = ["kv", "dual", "tables"];
let appConfigFlag = null;   // la décision d'ÉQUIPE (app_config read_from.planung), une fois lue
let appConfigLaden = null;  // la lecture en cours, ou null
let appConfigGrund = null;  // pourquoi la dernière lecture n'a rien rendu, ou null
let archivSchalter = false; // R3.5.5 EXT-27 P17 : app_config read_from.archive_auf_abruf === true (absent, autre valeur, non lu : AUS)

/** P17 (R3.5.5) : le Schalter `archive_auf_abruf` de l'équipe ; `false` tant qu'il n'est pas lu, en démo, hors équipe. */
export function archiveAufAbruf() { return !DEMO && istTeamModus() && archivSchalter; }

// ============================================================
//  SIM5 · 23.10.2026 — ABW-PLAN-MAGAZIN-STANDARD-01 : UNE SAISIE PARTAIT AU
//  SEUL KV ET LA LECTURE SUIVANTE ALLAIT AUX TABLES, QUI NE L'AVAIENT JAMAIS
//  REÇUE. Mesuré à froid par S1-planung sur le build en production
//  (index-6_SYAMZ3.js) : navigateur neuf, une Schicht inscrite, aucun
//  `plan_woche_schreiben` de toute la fenêtre, aucune erreur, la valeur
//  disparue au rechargement.
//
//  CE QU'IL Y AVAIT. La décision d'équipe (`app_config.read_from.planung`,
//  « tables » sur les deux mondes depuis le 10.10) se lisait UNE fois, dans
//  une promesse jamais attendue, et seulement si `window.storage` existait
//  déjà ; en attendant, et pour toute la vie de l'onglet si la lecture
//  tombait (session pas encore ouverte, réseau), le magasin valait « kv » EN
//  SILENCE. Un navigateur sans drapeau local (tout appareil neuf) écrivait
//  donc sa première semaine au KV ; les lecteurs suivants, drapeau arrivé,
//  lisaient les tables. Famille « une supposition placée devant un fait lu ».
//
//  CE QUI CHANGE. (1) Le défaut d'équipe, quand la décision n'est pas lue,
//  est « tables » : c'est le fait des deux mondes, pas une supposition de
//  juillet ; la démo reste « kv », le drapeau local de recette garde sa
//  priorité. (2) Une lecture tombée SE RETENTE au prochain appel et laisse
//  son motif (console et `planungKonfigGrund`), jamais un silence. (3) Les
//  portes qui lisent ou écrivent la semaine ATTENDENT la décision d'équipe
//  une fois (`planungBackendBereit`, borné), au lieu de la deviner.
// ============================================================
const TEAM_STANDARD = "tables";

export function planungBackend() {
  if (DEMO || g13DemoImKv()) return "kv"; // démo : toujours l'implémentation mémoire actuelle ; G13 (M2 12.11 14:30Z) : la Globale Demo aussi, sous AN de planung:globale_demo_kv (fin de fichier)
  try {
    const v = typeof localStorage !== "undefined" ? localStorage.getItem(FLAG_KEY) : null;
    if (BACKENDS.includes(v) && !lokalerFlagNurOhneTeam()) return v;   // 12.11 · M2 F1 : sous read_from["planung:lokaler_flag_nur_ohne_team"] = "ein", en mode équipe, la décision d équipe prime (fin du fichier) ; AUS : comme avant
  } catch { /* localStorage indisponible */ }
  // Hors mode équipe (pas de `window.storage` : poste sans backend, banc), le
  // comportement historique reste : KV, ou « dual » sur demande locale.
  if (!istTeamModus()) return dualSchreiben() ? "dual" : "kv";
  ladeAppConfigFlag(); // asynchrone ; en attendant, le fait des deux mondes
  if (BACKENDS.includes(appConfigFlag)) return appConfigFlag;
  return TEAM_STANDARD;
}

/** Le motif pour lequel la décision d'équipe n'est pas lue, ou `null`. */
export function planungKonfigGrund() { return appConfigGrund; }

// Après une lecture tombée, l'appel SYNCHRONE (`planungBackend`) ne repose pas
// la question avant cette pause : sans elle, chaque lecture d'écran relancerait
// une requête pendant une panne. La porte qui ATTEND (`planungBackendBereit`)
// repose la question tout de suite : c'est elle qui décide d'une écriture.
const KONFIG_PAUSE_MS = 10000;
let appConfigNaechsterVersuch = 0;

function ladeAppConfigFlag({ erzwingen = false, frist = 3000 } = {}) {
  if (DEMO || !istTeamModus()) return Promise.resolve(DEMO ? "kv" : null);
  if (BACKENDS.includes(appConfigFlag)) return Promise.resolve(appConfigFlag);
  if (appConfigLaden) return appConfigLaden;
  if (!erzwingen && Date.now() < appConfigNaechsterVersuch) return Promise.resolve(null);
  // La lecture elle-même : elle pose le drapeau dès qu'une réponse valide
  // arrive, même après la borne d'attente (une réponse tardive n'est pas perdue).
  const lesen = (async () => {
    try {
      const supabase = await sb(); const geteilt = await (await import("../backendFlag.js")).appConfigZeilen().catch(() => undefined);   // K4-WELLE 30.10 (Audit 34 Nr. 6) : la lecture groupée de backendFlag (une requête au démarrage, pas deux) ; sans elle, la nôtre comme avant
      // Clé unique 'read_from' = objet par domaine (§6), seedée par seed.sql :
      // { "planung": "kv" | "dual" | "tables", ... }.
      const { data, error } = geteilt ? { data: geteilt.find((z) => z && z.key === "read_from") || null, error: null } : !(await sitzungDa(supabase.auth)) ? { data: null, error: { message: "keine Sitzung (L-REFUS: app_config ohne GRANT für anon, keine Abfrage)" } } : await supabase
        .from("app_config").select("value").eq("key", "read_from").maybeSingle();
      const v = data && data.value && data.value.planung;
      archivSchalter = !!(data && data.value && data.value.archive_auf_abruf === true);   // R3.5.5 EXT-27 P17 : même ligne, aucune lecture de plus
      if (BACKENDS.includes(v)) { appConfigFlag = v; appConfigGrund = null; }
      else appConfigGrund = error ? String(error.message || error) : "read_from.planung nicht gesetzt";
    } catch (e) {
      appConfigGrund = String((e && e.message) || e);
    }
  })();
  let abgelaufen = false;
  appConfigLaden = Promise.race([lesen, new Promise((r) => setTimeout(() => { abgelaufen = true; r(); }, frist))])
    .then(() => {
      if (abgelaufen && !BACKENDS.includes(appConfigFlag)) appConfigGrund = appConfigGrund || "Zeitüberschreitung beim Lesen von app_config";
      if (!BACKENDS.includes(appConfigFlag)) appConfigNaechsterVersuch = Date.now() + KONFIG_PAUSE_MS;
      if (appConfigGrund) console.warn(`[planung] Team-Entscheidung nicht gelesen — Standard '${TEAM_STANDARD}' gilt:`, appConfigGrund);
      appConfigLaden = null;   // une lecture tombée se retente (porte qui attend : tout de suite ; appel synchrone : après la pause)
      return appConfigFlag;
    });
  return appConfigLaden;
}

/** Le magasin de la semaine, décidé sur la décision d'équipe LUE quand elle
 *  peut l'être : la lecture est attendue une fois, au plus `frist` ms. Après
 *  la borne, `planungBackend()` répond avec le fait des deux mondes. */
export async function planungBackendBereit(frist = 3000) {
  if (DEMO || !istTeamModus()) return planungBackend();
  try {
    const v = typeof localStorage !== "undefined" ? localStorage.getItem(FLAG_KEY) : null;
    if (BACKENDS.includes(v) && !lokalerFlagNurOhneTeam()) return v;   // 12.11 · M2 F1 : idem l.98 (fin du fichier)
  } catch { /* localStorage indisponible */ }
  if (BACKENDS.includes(appConfigFlag)) return appConfigFlag;
  await ladeAppConfigFlag({ erzwingen: true, frist });
  return planungBackend();
}

// Import paresseux du client Supabase : src/supabase.js a des side effects
// (window.storage) et ne doit être tiré que si un backend tables est actif.
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

// ------------------------------------------------------------
//  Journal local de réconciliation (double-écriture, PLAN-V2 §6)
// ------------------------------------------------------------
export const SYNC_LOG_KEY = "v2:planung:sync_fehler";
function logSyncFehler(tag, err) {
  console.error("[planung] Double-écriture tables échouée pour", tag, err);
  try {
    const log = JSON.parse(localStorage.getItem(SYNC_LOG_KEY) || "[]");
    log.push({ tag, am: new Date().toISOString(), fehler: String((err && err.message) || err) });
    localStorage.setItem(SYNC_LOG_KEY, JSON.stringify(log.slice(-50)));
  } catch { /* pas de localStorage : la console suffit */ }
}
export function leseSyncFehler() {
  try { return JSON.parse(localStorage.getItem(SYNC_LOG_KEY) || "[]"); } catch { return []; }
}

// ============================================================
//  Backend KV — délégation pure vers l'existant (app_state)
// ============================================================
const kv = {
  async readWeek(tag) {
    const key = "plan:week:" + tag, seit = Date.now(), { wert: p, gefallen } = await sGetStand(key, null);   // F27 : le signal de CETTE lecture (netz | sitzung, 401 compris)
    kvPanneMerken(tag, p ? null : kvLesungGefallen(key, tag, seit, gefallen)); return p ? unpackWeek(p) : null;   // revue 11.11 (F23) : « absente » rend null ; « lecture tombée » rend null ET se note (kvPanneFuer, en bas) — readWeek la lève
  },
  async writeWeek(tag, week) { await sSet("plan:week:" + tag, packWeek(week)); },
  async listWeeks() { const { wert, gefallen } = await sGetStand("plan:index", null); kvPanneMerken("plan:index", wert == null && gefallen ? indexPanne(gefallen) : null); return wert; },   // suite F23 : « aucun index » ≠ « index illisible » (bas du fichier)
  async writeIndex(tags) { await sSet("plan:index", await indexVorDemSchreiben(tags)); },   // suite F23 : un index illisible n'est jamais écrasé (bas du fichier)
};

// ============================================================
//  Mapping semaine ↔ lignes des tables P1 (fonctions pures, testées)
// ============================================================
// Un Schicht par (block, jour) « occupé » ; sa colonne notiz porte un sidecar
// JSON `v2kv` avec tout ce que les tables P1 ne modélisent pas encore
// (kunde/anr/ln/lo/re/tp/ap, titres, distinction gemeldet/abgerechnet, ordre
// des lignes pers) → le round-trip readWeek(tables) reste sans perte pour
// tous les jours occupés. Clés d'idempotence : source_key (unique en base).

export const schichtStatusEnum = (s) => ({
  "Erfolgreich": "abgeschlossen",
  "Ausfallschicht bezahlt": "ausfall_bezahlt",
  "Ausfallschicht unbezahlt": "ausfall_unbezahlt",
  "Storniert": "storniert",
}[clean(s)] || "geplant"); // "" et "Problem" → geplant (statut v1 conservé dans v2kv)

export const matStatusEnum = (s) => ({
  "auf Baustelle": "auf_baustelle",
  "bei Mitarbeiter": "bei_mitarbeiter",
  "im Lager": "im_lager",
  "in Rückgabe": "in_rueckgabe",
  "defekt": "defekt",
}[clean(s)] || "geplant");

const persLeer = (pd) => !(pd && (pd.funktion || pd.gemeldet || pd.abgerechnet || pd.auto));
// U0.1 : la ligne vide vient du module — un champ nouveau ne doit pas obliger
// a retrouver six litteraux ecrits a la main.

/** Semaine dépliée → lignes { baustellen, schichten } prêtes pour l'upsert.
 *  Retourne null si la semaine n'a pas de monday exploitable (pas de datum). */
export function weekToRows(week) {
  if (!week || !week.tag || !week.monday) return null;
  const baustellen = new Map(); // source_key -> ligne
  const schichten = [];
  (week.blocks || []).forEach((b, bi) => {
    const titel1 = (b.titles || []).find(Boolean) || "";
    const bstName = titel1 || b.addr || `Baustelle ${week.tag} #${bi + 1}`;
    const bstKey = "bst:" + (slug(b.addr || titel1) || `woche-${week.tag}-b${bi}`);
    if (!baustellen.has(bstKey)) {
      baustellen.set(bstKey, {
        source_key: bstKey, name: bstName,
        adresse: b.addr || null, auftrag_nr: b.rechnr || null,
      });
    }
    for (let d = 0; d < 7; d++) {
      const D = (b.days || [])[d] || {};
      const titel = (b.titles || [])[d] || "";
      const persTag = (b.pers || []).map((p) => (p.perDay || [])[d]);
      const matTag = (b.mat || []).filter((m) => m.tag === d);
      // Update 2 (29.09.2026) : un jour qui ne porte QUE des notes est occupe.
      // Sans cette question, un avertissement de propriete ou un contact
      // d'Einweisung pose sur un jour encore sans horaire disparaissait en
      // silence au passage par les tables — le contraire exact de ce que
      // l'update 2 demande (« pas de faux succes »).
      const zTag = zusatzNormalisieren(D.z);
      const belegt = tagGeplant(D) || titel ||
        persTag.some((pd) => !persLeer(pd)) || matTag.length || zTag;
      if (!belegt) continue;
      const datum = isoDay(dayDate(week.monday, d));
      if (!datum) continue;
      const [von, bis] = splitUhrzeit(D.uhrzeit || "");
      schichten.push({
        source_key: `plan:${week.tag}:b${bi}:t${d}`,
        baustelle_source_key: bstKey,
        datum, von, bis,
        typ: titel || null,
        status: schichtStatusEnum(D.status),
        kritisch: clean(D.kritisch).toUpperCase() === "JA",
        // Sidecar v1 : permet le round-trip exact + la réconciliation KV↔tables.
        notiz: JSON.stringify({ v2kv: {
          monday: week.monday, bi, t: d,
          addr: b.addr || "", rechnr: b.rechnr || "", titel,
          // F1 : `sid` de CETTE Schicht, et `bsid` les sept identifiants du
          // Kasten. Les tables ne modélisent que les jours OCCUPÉS ; sans
          // `bsid`, un jour encore vide perdrait l'identité posée à la
          // création, et la retrouverait neuve le jour où on le planifie —
          // le contraire exact de ce que F1 demande. `bsid` est redondant
          // d'une Schicht à l'autre du même Kasten, comme `addr` et `titel`
          // le sont déjà.
          sid: D.sid || "",
          bsid: (b.days || []).map((x) => (x && x.sid) || ""),
          uhrzeit: D.uhrzeit || "", kunde: D.kunde || "", anr: D.anr || "",
          ln: D.ln || "", lo: D.lo || "", re: D.re || "",
          status: D.status || "", kritisch: D.kritisch || "",
          tp: D.tp || "", ap: D.ap || "",
          // n°107 : les numéros de facturation traversent le sidecar tables.
          pnr: D.pnr || "", shareId: D.shareId || "", sap: D.sap || "",
          // Update 2 : le Zusatz traverse le sidecar. `undefined` disparait de
          // JSON.stringify — une Schicht sans note ecrit la meme colonne
          // `notiz` qu'avant, octet pour octet.
          ...(zTag ? { z: zTag } : {}),
          // 07.10.2026 (Wortlaut 374/375) : les marques du jour (« geplant »
          // d'un jour créé sans heure, « Kein Material nötig », « Ohne
          // Fahrzeug », « dupliziert von ») traversent le sidecar, posées
          // seulement quand il en reste une : une Schicht sans marque écrit
          // la même colonne `notiz` qu'avant, octet pour octet.
          ...(markenNormalisieren(D.marken) ? { mk: markenNormalisieren(D.marken) } : {}),
          // Wortlaut 410 ① : la date du dernier changement de la Schicht
          // traverse le sidecar comme les marques, posée seulement si elle existe.
          ...(standNormalisieren(D.stand) ? { st: standNormalisieren(D.stand) } : {}),
          // S1 (29.09.2026, clause 231) : le Nachweis du KASTEN voyage ici,
          // redondant d'une Schicht à l'autre du même Kasten — exactement
          // comme `addr`, `titel` et `bsid`, et pour la même raison : les
          // tables ne modélisent que les JOURS, et un Kasten n'y a pas de
          // ligne à lui.
          //
          // CE QUE CELA NE RATTRAPE PAS, ET QUI SE DIT : un Kasten dont AUCUN
          // jour n'est occupé n'atteint pas les tables du tout — `weekToRows`
          // ne lui écrit aucune ligne, et `rowsToWeek` retire ses trous
          // d'index. Son `addr`, son `rechnr` et ses `bsid` s'y perdaient déjà
          // avant ce champ ; le Nachweis ne fait pas exception. Ce n'est pas
          // une régression, c'est une limite du chemin des tables, et le
          // chemin KV (`packWeek`) la couvre.
          ...(nachweisNormalisieren(b.nachweis) ? { nw: nachweisNormalisieren(b.nachweis) } : {}),
          // 01.10.2026 · Wortlaut 293 — Proprietaire : « quand on choisi josan ca ne
          // se choisi tjrs po ». LA MARQUE D'EIGENTUM DU KASTEN NE TRAVERSAIT
          // PAS CE CHEMIN : `packWeek` la portait (clé `e`), ces lignes non. La
          // semaine relue depuis les tables revenait sans elle, et le choix
          // « Josan » disparaissait comme si le clic n'avait rien fait. Elle
          // voyage ici comme le Nachweis, redondante sur chaque Schicht.
          ...(kastenEigentumNormalisieren(b.eigentum) ? { eg: kastenEigentumNormalisieren(b.eigentum) } : {}),
          // 07.10.2026 · Wortlaut 374/375 : la ligne et la Spur du Kasten
          // voyagent comme l'Eigentum, redondantes sur chaque Schicht.
          ...(clean(b.zeile) ? { zl: clean(b.zeile) } : {}),
          ...(clean(b.spur) ? { sp: clean(b.spur) } : {}),
          ...(sollNormalisieren(b.soll) ? { sl: sollNormalisieren(b.soll) } : {}),
          // 08.10.2026 · Wortlaut 455, lot E : l'ordre manuel des lignes est une
          // donnée de la SEMAINE ; les tables n'en ont pas de ligne, il voyage
          // redondant sur chaque Schicht, posé seulement s'il existe.
          ...(Array.isArray(week.reihenfolge) && week.reihenfolge.length ? { rf: week.reihenfolge.slice() } : {}),
          p: (b.pers || []).map((p) => {
            const x = (p.perDay || [])[d] || {};
            // U0.1 : le sidecar transporte AUSSI les identifiants (indices 4-5).
            // C'est le second chemin d'enregistrement de la semaine ; sans ces
            // deux cases, une semaine passee par le backend perdait en silence
            // ce que la porte d'ecriture venait de poser.
            const a = [x.funktion || "", x.gemeldet || "", x.abgerechnet || "", x.auto || ""];
            if (x.maId || x.abMaId) a.push(x.maId || "", x.abMaId || "");
            // 17.09.2026 : index 6 = Zweitfunktion, même doctrine que packWeek.
            if (x.zweitfunktion) { while (a.length < 6) a.push(""); a.push(x.zweitfunktion); }
            // S1 : index 7 = `lnwBuchstabe`, la surcharge de la lettre du
            // gabarit. Même doctrine encore : posé seulement quand il existe,
            // les places d'avant comblées à vide pour que la position reste
            // stable. Une ligne sans surcharge écrit la même colonne `notiz`
            // qu'avant, octet pour octet.
            const lb = buchstabeVon(x.lnwBuchstabe);
            if (lb) { while (a.length < 7) a.push(""); a.push(lb); }
            return a;
          }),
          // Update 15 : index 5 = `boxen`, posé seulement pour un ATWS qui en
          // porte — même doctrine que packWeek (index 9 du tableau `m`).
          m: matTag.map((m) => {
            const a = [m.name, m.menge, m.status, m.standort, m.einheit || ""];
            const bx = istAtws(m) ? boxenZahl(m.boxen) : null;
            if (bx != null) a.push(bx);
            return a;
          }),
        } }),
        // Dérivés pour zuweisungen / material (pas des colonnes de schichten) :
        _zuweisungen: persTag.map((pd, pi) => {
          if (persLeer(pd)) return null;
          const name = clean(pd.abgerechnet) || clean(pd.gemeldet);
          if (!name) return null;
          return { pi, name, funktion: pd.funktion || null, mit_auto: isX(pd.auto) };
        }).filter(Boolean),
        _material: matTag.map((m) => ({
          name: clean(m.name), menge: Number(m.menge) || 1,
          status: matStatusEnum(m.status), standort: m.standort || null,
        })).filter((m) => m.name),
      });
    }
  });
  return { baustellen: [...baustellen.values()], schichten };
}

/** Lignes schichten (avec notiz sidecar) → semaine dépliée (forme unpackWeek). */
export function rowsToWeek(tag, schichtRows) {
  if (!schichtRows || !schichtRows.length) return null;
  const parsed = [];
  for (const r of schichtRows) {
    try {
      const x = JSON.parse(r.notiz || "{}").v2kv;
      if (x && Number.isInteger(x.bi) && Number.isInteger(x.t)) { parsed.push(x); continue; }
    } catch { /* notiz non-sidecar : reconstruction minimale ci-dessous */ }
    // Ligne écrite hors repository (P2+) : reconstruction depuis les colonnes.
    const d = r.datum ? new Date(r.datum + "T00:00:00") : null;
    const mon = d ? new Date(d.getTime() - ((d.getDay() + 6) % 7) * 86400000) : null;
    parsed.push({
      monday: mon ? mon.toISOString() : null, bi: 0,
      t: d && mon ? Math.round((d - mon) / 86400000) : 0,
      addr: "", rechnr: "", titel: r.typ || "",
      uhrzeit: r.von && r.bis ? `${String(r.von).slice(0, 5)} - ${String(r.bis).slice(0, 5)}` : "",
      kunde: "", anr: "", ln: "", lo: "", re: "",
      status: { abgeschlossen: "Erfolgreich", ausfall_bezahlt: "Ausfallschicht bezahlt",
        ausfall_unbezahlt: "Ausfallschicht unbezahlt", storniert: "Storniert" }[r.status] || "",
      kritisch: r.kritisch ? "JA" : "", tp: "", ap: "", p: [], m: [],
    });
  }
  const monday = parsed.map((x) => x.monday).find(Boolean) || null;
  const blocks = [];
  for (const x of parsed) {
    const neu = !blocks[x.bi];
    if (neu) blocks[x.bi] = { ...emptyBlock(), pers: [], mat: [] };
    const b = blocks[x.bi];
    // F1 : un Kasten reconstruit depuis les tables est DÉTERMINISTE. `emptyBlock`
    // pose des identifiants neufs (c'est sa charge : une cellule qui naît) ;
    // ici rien ne naît, on relit. Le pont de migration sert de base, `bsid` le
    // recouvre quand la semaine en porte un.
    if (neu) b.days = b.days.map((D, i) => ({ ...D, sid: abgeleiteteSid(tag, x.bi, i) }));
    if (Array.isArray(x.bsid)) x.bsid.forEach((s, i) => { if (s && b.days[i]) b.days[i].sid = s; });
    b.addr = b.addr || x.addr; b.rechnr = b.rechnr || x.rechnr;
    // S1 : le Nachweis du Kasten. Il n'est RESTITUÉ que s'il a été enregistré
    // — un Kasten ancien n'a donc pas ce champ du tout et se relit « zu
    // ergänzen », jamais un gabarit ni un Kunde supposés. Le premier jour qui
    // en porte un fixe la valeur : elle est la même sur toutes les Schichten
    // du Kasten, puisqu'elle y est écrite redondante.
    if (!b.nachweis) { const nw = nachweisNormalisieren(x.nw); if (nw) b.nachweis = nw; }
    // Wortlaut 293 : la marque d'Eigentum du Kasten, restituée seulement si
    // elle a été enregistrée (un Kasten ancien n'en a pas, et reste inconnu).
    if (!b.eigentum) { const eg = kastenEigentumNormalisieren(x.eg); if (eg) b.eigentum = eg; }
    // Wortlaut 374/375 : restituées seulement si elles ont été enregistrées.
    if (!b.zeile && /^[A-Za-z0-9_-]{4,40}$/.test(clean(x.zl))) b.zeile = clean(x.zl);
    if (!b.spur && ["F", "T", "S", "N"].includes(clean(x.sp))) b.spur = clean(x.sp);
    if (!b.soll) { const sl = sollNormalisieren(x.sl); if (sl) b.soll = sl; }
    b.titles[x.t] = x.titel || "";
    const zTag = zusatzNormalisieren(x.z);
    b.days[x.t] = { uhrzeit: x.uhrzeit, kunde: x.kunde, anr: x.anr, ln: x.ln, lo: x.lo,
      re: x.re, status: x.status, kritisch: x.kritisch, tp: x.tp, ap: x.ap,
      pnr: x.pnr || "", shareId: x.shareId || "", sap: x.sap || "",
      sid: x.sid || (b.days[x.t] && b.days[x.t].sid) || abgeleiteteSid(tag, x.bi, x.t),
      // Update 2 : le Zusatz n'est restitue que s'il a ete enregistre — meme
      // regle que `boxen` plus bas, la relecture n'invente pas un champ.
      ...(zTag ? { z: zTag } : {}),
      ...(markenNormalisieren(x.mk) ? { marken: markenNormalisieren(x.mk) } : {}),
      ...(standNormalisieren(x.st) ? { stand: standNormalisieren(x.st) } : {}) };
    (x.p || []).forEach((row, pi) => {
      while (b.pers.length <= pi) b.pers.push(leereZeile());
      // S1 : la lettre du gabarit n'est restituée que si elle a été
      // enregistrée ET qu'elle est bien une lettre — même règle que `z` et
      // `boxen`, la relecture n'invente pas un champ. Une valeur qui n'est
      // pas une lettre du catalogue est EFFACÉE et non rabattue : elle
      // s'imprimerait sur un document facturé.
      const lb = buchstabeVon(row[7]);
      b.pers[pi].perDay[x.t] = { funktion: row[0] || "", gemeldet: row[1] || "",
        abgerechnet: row[2] || "", auto: row[3] || "", maId: row[4] || "", abMaId: row[5] || "",
        zweitfunktion: row[6] || "", ...(lb ? { lnwBuchstabe: lb } : {}) };
    });
    (x.m || []).forEach((m) => b.mat.push(matNormalisieren({ tag: x.t, name: m[0], menge: m[1],
      status: m[2], standort: m[3], einheit: m[4] || "",
      // Update 15 : `boxen` n'est restitué que s'il a été enregistré, et
      // `matNormalisieren` l'efface si l'article n'est pas un ATWS.
      ...(m.length > 5 && m[5] !== "" && m[5] != null ? { boxen: m[5] } : {}) })));
  }
  // Les trous d'index de blocks (blocs sans aucun jour occupé) sont retirés.
  // Lot E : l'ordre manuel n'est restitué que s'il a été enregistré.
  const rf = (parsed.find((x) => Array.isArray(x.rf) && x.rf.length) || {}).rf;
  const reihenfolge = Array.isArray(rf) ? [...new Set(rf.map(clean).filter((z) => /^[A-Za-z0-9_-]{4,40}$/.test(z)))] : [];
  return { tag, monday, blocks: blocks.filter(Boolean), ...(reihenfolge.length ? { reihenfolge } : {}) };
}

// ============================================================
//  10.10.2026 · Wortlaut 532, domaine 1 — LA SEMAINE DANS LES TABLES, PAR
//  DEUX FONCTIONS SERVEUR (migration 20261010100000).
//
//  L'ancien chemin (`writeWeekTables`) écrivait en une dizaine de requêtes
//  séparées — upsert, purge, réinsertion — et une coupure au milieu laissait
//  les tables à moitié copiées. Il n'avait jamais tourné en production
//  (tables vides, lu le 10.10). Il est remplacé par :
//    · `plan_woche_schreiben` : UNE transaction, Kasten par Kasten. Elle
//      n'écrit que les Kästen que CE client a changés par rapport à ce qu'il a
//      lu, et refuse avec un code si un autre a changé le même Kasten (ou la
//      structure de la semaine) depuis la lecture ;
//    · `plan_woche_lesen` : la semaine compacte relue (forme `packWeek`), et
//      les empreintes lues, à renvoyer à la prochaine écriture.
//  Concept : docs/KONZEPT-TABELLEN-MIGRATION-2026-10-10.md §3.
// ============================================================
const wurf = (error, wo, status) => { if (error) { const az = arbzgServerText(error.message), e = new Error(az || `${wo}: ${error.message || error}`); if (az) e.code = "regel_arbzg"; if (istServerPanne({ status })) e.status = Number(status); throw e; } };   // A1 23.12 : une PANNE du serveur (5xx) garde son statut, la saisie attend (planFunkloch.js) ; un refus : comme avant

/** Ce que CETTE page a lu au serveur, par tag : les empreintes de la
 *  structure et de chaque Kasten. C'est la condition de l'écriture suivante :
 *  le serveur n'écrit que les Kästen qui en diffèrent. `null` (ou absent) :
 *  rien n'a été lu des tables pour ce tag. */
const _gelesen = new Map();
const _h2Beantwortet = new Set();   // H2 · 1380 tour 2 : les tags pour lesquels le serveur a RÉPONDU à une lecture (semaine, vide ou refus de droits)

/** Les refus du serveur, dits en clair. Une phrase par code, et aucune ne
 *  promet ce qui n'arrive pas : la semaine n'est PAS rechargée à l'écran ; la
 *  prochaine sauvegarde relit le serveur et fusionne (W2). */
export const PLAN_TABELLEN_REFUS = Object.freeze({
  kasten_geaendert: "Dieser Kasten wurde gerade von jemand anderem geändert. Deine Eingabe wurde NICHT gespeichert — bitte erneut eintragen.",   // PR-dispo-c-05 : dite seulement après 3 refusions (bas du fichier) ; plus de promesse de fusion
  struktur_geaendert: "Die Woche wurde gerade umgebaut (Kasten hinzugefügt, entfernt oder verschoben). Beim nächsten Speichern wird zusammengeführt.",
  erst_lesen: "Die Woche muss zuerst neu geladen werden.",  nicht_planbar: "Mitarbeiter nicht planbar (Plansperre eingeschaltet: Nachweis abgelaufen, noch nicht geprüft oder fehlt) — eine gesperrte Person kann nicht eingeplant werden. Die Woche wurde nicht übernommen, nichts wurde gespeichert.",   // 12.11.2026 · M2 (20261111429900, read_from[plan.sperre_serveur]=ein) : la RPC refuse l'AJOUT d'un homme gesperrt, rien n'est écrit, aucun nom dans la réponse ; jamais rejoué (rejeuGrund, erneut: false)
  woche_ohne_montag: "Diese Woche hat keinen Montag und kann nicht in die Tabellen geschrieben werden.",  spalten_recht: "Keine Berechtigung für diese Spalte des Wochenplans — nur die eigene Spalte (plan_spalten_rechte). Die Woche wurde nicht übernommen.",  monat_geschlossen: "Monat abgeschlossen: keine Änderung mehr möglich. Die Woche wurde nicht übernommen.",   /* 12.11.2026 · T14 (20261112431130) : le serveur refuse un jour d'un mois clos — seulement sous read_from["planung:monat_zu_server"] = ein ; AUS, ce code n'arrive jamais */   // 04.11.2026 · AUD-BACK-G6-002 (Lot B, 20261104120000) : la RPC refuse au rôle « une colonne » un champ hors de sa famille ; « Keine Berechtigung » → istRechtRefus, pas de rejeu
});

/** 14.10.2026 · URGENCE — LE MITARBEITER N'AVAIT PLUS AUCUNE SCHICHT.
 *  Mesuré au staging sous l'identité d'un compte `mitarbeiter` (même code et
 *  même interrupteur que la production, `read_from.planung = tables` depuis
 *  le 10.10) : `plan_woche_lesen` refuse en 42501 (« Keine Berechtigung, den
 *  Wochenplan zu lesen ») quiconque n'a ni plan.select ni plan.write — et
 *  le Mitarbeiter n'a AUCUN droit dans role_permissions. `readWeek` levait,
 *  l'appelant jetait la semaine (`.catch(() => null)`), et les 71 comptes
 *  salariés voyaient « keine Schicht », à l'écran comme dans la Tank-Anfrage.
 *  Or la copie KV de la semaine (`plan:week:<tag>`, écrite dans le même geste
 *  que la table, `kvKopie`) LUI RESTE LISIBLE (`app_state_lesbar`, 9 semaines
 *  mesurées). La règle était déjà écrite sous `tabellenAbgleichen` — « une
 *  LECTURE ne lève jamais pour cela : sans droit… elle rend la semaine du
 *  KV » — mais la lecture des tables, elle, ne la tenait pas. Désormais : un
 *  refus de DROIT du serveur vaut « pas de semaine dans les tables », et
 *  `readWeek` rend la copie KV. Toute autre erreur remonte comme avant. */
export function istRechtRefus(error) {
  if (!error) return false;
  const code = String(error.code || "");
  const text = String(error.message || error || "");
  return code === "42501" || /Keine Berechtigung/i.test(text);
}

/** La semaine dépliée relue des tables, ou `null` si elle n'y est pas encore
 *  — ou si le serveur refuse le droit de la lire (Mitarbeiter, Statistiker). */
async function tabellenLesen(tag) {
  const supabase = await sb(); const _efG = _efLesenStart(tag);   // M3 22.11 planung:schreiben_eine_in_flug_1122 (fin du fichier) : AUS → null, rien ne change
  const { data, error, status } = await planLeseFrist((sig) => planAbbruch(supabase.rpc("plan_woche_lesen", { p_tag: tag }), sig), tag); if (!error && _efUeberholt(tag, _efG) && !arguments[1]) return tabellenLesen(tag, true);   // W2 S03 — lecture bornée, fetch coupé
  if (istRechtRefus(error)) { _h2Beantwortet.add(tag); _gelesen.delete(tag); _rohMerken(tag, null); return null; }
  wurf(error, "plan_woche_lesen", status);
  if (!data || !data.woche) { _h2Beantwortet.add(tag); _gelesen.delete(tag); _rohMerken(tag, null); return null; }
  _h2Beantwortet.add(tag); _gelesen.set(tag, data.gelesen || null); _rohMerken(tag, data);   // FRISCHE WOCHE (fin du fichier) · UMZUG D9 : les empreintes d'avant le fix passent par ② (Kästen tels que rendus)
  return unpackWeek(data.woche);
}

/** Écrit la semaine dans les tables (une transaction) et rend la semaine
 *  RELUE du serveur, qui porte aussi ce que les autres ont écrit sur les
 *  autres Kästen. Un refus lève une erreur qui porte son `code`. */
async function tabellenSchreiben(tag, week, ...basisRejeu) {   // H2 · planung.js:1377 : `basisRejeu` = les empreintes de la MISE EN FILE (rejeu), jamais celles relues à l'instant
  const supabase = await sb();
  const { data, error, status } = await _efFlug(tag, () => _d9PlanRpc(supabase, {   // UMZUG D9 : plan_woche_schreiben, bei schreib_zeile.plan_week = ein plan_woche_schreiben_zeile (Kopie serverseitig, fin du fichier)
    p_tag: tag, p_woche: kanonischPacken(tag, week), p_gelesen: basisRejeu.length ? basisRejeu[0] : _gelesen.has(tag) ? _gelesen.get(tag) : null,   // UMZUG D9 : la forme CANONIQUE (pack∘unpack∘pack), celle que la relecture rend — l empreinte d un Kasten non touché reste celle du serveur (fin du fichier)
  }));   // M3 22.11 planung:schreiben_eine_in_flug_1122 (fin du fichier) : AN → une écriture en vol par semaine, p_gelesen lu au DÉPART ; AUS → appel immédiat, comme avant
  wurf(error, "plan_woche_schreiben", status);
  // Le serveur rend ce qu'il tient, refus compris : c'est la nouvelle base des
  // empreintes, pour que l'essai suivant ne se refuse pas une seconde fois.
  if (data && data.gelesen) { _gelesen.set(tag, data.gelesen); _rohMerken(tag, data); _efGeschrieben(tag); } kvVomServerMerken(tag, data);   // FRISCHE WOCHE · UMZUG D9 (fin du fichier)
  if (!data || data.ok !== true) {
    const code = (data && data.code) || "unbekannt";
    const e = new Error((code === "monat_geschlossen" && data.meldung) || PLAN_TABELLEN_REFUS[code] || `plan_woche_schreiben: ${code}`);   // T14 : la phrase du serveur NOMME le mois ; archivage : sa phrase
    e.code = code;
    e.kaesten = (data && data.kaesten) || [];
    throw e;
  }
  return unpackWeek(data.woche);
}

/** LA COPIE KV DE L'ÉTAT DU SERVEUR. Tant que des écrans lisent `plan:week:`
 *  et que le canal temps réel des autres navigateurs écoute le KV, la semaine
 *  écrite au serveur doit y être recopiée dans le même geste. Elle est un
 *  SUR-ENSEMBLE des gestes de chacun : si le compare-and-swap refuse parce
 *  qu'un autre a écrit entre-temps, on relit (pour la version) et on réécrit
 *  la MÊME semaine, sans rien fusionner. Un second échec ne défait pas la
 *  saisie, enregistrée au serveur : il est dit au journal de réconciliation. */
async function kvKopie(tag, week) {
  const quittung = () => { let wartet; try { wartet = ausstehendeSchreibungen().some((x) => x.key === "plan:week:" + tag); } catch { /* file illisible : on ne fabrique pas un doute */ } if (wartet) { _kvOffen.add(tag); return false; } _kvOffen.delete(tag); return true; };   // 22.10.2026 · ABW-PLAN-CHAMPS-PERDUS-01 (O3) — `sSet` NE LÈVE PAS quand l'écriture n'est pas partie : elle entre dans la file hors-ligne et le miroir et rend la main comme si le serveur avait pris. La copie n'est donc acquittée que si la clé n'attend plus dans la file.
  try { await kv.writeWeek(tag, week); return quittung(); }
  catch { /* version périmée : on relit et on réécrit l'état du serveur */ }
  try { await sGet("plan:week:" + tag, null); await kv.writeWeek(tag, week); return quittung(); }
  catch (e) { logSyncFehler(tag, e); _kvOffen.add(tag); return false; }
}
// ⚠ LA LECTURE DE `plan:week:` CI-DESSUS TIENT SA LIGNE À DESSEIN (l.488). Le
// registre des liens du LAUF 4 (LIENS-LAUF-4.json) cite cette ligne comme LE
// lecteur de `kv:plan:week:*` pour la cascade des Baustellen. Le relevé du
// registre datant du 18.10, le régénérer ici emporterait quatre jours de
// travail d'autres lignes : c'est le CODE qui garde sa citation juste.
/** Les tags dont le KV et les tables ne sont PAS rapprochés, et le fait DIT à
 *  l'appelant : une saisie à moitié posée ne se lit jamais comme enregistrée. */
const _kvOffen = new Set();
const kvHinweise = (t) => (_kvOffen.has(t) ? ["kv_kopie_misslungen"] : []);
/** 10.10.2026 · Wortlaut 532 — LE KV ÉCRIT PAR UN AUTRE CHEMIN NE SE PERD PAS,
 *  ET UN RAPPROCHEMENT QUI A ÉCHOUÉ NE PASSE PAS POUR L'ÉTAT DU SERVEUR.
 *  Mesuré à la première bascule de la production : l'interrupteur se lit AU
 *  CHARGEMENT. Un navigateur ouvert avant écrit encore au seul KV, un outil
 *  (`scripts/dispo/woche-ersetzen.mjs`) aussi, et la personne suivante recopiait
 *  l'état périmé des tables par-dessus. D'où la règle, SANS HORLOGE : si les deux
 *  divergent, le KV gagne et retourne dans les tables, sans jamais lever.
 *
 *  22.10.2026 · ABW-PLAN-CHAMPS-PERDUS-01 — CE QUI MANQUAIT. Quand ce dépôt
 *  ÉCHOUE (staging : `plan_woche_schreiben` à 7,46 s pour 8 s, 80 « statement
 *  timeout » en une demi-heure), la semaine du KV était rendue QUAND MÊME et
 *  retenue comme base : le geste suivant se comparait à lui-même, concluait
 *  « rien n'a changé » et ne partait pas. Le tag reste donc NOMMÉ. */
async function tabellenAbgleichen(tag, ausTabellen, ausKv, schreiben = true) {   // 26.10.2026 · S02 : `schreiben` = `abgleichBeimLesen("planung")` (quellenRegister.js) ; chaque cas est compté (abgleichBilanz.js), sans donnée personnelle
  if (!ausKv || gleichwertig(ohneStand(ausTabellen), ohneStand(ausKv))) { _kvOffen.delete(tag); abgleichZaehlen("planung", ausKv ? "gleich" : "ohne_kv"); return ausTabellen; } if (kvKopieIstAermer(tag, ausTabellen, ausKv)) { abgleichZaehlen("planung", "kv_aermer"); return ausTabellen; } if (!schreiben) { abgleichZaehlen("planung", "abweichend_ungeschrieben"); return ausTabellen; } // KASTEN-01 : voir en fin de fichier (la copie KV plus pauvre ne vide pas `_kvOffen` : elle EST la copie qui manque)
  try {
    const neu = await tabellenSchreiben(tag, ausKv); _kvOffen.delete(tag); abgleichZaehlen("planung", "nachgezogen");
    try {
      await logEreignis({ domaene: "plan", aktion: "plan_tabellen_nachgezogen", ref: tag,
        details: { tag, grund: "außerhalb der Tabellen geschrieben" } });
    } catch { /* journal best-effort */ }
    return neu;
  } catch (e) { logSyncFehler(tag, e); _kvOffen.add(tag); abgleichZaehlen("planung", "fehlgeschlagen"); return ausKv; }
}

/** Le miroir du mode 'dual' (le KV reste la vérité) : la semaine part aux
 *  tables par la même transaction, en écrasant ce que les tables tiennent
 *  (lecture des empreintes juste avant). Best-effort, une file par tag. */
const tablesQueue = new Map(); // tag -> promesse de la dernière écriture
function queueTablesWrite(tag, week) {
  const prev = tablesQueue.get(tag) || Promise.resolve();
  const next = prev
    .catch(() => {}) // une erreur précédente ne bloque pas la suite
    .then(async () => { await tabellenLesen(tag); return tabellenSchreiben(tag, week); });
  tablesQueue.set(tag, next.catch(() => {}));
  return next;
}

/** Les semaines connues des tables, dans l'ordre de leurs lundis. */
// ============================================================
//  R3.5.5 · EXT-27 · H3b (28.10.2026) — LE INDEX NE FAIT PLUS LA QUEUE DERRIÈRE read_from.
//  Mesuré (scripts/r355/boot-zeit.mjs) : read_from, PUIS plan:index + plan_wochen —
//  une vague entière au démarrage. La décision reste attendue (SIM5 T4) ; les deux
//  lectures partent pendant l'attente, on garde celle que la décision demande.
//  'tables' : UNION avec plan:index (ordre de plan:index, ajouts à la fin), comme avant.
//  Banc : src/data/__tests__/r355-listweeks-parallel.test.js
// ============================================================
export async function indexMitEntscheidung({ entscheidung, kv: kvLesen, tabellen }) {
  const ausKvP = Promise.resolve().then(kvLesen);
  const ausTabP = Promise.resolve().then(tabellen).catch(() => null);
  ausKvP.catch(() => {});   // gelesen, vielleicht verworfen : kein unbehandelter Fehler
  if ((await entscheidung()) !== "tables") return ausKvP;
  const [ausTabellen, ausKv] = await Promise.all([ausTabP, ausKvP.catch(() => null)]);
  if (!ausKv || !ausKv.length) return ausTabellen;
  const bekannt = new Set(ausKv);
  const zusatz = (ausTabellen || []).filter((t) => !bekannt.has(t));
  return zusatz.length ? [...ausKv, ...zusatz] : ausKv;
}

async function listWeeksTables() { if (demoWeltOhneNetz()) return null; if (demoOhneNetz(DEMO)) return null;   // FIX-TANK 08.11 : monde palette (DEV) — l'index vit dans plan:index, jamais dans plan_wochen (ligne neutre : planung.js est cité par numéro de ligne)
  const supabase = await sb(); if (!(await sitzungDa(supabase.auth))) return null;   // L-REFUS 11.11 : sans session, pas de requête (plan_wochen sans GRANT anon → 42501)
  const { data, error } = await supabase.from("plan_wochen")
    .select("tag,monday").not("kopf", "is", null).is("deleted_at", null)
    .order("monday", { ascending: true });
  wurf(error, "plan_wochen (index)");
  const tags = (data || []).map((r) => r.tag).filter(Boolean);
  return tags.length ? tags : null; // même contrat que plan:index absent
}   // 15.11 · L'ARCHIVAGE DES SEMAINES EST RETIRÉ (ordre du propriétaire) : plus d'interrupteur, plus de filtre. Ligne neutre : planung.js est cité par numéro de ligne.

// ============================================================
//  10.09.2026 · VT10F-G1-003 — LA FRONTIÈRE NEGATIVE RIGHTS DU PLAN.
//  §5 du contrat : « chaque chemin d'écriture important a ≥ 1 mauvais acteur,
//  refusé À LA FRONTIÈRE REPOSITORY ». `writeWeek` n'en avait aucune : un
//  Mitarbeiter/Sakra pouvait réécrire le plan d'un tiers. Même modèle que
//  Fuhrpark (S45), Kraftstoff (S71) et Fahrgemeinschaft (G4-001) :
//    LE DOUTE NE REFUSE JAMAIS — sans acteur ou sans code de profil (machine,
//    rejeu d'outbox, cascade, bancs anciens), la porte passe comme avant.
//    CE QUI EST REFUSÉ, C'EST UN PROFIL NOMMÉ que la matrice `plan` (avec la
//    surcharge SCHREIBRECHTE des Stammdaten) ne laisse pas écrire.
//  L'acteur vient du journal (`setVerlaufAkteur`, posé par App.jsx au login
//  et par `alsAkteur` dans les bancs) — cette porte a cinq appelants dans
//  App.jsx et la cascade Baustelle, aucun ne passe de rôle.
// ============================================================
// ------------------------------------------------------------
//  11.09.2026 · VT2609 — LA COLONNE DÉDIÉE DU LN-MANAGERS.
//  roles.js le dit depuis le 19.07 : « leurs écritures spécifiques (mit Auto →
//  kraftstoff ; Material → material ; LN/RE → lnb) passent par leur propre vue
//  ou une colonne dédiée ». La frontière du 10.09 (ci-dessus) ne connaissait
//  que la matrice `plan` : le rattachement d'une Rechnung par le LN-Manager
//  (ln/hooks.js#setRechnung → updateWeek → writeWeek) était refusé « den Plan
//  schreibt die Einsatzplanung », le sidecar state:rechnungzuordnung s'écrivait
//  quand même, et la Nr. disparaissait au rechargement. Mesuré sur le staging
//  (rz-lnb-rechnung, toast relevé). Ce que la porte accepte maintenant d'un
//  profil qui n'a PAS `plan` mais qui a `ln` : une écriture dont la DIFFÉRENCE
//  avec la semaine du magasin tient dans SES colonnes — la Nr. de Rechnung du
//  Kasten et les cases RE / LN des jours — et rien d'autre. Une Schicht
//  déplacée, un homme ajouté, une heure changée : refusés comme avant.
// ------------------------------------------------------------
const LN_SPALTE = /^blocks\.\d+\.(rechnr|days\.\d+\.(re|ln))$/;
// ------------------------------------------------------------
//  24.09.2026 · VT2609 — LA COLONNE DÉDIÉE DU MATERIAL-MANAGERS.
//  roles.js (19.07, l.574-581) le dit déjà : `MATERIAL_SCHREIBT` est un
//  SUR-ENSEMBLE de `DISPO_PLAN_SCHREIBT` qui ajoute « material » — « dans
//  PlanEdit, le Material-Manager édite SA mosaïque matériel même si le reste
//  du plan lui est en lecture seule ». `kannMaterial` (App.jsx) l'affiche
//  ainsi : le champ d'une position `week.blocks[bi].mat[mi]` reste éditable
//  pour le rôle `material`. Mais cette porte-ci ne connaissait, comme au
//  10.09, que la matrice `plan` : la même frontière que le 11.09 avait déjà
//  cassée pour `lnb`, jamais réparée pour `material` (measuré tour 4,
//  BE|material|material-woche-position-editer — la position posée et relue
//  à l'écran n'est plus là après rechargement : cinq toasts « Rolle
//  „material“ hat kein Schreibrecht „Einsatztabelle“ »). Même geste que la
//  colonne LN : un profil qui n'a pas `plan` mais qui a `material` peut
//  écrire la semaine SI, ET SEULEMENT SI, la différence avec la semaine du
//  magasin tient dans SES lignes — les positions de `blocks.N.mat` — et rien
//  d'autre. Une Schicht déplacée, un homme ajouté, une heure changée :
//  refusés comme avant.
// ------------------------------------------------------------
const MATERIAL_SPALTE = /^blocks\.\d+\.mat\.\d+(\.[a-zA-Z]+)?$/;
/** Chemins (a.b.0.c) qui diffèrent entre deux valeurs JSON — feuilles seulement. */
export function pfadeGeaendert(alt, neu, pfad = "", out = []) {
  const istObj = (x) => x && typeof x === "object";
  if (!istObj(alt) || !istObj(neu)) { if (alt !== neu && !(alt == null && neu === "") && !(neu == null && alt === "")) out.push(pfad || "."); return out; }
  const schluessel = new Set([...Object.keys(alt), ...Object.keys(neu)]);
  for (const k of schluessel) pfadeGeaendert(alt[k], neu[k], pfad ? `${pfad}.${k}` : k, out);
  return out;
}
async function planRechtFehler(tag, week, basis = undefined) {   // R34 · R1′ : `basis` = la semaine SERVEUR qu'on fusionne/écrit ; "vorab" = le rôle seul (la colonne se juge après la lecture) ; "server" = la relire par le même chemin
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole).trim() : "";
  if (!drole) return null;
  const rechte = schreibRechteAktuell();
  if (darfSchreiben("plan", drole, rechte)) return null;
  if (tag && (week || basis === "vorab") && (darfSchreiben("ln", drole, rechte) || darfSchreiben("material", drole, rechte))) {
    if (basis === "vorab") return null; const alt = basis === "server" ? await _planungRepositoryRoh.readWeek(tag, { basis: false }) : basis !== undefined ? basis : await kv.readWeek(tag);
    if (alt) {
      // Wortlaut 410 ① : la date d'une Schicht n'est pas une colonne écrite.
      const pfade = pfadeGeaendert(unpackWeek(packWeek(ohneStand(alt))), unpackWeek(packWeek(ohneStand(week))));
      const spalte = darfSchreiben("material", drole, rechte) && !darfSchreiben("ln", drole, rechte)
        ? MATERIAL_SPALTE
        : darfSchreiben("ln", drole, rechte) && !darfSchreiben("material", drole, rechte)
          ? LN_SPALTE
          : null;
      if (spalte && pfade.length && pfade.every((p) => spalte.test(p))) return null;
      if (!spalte && pfade.length && pfade.every((p) => LN_SPALTE.test(p) || MATERIAL_SPALTE.test(p))) return null;
    }
  }
  return `Keine Berechtigung: Rolle „${DROLE_LABEL[drole] || drole}“ hat kein Schreibrecht „Einsatztabelle“ — den Plan schreibt die Einsatzplanung`;
}

// ============================================================
//  W2 · 29.09.2026 — PLUSIEURS PLANIFICATEURS SUR LA MÊME SEMAINE.
//  Clause 241 ② : « Plusieur personne doivent pouvoir programmer le plan en
//  meme temps sans qu il y ai collision. »
//
//  LE CHEMIN, EN QUATRE LIGNES.
//   ① La semaine que CETTE page a lue du serveur est retenue (`_basis`). Elle
//      n'est retenue QUE si la lecture est venue du serveur — `frischGelesen`
//      (storage.js, 24.09) : un repli hors ligne n'est pas une base, et fusionner
//      dessus reposerait un repli par-dessus la valeur réelle.
//   ② L'écriture passe par la FILE DE LA CLÉ (`sSeriell`, « une file par clé :
//      tous les écrivains ») : deux gestes du même onglet ne se chevauchent
//      plus, et les dix reprises de `mitWiederholung` deviennent utiles —
//      parce que la mutation, ICI, RELIT le serveur à chaque essai. C'est ce
//      que `writeWeek` ne pouvait pas faire : sa mutation est « écris ce
//      blob », et la rejouer réapplique l'état périmé.
//   ③ Ce qui est relu est FUSIONNÉ avec ma saisie sur la base — chemin par
//      chemin, Kasten par Kasten, par identité de `sid` et non par index.
//   ④ Les conflits RÉELS ne sont jamais tranchés ici : ils sont gardés par
//      semaine et rendus à l'appelant, qui pose la question (`PlanKonflikte`).
//
//  LA GARDE DU n°428 NE S'AFFAIBLIT PAS. Sans base de confiance, il n'y a pas
//  de fusion : la porte retombe mot pour mot sur `writeWeek`, refus compris.
//  Une page périmée ne réécrit toujours pas sans condition — la condition,
//  quand elle existe, s'appelle maintenant « fusion ».
//
//  ET LE CHEMIN TABLES (F3) RESTE COHÉRENT : la fusion travaille sur la forme
//  DÉPLIÉE et remet le résultat à `writeWeek`, qui décide seule du backend.
//  `weekToRows` reçoit donc la semaine fusionnée, jamais la mienne. Le miroir
//  tables n'a pas de version à lui : il est reconstruit du KV, qui reste la
//  vérité (en-tête du fichier).
// ============================================================
/** La semaine telle que CETTE page l'a lue du serveur, par tag : la base de
 *  la fusion. Pliée (`packWeek`), pour ne rien garder de vivant. */
const _basis = new Map();
/** Les conflits qu'une fusion n'a pas pu trancher, par tag. Ils vivent ICI et
 *  non dans le magasin partagé, et c'est un choix : un conflit est un fait de
 *  MA session (ma saisie non enregistrée contre la valeur enregistrée), pas un
 *  fait de la semaine. L'écrire dans `plan:week:` le montrerait au collègue
 *  comme une décision qui n'est pas la sienne, et serait une écriture de plus
 *  sur la clé même qui se dispute. */
const _konflikte = new Map();
/** 90 s : trois battements de 30 s ratés avant qu'un collègue disparaisse de
 *  l'écran. Assez long pour qu'un tunnel ne l'efface pas, assez court pour
 *  qu'un onglet fermé ne hante pas le Kasten. */
export const PRAESENZ_TTL_MS = 90000;
export const praesenzKey = (tag) => "plan:praesenz:" + tag;
let _sitzung = null;
/** L'identité de CETTE page — pas celle de la personne. Elle ne sert qu'à
 *  distinguer deux onglets ; aucune donnée de personne n'y entre. */
export function sitzungsKennung() {
  if (!_sitzung) {
    _sitzung = (typeof crypto !== "undefined" && crypto.randomUUID)
      ? "sz-" + crypto.randomUUID().slice(0, 12)
      : "sz-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }
  return _sitzung;
}
/** La base retenue pour ce tag, dépliée — ou `null` si cette page n'a jamais
 *  lu cette semaine au serveur. `null` n'est pas `{}` : l'appelant DOIT voir
 *  la différence, parce que sans base il n'y a pas de fusion possible. */
export function planBasis(tag) {
  const p = _basis.get(tag);
  return p ? unpackWeek(p) : null;
}
function basisMerken(tag, week, { vomServer = false } = {}) { kundenMerken([week], weekEinsaetze);
  // Wortlaut 532 : une semaine lue ou écrite par les fonctions serveur des
  // tables EST une lecture du serveur ; la garde de fraîcheur du KV ne la
  // concerne pas (elle juge `plan:week:`, que ce chemin ne lit pas).
  if (!vomServer && !frischGelesen("plan:week:" + tag)) { _basis.delete(tag); return; }
  _basis.set(tag, packWeek(week || { tag, monday: null, blocks: [] }));
}
/** 09.10.2026 : l'écran qui ADOPTE une semaine lue avec `{ basis: false }`
 *  (temps réel, vague de chargement) la retient comme base, et seulement
 *  celle-là. Même garde de fraîcheur que la lecture. */
export function planBasisUebernehmen(tag, week) { if (week === undefined) return; if (fondLesenOhneCasAn()) fondUebernehmen(_fondKarten(), _fondBeiseite, tag); basisMerken(tag, week); }   // M10-B1 (04.12) : `undefined` = lecture tombée (App.jsx `.catch(() => undefined)`) : la base ne bouge pas ; `null` = semaine supprimée, inchangé
/** Remettre la base EXACTEMENT où elle était. Sert quand une écriture
 *  fusionnée n'aboutit pas : la relecture qu'elle a faite en chemin a déplacé
 *  la base, et repartir de cette base-là ferait passer les changements du
 *  COLLÈGUE pour les miens au prochain essai — c'est-à-dire les annulerait. */
function basisZurueck(tag, week) {
  if (week) _basis.set(tag, packWeek(week)); else _basis.delete(tag);
}
/** Qui plante ce tag en ce moment, d'après le magasin — les entrées périmées
 *  ne sont jamais rendues. Fonction pure sur l'objet lu, pour le banc. */
export function praesenzLebend(roh, jetzt = Date.now()) {
  return Object.entries(roh && typeof roh === "object" ? roh : {})
    .filter(([, e]) => e && typeof e === "object" && (Number(e.bis) || 0) > jetzt)
    .map(([sz, e]) => ({
      sitzung: sz, name: String(e.name || ""),
      kasten: String(e.kasten || ""), seit: e.seit || null,
    }))
    .sort((a, b) => String(a.seit || "").localeCompare(String(b.seit || "")));
}

/** 07.10.2026 · Wortlaut 410 ① — le corps de `writeWeek`, qui rend la
 *  semaine DATÉE. `writeWeek` garde son contrat (rien rendu, douze bancs le
 *  tiennent) ; la porte qui fusionne lit la semaine datée et la rend à
 *  l'écran. Hors de l'objet, pour que la garde de domaine ne la voie pas
 *  comme une porte de plus. */
async function wocheSchreiben(tag, roh, basis = undefined) {
  // VT10F-G1-003 — le droit AVANT le magasin, KV et tables confondus.
  const rf = await planRechtFehler(tag, roh, basis);
  if (rf) throw new Error(rf);
  const r = await wocheAblage.ablegen(tag, roh); planGeschriebenMelden(tag); return r;   // R3.3 · Perf P2 : la semaine est ÉCRITE — ses documents suivent (planFolger), ici et nulle part ailleurs
}

/** 08.10.2026 · chaîne 6 — LE MAGASIN DE LA SEMAINE DATÉE, en objet local.
 *  `writeWeek` pose elle-même sa serrure (`planRechtFehler`) puis appelle
 *  `wocheAblage.ablegen` : le Gate Sweep lit ainsi dans la porte le droit,
 *  la date et l'écriture versionnée (`kv.writeWeek`), comme avant la
 *  clause 410. Rien n'est desserré : le droit est jugé avant, la base du
 *  compare-and-swap reste `planBasis`, sans relecture. */
const wocheAblage = {
  async ablegen(tag, roh) {
    // 07.10.2026 · Wortlaut 410 ① — LA DATE DE CHAQUE SCHICHT CHANGÉE, ICI ET
    // NULLE PART AILLEURS. La base de la comparaison est la semaine que CETTE
    // page a lue du serveur ou y a écrite (`planBasis`, W2). Surtout PAS une
    // relecture ici : elle avancerait la version lue, et le compare-and-swap
    // du n°428 laisserait une page périmée réécrire la semaine. Sans base,
    // rien n'est daté : on ne sait pas ce qui a changé.
    const vorher = planBasis(tag); const arbzgFehler = (_t37Karte() || {})["planung:arbzg_streng"] === "an" ? await (async (m) => m.arbzgSchreibTor({ tag, alt: vorher, neu: roh, akteur: verlaufAkteur(), ...m.wochenNachbarn([..._basis.keys()].filter((t) => t !== tag).map(planBasis), roh) }))(await import("../../lib/arbzgSchreiben.js")) : null; if (arbzgFehler) throw Object.assign(new Error(arbzgFehler), { code: "regel_arbzg" }); const kontingentFehler = (_t37Karte() || {})["planung:vertrag_kontingent_durchgehend_1120"] === "an" ? await (await import("../../lib/planung/kontingentDurchgehend.js")).kontingentSchreibTor({ tag, alt: vorher, neu: roh }) : null; if (kontingentFehler) throw Object.assign(new Error(kontingentFehler), { code: "regel_kontingent" });   /* 20.11 · Planung nach Vertrag DURCHGEHEND (AUS) : le blocage au-delà de la tolérance pour TOUTE écriture de la semaine (src/lib/planung/kontingentDurchgehend.js) ; AUS → ni import ni attente */   // T37 : la porte ArbZG de TOUTE écriture de la semaine (writeWeek, wocheSchreiben), read_from["planung:arbzg_streng"] = "an" ; Standard AUS → ni import ni attente, le dépôt KV garde son temps (src/lib/arbzgSchreiben.js) ; FAUTE-A2-plan-03 : les semaines voisines lues par cette page (wochenNachbarn)
    const a = verlaufAkteur();
    const week = kopieTragen(vorher, planStandStempeln(vorher, roh, {   // HOTFIX PLAN SENDEN 07.11 : la copie envoyée ne vient jamais d'un écran — un jour qui ne la porte pas la reprend de la base (planKopie.js)
      jetzt: new Date().toISOString(), von: akteurPerson(a && a.name), ma: !!a && a.rolle === "mitarbeiter", // hotfix 06.11 a) : la saisie du MA ne cache pas sa Schicht
    }).woche);
    // ABW-PLAN-MAGAZIN-STANDARD-01 : la décision d'équipe est ATTENDUE, pas
    // devinée, avant la première écriture d'un onglet.
    const backend = await planungBackendBereit();
    if (backend === "tables") {
      // Wortlaut 532 — LA TABLE FAIT FOI, LA LIGNE D'ABORD. Le serveur écrit
      // en une transaction les Kästen que ce geste change ; un refus (un
      // autre a changé le même Kasten) REMONTE avec son motif et rien n'est
      // écrit au KV. Puis la copie KV de l'état du serveur, pour les écrans
      // qui lisent encore `plan:week:` et pour le temps réel des autres
      // navigateurs. La semaine rendue porte aussi les gestes des autres sur
      // les autres Kästen : c'est elle qui devient la base (W2).
      const gespeichert = await tabellenSchreiben(tag, week);
      if (!kvVomServerNehmen(tag)) await kvKopie(tag, gespeichert);   // UMZUG D9 : la copie est déjà au serveur (schreib_zeile.plan_week = ein), aucun blob de la semaine
      basisMerken(tag, gespeichert, { vomServer: true });
      return gespeichert;
    }
    await kv.writeWeek(tag, week);
    if (backend === "dual") queueTablesWrite(tag, week).catch((e) => logSyncFehler(tag, e));
    basisMerken(tag, week);   // W2 : ce qui vient de passer EST l'état serveur
    // Wortlaut 410 ① : la semaine DATÉE revient à l'appelant, pour que son
    // écran porte les mêmes dates que le magasin.
    return week;
  },
};

const _planungRepositoryRoh = {
  /** Semaine dépliée (unpackWeek) ou null. */
  /** En 'tables', une semaine SANS Schicht n'a aucune ligne → rowsToWeek rend
   *  null et la semaine disparaîtrait de l'app. Repli KV : la structure vide
   *  (blocs, titres) reste visible et planifiable. */
  //  09.10.2026 · KW 42 réécrite par une fenêtre ouverte depuis l'après-midi.
  //  La base de la fusion (W2) doit être CE QUE L'ÉCRAN TIENT. Un lecteur de
  //  fond (documents Echtzeit 452, Kraftstoff, cascade, porte des Schichten)
  //  la déplaçait vers la version serveur neuve sans que l'écran change : à la
  //  saisie suivante, la fusion prenait tout l'écart entre l'écran périmé et
  //  le serveur pour MA saisie et réécrivait l'ancienne semaine (v259 → 262,
  //  17 h 52, la KW 42 du classeur 8 effacée). Un lecteur qui ne remplace pas
  //  l'écran passe `{ basis: false }` ; l'écran qui adopte une semaine lue
  //  ainsi la retient par `planBasisUebernehmen`.
  async readWeek(tag, { basis = true } = {}) { const { ohneKv = false } = arguments[1] || {}; const vor = !basis && !ohneKv ? vorgelesen(tag) : null; if (vor) return vor.w;   /* P122 : option lue comme writeWeekZusammengefuehrt lit les siennes — la signature ne bouge pas (bancs sim5 et umzug d9 la citent) */
    if ((await planungBackendBereit()) !== "tables") {
      const w = await kv.readWeek(tag); kvPanneWerfen(tag, w);   // F23 : une lecture tombée n'est pas une semaine absente
      if (basis) basisMerken(tag, w);             // W2 : la base de la fusion
      return w;
    }
    // Wortlaut 532 : la semaine relue des tables (et ses empreintes, gardées
    // pour l'écriture suivante). Une semaine pas encore dans les tables se lit
    const tabellenLesen = (!basis && fondLesenOhneCasAn()) ? (t) => fondLesen(_fondKarten(), _fondBeiseite, [t], () => tabellenLesenOderGeraet(t)) : tabellenLesenOderGeraet;   // M10-B1 (04.12, AUS = tabellenLesenOderGeraet seul)   // au KV : la première écriture l'y déposera en entier. K1-OFFLINE G35 : sans réseau, la lecture rend la marque GERAETE_KOPIE → la copie de l'appareil (fin du fichier)
    const kvProbieren = ohneKv && planSchreibenEineLesungAn() && !_kvOffen.has(tag);   // P122 (lenteur 3.2) : AUS par defaut ; voir planSchreibenEineLesungAn
    let w, ausKv, kvUebergehen = false;   /* a2-droits ① : on ne saute la copie KV QUE si les tables ont vraiment rendu la semaine ; sinon elle est lue comme avant (sans elle, une semaine absente des tables rendrait null et la sauvegarde pourrait l'ecraser) */
    if (kvProbieren) { const [tw, kvKopf] = await Promise.all([tabellenLesen(tag), _elKopf(tag)]); w = tw; if (w && _elRapprochiert(tag, kvKopf)) { ausKv = null; kvUebergehen = true; } else { ausKv = await kv.readWeek(tag); } }   /* P122 v2 (19.11, M6.perf) : la copie KV n'est sautée que si SA tête (sKopf) porte la version déjà rapprochée ; sinon relue et rapprochée comme AUS (fin du fichier) */
    else { [w, ausKv] = await Promise.all([tabellenLesen(tag), kv.readWeek(tag)]); }
    const kvPanne = (ausKv || kvUebergehen) ? null : kvPanneFuer(tag);   /* P122 : une copie KV NON RELUE n'est pas une copie tombee */  if (kvPanne && !w) throw kvPanne; if (kvPanne && !w[GERAETE_KOPIE]) { planAusGeraetVorbei(tag); if (basis) basisMerken(tag, w, { vomServer: !_kvOffen.has(tag) }); return w; } if (w && w[GERAETE_KOPIE]) { if (!ausKv) throw w.fehler; planAusGeraetMelden(tag); if (basis) basisMerken(tag, ausKv); return ausKv; } planAusGeraetVorbei(tag);   // 26.10.2026 W2 P03 — la RPC et la copie KV partent ensemble (avant : en série, 2 allers par semaine).   // F23 : copie KV illisible — les tables seules répondent, sans rapprochement ; ni tables ni KV → jamais « absente »
    if (w && !kvUebergehen) _elGleichMerken(tag, w, ausKv); const raus = (w && kvUebergehen) ? w : (w ? await tabellenAbgleichen(tag, w, ausKv, abgleichBeimLesen("planung")) : ausKv);   // P122 : sans copie KV relue, il n'y a rien a rapprocher   // S02 : le rapprochement est un pas NOMMÉ, coupable par domaine au registre
    if (basis) basisMerken(tag, raus, { vomServer: !!w && !_kvOffen.has(tag) }); if (w) funklochNachholen(tag);   // K11 23.12 : une saisie d'avant le rechargement, si l'appareil en garde une
    return raus;
  },

  /** `week` est la semaine dépliée. 'kv' = comportement historique exact ;
   *  'dual' = KV (vérité) puis tables best-effort ; 'tables' = tables seules. */
  async writeWeek(tag, week) {
    // VT10F-G1-003 — le droit AVANT le magasin, KV et tables confondus.
    const rf = await planRechtFehler(tag, week);
    if (rf) throw new Error(rf);
    await _efGeste(tag, () => wocheAblage.ablegen(tag, week)); planGeschriebenMelden(tag);   // R3.3 · Perf P2 : même signal que wocheSchreiben
  },

  // ------------------------------------------------------------
  //  W2 · LA PORTE QUI FUSIONNE AVANT D'ÉCRIRE (clause 241 ②).
  //
  //  Elle ne remplace pas `writeWeek` : elle l'entoure. Le droit, le backend,
  //  le miroir tables et le dernier souffle restent exactement où ils sont.
  //
  //  Rend, TOUJOURS, un compte rendu — jamais un `undefined` qui laisse
  //  croire que tout va bien :
  //    { gespeichert, zusammengefuehrt, woche, uebernommen, konflikte, hinweise }
  //
  //  `woche` N'EST PAS UN CONFORT, C'EST LA CONDITION DU GESTE SUIVANT.
  //  Après une fusion, le magasin porte MA saisie ET celle du collègue ; mon
  //  écran, lui, ne porte que la mienne. Si l'appelant garde son objet, sa
  //  PROCHAINE sauvegarde se comparera à une base qui contient déjà le
  //  travail du collègue — et tout ce qu'il a écrit passerait pour une
  //  suppression de ma part. L'appelant DOIT donc reposer `woche` dans son
  //  état dès qu'elle revient. C'est écrit ici, et le banc le mesure.
  // ------------------------------------------------------------
  async writeWeekZusammengefuehrt(tag, week) { const { ausServer = null, kopie = false } = arguments[2] || {};   // HOTFIX PLAN SENDEN 07.11 : `kopie` = l'écriture de la copie envoyée (planKopie.js), la seule qui en décide   // K4-DUPLIKAT 29.10.2026 : 3e argument facultatif `{ ausServer }` — `ausServer(server)` bâtit MA semaine DANS la file, à partir de la semaine relue (base = elle), ou rend null → refus, rien n'est écrit (duplikationFrisch.duplikatAnlegen)
    // Le droit AVANT tout, et c'est la MÊME serrure que `writeWeek` (elle
    // connaît la colonne LN et la colonne Material, qu'un domaine ne sait pas
    // dire) : une porte qui fusionne ne doit pas être une porte plus large.
    const rf = await planRechtFehler(tag, week, "vorab");   // R34 · R1′ : la colonne LN/Material se juge DANS la file, contre la semaine relue
    if (rf) throw new Error(rf);
    // LA BASE EST CAPTURÉE ICI, UNE FOIS, ET HORS DE LA FILE. `mitWiederholung`
    // rejoue la mutation entière à chaque collision ; si la base était relue à
    // l'intérieur, le second essai partirait de la version que le PREMIER
    // essai vient de lire — et tout ce que le collègue avait enregistré entre
    // les deux passerait pour une saisie à moi, donc serait défait.
    const basis = gehalteneBasis(tag) || planBasis(tag);   // K11 23.12 : après une coupure, la base du moment de la saisie (planFunkloch.js)
    // SANS BASE DE CONFIANCE, PAS DE FUSION. n°428 : une page périmée ne
    // réécrit pas sans condition — et la condition, c'est la base.
    if (!basis && !ausServer) {   // K4-DUPLIKAT : avec `ausServer`, la condition EST la relecture
      const geschrieben = await _efGeste(tag, () => wocheSchreiben(tag, week, "server"));
      return { gespeichert: true, zusammengefuehrt: false, woche: geschrieben || week, uebernommen: [], konflikte: [], hinweise: kvHinweise(tag) };
    }
    return _efGeste(tag, () => sSeriell("plan:week:" + tag, async () => {   // M3 22.11 (fin du fichier) : AN → la même file par semaine que writeWeek
      const server = await this.readWeek(tag, { ohneKv: true }); if (planFunklochAn() && _ausGeraet.has(tag)) { basisZurueck(tag, basis); throw new Error("Keine Verbindung zum Server. Bitte warten, bis das Netz wieder da ist."); }   /* K11 23.12 */   /* P122 : sous EIN, la sauvegarde ne relit pas la copie KV */ const meins = ausServer ? ausServer(server) : week; if (!meins) { basisZurueck(tag, basis); return { gespeichert: false, zusammengefuehrt: false, abgelehnt: true, woche: null, uebernommen: [], konflikte: [], hinweise: [] }; }   // K4-DUPLIKAT : deux postes dupliquent → le second ne fusionne pas sa copie par-dessus celle de l'autre
      // Le second enregistrement qui ne change rien ne part pas : il ne ferait
      // que consommer une version et réveiller le CAS du voisin (K1690).
      // Wortlaut 410 ① : les dates des Schichten sortent de la comparaison.
      // ABW-PLAN-CHAMPS-PERDUS-01 : une lecture NON rapprochée ne prouve rien.
      const unveraendert = !_kvOffen.has(tag) && (kopie ? gleichwertig(server, meins) : gleichwertig(ohneStand(server), ohneStand(meins)));
      if (unveraendert) {
        return { gespeichert: false, zusammengefuehrt: false, unveraendert: true, woche: server, uebernommen: [], konflikte: [], hinweise: [] };
      }
      const f = planZusammenfuehren(ohneStand(ausServer ? server : basis), ohneStand(meins), ohneStand(server));
      let geschrieben;
      //  HOTFIX PLAN SENDEN 07.11 : la copie envoyée ne se fusionne pas (ohneStand l'ôte) :
      //  elle vient du SERVEUR relu ici — ou, pour l'envoi lui-même, de la semaine qu'il a rebâtie.
      f.ergebnis = kopieAus(kopie && ausServer ? meins : server, f.ergebnis);
      try { geschrieben = await wocheSchreiben(tag, f.ergebnis, server); }   // R34 · R1′ : le droit contre la MÊME semaine que la fusion
      catch (e) { basisZurueck(tag, basis); throw e; }
      konfliktHalten(tag, f.konflikte, geschrieben || f.ergebnis, f.uebernommen); _konflikte.set(tag, umbasierteKonflikte(tag, f.konflikte));   // K07.1 : les conflits du rebasage restent ouverts
      // LA TRACE, seulement quand il s'est VRAIMENT passé quelque chose entre
      // deux personnes : une semaine enregistrée sans que le serveur ait bougé
      // ne raconte rien (le journal se remplirait toutes les 400 ms de frappe).
      let fremdGeaendert = false;   // 24.12 K7 : l'écran le dit (beidesGespeichertSatz)
      if (!gleichwertig(ohneStand(server), ohneStand(basis))) {
        fremdGeaendert = !ausServer;
        try {
          await logEreignis({
            domaene: "plan", aktion: "plan_zusammengefuehrt", ref: tag,
            details: { tag, uebernommen: f.uebernommen.length, strittig: f.konflikte.length },
          });
        } catch (e) { console.warn("[planung] Verlauf der Zusammenführung", e); }
      }
      return {
        gespeichert: true, zusammengefuehrt: true, woche: geschrieben || f.ergebnis,
        uebernommen: f.uebernommen, konflikte: f.konflikte, fremdGeaendert, hinweise: [...f.hinweise, ...kvHinweise(tag)],
      };
    }));
  },

  /** Les conflits que la dernière fusion de ce tag n'a pas tranchés — `null`
   *  quand aucune fusion n'a eu lieu, `[]` quand il n'y en avait aucun. La
   *  différence compte : « pas encore mesuré » n'est pas « aucun ». */
  offeneKonflikte(tag) {
    return _konflikte.has(tag) ? umbasierteKonflikte(tag, _konflikte.get(tag)) : null;
  },

  // ------------------------------------------------------------
  //  W2 · LA RÉPONSE À UN CONFLIT, exécutée par la même porte.
  //  `wahl` : "meins" repose MA valeur au chemin nommé ; "server" laisse celle
  //  qui est enregistrée. Aucun défaut : l'appelant a choisi, ou il n'appelle
  //  pas. `grund` est inscrit au journal tel qu'il vient de l'écran.
  // ------------------------------------------------------------
  async planKonfliktWahlSetzen(tag, pfad, wahl, grund) {
    const offen = umbasierteKonflikte(tag, _konflikte.get(tag) || []);   // K07.1
    // L'ADRESSE STABLE D'UN CONFLIT, C'EST SON CHEMIN : deux réponses au même
    // conflit ne peuvent pas s'empiler, la seconde ne le trouve plus.
    const wo = offen.findIndex((x) => x && x.pfad === pfad);
    // Un conflit qu'on ne connaît pas ne se tranche pas à l'aveugle — et le
    // second clic sur le même bouton retrouve exactement ce refus-là.
    if (wo < 0) return { gesetzt: false, grund: "unbekannter Pfad" };
    const k = offen[wo]; if (wahl !== "meins") { umbasierterKonfliktErledigt(tag, pfad); konfliktHalten(tag); }
    const bleibt = offen.filter((x) => x && x.pfad !== pfad);
    if (wahl !== "meins") {
      _konflikte.set(tag, bleibt);
      await logEreignis({
        domaene: "plan", aktion: "plan_konflikt_geloest", ref: tag,
        grund: grund || "die andere Eingabe behalten", details: { tag, pfad, wahl: "server" },
      });
      return { gesetzt: true, wahl: "server", offen: bleibt };
    }
    const jetzt = await this.readWeek(tag);
    const ang = konfliktAnwenden(jetzt, pfad, k.meins);
    // Le Kasten a disparu entre-temps : RIEN n'est posé, et on le dit. Une
    // valeur écrite au hasard d'un chemin mort serait pire que le conflit.
    if (!ang.gesetzt) return { gesetzt: false, grund: "Pfad gibt es nicht mehr" };
    const r = await this.writeWeekZusammengefuehrt(tag, ang.woche); umbasierterKonfliktErledigt(tag, pfad); konfliktHalten(tag);   /* A1 23.12 : répondu seulement une fois écrit */
    // Les conflits que la nouvelle fusion a trouvés s'ajoutent à ceux qui
    // restaient : la porte imbriquée n'a mesuré que le chemin qu'on vient de
    // trancher, elle ne sait rien des autres.
    const neu = (r.konflikte || []).filter((x) => !bleibt.some((y) => y.pfad === x.pfad));
    _konflikte.set(tag, bleibt.concat(neu));
    await logEreignis({
      domaene: "plan", aktion: "plan_konflikt_geloest", ref: tag,
      grund: grund || "meine Eingabe behalten", details: { tag, pfad, wahl: "meins" },
    });
    return { gesetzt: true, wahl: "meins", woche: r.woche, offen: _konflikte.get(tag) };
  },

  // ------------------------------------------------------------
  //  W2 · « WER PLANT GERADE » — best-effort, jamais bloquant.
  //
  //  POURQUOI LE MAGASIN ET NON UN CANAL. `data/broadcast.js` passe par un
  //  canal Realtime privé — il traverse donc bien les navigateurs — mais il
  //  n'expose AUCUN envoi (il ne fait qu'invalider des requêtes) et il est un
  //  no-op sans Supabase : en démo, en local et au banc, personne ne verrait
  //  personne. Une clé légère se lit et s'écrit dans les trois mondes, et se
  //  MESURE. Elle est séparée de `plan:week:` : sa version ne se dispute
  //  jamais avec celle du plan.
  //
  //  AUCUNE DONNÉE HORS APP : le nom vient du profil de session
  //  (`verlaufAkteur`), l'identifiant d'onglet ne dit rien de personne.
  // ------------------------------------------------------------
  //  JAMAIS BLOQUANTE, ET JAMAIS MUETTE : elle passe par la file de SA clé
  //  (donc les dix reprises, et sa mutation RELIT), et si elle échoue quand
  //  même, elle REND son échec au lieu de lever. Une pastille qui ne se pose
  //  pas ne doit pas empêcher quelqu'un de planifier — mais l'appelant a le
  //  droit de savoir qu'elle n'est pas posée.
  async praesenzSetzen(tag, kasten) {
    if (!String(kasten || "")) return planungRepository.praesenzVerlassen(tag); const sz = sitzungsKennung();   // R3.3 · Perf P2 : SANS KASTEN OUVERT, ON REGARDE — ni pastille ni trace (rundgang 3.1 : ouvrir la semaine écrivait la présence et « plan_kasten_uebernommen » sans Kasten) ; un Kasten refermé rend sa pastille, comme le départ
    const a = verlaufAkteur();
    // AUD-D19-G1-004 (04.11.2026) : rouvrir le Kasten de la dernière fois au
    // CHARGEMENT reposait la pastille avant tout geste (« plan:praesenz:… »).
    // La présence attend le premier geste ou la fin du chargement.
    await nachLadefenster();
    return sSeriell(praesenzKey(tag), async () => {
      const jetzt = Date.now();
      const alt = await sGet(praesenzKey(tag), {}) || {}; praesenzFrischMerken(tag, alt);   // PR-dispo-l-01 : la carte lue sert au praesenzLesen qui suit (bas du fichier)
      const vorher = alt[sz] || null;
      const selberKasten = !!vorher && String(vorher.kasten || "") === String(kasten || "");
      // Le battement qui ne dit rien de neuf n'écrit pas : sinon la clé
      // partirait au réseau toutes les 30 s par onglet, pour rien.
      if (selberKasten && Number(vorher.bis) > jetzt + PRAESENZ_TTL_MS / 3) {
        return { gesetzt: false, unveraendert: true };
      }
      const lebend = {};
      for (const e of praesenzLebend(alt, jetzt)) if (e.sitzung !== sz) lebend[e.sitzung] = alt[e.sitzung];
      lebend[sz] = {
        name: (a && a.name) || "", kasten: String(kasten || ""),
        seit: (vorher && vorher.seit) || new Date(jetzt).toISOString(),
        bis: jetzt + PRAESENZ_TTL_MS,
      };
      try { await praesenzSchreiben(tag, alt, lebend, sz); praesenzFrischMerken(tag, lebend); }   // K1-UMZUG-U3 : AUS = sSet(lebend) wie heute ; EIN = die eigene Zeile, dann tolerant aufräumen (Dateiende)
      catch (e) { return { gesetzt: false, grund: (e && e.message) || "Präsenz nicht gesetzt" }; }
      // UN SEUL ACTE, et c'est bien un acte : prendre un Kasten en main.
      // R3.5 (28.10.2026, retest 3.4 Stufe 2 : einsatzleiter › Schicht-Details ›
      // Checkliste → 1× verlauf_anhaengen « plan_kasten_uebernommen ») : OUVRIR un
      // Kasten n'est pas le prendre en main. L'acte se note au PREMIER enregistrement
      // de la semaine pendant que ce Kasten est ouvert (`kastenUebernahmeNotieren`,
      // appelé par `planGeschriebenMelden`) — une fois par Kasten ouvert.
      // L'acte est ÉCRIT ici (c'est cette porte qui prend le Kasten) et JOUÉ à la première écriture.
      if (!selberKasten) _kastenOffen.set(tag, { kasten: String(kasten || ""), notiert: false,
        notieren: () => logEreignis({ domaene: "plan", aktion: "plan_kasten_uebernommen", ref: tag,
          details: { tag, kasten: String(kasten || "") } }) });
      return { gesetzt: true, sitzung: sz };
    });
  },

  /** Je quitte ce tag : ma pastille part tout de suite, sans attendre le TTL. */
  async praesenzVerlassen(tag) {
    // R3.5 : le Kasten refermé sans écriture ne laisse aucun acte — ni « übernommen » ni « freigegeben ».
    const offen = _kastenOffen.get(tag); _kastenOffen.delete(tag);
    const warUebernommen = !!(offen && offen.notiert);
    const sz = sitzungsKennung();
    return sSeriell(praesenzKey(tag), async () => {
      const alt = await sGet(praesenzKey(tag), {}) || {}; praesenzFrischMerken(tag, alt);   // PR-dispo-l-01 : la carte lue sert au praesenzLesen qui suit (bas du fichier)
      if (!alt[sz]) return { gesetzt: false, unveraendert: true };
      const rest = {};
      for (const e of praesenzLebend(alt, Date.now())) if (e.sitzung !== sz) rest[e.sitzung] = alt[e.sitzung];
      try { await praesenzSchreiben(tag, alt, rest, sz); praesenzFrischMerken(tag, rest); }   // K1-UMZUG-U3 : AUS = sSet(rest) wie heute ; EIN = die eigene Zeile, dann tolerant aufräumen (Dateiende)
      catch (e) { return { gesetzt: false, grund: (e && e.message) || "Präsenz nicht entfernt" }; }
      if (warUebernommen) try {
        await logEreignis({ domaene: "plan", aktion: "plan_kasten_freigegeben", ref: tag, details: { tag, kasten: String((offen && offen.kasten) || "") } });
      } catch (e) { console.warn("[planung] Verlauf der Präsenz", e); }
      return { gesetzt: true };
    });
  },

  /** Qui plante cette semaine, moi excepté. Lecture pure. */
  async praesenzLesen(tag) {
    const roh = praesenzFrischNehmen(tag) || await sGet(praesenzKey(tag), {});   // PR-dispo-l-01 : une lecture par battement
    const sz = sitzungsKennung();
    return praesenzLebend(roh).filter((e) => e.sitzung !== sz);
  },

  // ------------------------------------------------------------
  //  05.09.2026 · S10 (confirmation KONF2) — LE DÉPÔT DU DERNIER SOUFFLE.
  //
  //  `writeWeek` est ASYNCHRONE, et c'est le réseau qu'elle attend. Une page
  //  qui s'en va (rechargement, fermeture d'onglet) ne lui en laisse pas le
  //  temps : la requête meurt avec le document, et la cellule tapée dans la
  //  dernière seconde n'existe nulle part — mesuré trois lauf de suite sur
  //  `BS-KETTE-NORD`. Voir `schreibungVormerken` (src/lib/storage.js).
  //
  //  Ici, ON NE TENTE RIEN : on DÉPOSE, en synchrone, sur la MÊME clé et
  //  avec la MÊME forme pliée que `kv.writeWeek` — sinon le rejeu du
  //  démarrage suivant écrirait un objet que `readWeek` ne saurait pas
  //  déplier. Les tables ne sont pas touchées : elles sont best-effort et se
  //  reconstruisent du KV, qui reste la vérité.
  //
  //  Rendu : `true` si le disque a pris la saisie. Ne jette JAMAIS — un
  //  dernier souffle qui lève ferait tomber la page sur sa propre sortie.
  // ------------------------------------------------------------
  vormerkenWeek(tag, week) {
    try { if (funklochLetzterAtem(tag, week)) return true; funklochAblegen(tag, week); return schreibungVormerken("plan:week:" + tag, packWeek(week)); }
    catch (e) { console.warn("[planung] Vormerken", e); return false; }
  },

  /** Liste ordonnée des tags de semaines (null si aucune, comme plan:index).
   *  En 'tables' : UNION avec plan:index — les tables ne connaissent que les
   *  semaines ayant au moins une Schicht ; les semaines VIDES (créées, pas
   *  encore planifiées) doivent rester dans la navigation. L'ordre de
   *  plan:index fait foi, les semaines vues seulement côté tables sont
   *  ajoutées à la fin. */
  async listWeeks() {
    // SIM5 T4 : la décision est attendue, pas devinée (relecture Kraftstoff eefdb78e9 ①) · R3.5.5 EXT-27 H3b : lue PENDANT l'attente (indexMitEntscheidung)
    return (await _hfIndexEinFlug(() => indexMitEntscheidung({ entscheidung: async () => await planungBackendBereit(), kv: () => kv.listWeeks(), tabellen: () => listWeeksTables() })));   // 15.11 : archivage des semaines retiré · HOTFIX 15.11 wochenplan-schnell ③ : une lecture d'index en vol à la fois (fin du fichier)
  },

  /** plan:index : écrit AUSSI en 'tables' — c'est lui qui porte les semaines
   *  vides (les tables ne les représentent pas) et l'ordre de navigation. */
  async writeIndex(tags) { await kv.writeIndex(tags); },   // 15.11 : archivage des semaines retiré
};
// 17.09.2026 — LE PLAN PASSE PAR SA GARDE (lib/torwache.js). `writeWeek`
// demandait deja le droit lui-meme (`planRechtFehler`, VT10F-G1-003) ; ses
// deux voisines — l'index des semaines et le depot du dernier souffle —
// ecrivaient sans rien demander a personne. Les deux LECTURES restent
// libres : toute la maison lit le plan.
// `writeWeek` GARDE SA PROPRE PORTE, et c'est voulu : `planRechtFehler`
// (ci-dessus) est PLUS FINE que le domaine. Elle laisse passer le
// LN-Management quand la seule chose qui change est la COLONNE LN — une
// nuance qu'un domaine ne sait pas dire, et que la garde grossière a
// cassée à son premier essai (banc du 11.09, la colonne LN du plan).
// W2 (29.09.2026) — `writeWeekZusammengefuehrt` sort de la garde de domaine
// POUR LA MÊME RAISON que `writeWeek`, et pas une autre : elle appelle
// `planRechtFehler`, qui est PLUS FINE que le domaine (colonne LN, colonne
// Material). Une porte qui fusionne ne doit surtout pas être plus large que
// celle qu'elle entoure. Les trois autres portes neuves — la réponse à un
// conflit et les deux de la présence — n'ont aucune raison d'être plus fines :
// elles passent par la garde du domaine comme tout le monde.
export const planungRepository = mitWache(_planungRepositoryRoh,
  torWache("plan", { ohneWache: ["writeWeek", "writeWeekZusammengefuehrt"] }),
  { nurLesen: ["readWeek", "listWeeks", "offeneKonflikte", "praesenzLesen"], still: ["praesenzSetzen", "praesenzVerlassen"] });   // W4 · 27.10.2026 : la pastille « wer plant gerade » est celle de qui PEUT planifier ; un lecteur ne la pose pas


/** KASTEN-01 · UNE LECTURE N'APPAUVRIT PAS LES TABLES.  23.10.2026
 *
 *  Pourquoi cette fonction est appelee depuis `tabellenAbgleichen` (ligne 511)
 *  et DEFINIE ICI, tout en bas : une quarantaine de lignes de ce fichier sont
 *  citees par numero dans les documents de la campagne (`planung.js:460`,
 *  `:530`, `:804`, `:1077`, ...). Inserer quoi que ce soit au milieu les
 *  deplacerait toutes. La ligne 511 est donc REMPLACEE une pour une, et le
 *  reste s'ajoute apres la derniere ligne, ou il ne bouscule rien. Une
 *  declaration `function` est hissee : l'appel plus haut la trouve.
 *
 *  LE DEFAUT, MESURE (banc sim5-kasten-01-lesen-schreibt-nicht-aermer) :
 *  31 blocs dans les tables, 1 dans la copie KV, et `readWeek` rendait 1 —
 *  trente blocs detruits SUR UNE LECTURE. Un seul bloc de moins suffisait.
 *
 *  LA CAUSE N'EST PAS LA REGLE WORTLAUT 532, ELLE EST SON RAISONNEMENT.
 *  La regle veut qu'un KV ecrit par un autre chemin (page ouverte avant la
 *  bascule, `scripts/dispo/woche-ersetzen.mjs`) ne se perde pas : si les deux
 *  divergent, « quelqu'un a donc ecrit le KV sans passer par la table ». Cette
 *  deduction est FAUSSE dans un cas : quand la copie KV est simplement PLUS
 *  PAUVRE. `tabellenAbgleichen` n'a ni version ni heure pour les distinguer —
 *  son propre commentaire le dit (« SANS HORLOGE : l'heure du KV est celle du
 *  navigateur qui ecrit »). Il lui manquait le seul signe disponible sans
 *  horloge : le VOLUME.
 *
 *  CE QUE CETTE FONCTION NE FAIT PAS. Elle ne compare pas les contenus et ne
 *  tranche aucun conflit : un KV aussi riche, ou plus riche, GAGNE comme
 *  avant (clauses ④ et ⑤ du banc). Elle ne refuse que ce qui FAIT PERDRE des
 *  Kaesten, et jamais sur une ecriture — `writeWeek` n'y passe pas. La regle
 *  ne devient donc pas un verrou : elle cesse d'etre un couteau.
 *
 *  ET ELLE NE SE TAIT PAS. Le refus part au journal de reconciliation, celui
 *  que `leseSyncFehler` rend — un refus silencieux serait le defaut suivant.
 *
 *  Un Kasten est « porte » quand sa forme EMBALLEE differe de celle d'un
 *  `emptyBlock()` : on reutilise la serialisation de la maison plutot que
 *  d'inventer une notion de vide, et `ohneStand` retire d'abord les
 *  estampilles pour qu'une date de derniere modification ne compte pas pour
 *  du contenu. */
function getrageneKaesten(w) {
  const leer = JSON.stringify(packWeek({ blocks: [emptyBlock()] }).blocks[0]);
  return (((w && w.blocks) || []).filter(Boolean)).filter(
    (b) => JSON.stringify(packWeek({ blocks: [b] }).blocks[0]) !== leer).length;
}
function kvKopieIstAermer(tag, ausTabellen, ausKv) {
  const nTab = getrageneKaesten(ohneStand(ausTabellen));
  const nKv = getrageneKaesten(ohneStand(ausKv));
  if (nKv >= nTab) return false;
  logSyncFehler(tag, new Error(
    `KV-Kopie aermer als die Tabellen (${nKv} < ${nTab} getragene Kaesten): `
    + "eine LESUNG schreibt sie nicht zurueck (KASTEN-01)."));
  return true;
}

// ============================================================
//  26.10.2026 · W2 S03 — LA LECTURE DES TABLES A SON ÉCHÉANCE.
//  `plan_woche_lesen` était attendue sans borne avant la copie KV : une RPC
//  muette tenait le rattrapage (et la lecture qui précède chaque écriture).
//  Même chiffre que la borne KV de storage.js (30 s, ~4× le budget serveur) ;
//  à l'échéance le fetch est ABATTU (AbortSignal) et l'appelant reçoit une
//  erreur 408 — comme toute autre erreur de lecture, elle remonte.
//  Les ÉCRITURES (`plan_woche_schreiben`) ne passent PAS par ici.
// ============================================================
const PLAN_LESE_FRIST_MS = 30_000;
function planAbbruch(q, sig) {
  return sig && q && typeof q.abortSignal === "function" ? q.abortSignal(sig) : q;
}
function planLeseFrist(lauf, tag, ms = PLAN_LESE_FRIST_MS) {
  const ab = typeof AbortController === "function" ? new AbortController() : null;
  let uhr = null;
  let p;
  try { p = lauf(ab ? ab.signal : undefined); } catch (e) { p = Promise.reject(e); }
  return Promise.race([
    Promise.resolve(p).finally(() => clearTimeout(uhr)),
    new Promise((_, ablehnen) => {
      uhr = setTimeout(() => {
        const e = new Error("Lesen hat nicht geantwortet: plan_woche_lesen " + tag); e.status = 408; e.frist = true;
        if (ab) { try { ab.abort(e); } catch { /* rien à couper */ } }
        ablehnen(e);
      }, ms);
    }),
  ]);
}

// ============================================================
//  27.10.2026 · R3.3 PERF P1 — LA FENÊTRE DU DÉMARRAGE EN DEUX LECTURES.
//
//  MESURÉ (banc scripts/r33/boot-bank) : `readWeek` une par une, c'est, en
//  'tables', DEUX allers-retours par semaine (`plan_woche_lesen` + la copie
//  KV) — trente-quatre pour les dix-sept semaines du Staging, la plus longue
//  file avant le menu. `wochenLesen` rend EXACTEMENT ce que
//  `tags.map(t => readWeek(t).catch(() => null))` rendait — semaine par
//  semaine, mêmes rapprochements (`tabellenAbgleichen`, S02), même base de
//  fusion (`basisMerken`), même empreinte `_gelesen` — mais en UNE lecture
//  `plan_wochen_lesen` (20261029160000 : la même porte, par semaine) et UNE
//  lecture groupée des copies KV (`sGetViele`). Une semaine qui échoue rend
//  `null`, comme le `.catch(() => null)` de l'appelant. Porte groupée absente
//  (base pas encore migrée) : retour au chemin d'avant, semaine par semaine.
//  Défini ici, en bas : les lignes de ce fichier sont citées par numéro.
// ============================================================
let _wochenTuerFehlt = false;
async function tabellenLesenViele(tags) {
  if (_wochenTuerFehlt) return null;
  const supabase = await sb();
  const { data, error, status } = await planLeseFrist((sig) => planAbbruch(supabase.rpc("plan_wochen_lesen", { p_tags: tags }), sig), tags[0] + "…");
  if (error && (error.code === "PGRST202" || error.code === "42883" || status === 404)) { _wochenTuerFehlt = true; return null; }
  if (error) return null;   // toute autre erreur : chemin d'avant, qui lève semaine par semaine comme avant
  const aus = new Map();
  for (const tag of tags) {
    const d = data && data[tag];
    if (!d || !d.woche) { _h2Beantwortet.add(tag); _gelesen.delete(tag); _rohMerken(tag, null); aus.set(tag, null); continue; }
    _h2Beantwortet.add(tag); _gelesen.set(tag, d.gelesen || null); _rohMerken(tag, d);   // FRISCHE WOCHE (fin du fichier)
    aus.set(tag, unpackWeek(d.woche));
  }
  return aus;
}

/** Les semaines `tags`, dans l'ordre, `null` pour celle qui n'a pas pu se lire. */
export async function wochenLesen(tags, { basis = true, werfen = false } = {}) {   // S-INDEX-08 : `werfen` = la première erreur remonte au lieu de devenir null (filet de 120 s, App.jsx) ; sans elle, rien ne change
  const liste = [...new Set((Array.isArray(tags) ? tags : []).filter(Boolean))];
  const einzeln = () => Promise.all((Array.isArray(tags) ? tags : []).map((t) => planungRepository.readWeek(t, { basis }).catch((e) => { if (werfen) throw e; return null; })));
  if (!liste.length || liste.length > 60 || DEMO || !istTeamModus()) return einzeln();
  const tables = (await planungBackendBereit()) === "tables";
  const kvRoh = sGetViele(liste.map((t) => "plan:week:" + t), null).catch(() => null);
  const ausTab = tables ? await ((!basis && fondLesenOhneCasAn()) ? fondLesen(_fondKarten(), _fondBeiseite, liste, () => tabellenLesenViele(liste)) : tabellenLesenViele(liste)).catch(() => null) : null;   // M10-B1 (04.12, AUS = tabellenLesenViele seul)
  const kvWerte = await kvRoh;
  if (!kvWerte || (tables && !ausTab)) return einzeln();
  const je = new Map(), gefallen = new Set();
  await Promise.all(liste.map(async (tag) => {
    try {
      const p = kvWerte["plan:week:" + tag];
      const ausKv = p ? unpackWeek(p) : null;
      if (!tables) { if (basis) basisMerken(tag, ausKv); je.set(tag, ausKv); return; }
      const w = ausTab.get(tag); if (wochenNachlesenAn() && (w || !kvPanneFuer(tag))) planAusGeraetVorbei(tag);   // K11 23.12 : le serveur a répondu, la semaine n'est plus la copie de l'appareil (comme readWeek)
      const raus = w ? await tabellenAbgleichen(tag, w, ausKv, abgleichBeimLesen("planung")) : ausKv;
      if (basis) basisMerken(tag, raus, { vomServer: !!w && !_kvOffen.has(tag) });
      je.set(tag, raus);
    } catch (e) { if (werfen) throw e; const g = await wocheVomGeraet(tag, e); if (g === NIE_ANGELEGT) { je.set(tag, null); return; } if (g) { if (basis) basisMerken(tag, g); je.set(tag, g); return; } je.set(tag, null); gefallen.add(tag); }
  }));
  if (tables) funklochAlleNachholen(); for (const [t, w] of je) if (!gefallen.has(t)) wocheBehalten(t, w); wochenStandMerken(liste, gefallen, je); kundenMerken([...je.values()], weekEinsaetze); return tags.map((t) => (je.has(t) ? je.get(t) : null));   // K11 23.12 · MA-3 23.12 : welche Woche nicht gelesen wurde
}
import { vorgelesen, wochenNachlesenAn } from "../../lib/wochenNachlesen1223.js"; import { kundenMerken } from "../../lib/fristKunde1222.js"; import { weekEinsaetze } from "../../lib/woche.js"; import { sGetViele } from "../../lib/storage.js";   // R3.3 P1 — import en bas (hissé par le langage) : les lignes du haut sont citées par numéro
/** Banc : la porte groupée est-elle à nouveau à essayer. */
export function _wochenTuerFuerBank() { _wochenTuerFehlt = false; }

// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — « LA SEMAINE EST ÉCRITE ». Les documents
//  dérivés du plan (planFolger, Wortlaut 507/516) suivent un CHANGEMENT du
//  plan, chez qui l'écrit — plus le regard ni le changement de semaine
//  (rundgang de lecture 3.1 : state:dokumente écrit en ouvrant Bestätigungen,
//  Unbestätigt, WA). Le signal part après l'écriture réussie, jamais avant ;
//  un abonné qui lève ne casse ni l'écriture ni les autres abonnés.
// ============================================================
const _planGeschriebenHoerer = new Set();
// R3.5 — le Kasten ouvert de CETTE page, par semaine : l'acte « übernommen » attend une écriture.
const _kastenOffen = new Map();   // tag -> { kasten, notiert }
function kastenUebernahmeNotieren(tag) {
  const o = _kastenOffen.get(tag);
  if (!o || o.notiert || !o.kasten) return;
  o.notiert = true;
  Promise.resolve().then(() => o.notieren())
    .catch((e) => console.warn("[planung] Verlauf der Übernahme", e));
}
/** Pour les bancs. */
export function _kastenOffenLeeren() { _kastenOffen.clear(); }
function planGeschriebenMelden(tag) {
  kastenUebernahmeNotieren(tag);
  for (const f of [..._planGeschriebenHoerer]) { try { f(tag); } catch (e) { console.warn("[planung] planGeschrieben", e); } }
}
export function planGeschriebenAbonnieren(f) {
  if (typeof f !== "function") return () => {};
  _planGeschriebenHoerer.add(f);
  return () => { _planGeschriebenHoerer.delete(f); };
}

// ============================================================
//  R3.4 · 27.10.2026 — LA SEMAINE REJOUÉE DE LA FILE REJOINT LES TABLES.
//  Le rapprochement « le KV gagne » ne tourne plus à la LECTURE (quellenRegister,
//  planung.abgleichBeimLesen : une vue qui s'ouvre n'écrit rien, et une
//  Baustelle supprimée des tables ne revient plus par une copie KV oubliée).
//  Le seul écrivain de l'app qui ne pose que le KV est le dépôt du dernier
//  souffle (`vormerkenWeek`) : quand la file le renvoie, la semaine part ici
//  aux tables — seulement si elle en diffère, jamais une copie plus pauvre
//  (KASTEN-01). C'est le geste de la personne qui arrive, pas une réparation.
// ============================================================
import { aufRejeu, aufSchreiben } from "../../lib/storage.js";
export async function rejeuInDieTabellen(key, json) {
  const k = String(key || "");
  if (!k.startsWith("plan:week:")) return false;
  if ((await planungBackendBereit()) !== "tables") return false;
  const tag = k.slice("plan:week:".length);
  let woche;
  try { woche = unpackWeek(typeof json === "string" ? JSON.parse(json) : json); } catch { return false; }
  if (!woche) return false;
  const roh = typeof json === "string" ? json : JSON.stringify(json);
  // K1-OFFLINE G36 : un échec ne finit plus dans la console. La semaine
  // retenue reste sur l'appareil, son motif est dit en allemand (fin du
  // fichier, `planRejeuOffen`), et une coupure réseau se retente seule.
  try {
    const w = await tabellenLesen(tag);
    if (w && gleichwertig(ohneStand(w), ohneStand(woche))) { rejeuOffenErledigt(tag); return false; }
    if (w && kvKopieIstAermer(tag, w, woche)) { rejeuOffenMerken(tag, roh, { code: "kv_aermer" }); return false; }
    const basis = _h2RejeuBasis(tag, roh);
    const gespeichert = basis === undefined ? await tabellenSchreiben(tag, woche) : await tabellenSchreiben(tag, woche, basis);   // H2 : les empreintes du MOMENT de la mise en file (fin du fichier) ; sans elles `null`, le serveur refuse (erst_lesen) et la semaine est garée ; déposée SANS aucune lecture (démarrage à froid hors ligne) : comme ca85
    basisMerken(tag, gespeichert, { vomServer: true });
  } catch (e) { logSyncFehler(tag, e); rejeuOffenMerken(tag, roh, e); return false; }
  rejeuOffenErledigt(tag);
  planGeschriebenMelden(tag);   // K1-OFFLINE G36 (Befund 2) : même signal que wocheSchreiben/writeWeek — le planFolger dérive la fassung
  return true;
}
aufRejeu(rejeuInDieTabellen);
import { konflikteNachziehen, konflikteOffenHalten, umbasierteKonflikte, umbasierterKonfliktErledigt } from "../../lib/planAntwortUebernehmen.js";   // K07.1 — import en bas : les lignes du haut sont citées par numéro

// ============================================================
//  30.10.2026 · K1-OFFLINE — Audit GESAMT Nr. 12 (G35, G36).
//  Défini ici, en bas : les lignes de ce fichier sont citées par numéro.
//
//  G35 · LE MITARBEITER QUI OUVRE L'APP SANS RÉSEAU VOIT SA SEMAINE.
//  Mesuré par l'audit (35-offline-rejeu.md, Befund 1) : `tabellenLesen`
//  levait `plan_woche_lesen: TypeError: Failed to fetch`, `readWeek` levait,
//  `wochenLesen` rendait `[null]` — et l'homme sur la Baustelle ne voyait
//  aucune Schicht, alors que la copie KV de la semaine (le miroir de
//  l'appareil, lu par `sGet` hors ligne) était là. Désormais : une LECTURE
//  sans réponse du serveur (`istNetzAusfall` : fetch coupé, borne échue,
//  navigateur hors ligne) rend la copie de l'appareil, et le dit
//  (`planAusGeraet`, que le bandeau lit : « Du siehst zuletzt geladene
//  Daten. »). Sans copie, l'erreur remonte comme avant. Toute AUTRE erreur
//  du serveur remonte comme avant (urgence-1410 ③). L'écriture reste
//  stricte : la copie de l'appareil n'est jamais une base de fusion
//  (`basisMerken` sans `vomServer` exige une lecture fraîche).
//
//  G36 · LE REJEU DE LA SEMAINE NE SE PERD PLUS EN SILENCE.
//  La file retire l'entrée quand le KV a pris (storage.js, `ausstandErledigt`
//  puis `rejeuMelden`) ; le pas vers les tables tombait ensuite sans témoin
//  (Befund 3). La semaine retenue est gardée ici, sur l'appareil, avec son
//  motif allemand, jusqu'à ce qu'elle passe ou que la personne l'acquitte.
//  Une coupure réseau se retente au retour du réseau ; un refus du serveur
//  attend « Erneut versuchen » ; une copie plus pauvre (KASTEN-01) n'est
//  jamais réécrite, elle est seulement DITE.
//  Bancs : src/data/__tests__/k1-offline-plan-kaltstart.test.js,
//          src/data/__tests__/k1-offline-plan-rejeu.test.js
// ============================================================
import { istNetzAusfall, istServerPanne } from "../../lib/netzAusfall.js";
const GERAETE_KOPIE = Symbol("geraeteKopie");
/** La lecture des tables que `readWeek` emploie : la même, sauf qu'une
 *  coupure réseau rend la marque `GERAETE_KOPIE` au lieu de lever. */
function tabellenLesenOderGeraet(tag) {
  return tabellenLesen(tag).catch((e) => {
    if (!istNetzAusfall(e)) throw e;
    return { [GERAETE_KOPIE]: true, fehler: e };
  });
}
const _ausGeraet = new Set();
const _ausGeraetHoerer = new Set();
function ausGeraetSagen() { const l = [..._ausGeraet]; for (const f of [..._ausGeraetHoerer]) { try { f(l); } catch (e) { console.warn("[planung] ausGeraet", e); } } }
import { lesungGefallenMerken } from "../../lib/lesungGefallen.js";   // LENTEUR T2 (m-2) : une semaine servie par la copie de l'appareil compte comme lecture tombée
function planAusGeraetMelden(tag) { lesungGefallenMerken(); if (_ausGeraet.has(tag)) return; _ausGeraet.add(tag); ausGeraetSagen(); }
function planAusGeraetVorbei(tag) { if (!_ausGeraet.delete(tag)) return; ausGeraetSagen(); }
/** Les semaines que CET écran montre depuis la copie de l'appareil. */
export function planAusGeraet() { return [..._ausGeraet]; }
export function aufPlanAusGeraet(f) { if (typeof f !== "function") return () => {}; _ausGeraetHoerer.add(f); return () => { _ausGeraetHoerer.delete(f); }; }
/** Pour les bancs. */
export function _planAusGeraetLeeren() { _ausGeraet.clear(); }

export const PLAN_REJEU_OFFEN_KEY = "v2:planung:rejeu_offen";
/** Les motifs du rejeu retenu, dits en clair. Les refus des tables gardent
 *  leur phrase (`PLAN_TABELLEN_REFUS`). */
export const PLAN_REJEU_TEXT = Object.freeze({
  netz: "Kein Netz — die Woche ist auf diesem Gerät gespeichert und wird in den Plan übertragen, sobald Netz da ist.",
  kv_aermer: "Die nachgesendete Woche hat weniger Kästen als der Plan auf dem Server. Sie wurde nicht übernommen, damit nichts gelöscht wird. Bitte die Woche öffnen und prüfen.",
  ueberholt: "Die Woche wurde inzwischen neu gespeichert. Die nachgesendete Fassung wird nicht mehr übertragen — bitte die Woche öffnen und prüfen.",
  recht: "Keine Berechtigung, den Wochenplan zu schreiben. Die Woche wurde nicht übernommen.",
  unbekannt: "Die Woche konnte nicht in den Plan übertragen werden.",
});
function rejeuGrund(e) {
  const code = String((e && e.code) || "");
  if (code.startsWith("funkloch_")) return { grund: code, text: String(e.message), erneut: false }; if (code === "kv_aermer") return { grund: "kv_aermer", text: PLAN_REJEU_TEXT.kv_aermer, erneut: false };  if (istNichtPlanbar(e)) return { grund: "nicht_planbar", text: PLAN_TABELLEN_REFUS.nicht_planbar, erneut: false };   // Plansperre (20261111429900) : rejouer la même semaine se refuserait encore — dit, jamais « Erneut versuchen »
  if (istNetzAusfall(e)) return { grund: "netz", text: PLAN_REJEU_TEXT.netz, erneut: true };
  if (code === "ueberholt") return { grund: "ueberholt", text: PLAN_REJEU_TEXT.ueberholt, erneut: false }; if (code === "monat_geschlossen") return { grund: code, text: String((e && e.message) || PLAN_TABELLEN_REFUS.monat_geschlossen), erneut: false };   // T14 : un mois clos ne se rejoue pas
  if (istRechtRefus(e)) return { grund: "recht", text: PLAN_REJEU_TEXT.recht, erneut: false };
  if (PLAN_TABELLEN_REFUS[code]) return { grund: code, text: PLAN_TABELLEN_REFUS[code], erneut: true };
  return { grund: "unbekannt", text: PLAN_REJEU_TEXT.unbekannt, erneut: true };
}
function rejeuOffenLesen() {
  try { const o = JSON.parse(localStorage.getItem(PLAN_REJEU_OFFEN_KEY) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { return {}; }
}
const _rejeuOffenHoerer = new Set();
function rejeuOffenSchreiben(o) {
  try { localStorage.setItem(PLAN_REJEU_OFFEN_KEY, JSON.stringify(o)); } catch { /* pas de disque : la liste de l'écran reste */ }
  _rejeuOffenSpeicher = o;
  const l = planRejeuOffen();
  for (const f of [..._rejeuOffenHoerer]) { try { f(l); } catch (e) { console.warn("[planung] rejeuOffen", e); } }
}
let _rejeuOffenSpeicher = null;   // si le disque refuse, la liste vit au moins dans cette page
function rejeuOffenAktuell() { const o = rejeuOffenLesen(); return Object.keys(o).length || !_rejeuOffenSpeicher ? o : _rejeuOffenSpeicher; }
// K1-OFFLINE (ROT 6525285606) · R24/A10⑧ « RIEN NE PART SOUS LE MAUVAIS
// COMPTE », comme la file (storage.js, `kontoJetzt`) : chaque semaine retenue
// porte le compte connecté à l'instant où elle a été retenue (même source,
// `kontoAktuell`). Seules celles du compte connecté sont montrées et
// renvoyées ; celles d'un autre compte (ou de quelqu'un, quand personne
// n'est connecté) restent sur l'appareil, ni envoyées ni jetées, et
// reviennent quand ce compte revient. Sans compte connu (mode local, page
// d'avant), l'entrée n'est pas marquée et se comporte comme avant.
// Rangement : `<konto>|<tag>` (sans compte : `<tag>`), pour qu'une semaine
// d'un autre compte n'écrase jamais celle-ci, ni l'inverse.
import { kontoAktuell } from "../../lib/storage.js";
function rejeuFach(tag, konto) { return konto ? konto + "|" + tag : tag; }
function rejeuMeins(e) { return !!e && (!e.konto || e.konto === kontoAktuell()); }
/** Les entrées du compte connecté : `[{ fach, tag, e }]`. */
function rejeuMeine() {
  const o = rejeuOffenAktuell();
  return Object.keys(o).filter((f) => rejeuMeins(o[f])).map((f) => ({ fach: f, tag: o[f].tag || f, e: o[f] }));
}
function rejeuOffenMerken(tag, json, e) {
  const g = rejeuGrund(e);
  const konto = kontoAktuell();
  const n = { ...rejeuOffenAktuell() };
  if (konto && n[tag] && !n[tag].konto) delete n[tag];   // l'entrée sans marque de cette semaine devient celle de ce compte
  n[rejeuFach(tag, konto)] = { tag, konto: konto || null, json, grund: g.grund, text: g.text, erneut: g.erneut, am: new Date().toISOString() };
  rejeuOffenSchreiben(n);
}
function rejeuOffenErledigt(tag) {
  const o = rejeuOffenAktuell();
  const weg = rejeuMeine().filter((x) => x.tag === tag && (x.e.grund !== KONFLIKT_OHNE_WAHL || (arguments[1] && x.e.seite !== KONFLIKT_SEITE))).map((x) => x.fach);   // jamais l'entrée d'un autre compte
  if (!weg.length) return;
  const n = { ...o }; for (const f of weg) delete n[f]; rejeuOffenSchreiben(n);
}
/** Les semaines rejouées que les tables n'ont PAS prises, du compte connecté : `{ tag, grund, text, erneut, am }`. */
export function planRejeuOffen() {
  return rejeuJeWoche(rejeuMeine().filter(({ e }) => e.seite !== KONFLIKT_SEITE).map(({ tag, e }) => ({ tag, grund: e.grund, text: e.text, erneut: e.erneut !== false, am: e.am || null })));
}
export function aufPlanRejeuOffen(f) { if (typeof f !== "function") return () => {}; _rejeuOffenHoerer.add(f); return () => { _rejeuOffenHoerer.delete(f); }; }
/** « Erneut versuchen » : chaque semaine retenue repart par le même chemin.
 *  `nurNetz` : seulement celles qu'une coupure a retenues (retour du réseau).
 *  Rend le nombre de semaines passées. */
export async function planRejeuErneut({ nurNetz = false } = {}) {
  let durch = 0;
  for (const { fach, tag } of rejeuMeine()) {
    const e = rejeuOffenAktuell()[fach];   // relu à chaque tour : une attente plus haut a pu changer le compte connecté
    if (!rejeuMeins(e) || e.erneut === false || (nurNetz && e.grund !== "netz")) continue;
    // La semaine retenue ne repart que si la copie KV la porte encore : une
    // écriture plus récente (d'ici ou d'ailleurs) ne se fait pas écraser par
    // une fassung périmée — elle est dite « überholt » (Befund 5).
    let jetzt = null, meine = null, frisch = false; /* eslint-disable-line no-useless-assignment -- fermé en cas d'échec, voulu */   // H2 · planung.js:1520 — FERMÉ EN CAS D'ÉCHEC : sans lecture fraîche du serveur, rien ne part
    try { meine = JSON.parse(e.json); jetzt = await sGet("plan:week:" + tag, null); frisch = frischGelesen("plan:week:" + tag); } catch { frisch = false; /* lecture ratée ou entrée illisible : l'entrée reste telle quelle, gardée, et se retente au prochain retour du réseau */ }
    if (!frisch || !meine) continue; if (!jetzt || !gleichwertig(ohneStand(unpackWeek(jetzt)), ohneStand(unpackWeek(meine)))) { rejeuOffenMerken(tag, e.json, { code: "ueberholt" }); continue; }   // copie de l'appareil (miroir) ≠ preuve ; KV sans semaine = « überholt », gardée, visible
    if (!rejeuMeins(e)) continue;   // le compte a changé pendant la lecture : rien ne part sous le mauvais compte
    if (await rejeuInDieTabellen("plan:week:" + tag, e.json)) durch++;
  }
  return durch;
}
/** « Verstanden » : la personne a lu le motif ; l'entrée quitte la liste
 *  (la semaine reste dans la copie KV, rien n'est effacé ailleurs). */
export function planRejeuVerstanden(tag) { rejeuOffenErledigt(tag, true); }
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("online", () => { planRejeuErneut({ nurNetz: true }).catch((e) => console.warn("[planung] rejeu erneut", e)); });
}

// ============================================================
//  UMZUG D9 (31.10.2026) — plan:week:* SANS BLOB DE LA SEMAINE.
//  Interrupteur `read_from["schreib_zeile.plan_week"] = "ein"` (KERN,
//  backendFlag.schreibZeile), STANDARD AUS. Allumé (et seulement en
//  `tables`) : `tabellenSchreiben` appelle `plan_woche_schreiben_zeile`
//  (migration 20261031540300), qui écrit les Kästen comme avant (CAS par
//  Kasten, `kasten_geaendert`) PUIS la copie `plan:week:<tag>` = la semaine du
//  serveur, dans la même transaction, sous le verrou de la semaine. Le
//  navigateur ne réécrit plus la semaine entière (`kvKopie`) : deux planeurs
//  sur deux Kästen ne se croisent plus sur la copie. Réponse `kv: "client"`
//  (interrupteur coupé au serveur) ou `kv: "fehler"` : `kvKopie` comme
//  aujourd'hui. Porte absente (PGRST202) : `plan_woche_schreiben`, comme
//  aujourd'hui. KASTEN-01 : inchangé (la copie EST la semaine du serveur).
//  Ajouté EN FIN DE FICHIER : les lignes du haut sont citées par numéro.
// ============================================================
import { schreibZeile as _d9SchreibZeile, modusFuer as _d9Modus, konfigZuletzt as _t37Karte, schalterAn as _schalterAn } from "../backendFlag.js";   // T37 : la carte read_from déjà lue, sans lecture ni attente (l.847)
import { schreibAbsichtMerken as _d9Absicht, versionVergessen as _d9VersionVergessen } from "../../lib/storage.js";
const _d9KvServer = new Set();
let _d9TuerFehlt = false;
function _d9An(tag) { try { return !_d9TuerFehlt && _d9Modus("planung") === "tables" && _d9SchreibZeile("plan_week") && !_d9TeilGelesen("plan:week:" + tag); } catch { return false; } }   // R12 B2 : NUR in `tables` — en `dual` le KV fait foi, le serveur ne doit pas l'écraser avec les tables
// Eigen-Schlüssel (plan:week:* steht in kvEigen EIGEN_SCHLUESSEL) : en part gelesen → nie die Tür (Wache wie D5).
function _d9TeilGelesen(key) { try { const st = typeof window !== "undefined" && window.storage; return !!(st && typeof st.alsTeilGelesen === "function" && st.alsTeilGelesen(key)); } catch { return false; } }
async function _d9PlanRpc(supabase, args) { const _k0311 = _k0311OhneAenderung(args); if (_k0311) return _k0311;   // KOLLISION 0311 : rien de changé depuis la lecture → aucun appel (fin du fichier)
  if (!_d9An(args && args.p_tag)) return supabase.rpc("plan_woche_schreiben", args);
  const r = await supabase.rpc("plan_woche_schreiben_zeile", args);
  if (r && r.error && (r.error.code === "PGRST202" || r.error.code === "42883" || r.status === 404)) { _d9TuerFehlt = true; return supabase.rpc("plan_woche_schreiben", args); }
  return r;
}
function kvVomServerMerken(tag, data) {
  if (data && data.ok === true && data.kv === "server") {
    _d9KvServer.add(tag); _kvOffen.delete(tag); _elServerMerken(tag, data);   // P122 v2 : la copie que le serveur vient de poser EST la semaine des tables (fin du fichier)
    try { _d9Absicht("plan:week:" + tag); _d9VersionVergessen("plan:week:" + tag); } catch { /* témoin : la relecture suivante prend la version du serveur */ }
  } else if (data && data.ok === true && data.kv === K0311_UNVERAENDERT) _d9KvServer.add(tag); else _d9KvServer.delete(tag);   // KOLLISION 0311 : rien n'est parti, la copie KV n'a rien à suivre
}
function kvVomServerNehmen(tag) { return _d9KvServer.delete(tag); }
/** Banc : la porte comme au premier appel. */
export function _d9PlanFuerBank() { _d9TuerFehlt = false; _d9KvServer.clear(); }
// ============================================================
//  FRISCHE WOCHE (31.10.2026, Hotfix auf r363.5) — L'EMPREINTE D'UN KASTEN
//  NON TOUCHÉ.
//  Le serveur juge Kasten par Kasten sur md5 de la forme ENVOYÉE
//  (`plan_kasten_hash`) et la compare à l'empreinte LUE (`_gelesen`). Une
//  semaine bâtie en mémoire hors de `leererTag` (champ absent → `null` au
//  paquet) était stockée avec `null` ; relue, `unpackWeek` rend `""`, et le
//  Kasten que personne n'avait touché repartait avec une AUTRE empreinte :
//  « changé par moi », réécrit par le premier planeur, et le second recevait
//  `kasten_geaendert` pour des Kästen qu'aucun des deux n'avait touchés.
//
//  ① On envoie la forme CANONIQUE (pack∘unpack∘pack, idempotente) : celle que
//    la relecture rend. Une semaine neuve est donc stockée sous la forme que
//    chaque lecteur renverra.
//  ② Une semaine DÉJÀ stockée sous l'ancienne forme (avec `null`) : on garde
//    les Kästen rendus par le serveur à la lecture (`_gelesenRoh`, même
//    moment que `_gelesen`). Un Kasten dont la forme canonique n'a pas changé
//    part TEL QUE LE SERVEUR L'A RENDU — son empreinte reste celle du serveur,
//    dès la PREMIÈRE écriture, et rien n'y est réécrit.
//  ③ `funktion` (et `zweitfunktion`) passent INCHANGÉES : `unpackWeek` les
//    normalise au catalogue (`normFunktion`), et un texte hors catalogue
//    (import, semis) deviendrait `""` — une modification de données que
//    personne n'a demandée. La forme canonique reprend le texte d'origine.
//  Aucun code serveur, aucune migration ; les empreintes stockées restent
//  valables.
// ============================================================
const _gelesenRoh = new Map();   // tag -> Kästen tels que rendus par le serveur à la dernière lecture/écriture
function _rohMerken(tag, data) {
  const bl = data && data.woche && Array.isArray(data.woche.blocks) ? data.woche.blocks : null;
  if (bl && data.gelesen) _gelesenRoh.set(tag, bl); else _gelesenRoh.delete(tag); if (bl && data.gelesen) _k0311Woche.set(tag, data.woche); else _k0311Woche.delete(tag);   // KOLLISION 0311 (fin du fichier)
}
function _kanonisch(paket) { return packWeek(unpackWeek(paket)); }
/** ③ — reprend `funktion` (index 0) et `zweitfunktion` (index 6) du paquet
 *  d'origine quand c'est un texte non vide. */
function _funktionDurchreichen(kan, orig) {
  (kan.blocks || []).forEach((b, bi) => {
    const ob = orig.blocks && orig.blocks[bi];
    if (!ob || !Array.isArray(ob.p)) return;
    (b.p || []).forEach((zeile, pi) => (zeile || []).forEach((x, d) => {
      const o = ob.p[pi] && ob.p[pi][d];
      if (!Array.isArray(o) || !Array.isArray(x)) return;
      if (typeof o[0] === "string" && o[0] !== "") x[0] = o[0];
      if (typeof o[6] === "string" && o[6] !== "") { while (x.length < 6) x.push(""); x[6] = o[6]; }
    }));
  });
  return kan;
}
export function kanonischPacken(tag, week) {
  const orig = packWeek(week);
  const kan = _kanonisch(orig);
  const roh = _gelesen.get(tag) ? _gelesenRoh.get(tag) : null;
  const rohKan = roh ? _kanonisch({ tag: kan.tag, monday: kan.monday, blocks: roh }) : null;
  const unberuehrt = new Set();
  if (roh) {
    // ② — la comparaison se fait en forme canonique PURE (sans ③) : ce que
    // l'écran voit. Égale → le Kasten n'a pas été touché. Position par
    // position, comme le juge le serveur : un Kasten AJOUTÉ (P2) ne fait pas
    // repartir les autres sous une autre empreinte.
    kan.blocks.forEach((b, bi) => { if (bi < roh.length && JSON.stringify(b) === JSON.stringify(rohKan.blocks[bi])) unberuehrt.add(bi); });
  }
  _funktionDurchreichen(kan, orig);
  if (roh) _funktionVomServer(kan, orig, roh, rohKan, unberuehrt);
  unberuehrt.forEach((bi) => { kan.blocks[bi] = roh[bi]; });
  return kan;
}
/** ③ bis (P1) — un Kasten TOUCHÉ : l'écran a reçu `""` pour un texte hors
 *  catalogue (`unpackWeek` → `normFunktion`). Si la cellule de l'écran vaut
 *  encore ce que le serveur rend une fois normalisé (même personne, même
 *  Kasten), le planeur n'a PAS changé la fonction : le texte du serveur
 *  repart tel quel. S'il l'a changée, la sienne gagne. */
function _funktionVomServer(kan, orig, roh, rohKan, unberuehrt) {
  kan.blocks.forEach((b, bi) => {
    if (unberuehrt.has(bi) || bi >= roh.length) return;
    const ob = orig.blocks[bi], rb = roh[bi], rk = rohKan.blocks[bi];
    if (!ob || !rb || !rk || !Array.isArray(rb.p) || JSON.stringify(b.t) !== JSON.stringify(rk.t)) return;
    (b.p || []).forEach((zeile, pi) => (zeile || []).forEach((x, d) => {
      const o = ob.p && ob.p[pi] && ob.p[pi][d], r = rb.p[pi] && rb.p[pi][d], k = rk.p && rk.p[pi] && rk.p[pi][d];
      if (!Array.isArray(x) || !Array.isArray(o) || !Array.isArray(r) || !Array.isArray(k)) return;
      if ((o[1] || "") !== (k[1] || "")) return;   // une autre personne à cette place : on ne devine pas
      if (typeof r[0] === "string" && r[0] !== "" && (o[0] || "") === (k[0] || "")) x[0] = r[0];
      if (typeof r[6] === "string" && r[6] !== "" && (o[6] || "") === (k[6] || "")) { while (x.length < 6) x.push(""); x[6] = r[6]; }
    }));
  });
}
/** Banc : oublie les Kästen rendus. */
export function _frischeWocheFuerBank() { _gelesenRoh.clear(); }

// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201) — DOMÄNE praesenz
//  (plan:praesenz:<tag>) AM KERN (K1-UMZUG-U1, lib/schreibZeile.js,
//  #43 6542012254). Migration 20261031163330.
//  Schalter AUS (Standard) : `praesenzSchreiben` = sSet(neu), der heutige Weg
//  byte-gleich. Schalter EIN (read_from["schreib_zeile.praesenz"] = "ein") :
//    ① die EIGENE Zeile (Sitzung `sz`) — nur sie wird geschrieben, CAS je
//       Zeile : eine fremde Sitzung, die sich gleichzeitig erneuert, stört nie ;
//    ② danach das Aufräumen der abgelaufenen FREMDEN Sitzungen, TOLERANT :
//       hat sich eine inzwischen erneuert (Kollision ihrer Zeile), bleibt sie
//       stehen — nichts wird überschrieben, die Geste scheitert nicht daran.
//  Ajouté EN FIN DE FICHIER (planung.js est cité par numéro de ligne).
// ============================================================
import { zeileSchreibenAn } from "../../lib/schreibZeile.js";
import { u3ZeilenAnmelden } from "../../lib/umzugU3Zeilen.js";
try { u3ZeilenAnmelden({ domaene: "praesenz", re: /^plan:praesenz:.+$/, teile: [{ teil: "", pfad: null, form: "objekt" }], fluechtig: true }); }   // Befund 2 : die Pastille ist flüchtig, nie in der Warteschlange
catch (e) { console.warn("[umzug-u3] praesenz nicht an der Zeilen-Tür angemeldet — der heutige Weg gilt", e); }   // Bänke mit gestelltem storage.js : ohne Tür = heutiger Weg
async function praesenzSchreiben(tag, alt, neu, sz) {
  const an = (() => { try { return zeileSchreibenAn("praesenz"); } catch { return false; } })();
  if (!an) return sSet(praesenzKey(tag), neu);
  // FEHLER 100 (KERN v2h, v2c⑤) : die Tür erkennt die Basis nur an GELESENEN Knoten. Eine Kopie { ...alt }, deren einzige geänderte Zeile neu ist, trägt keinen → ganzer Wert. Darum die eigene Zeile IN die Lesung `alt` (sGet gibt je Aufruf eine eigene Kopie ; nach sSet nie mehr verändert).
  const eigen = alt && typeof alt === "object" && !Array.isArray(alt) ? alt : {};
  if (neu && Object.prototype.hasOwnProperty.call(neu, sz)) eigen[sz] = neu[sz]; else delete eigen[sz];
  await sSet(praesenzKey(tag), eigen);   // ① die eigene Zeile : muss durchgehen (Fehler wie heute an den Aufrufer)
  const weg = Object.keys(eigen).filter((k) => k !== sz && !(neu && Object.prototype.hasOwnProperty.call(neu, k)));
  if (!weg.length) return;
  const rest = { ...eigen };
  for (const k of weg) delete rest[k];
  try { await sSet(praesenzKey(tag), rest); }   // ② aufräumen, tolerant
  catch (e) { if (!e || !e.kollision) console.warn("[planung] Präsenz : Aufräumen abgelaufener Sitzungen verschoben", e); }
}

// ============================================================
//  KOLLISION 03.11.2026 — LE DIFF AVANT L'ENVOI.
//  Audit prod du 01.11. (journal event_log, lecture seule) : 322 écritures
//  des tables, chacune d'UN Kasten — le serveur ne réécrit pas les Kästen
//  non touchés (c44f0203c). Il reste l'appel lui-même : une sauvegarde dont
//  la semaine canonique (kanonischPacken) est EXACTEMENT celle que le serveur
//  a rendue à la dernière lecture/écriture de cette page ne part plus. Pas
//  d'appel, pas de verrou de la semaine, pas de kopf réécrit par-dessus celui
//  d'un collègue, aucune copie KV (rien n'a changé). La réponse est celle du
//  serveur à la dernière lecture : `ok`, `geschrieben: []`.
//  Conditions : une lecture des tables existe pour ce tag (`_gelesen` et la
//  semaine rendue), la sauvegarde porte ces empreintes, et la copie KV n'est
//  pas en retard (`_kvOffen`). Comparaison sans ordre des clés (jsonb trie
//  les siennes). Le serveur garde sa propre garde (w1h, cpu_2210, 120600).
//  Banc : src/__tests__/kollision-0311/plan-diff-vor-dem-senden.test.js
// ============================================================
const K0311_UNVERAENDERT = "unveraendert";
const _k0311Woche = new Map();   // tag -> semaine telle que rendue par le serveur (même moment que _gelesenRoh)
function _k0311Stabil(x) {
  if (Array.isArray(x)) return "[" + x.map(_k0311Stabil).join(",") + "]";
  if (x && typeof x === "object") return "{" + Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + _k0311Stabil(x[k])).join(",") + "}";
  return JSON.stringify(x === undefined ? null : x);
}
function _k0311OhneAenderung(args) {
  try {
    const tag = args && args.p_tag;
    const gel = tag ? _gelesen.get(tag) : null;
    const server = tag ? _k0311Woche.get(tag) : null;
    if (!gel || !server || !args.p_gelesen || _kvOffen.has(tag)) return null;
    if (_k0311Stabil(args.p_woche) !== _k0311Stabil(server)) return null;
    return { data: { ok: true, geschrieben: [], woche: server, gelesen: gel, kv: K0311_UNVERAENDERT }, error: null };
  } catch { return null; }
}
/** Banc : oublie les semaines rendues. */
export function _k0311FuerBank() { _k0311Woche.clear(); }
import { nachLadefenster } from "../../lib/sentinelle.js";   // AUD-D19-G1-004 — import en bas : les lignes du haut sont citées par numéro

// ============================================================
//  AUDIT 04.11.2026 · AUD-D11-410 / AUD-D06-G2-005 (Lot A2 perf) — LA LECTURE
//  DE FOND D'UNE SEMAINE SE PARTAGE PENDANT QU'ELLE EST EN VOL.
//  Mesure (g2/g3b, staging) : plan_woche_lesen ×3 à l'ouverture des Anträge,
//  ×13 sur cinq cycles Kraftstoff — des lecteurs de fond (`{ basis: false }` :
//  Kraftstoff, porte des Schichten, cascades) demandaient la MÊME semaine au
//  même moment, chacun avec sa RPC et sa copie KV. Ils partagent désormais la
//  lecture EN COURS (jamais un résultat terminé), chacun recevant SA copie
//  (prise à l'arrivée, avant que quiconque ne la touche). Une écriture locale
//  de la semaine (planGeschriebenMelden, ou une écriture plan:week:*) ouvre une
//  nouvelle génération : une lecture partie AVANT n'est jamais rendue à un
//  appelant venu APRÈS. `basis: true` (l'écran qui adopte la semaine) : inchangé.
//  En fin de fichier : planung.js est cité par numéro de ligne.
//  Banc : src/__tests__/audit-a2perf/aud-d11-410-plan-lecture-en-vol.test.js
// ============================================================
const _a2ImFlug = new Map();
let _a2Generation = 0;
planGeschriebenAbonnieren(() => { _a2Generation += 1; });
try { aufSchreiben((k) => { if (String(k || "").startsWith("plan:week:")) _a2Generation += 1; }); } catch { /* bancs avec storage.js doublé : la génération suit les écritures du plan seules */ }
const _a2Klon = (w) => (w && typeof w === "object" ? structuredClone(w) : w);
const _a2ReadWeek = planungRepository.readWeek;
planungRepository.readWeek = function readWeek(tag, optionen) {
  if (!optionen || optionen.basis !== false || !tag) return _a2ReadWeek.call(this, tag, optionen);
  const k = String(tag) + "|" + _a2Generation;
  let lauf = _a2ImFlug.get(k);
  if (!lauf) {
    const roh = _a2ReadWeek.call(this, tag, optionen);
    lauf = Promise.resolve(roh).then(_a2Klon);   // la copie de référence, prise à l'arrivée
    _a2ImFlug.set(k, lauf);
    const weg = () => { if (_a2ImFlug.get(k) === lauf) _a2ImFlug.delete(k); };
    lauf.then(weg, weg);
  }
  return lauf.then(_a2Klon);   // chaque appelant SA copie
};
/** Banc : oublie les lectures en vol. */
export function _a2PlanImFlugFuerBank() { _a2ImFlug.clear(); }

// ============================================================
//  H2 (06.11.2026) · planung.js:1377 — LE REJEU ÉCRIT AVEC LES EMPREINTES DE
//  LA MISE EN FILE. `rejeuInDieTabellen` relisait les tables puis écrivait la
//  semaine retenue avec les empreintes FRAÎCHES (`_gelesen` rafraîchi par
//  `tabellenLesen`) : le CAS par Kasten du serveur ne voyait plus rien de ce
//  que d'autres avaient changé depuis le dépôt. Désormais, au moment où une
//  semaine entre dans la file (`vormerkenWeek`, `kv.writeWeek`), les
//  empreintes connues à cet instant sont notées sur l'appareil avec une
//  empreinte du contenu déposé. Le rejeu les envoie telles quelles ; s'il n'y
//  en a pas pour CE contenu (dépôt d'avant, autre écrivain, fusion), il envoie
//  `null` : le serveur refuse (`erst_lesen`) et la semaine est GARÉE
//  (`planRejeuOffen`), jamais écrite sur une base devinée, jamais jetée.
//  En fin de fichier : planung.js est cité par numéro de ligne.
//  Banc : src/__tests__/h2/h2-planung-1377-rejeu-empreintes.test.js
// ============================================================
export const PLAN_REJEU_BASIS_KEY = "v2:planung:rejeu_basis";
function _h2Hash(text) { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return text.length + ":" + h.toString(16); }
function _h2Inhalt(packed) { try { return _h2Hash(_k0311Stabil(typeof packed === "string" ? JSON.parse(packed) : packed)); } catch { return null; } }
function _h2BasisLesen() { try { const o = JSON.parse(localStorage.getItem(PLAN_REJEU_BASIS_KEY) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { return {}; } }
let _h2BasisSpeicher = {};   // si le disque refuse, la note vit au moins dans cette page
function _h2BasisMerken(tag, packed) {
  try {
    if (!tag) return;
    const inhalt = _h2Inhalt(packed);
    const o = { ..._h2BasisSpeicher, ..._h2BasisLesen() };
    if (!inhalt) delete o[tag];   // contenu illisible : rien à noter, le rejeu enverra `null`
    else if (!_gelesen.get(tag) && !_h2Beantwortet.has(tag)) o[tag] = { inhalt, gelesen: null, ohneLesung: true, am: new Date().toISOString() };   // K1-OFFLINE G35/G36 : déposée sans qu'AUCUNE lecture ait abouti (démarrage à froid hors ligne) — le rejeu fait comme ca85 ; lue mais vide ou refusée : rien à noter, le rejeu enverra `null` (tour 2)
    else if (!_gelesen.get(tag)) delete o[tag];
    else o[tag] = { inhalt, gelesen: _gelesen.get(tag), am: new Date().toISOString() };
    const tags = Object.keys(o); if (tags.length > 60) { tags.sort((x, y) => String(o[x].am).localeCompare(String(o[y].am))); for (const t of tags.slice(0, tags.length - 60)) delete o[t]; }
    _h2BasisSpeicher = o;
    try { localStorage.setItem(PLAN_REJEU_BASIS_KEY, JSON.stringify(o)); } catch { /* disque plein : la note reste en mémoire */ }
  } catch { /* une note ratée : le rejeu enverra `null`, donc refus et semaine garée */ }
}
/** Les empreintes notées quand CE contenu est entré dans la file, sinon `null` ; `undefined` si CE contenu a été déposé sans aucune lecture (le rejeu relit, comme ca85). */
function _h2RejeuBasis(tag, roh) {
  try {
    const n = { ..._h2BasisSpeicher, ..._h2BasisLesen() }[tag];
    const inhalt = _h2Inhalt(roh);
    if (n && inhalt && n.inhalt === inhalt && n.ohneLesung) return undefined;
    return n && inhalt && n.inhalt === inhalt && n.gelesen ? n.gelesen : null;
  } catch { return null; }
}
/** Banc : oublie les notes. */
export function _h2RejeuBasisFuerBank() { _h2BasisSpeicher = {}; }
{
  const _h2KvWrite = kv.writeWeek;
  kv.writeWeek = function writeWeek(tag, week) { _h2BasisMerken(tag, packWeek(week)); return _h2KvWrite.call(this, tag, week); };
  const _h2Vormerken = planungRepository.vormerkenWeek;
  planungRepository.vormerkenWeek = function vormerkenWeek(tag, week) { try { _h2BasisMerken(tag, packWeek(week)); } catch { /* le dépôt passe quand même */ } return _h2Vormerken.call(this, tag, week); };
}
export { listWeeksTables as _listWeeksTablesBanc };   // 09.11 APRÈS-A : le banc fetch espion (demo-harnisch-netz) — export en bas : les lignes du haut sont citées par numéro
import { demoOhneNetz } from "../../lib/demoWeltNetz.js";   // 09.11 APRÈS-A : DEMO / harnais muets aussi (listWeeksTables) — import en bas : les lignes du haut sont citées par numéro
import { sitzungDa } from "../sitzungsPoll.js";   // L-REFUS 11.11 : la garde de session des lignes 130 et 636 — import en bas : les lignes du haut sont citées par numéro
// ============================================================
//  revue 11.11 (F23, revue 06) — `kv.readWeek` rendait `null` pour « la semaine
//  n'existe pas » ET pour « la lecture est tombée » (sGet rend son repli hors
//  ligne sans miroir). L'appelant prenait une panne pour une semaine vide.
//  Désormais : absente → null ; tombée (lib/leseFehler.js la note à l'instant
//  de la chute) → `readWeek` LÈVE une erreur marquée `planLesungGefallen`, lue comme une
//  coupure par `istNetzAusfall` quand c'en est une. En 'tables', les tables
//  répondent seules si elles ont la semaine. Défini en bas : lignes citées.
//  Banc : src/data/__tests__/f23-readweek-absente-ou-panne.test.js
// ============================================================
import { leseFehlerFuer } from "../../lib/leseFehler.js";
const _kvPanne = new Map();   // tag -> l'erreur de la DERNIÈRE lecture KV tombée ; une lecture passée l'efface
function kvLesungGefallen(key, tag, seit, gefallen = null) {   // F23/F27 : `gefallen` (sGetStand) fait foi ; leseFehlerFuer ne donne plus que le détail
  let f; try { f = leseFehlerFuer(key); } catch { f = null; }
  if (f && !(f.am >= seit)) f = null;
  if (!gefallen && !f) return null;
  const e = new Error(gefallen === "sitzung"
    ? `Die Woche ${tag} konnte nicht gelesen werden (Sitzung abgelaufen) — bitte neu anmelden.`
    : `Die Woche ${tag} konnte nicht gelesen werden (${(f && f.roh) || "keine Verbindung"}) — bitte erneut versuchen.`);
  e.planLesungGefallen = true; e.gefallen = gefallen || "netz"; e.status = (f && f.status) || (gefallen === "sitzung" ? 401 : 0); e.tag = tag; e.roh = (f && f.roh) || "";
  return e;
}
function kvPanneMerken(tag, fehler) { if (fehler) _kvPanne.set(tag, fehler); else _kvPanne.delete(tag); }
/** L'erreur de la dernière lecture KV de `tag` si elle est tombée, sinon `null`. */
export function kvPanneFuer(tag) { return _kvPanne.get(tag) || null; }
function kvPanneWerfen(tag, gelesen) { const e = gelesen ? null : kvPanneFuer(tag); if (e) throw e; }

// ============================================================
//  D-1 (revue 11.11, A.l-revue-d → A.l-f19) — LE DERNIER SOUFFLE NE DÉPOSE PAS
//  PAR-DESSUS LE DÉPÔT PRÉ-RÉSEAU DE `sSet`.
//  Pendant `writeWeekZusammengefuehrt`, `sSet` dépose dans la file, avant le
//  réseau, la semaine FUSIONNÉE ; à la réponse, `ausstandErledigt(key, json)` ne
//  retire que CE json. Si le dernier souffle redonne la semaine de l'écran (non
//  fusionnée) et la dépose par-dessus, elle ne sort plus jamais de la file et se
//  rejoue au démarrage : la saisie du collègue serait défaite. Donc : même
//  semaine que celle en vol ET dépôt de sSet fait depuis son départ → rien à
//  déposer (rendu `true` : le disque a la saisie, fusionnée). Avant le dépôt
//  (relecture en cours) ou saisie plus neuve → on dépose comme avant.
//  Banc : src/__tests__/l-f19-1111/d1-vormerken-nicht-ueber-den-vorab-depot.test.js
// ============================================================
const _d1ImFlug = new Map();   // tag -> { json, seit } de l'écriture fusionnée en cours
function _d1SchonDeponiert(tag, week) {
  const f = _d1ImFlug.get(tag);
  if (!f || JSON.stringify(packWeek(week)) !== f.json) return false;
  const e = ausstehendeSchreibungen().find((x) => x.key === "plan:week:" + tag);
  return !!e && !e.wartetAufBestaetigung && Number(e.ts) >= f.seit;
}
{
  const _d1Wwz = planungRepository.writeWeekZusammengefuehrt;
  planungRepository.writeWeekZusammengefuehrt = async function writeWeekZusammengefuehrt(tag, week) {
    let f; try { f = { json: JSON.stringify(packWeek(week)), seit: Date.now() }; _d1ImFlug.set(tag, f); } catch { f = null; }
    try { return await _d1Wwz.apply(this, arguments); }
    finally { if (f && _d1ImFlug.get(tag) === f) _d1ImFlug.delete(tag); }
  };
  const _d1Vormerken = planungRepository.vormerkenWeek;
  planungRepository.vormerkenWeek = function vormerkenWeek(tag, week) {
    try { if (_d1SchonDeponiert(tag, week)) return true; } catch { /* file illisible : on dépose comme avant */ }
    return _d1Vormerken.call(this, tag, week);
  };
}

// ============================================================
//  SUITE F23 (revue 11.11, l-f19) — L'INDEX ILLISIBLE N'EST JAMAIS ÉCRASÉ.
//  `kv.listWeeks` rendait `null` pour « aucun index » ET « lecture tombée » ;
//  l'écran bâtissait sa liste sur du vide et `writeIndex([neu])` écrasait le
//  répertoire (60 semaines → 1). Le signal est celui de CETTE lecture
//  (`sGetStand`, storage.js : `gefallen` = netz | sitzung, 401 compris).
//  Panne notée → `writeIndex` relit : toujours illisible → refus (texte
//  allemand) ; relu → l'index du serveur est gardé, les tags neufs à la fin.
//  Banc : src/data/__tests__/f23b-index-panne-nicht-ueberschreiben.test.js
// ============================================================
import { sGetStand, sKopf as _elSKopf, gelesenVersion as _elGelesenVersion } from "../../lib/storage.js";   // P122 v2 (19.11) : fin du fichier
function indexPanne(gefallen) {
  const e = new Error(gefallen === "sitzung"
    ? "Das Wochenverzeichnis konnte nicht gelesen werden (Sitzung abgelaufen) — bitte neu anmelden."
    : "Das Wochenverzeichnis konnte nicht gelesen werden (keine Verbindung) — bitte erneut versuchen.");
  e.planLesungGefallen = true; e.gefallen = gefallen; e.tag = "plan:index";
  return e;
}
async function indexVorDemSchreiben(tags) {
  if (!kvPanneFuer("plan:index")) return tags;
  const { wert, gefallen } = await sGetStand("plan:index", null);
  if (wert == null && gefallen) {
    const e = indexPanne(gefallen); kvPanneMerken("plan:index", e);
    e.message = "Das Wochenverzeichnis konnte nicht gelesen werden — es wird nicht überschrieben. Bitte erneut versuchen.";
    throw e;
  }
  kvPanneMerken("plan:index", null);
  const server = Array.isArray(wert) ? wert : [];
  const neu = Array.isArray(tags) ? tags : [];
  return [...server, ...neu.filter((t) => !server.includes(t))];
}

// ============================================================
//  PR-dispo-c-05 (M2.p-dispo-c, MAJEUR) — `kasten_geaendert` SE REFUSIONNE.
//  Deux Disponenten, même Kasten, champs différents : le serveur refuse le
//  second (compare-and-swap par Kasten) parce que relecture et écriture ne sont
//  pas atomiques. Au lieu de jeter la saisie, on recommence : la base revient
//  (basisZurueck, déjà fait par le corps), le serveur est RELU, la fusion
//  refaite — les champs différents survivent tous les deux ; un vrai conflit
//  (même champ) garde son refus nommé `kasten_geaendert`, comme avant (bancs
//  hotfix/frische-woche, umzug/d9). Borné à 3 essais ; au-delà,
//  l'erreur remonte et sa phrase dit que la saisie n'est PAS enregistrée.
//  Wortlaut l. 5569-5572 (clause 241 ②).
//  Banc : src/__tests__/l-f19-1111/pr-dispo-c-05-kasten-geaendert-refusionieren.test.js
// ============================================================
{
  const _c05Wwz = planungRepository.writeWeekZusammengefuehrt;
  planungRepository.writeWeekZusammengefuehrt = async function writeWeekZusammengefuehrt() {
    for (let versuch = 1; ; versuch++) {
      try { return await _c05Wwz.apply(this, arguments); }
      catch (e) {
        if (!(e && e.code === "kasten_geaendert") || versuch >= 3 || (arguments[2] && arguments[2].ausServer)) throw e;
        // un VRAI conflit (même champ) garde son refus nommé, comme avant : on ne refusionne que des champs différents
        let echt;
        try { const server = await this.readWeek(arguments[0], { basis: false }); const basis = planBasis(arguments[0]);
          echt = !basis || planZusammenfuehren(ohneStand(basis), ohneStand(arguments[1]), ohneStand(server)).konflikte.length > 0; } catch { echt = true; }
        if (echt) throw e;
      }
    }
  };
}

// ============================================================
//  PR-dispo-l-01 (M2.p-dispo-l) — UNE LECTURE DE LA PRÉSENCE PAR BATTEMENT.
//  L'écran appelle praesenzSetzen puis praesenzLesen à la suite (toutes les
//  30 s) : la carte `plan:praesenz:<tag>` partait deux fois. Le battement garde
//  la carte qu'il vient de lire (ou d'écrire) ; praesenzLesen la prend UNE fois,
//  si elle a moins de 2 s ; sinon il relit. Aucun droit, aucune écriture en plus.
//  Banc : src/__tests__/l-f19-1111/pr-dispo-l-01-praesenz-einmal-lesen.test.js
// ============================================================
const _praesenzFrisch = new Map();   // tag -> { roh, am }
function praesenzFrischMerken(tag, roh) { _praesenzFrisch.set(tag, { roh: roh || {}, am: Date.now() }); }
function praesenzFrischNehmen(tag) {
  const f = _praesenzFrisch.get(tag); _praesenzFrisch.delete(tag);
  return f && Date.now() - f.am < 2000 ? f.roh : null;
}

// ============================================================
//  12.11.2026 · M2 — PLANSPERRE CÔTÉ CLIENT, SUITE (relevé M2.chef-serveur-2).
//  Ajouté EN FIN DE FICHIER : les lignes du haut sont citées par numéro.
//  Serveur : 20261111429900 + 20261111429950, interrupteur
//  read_from["plan.sperre_serveur"] = "ein". Fiche du client :
//  docs/schalter/planung-lokaler-flag-nur-ohne-team.md.
//
//  F1 · LE DRAPEAU LOCAL NE PRIME PLUS SUR L'ÉQUIPE — SOUS INTERRUPTEUR.
//  `localStorage["v2:read_from"]` (FLAG_KEY, drapeau de recette) primait en
//  mode équipe (l.98 `planungBackend`, l.159 `planungBackendBereit`) : un
//  poste qui l'a gardé à « kv » ou « dual » écrit la semaine au KV alors que
//  l'équipe est en « tables ». Sous 429950, une semaine absente des tables
//  écrite au KV avec un homme gesperrt est refusée (42501 nicht_planbar).
//  Interrupteur CLIENT read_from["planung:lokaler_flag_nur_ohne_team"] :
//    · "ein" (valeur exacte), en mode équipe, hors DÉMO : le drapeau local
//      est ignoré, la décision d'équipe (app_config read_from.planung, sinon
//      le défaut d'équipe « tables ») décide ;
//    · absent, toute autre valeur, carte jamais lue : AUS = la prod mot pour
//      mot (le drapeau local prime) ;
//    · hors mode équipe et en DÉMO : rien ne change, quelle que soit la valeur.
//  La carte est lue SANS rien lancer (`konfigZuletzt`, la dernière carte que
//  backendFlag a lue) : sous AUS, aucune requête, aucune attente de plus.
//  Le drapeau local n'est pas effacé (sous AUS il garde son effet ; un retour
//  arrière le retrouve).
//
//  F2 · LE REFUS nicht_planbar DE LA VOIE KV EST RECONNU.
//  La 1re correction (l.493, l.1458) reconnaissait le refus des TABLES
//  (`plan_woche_schreiben` → { ok:false, code:"nicht_planbar" }). Le refus de
//  la voie KV (`kv.writeWeek` → `sSet` → app_state, greffe ③ de 429950 sur
//  plan_week_kopie_pruefen) revient en erreur PostgREST : code "42501",
//  message « nicht_planbar: … », hint "plan.sperre_serveur". Il tombait en
//  refus de droit (istRechtRefus) ou montrait le texte brut du serveur.
//  Désormais : la même phrase (PLAN_TABELLEN_REFUS.nicht_planbar), le même
//  code "nicht_planbar", `erneut: false` ; au rejeu, `rejeuGrund` le classe
//  pareil (jamais « Erneut versuchen »). Le statut 403 est gardé : pour la
//  file hors ligne (storage.js `istVerweigert`), il reste un refus ferme,
//  retenu, jamais renvoyé en boucle comme un tunnel.
//  Bancs : src/__tests__/m2-plansperre-client-2-1111/
// ============================================================
import { konfigZuletzt as _lfKarte } from "../backendFlag.js";
export const LOKALER_FLAG_SCHALTER = "planung:lokaler_flag_nur_ohne_team";
/** F1 : `true` seulement en mode équipe, hors DÉMO, et si la carte lue porte
 *  exactement "ein". Ne lance aucune lecture, ne jette jamais. */
export function lokalerFlagNurOhneTeam() {
  try {
    if (DEMO || !istTeamModus()) return false;
    const k = _lfKarte();
    return !!k && typeof k === "object" && k["planung:lokaler_flag_nur_ohne_team"] === "ein";
  } catch { return false; }
}
/** F2 : le refus Plansperre, d'où qu'il vienne (tables : code "nicht_planbar" ;
 *  KV / REST : 42501 ou hint plan.sperre_serveur, message « nicht_planbar » ;
 *  erreur RPC passée par `wurf` : sans code, « …: nicht_planbar: … »). */
export function istNichtPlanbar(e) {
  if (!e || typeof e !== "object") return false;
  const code = String(e.code || "");
  if (code === "nicht_planbar") return true;
  const m = String(e.message || "");
  if (code === "42501" || e.hint === "plan.sperre_serveur") return /\bnicht_planbar\b/.test(m);
  return !code && /(^|:\s*)nicht_planbar:/.test(m);   // le même refus passé par `wurf` (l.478 : « plan_woche_schreiben: nicht_planbar: … », sans code)
}
/** F2 : l'erreur de la voie KV, rendue comme celle des tables. Toute autre erreur repart telle quelle. */
export function nichtPlanbarAusKv(e) {
  if (!istNichtPlanbar(e) || String(e.code || "") === "nicht_planbar") return e;
  const n = new Error(PLAN_TABELLEN_REFUS.nicht_planbar);
  n.code = "nicht_planbar"; n.grund = "nicht_planbar"; n.erneut = false;
  n.status = e.status != null ? e.status : 403; n.hint = e.hint || "plan.sperre_serveur"; n.kaesten = []; n.cause = e;
  if (e.bereitsGemeldet) n.bereitsGemeldet = e.bereitsGemeldet;
  return n;
}
{
  const _psKvWrite = kv.writeWeek;
  kv.writeWeek = async function writeWeek(tag, week) {
    try { return await _psKvWrite.call(this, tag, week); } catch (e) { throw nichtPlanbarAusKv(e); }
  };
}

// ============================================================
//  G13 (12.11.2026, décision M2 14:30Z, piste (a), derrière AUS) — LA GLOBALE
//  DEMO N'ÉCRIT PLUS DANS LES VRAIES TABLES DU PLAN.
//  En mode équipe, sans entrée « planung » lue, planungBackend() vaut
//  TEAM_STANDARD = "tables" : une Globale Demo écrivait donc par
//  plan_woche_schreiben, SANS le préfixe demo: (qui ne vit que dans le KV).
//  AN (`read_from["planung:globale_demo_kv"] = "an"`) : sous istGlobalDemo(),
//  le plan reste au KV, préfixé demo: comme la démo locale (ligne 95).
//  AUS (défaut, carte illisible, autre valeur) : le chemin d'aujourd'hui ; la
//  garde d'activation (demo/global.js, g13PlanungKarte) refuse alors d'allumer
//  la démo tant que le plan lit les tables. docs/schalter/planung-globale-demo-kv.md.
// ============================================================
import { istGlobalDemo as g13IstGlobalDemo } from "../../lib/storage.js";
import { schalterAn as g13SchalterAn } from "../backendFlag.js";
export const G13_DEMO_KV_SCHALTER = "planung:globale_demo_kv";
/** AN et Globale Demo allumée : le plan reste au KV (préfixe demo:). */
export function g13DemoImKv() {
  try { return g13IstGlobalDemo() === true && g13SchalterAn(G13_DEMO_KV_SCHALTER) === true; } catch { return false; }
}
// ============================================================
//  HOTFIX 15.11 · wochenplan-schnell ③ (M6.PERF) — L'INDEX DES SEMAINES LU DEUX FOIS EN MÊME TEMPS.
//  Prod 07:08:00.224 et .363Z : plan:index ×2 et plan_wochen ×2 dans la même salve — plusieurs écrans
//  (Kraftstoff, Wochenplan, Dokumentation…) demandent `listWeeks()` au même instant, chacun sa lecture.
//  Maintenant : tant qu'une lecture est EN VOL, un nouvel appel la partage (chacun reçoit sa copie du
//  tableau). Dès qu'elle est rendue, l'appel suivant relit. Une écriture locale de plan:index ou d'une
//  semaine pendant le vol lâche la lecture partagée : l'appel suivant relit après l'écriture.
// ============================================================
let _hfIndexFlug = null;
function _hfIndexEinFlug(lesen) {
  const kopie = (a) => (Array.isArray(a) ? [...a] : a);
  if (_hfIndexFlug) return _hfIndexFlug.then(kopie);
  const p = Promise.resolve().then(lesen);
  _hfIndexFlug = p;
  const weg = () => { if (_hfIndexFlug === p) _hfIndexFlug = null; };
  p.then(weg, weg);
  return p.then(kopie);
}
try { aufSchreiben((k) => { const s = String(k || ""); if (s === "plan:index" || s.startsWith("plan:week:")) _hfIndexFlug = null; }); } catch { /* bancs avec storage.js doublé : le partage reste borné au vol */ }
export function _hfIndexFlugFuerBank() { _hfIndexFlug = null; } export { _hfIndexEinFlug as _hfIndexEinFlugFuerBank };

// ------------------------------------------------------------
//  P122 (audit-prod-0611 § 3.2, « chaque sauvegarde relit la semaine entière
//  avant d'écrire »). La sauvegarde relit la semaine POUR FUSIONNER : cette
//  relecture est la condition de la fusion (W2, clause 241 ②, n°428) et ne
//  s'enlève pas. Ce qui s'enlève, c'est la SECONDE lecture faite dans la même
//  foulée : la copie KV, jusqu'à 81 Ko, relue à chaque pause de frappe alors
//  que le rapprochement a déjà eu lieu au chargement et que le serveur
//  réécrit cette copie dans la MÊME transaction que l'écriture (§ 3.9).
//  Sous EIN : la sauvegarde lit les tables seules — une requête de moins et
//  jusqu'à 81 Ko de moins par pause de frappe. La base de la fusion reste la
//  semaine relue des tables, inchangée.
//  La lecture ordinaire (chargement, écrans, autres appelants) n'est PAS
//  touchée : seule la sauvegarde passe `{ ohneKv: true }`.
//  JAMAIS sautée si une panne de la copie KV est connue pour ce tag
//  (`_kvOffen`) : là, le rapprochement a encore quelque chose à dire.
//  AUS par défaut, et rien ne change tant qu'elle est éteinte.
// ------------------------------------------------------------
export const PLAN_SCHREIBEN_EINE_LESUNG = "plan:schreiben_eine_lesung";
export function planSchreibenEineLesungAn() { try { return !DEMO && istTeamModus() && _schalterAn(PLAN_SCHREIBEN_EINE_LESUNG) === true; } catch { return false; } }   /* valeur d'allumage « an », comme toute clé read_from (backendFlag.schalterAn) */

// ============================================================
//  P122 v2 (19.11.2026, M6.perf) — plan:schreiben_eine_lesung NE SAUTE PLUS
//  UNE COPIE KV QUE PERSONNE N'A RAPPROCHÉE.
//
//  LE DÉFAUT (relevé M6.perf 7jqd/rsqq, décision M6 msjd) : sous AN, la
//  sauvegarde sautait la copie KV dès que les tables rendaient la semaine. Une
//  écriture partie au KV SEUL (rejeu d'une file hors ligne, poste resté sur un
//  vieux read_from, outil) et pas encore rapprochée n'était donc pas vue : la
//  fusion partait des tables sans elle, et le serveur réécrivait ensuite la
//  copie KV par-dessus — la saisie était perdue. Sous AUS, la relecture de la
//  copie la rapproche (le KV gagne, tabellenAbgleichen) : rien ne se perd.
//
//  LE REMÈDE : la tête de la copie (`sKopf`, quelques octets : sa version) part
//  AVEC la lecture des tables. La valeur (jusqu'à 81 Ko) n'est sautée que si
//  cette version est CELLE que l'on sait égale aux tables :
//   · rendue par le serveur à NOTRE écriture (`kv: "server"`, `kv_version`) :
//     il vient de copier la semaine des tables dans la même transaction ;
//   · ou relue lors d'une lecture ordinaire où tables et copie étaient égales.
//  Toute autre version (quelqu'un a écrit le KV depuis), une tête inconnue
//  (démo, hors ligne, saisie locale en file, lecture tombée) ou une panne KV
//  connue → la copie est relue et rapprochée, exactement comme sous AUS.
//  AUS : rien ne change (aucune tête n'est demandée ; les marques posées ici ne
//  sont lues que sous AN).
// ============================================================
const _elBekannt = new Map();   // tag → { da, v } : la version de la copie KV connue égale aux tables
function _elKopf(tag) { try { return Promise.resolve(_elSKopf("plan:week:" + tag)).catch(() => null); } catch { return Promise.resolve(null); } }
function _elRapprochiert(tag, kopf) {
  if (!kopf || _kvOffen.has(tag)) return false;
  const m = _elBekannt.get(tag);
  if (!m) return false;
  if (kopf.da === false) return m.da === false;
  return m.da === true && kopf.v != null && m.v === kopf.v;
}
function _elServerMerken(tag, data) {
  if (!planSchreibenEineLesungAn()) { _elBekannt.delete(tag); return; }   // AUS : aucune marque, aucun calcul de plus
  const v = data && data.kv_version;
  if (v != null && Number.isFinite(Number(v))) _elBekannt.set(tag, { da: true, v: Number(v) }); else _elBekannt.delete(tag);
}
function _elGleichMerken(tag, ausTabellen, ausKv) {
  try {
    if (!planSchreibenEineLesungAn() || _kvOffen.has(tag)) { _elBekannt.delete(tag); return; }   // AUS : aucune marque, aucune comparaison de plus
    if (!ausKv) { _elBekannt.set(tag, { da: false, v: null }); return; }   // pas de copie : les tables seules répondent, comme AUS
    if (!gleichwertig(ohneStand(ausTabellen), ohneStand(ausKv))) { _elBekannt.delete(tag); return; }
    const g = _elGelesenVersion("plan:week:" + tag);
    if (g && g.da && g.v != null) _elBekannt.set(tag, { da: true, v: Number(g.v) }); else _elBekannt.delete(tag);
  } catch { _elBekannt.delete(tag); }
}
/** Banc : l'état des marques (lecture seule) et leur remise à zéro. */
export function _elBekanntFuerBank(tag) { const m = _elBekannt.get(tag); return m ? { ...m } : null; }
export function _elFuerBank() { _elBekannt.clear(); }

// ============================================================
//  M3 NUIT 22.11 · read_from["planung:schreiben_eine_in_flug_1122"] (AUS) —
//  UNE ÉCRITURE EN VOL PAR SEMAINE ; UNE LECTURE PÉRIMÉE NE REMET PAS DE
//  VIEILLES EMPREINTES.
//
//  LE DÉFAUT (mesuré sur la prod 1b24a72e31, bancs m4/hotfix-1115-plan-doppel
//  et -perf) : `writeWeek` (persistAll, baustelleCascade, laufendeWoche…) part
//  HORS de la file `sSeriell` de `writeWeekZusammengefuehrt` et rejoint
//  `tabellenSchreiben` sans règle. Deux écritures du MÊME poste sur la même
//  semaine volent ensemble avec les MÊMES empreintes (`_gelesen`) : le serveur
//  (CAS par Kasten) prend la 1re et refuse la 2e `kasten_geaendert` — « von
//  jemand anderem geändert … NICHT gespeichert ». Variante : une lecture partie
//  AVANT ma propre écriture revient APRÈS et remet les empreintes d'avant ; la
//  saisie suivante est refusée.
//
//  SOUS AN :
//   ① `_efGeste` : writeWeek, la branche « sans base » et la file `sSeriell` de
//     writeWeekZusammengefuehrt passent par UNE file par semaine (le geste
//     entier : relecture, fusion, écriture). Une écriture directe ne se glisse
//     plus entre la relecture et l'écriture d'une fusion. `sSeriell` n'est pas
//     ré-entrant et rejoue (mitWiederholung) : writeWeek n'y entre PAS, la file
//     ① l'entoure de l'extérieur. Aucun geste n'attend un geste du même tag de
//     l'intérieur (pas d'interblocage).
//   ② `_efFlug` : au point où TOUS les chemins se rejoignent (tabellenSchreiben,
//     aussi le rapprochement de lecture et le rejeu hors ligne), un seul appel
//     au serveur en vol par semaine ; `p_gelesen` est lu au DÉPART, donc les
//     empreintes que l'écriture précédente vient de rendre. `basisRejeu` (rejeu
//     de la file) reste tel quel.
//   ③ `_efGen` : chaque réponse d'écriture qui pose des empreintes avance un
//     compteur par semaine. Une lecture (`tabellenLesen`) dépassée par une telle
//     réponse ne pose RIEN (ni empreintes, ni Kästen bruts) et relit une fois :
//     semaine et empreintes rendues restent du même instant (jamais « semaine
//     d'avant + empreintes neuves », qui écraserait ma saisie). Dépassée une
//     seconde fois : comportement d'aujourd'hui.
//   ④ Rien ne bloque l'écran : une semaine n'attend jamais une autre ; l'attente
//     de l'écriture précédente est bornée (`_efWarteMs`) — au-delà, on part
//     comme aujourd'hui. Un refus de la précédente ne bloque pas la suivante.
//  LA GARDE RESTE : un AUTRE utilisateur qui a écrit entre-temps change les
//  empreintes du serveur ; mon écriture part sur les miennes et reste refusée
//  `kasten_geaendert`.
//  AUS (clé absente, ou toute valeur autre que "an") : `_efGeste`/`_efFlug`
//  appellent tout de suite, `_efLesenStart` rend null, `_efGeschrieben` ne fait
//  rien — octet pour octet le comportement d'aujourd'hui.
//  Fiche : docs/schalter/planung-schreiben-eine-in-flug-1122.md
//  Banc  : src/__tests__/m3-nuit-plan-doppel-1122/plan-doppel-eine-in-flug.test.js
//  Défini ici, en bas : les lignes du haut sont citées par numéro (remplacées une pour une).
// ============================================================
export const PLAN_EINE_IN_FLUG = "planung:schreiben_eine_in_flug_1122";
export function planEineInFlugAn() { try { const k = _t37Karte(); return !DEMO && !!k && k[PLAN_EINE_IN_FLUG] === "an"; } catch { return false; } }   // carte déjà lue (konfigZuletzt), sans ladeKonfig ni écriture localStorage (liens.test)
const _efGesten = new Map();   // tag -> fin du dernier geste d'écriture (jamais rejetée)
const _efFluege = new Map();   // tag -> fin du dernier appel d'écriture au serveur (jamais rejetée)
const _efGen = new Map();      // tag -> nombre de réponses d'écriture qui ont posé des empreintes
let _efWarteMs = 15000;        // borne de l'attente de la précédente (le serveur coupe à 8 s)
function _efWarten(vorher) {
  let t = null;
  const frist = new Promise((r) => { t = setTimeout(r, _efWarteMs); });
  return Promise.race([vorher, frist]).then(() => { clearTimeout(t); });
}
function _efKette(karte, tag, los) {
  if (!planEineInFlugAn()) return los();
  const vorher = karte.get(tag);
  const p = vorher ? _efWarten(vorher).then(los) : (async () => los())();
  const ende = p.then(() => {}, () => {});
  karte.set(tag, ende);
  ende.then(() => { if (karte.get(tag) === ende) karte.delete(tag); });
  return p;
}
function _efGeste(tag, los) { return _efKette(_efGesten, tag, los); }
function _efFlug(tag, los) { return _efKette(_efFluege, tag, los); }
function _efGeschrieben(tag) { if (planEineInFlugAn()) _efGen.set(tag, (_efGen.get(tag) || 0) + 1); }
function _efLesenStart(tag) { return planEineInFlugAn() ? (_efGen.get(tag) || 0) : null; }
function _efUeberholt(tag, g) { return g !== null && g !== undefined && (_efGen.get(tag) || 0) !== g; }
/** Banc : files et compteurs vidés ; `ms` = la borne d'attente. */
export function _efFuerBank(ms) { _efGesten.clear(); _efFluege.clear(); _efGen.clear(); if (ms != null) _efWarteMs = ms; }
// M10-B1 (04.12.2026) — planFondCas.js : les cartes d'empreintes de la page, et celles des lectures de fond mises de côté.
function _fondKarten() { return [_gelesen, _gelesenRoh, _k0311Woche]; }
const _fondBeiseite = new Map();

// ============================================================
//  06.12.2026 · M10-P (mission 21, point 3 ; défaut transmis par B1, audit des
//  circuits du 04.12, GRAND-CHANTIER/B/plan-dispo.md ligne 15) —
//  « WOCHE HINZUFÜGEN » / « KOPIEREN » N'EFFACE PLUS UNE SEMAINE NON LUE DE L'INDEX.
//  App.jsx `persistAll` écrit `writeIndex(d.weeks.map(w => w.tag))` : l'index
//  ENTIER réécrit avec les seules semaines que l'écran tient. Une semaine dont
//  la lecture a échoué au démarrage (`wochenLesen` → null, filtrée) ou pas
//  encore hydratée en sortait au prochain ajout / copie de semaine : les autres
//  navigateurs la retiraient, la sauvegarde (backup.js) l'oubliait.
//  AN, et seulement quand l'appelant le demande (`writeIndex(tags, { vereinigen: true })`,
//  les écritures PARTIELLES de persistAll — `nur` —, App.jsx l.2286, oui de principe M3 06:00Z) :
//  l'index du serveur est relu ; ses semaines que l'écran ne tient pas restent,
//  après celles de l'écran (dans l'ordre d'hier). Index illisible : refus, comme
//  la suite F23. Les écritures ENTIÈRES (import, démo, « alles entfernen »)
//  restent un remplacement : elles ne passent pas `vereinigen`.
//  INTERRUPTEUR : `read_from["planung:index_vereinigen_1206"] = "an"`.
//  AUS (défaut, carte illisible comprise), ou sans `vereinigen` : l'app d'hier.
//  Fiche : docs/schalter/planung-index-vereinigen-1206.md
//  Banc : src/data/__tests__/m10p-index-vereinigen-1206.test.js
// ============================================================
import { schalterAn as _ivSchalterAn } from "../../lib/schalterKarte.js";
export const PLAN_INDEX_VEREINIGEN_SCHALTER = "planung:index_vereinigen_1206";
export function planIndexVereinigenAn() { try { return _ivSchalterAn(PLAN_INDEX_VEREINIGEN_SCHALTER) === true; } catch { return false; } }
{
  const _ivWriteIndex = planungRepository.writeIndex;
  planungRepository.writeIndex = function writeIndex(tags, opts) {
    if (!(opts && opts.vereinigen === true) || !planIndexVereinigenAn()) return _ivWriteIndex.call(this, tags);   // AUS : l'appel d'hier, tel quel (même promesse)
    return _ivVereinigt.call(this, tags);
  };
  async function _ivVereinigt(tags) {
    const { wert, gefallen } = await sGetStand("plan:index", null);
    if (wert == null && gefallen) {
      const e = indexPanne(gefallen); kvPanneMerken("plan:index", e);
      e.message = "Das Wochenverzeichnis konnte nicht gelesen werden — es wird nicht überschrieben. Bitte erneut versuchen.";
      throw e;
    }
    kvPanneMerken("plan:index", null);
    const eigene = Array.isArray(tags) ? tags : [];
    const server = Array.isArray(wert) ? wert : [];
    return _ivWriteIndex.call(this, [...eigene, ...server.filter((t) => !eigene.includes(t))]);
  }
}

// ============================================================
//  18.12.2026 · R7-FIX (b) — fix:wochenplan_gleichzeitig_1218 (AUS par défaut).
//  Mesuré à sec : la frappe déposée au dernier souffle repart au chargement suivant (`rejeuInDieTabellen`) et arrive
//  au serveur — mais l'onglet rouvert garde la semaine lue AVANT ce renvoi : le Kasten montre l'ancien nom, la
//  saisie semble perdue. Sous AN : une semaine renvoyée par la file est RELUE par l'écran (la relecture ciblée
//  d'App, `zustandNeuLesen`, posée par leseFehlerRelesenSetzen), après la fenêtre anti-écho (kuerzlichGeschrieben,
//  1600 ms). Seulement après un renvoi réussi (planGeschriebenMelden suit rejeuInDieTabellen) ; AUS : rien.
// ============================================================
import { wochenplanGleichzeitigAn } from "../../lib/wochenplanGleichzeitig.js"; import { zustandNeuLesen } from "../../lib/leseFehler.js";
const _r7Rejeu = new Set();
aufRejeu((key) => { const k = String(key || ""); if (k.startsWith("plan:week:") && wochenplanGleichzeitigAn()) _r7Rejeu.add(k.slice("plan:week:".length)); });
planGeschriebenAbonnieren((tag) => { if (!_r7Rejeu.delete(tag)) return; setTimeout(() => { zustandNeuLesen(["plan:week:" + tag]).catch(() => {}); }, 1800); });
import { funklochAblegen, ohneSchonAngekommene, funklochLetzterAtem, funklochAlleNachholen, funklochBleibtText, funklochNachholen, funklochStreitText, gehalteneBasis, konfliktOhneWahlText, planFunklochAn, planFunklochAnschliessen } from "../../lib/planFunkloch.js"; import { vormerkungErledigt } from "../../lib/storage.js";
// K11 23.12.2026 · fix:plan_funkloch_1223 (src/lib/planFunkloch.js) : ce que la règle emprunte au dépôt.
const FUNKLOCH_NEIN = new Set(["regel_arbzg", "regel_kontingent", "nicht_planbar", "recht", "monat_geschlossen", "spalten_recht", "kv_aermer", "woche_ohne_montag"]);
/** `wurf` ne garde que la phrase du serveur (ni code ni statut) : le droit et le mois clos se reconnaissent donc aussi au texte. */
function funklochGrund(e) {
  const g = rejeuGrund(e), text = String((e && e.message) || ""); if (/^regel_/.test(String((e && e.code) || ""))) return { grund: e.code, text };   // A1 23.12 : ArbZG et Kontingent, la règle de la maison dit non et le redirait
  if (g.grund !== "unbekannt") return g;
  if (/monat_geschlossen/.test(text)) return { grund: "monat_geschlossen", text: PLAN_TABELLEN_REFUS.monat_geschlossen };
  return /permission denied|row-level security/i.test(text) ? { grund: "recht", text: PLAN_REJEU_TEXT.recht } : g;
}
/** La même saisie, refusée peu avant par le chemin d'hier (clés pas encore lues) : arrivée, « NICHT gespeichert » ne vaut plus. */
function dieselbeSaisie(e, pMeins) {
  if (String(e.grund).startsWith("funkloch_")) return false;
  try { return gleichwertig(ohneStand(unpackWeek(JSON.parse(e.json))), ohneStand(unpackWeek(pMeins))); } catch { return false; }
}
/** Au bandeau (OfflineLeiste, « Verstanden »). Deux saisies de la même semaine : les deux phrases restent. */
function funklochMelden(tag, art, pMeins, text) {
  const da = rejeuMeine().find((x) => x.tag === tag && String(x.e.grund).startsWith("funkloch_") && x.e.grund !== "funkloch_wartet" && x.e.grund !== KONFLIKT_OHNE_WAHL);
  rejeuOffenMerken(tag, JSON.stringify(pMeins), { code: da && art === "wartet" ? da.e.grund : "funkloch_" + art, message: !da ? text : da.e.text.includes(text) ? da.e.text : `${da.e.text} ${text}` });
}
planFunklochAnschliessen({
  basis: planBasis, konto: () => kontoAktuell(), packen: packWeek, erledigt: (tag, w) => { vormerkungErledigt("plan:week:" + tag, packWeek(w)); if (rejeuMeine().some((x) => x.tag === tag && x.e.grund === "funkloch_wartet")) rejeuOffenErledigt(tag); },   // A1 23.12 : partie, « noch nicht gespeichert » s'en va
  konflikte: konflikteOffenHalten,
  ohneBasis: (tag, w) => schreibungVormerken("plan:week:" + tag, packWeek(w)),
  endgueltig: (e) => FUNKLOCH_NEIN.has(funklochGrund(e).grund),
  sagen: (tag, art, pBasis, pMeins, e) => funklochMelden(tag, art, pMeins, funklochBleibtText(art, unpackWeek(pBasis), unpackWeek(pMeins), e ? funklochGrund(e).text : "")),
  async nachholen(tag, pBasis, pMeins) {
    const fenster = planBasis(tag); let streit = [], woche = null;
    // ce qui ne se contredit pas part ; pour le reste la valeur enregistrée reste, et la mienne est DITE au bandeau (jamais tranchée en silence).
    // La base de l'écran reste la sienne : il n'a pas encore vu ce qui part ici, sa prochaine saisie ne doit pas le défaire.
    try { await planungRepository.writeWeekZusammengefuehrt(tag, null, { ausServer: (jetzt) => { if (!jetzt) return null; const g = planZusammenfuehren(unpackWeek(pBasis), ohneSchonAngekommene(unpackWeek(pBasis), unpackWeek(pMeins), ohneStand(jetzt)), ohneStand(jetzt)); streit = g.konflikte; woche = g.ergebnis; return g.ergebnis; } }); }
    finally { if (fenster) basisZurueck(tag, fenster); }
    if (!woche) return null;
    vormerkungErledigt("plan:week:" + tag, pMeins); if (rejeuMeine().some((x) => x.tag === tag && (x.e.grund === "funkloch_wartet" || dieselbeSaisie(x.e, pMeins)))) rejeuOffenErledigt(tag);
    if (streit.length) funklochMelden(tag, "streit", pMeins, funklochStreitText(woche, streit));
    setTimeout(() => { zustandNeuLesen(["plan:week:" + tag]).catch(() => {}); }, 1800); return streit.length ? "strittig" : "gesendet";
  },
});

// ============================================================
//  23.12.2026 · MA-3 — welche Woche zuletzt NICHT gelesen werden konnte (lib/planUngelesen.js).
//  `wochenLesen` gibt für sie `null`, und der Start ließ sie still weg : « Heute frei » für jemanden mit Schicht.
//  Hier wird nur gemerkt ; was `readWeek` und `wochenLesen` zurückgeben oder werfen, bleibt gleich.
// ============================================================
import { planLeerMelden, planVorNeuLesenSetzen, wocheGelesen, wocheUngelesenMelden } from "../../lib/planUngelesen.js"; import { abwesendVergessen } from "../../lib/storage.js";
planVorNeuLesenSetzen(() => abwesendVergessen("plan:"));   // MA-1 24.12
function wochenStandMerken(liste, gefallen, je) { if (liste.length && !gefallen.size) leerMelden(!liste.some((t) => je.get(t))); for (const t of liste) { if (gefallen.has(t)) wocheUngelesenMelden(t); else wocheGelesen(t); } }
// 25.12.2026 · MA-TELEFON (netz:letzter_stand_1225) — die Woche, wie dieses Gerät sie zuletzt vom Server hatte. Vorher half nur die KV-Kopie des
//  Geräts ; fehlte sie, fiel die Woche ganz weg. Wie diese ist sie nie die Basis eines Speicherns (`ohneKv` : das Speichern liest nur den Server).
import { letzterStandAn, nichtsGehoert, NOCHMAL_MS, standHolen, standMerken } from "../../lib/letzterStand1225.js"; import { PLAN_NACHLESEN_MS, planNachleseTakteSetzen } from "../../lib/planUngelesen.js"; import { kopieVom } from "../../lib/storage.js";
planNachleseTakteSetzen(() => (letzterStandAn() ? NOCHMAL_MS : PLAN_NACHLESEN_MS));
const _wocheVom = new Map(), _wocheBehalten = new Map(), WOCHE_NEU_MS = 300000, NIE_ANGELEGT = Symbol("nie angelegt");   // auch « diese Woche gibt es nicht » ist eine Antwort : ohne Netz ist sie leer, nicht ungelesen
function wocheBehalten(tag, w) {
  if (!letzterStandAn() || _ausGeraet.has(tag)) return; _wocheVom.delete(tag);
  const jetzt = Date.now(); if (jetzt - (_wocheBehalten.get(tag) || 0) < WOCHE_NEU_MS) return; _wocheBehalten.set(tag, jetzt);
  setTimeout(() => { try { standMerken("w:" + tag, w ? packWeek(w) : { leer: true }); } catch { /* nicht packbar : keine Kopie */ } }, 1500 + 40 * (_wocheBehalten.size % 60));
}
async function wocheVomGeraet(tag, e) {
  if (!letzterStandAn() || !nichtsGehoert(e)) return null;
  const k = await standHolen("w:" + tag); if (!k) return null; if (k.wert && k.wert.leer === true) return NIE_ANGELEGT;
  const w = unpackWeek(k.wert); _wocheVom.set(tag, k.am); planAusGeraetMelden(tag); return w;
}
/** Seit wann (ms) der Schirm diese Woche aus dem Gerät zeigt ; null : vom Server, oder die Uhrzeit ist unbekannt. */
export const wocheVom = (tag) => (_ausGeraet.has(tag) ? _wocheVom.get(tag) || kopieVom("plan:week:" + tag) : null);
{
  const _lsReadWeek = planungRepository.readWeek;
  planungRepository.readWeek = async function readWeek(tag, optionen, ...rest) {
    try { const w = await _lsReadWeek.call(this, tag, optionen, ...rest); wocheBehalten(tag, w); return w; }
    catch (e) { const o = optionen || {}, w = o.ohneKv ? null : await wocheVomGeraet(tag, e); if (w === NIE_ANGELEGT) return null; if (!w) throw e; if (o.basis !== false) basisMerken(tag, w); return w; }
  };
}
{
  const _puReadWeek = planungRepository.readWeek;
  planungRepository.readWeek = async function readWeek(tag, ...rest) {
    try { const w = await _puReadWeek.call(this, tag, ...rest); wocheGelesen(tag); leerMelden(!w); return w; }
    catch (e) { wocheUngelesenMelden(tag); throw e; }
  };
  const _puListWeeks = planungRepository.listWeeks;   // MA-1 24.12 : kein Index = der Server gibt keine Woche her
  planungRepository.listWeeks = async function listWeeks(...rest) { const l = await _puListWeeks.apply(this, rest); if (!Array.isArray(l) || !l.length) await leerMelden(true); return l; };
}
/** MA-1 24.12 : leer angekommen — gibt es wirklich noch keinen Plan, oder darf dieses Konto ihn nicht lesen ? Beides kommt als 200 ohne Zeile an.
 *  Nur `plan_da()` (20261223561000) sagt es : `false` = kein Plan auf dem Server, dann ist « leer » gelesen. Alles andere (true, Störung,
 *  Funktion noch nicht da) : nicht gelesen. */
let leerFrage = null, leerWahrBis = 0;
async function serverSagtNichtsDa() {
  if (DEMO || !istTeamModus()) return false;
  const supabase = await sb();
  const { data, error } = await planLeseFrist((sig) => planAbbruch(supabase.rpc("plan_da"), sig), "plan_da…");
  return !error && data === false;
}
async function leerMelden(leer) {
  if (!leer) { planLeerMelden(false); return; }
  if (Date.now() < leerWahrBis) { planLeerMelden(false); return; }
  leerFrage = leerFrage || serverSagtNichtsDa().catch(() => false).finally(() => { leerFrage = null; });
  const wahr = await leerFrage; if (wahr) leerWahrBis = Date.now() + 60000;
  planLeerMelden(!wahr);
}

/** A1 23.12 : le serveur a dit non et le redirait (droit, colonne, mois clos, Plansperre). Une panne ou une collision : false. */
const ENDGUELTIG_NEIN = new Set(["regel_arbzg", "regel_kontingent", "nicht_planbar", "recht", "monat_geschlossen", "spalten_recht"]);
export function planAbgelehnt(e) { return ENDGUELTIG_NEIN.has(funklochGrund(e).grund); }

/** A1 23.12 : un conflit sans réponse reste ouvert (panneau « Meine behalten ») ; il est aussi noté sur l'appareil. La page qui montre le panneau
 *  ne le dit pas deux fois ; une page rouverte, elle, n'a plus le panneau : son bandeau nomme la case et les deux valeurs. */
import { KONFLIKT_OHNE_WAHL, KONFLIKT_SEITE, konfliktNochNichtGesagt } from "../../lib/planKonfliktOffen1223.js";
function konfliktHalten(tag, neue = [], woche = null, eigene = []) {
  const verloren = woche ? konflikteNachziehen(tag, woche, eigene) : []; if (neue.length) konflikteOffenHalten(tag, neue, woche);
  const offen = umbasierteKonflikte(tag, []), konto = kontoAktuell(), fach = rejeuFach(tag, konto) + "|konflikt|" + KONFLIKT_SEITE, n = { ...rejeuOffenAktuell() }, da = !!n[fach];
  const eintrag = (liste, seite) => ({ tag, konto: konto || null, json: "{}", grund: KONFLIKT_OHNE_WAHL, text: konfliktOhneWahlText(woche || planBasis(tag), liste), erneut: false, am: new Date().toISOString(), seite });
  if (offen.length) n[fach] = eintrag(offen, KONFLIKT_SEITE); else delete n[fach];
  if (verloren.length) n[`${fach}|${Date.now()}`] = eintrag(verloren, null);
  if (offen.length || verloren.length || da) rejeuOffenSchreiben(n);
}
/** Une ligne par semaine au bandeau : les conflits sans choix s'ajoutent à ce qui y est déjà dit. */
function rejeuJeWoche(liste) {
  const raus = liste.filter((x) => x.grund !== KONFLIKT_OHNE_WAHL);
  for (const k of liste.filter((x) => x.grund === KONFLIKT_OHNE_WAHL)) { const da = raus.find((x) => x.tag === k.tag); if (!da) raus.push({ ...k }); else { const t = konfliktNochNichtGesagt(k.text, da.text); if (t) da.text = `${da.text} ${t}`; } }
  return raus;
}
/** JUMEAU-2 (24.12.2026) — Rückgängig d'un choix entre deux saisies : le conflit redevient ouvert, avec ses deux valeurs. Avait-on posé la sienne,
 *  la valeur enregistrée revient d'abord (seulement si la case porte encore la sienne). Même file, mêmes gardes : writeWeekZusammengefuehrt. */
import { sagbar, RUECK_TEXT } from "../../lib/rueckBild1224.js";
const wertAn1224 = (w, pfad) => String(pfad || "").split(".").reduce((o, t) => (o == null ? undefined : o[t]), w);
const gleich1224 = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
async function planKonfliktWiederOffen(tag, k, wahl, grund) {
  if (!k || !k.pfad) throw sagbar(RUECK_TEXT.ohne);
  let woche = await planungRepository.readWeek(tag);
  if (!gleich1224(wertAn1224(woche, k.pfad), wahl === "meins" ? k.meins : k.server)) throw sagbar(RUECK_TEXT.geaendert);
  if (wahl === "meins") {
    const ang = konfliktAnwenden(woche, k.pfad, k.server); if (!ang.gesetzt) throw sagbar("Diese Stelle gibt es im Plan nicht mehr.");
    woche = (await planungRepository.writeWeekZusammengefuehrt(tag, ang.woche)).woche;
  }
  _konflikte.set(tag, (_konflikte.get(tag) || []).filter((x) => x.pfad !== k.pfad).concat([k])); konfliktHalten(tag, [k], woche);
  await logEreignis({ domaene: "plan", aktion: "plan_konflikt_wieder_offen", ref: tag, grund: grund || "Rückgängig", details: { tag, pfad: k.pfad, wahl } });
  return { offen: _konflikte.get(tag) };
}
planungRepository.planKonfliktWiederOffen = mitWache({ planKonfliktWiederOffen }, torWache("plan")).planKonfliktWiederOffen;

// Z3 26.12.2026 · netz:nicht_warten_1226 — LE DERNIER SOUFFLE N'EST PAS UNE ÉCRITURE AU SERVEUR. `writeWeek` est sans garde ici (la colonne Material passe par sa porte étroite, le serveur
// décide), mais `vormerkenWeek` demandait le droit « plan » entier : le Material-Manager qui fermait l'app dans un tunnel perdait sa case, et le Verlauf notait « Zugriff verweigert ».
// Le dépôt reste sur l'appareil ; l'envoi suivant passe par la même porte et le même contrôle du serveur que toute saisie. AUS : comme avant.
{ const vorher = planungRepository.vormerkenWeek;
  planungRepository.vormerkenWeek = function vormerkenWeek(tag, week) { try { if (!_d1SchonDeponiert(tag, week) && funklochLetzterAtem(tag, week)) return true; } catch { /* comme avant */ } return vorher.call(this, tag, week); }; }
