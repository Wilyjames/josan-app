// ============================================================
//  Z1 · ÉTAPE 2 (13.12.2026) — UN SEUL ÉTAT (clé zwilling:ein_zustand_1213).
//
//  La file du serveur (zwilling_fakten_lesen : Kompass de tous les postes, Netz, assistants, événements) entre dans la
//  file de chaque écran par entscheidungenFuer — Kompass, Lage, bande, pastilles lisent donc la MÊME file. Dans l'autre
//  sens, ce que ce navigateur MESURE (les règles dont les sources ont répondu) est publié au serveur
//  (zwilling_fakten_melden), au plus une fois par minute et seulement quand cela a changé.
//  Ce fichier est pur (ni React ni réseau à l'import) ; le réseau passe par une porte injectable.
//
//  AUS (clé absente ou ≠ "an") : zustandAn() faux → rien n'est lu, rien n'est publié, la file d'hier à l'octet.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { inhaberFuer } from "./werKann1224.js"; import { pflegt } from "../../lib/regelPflege.js"; import { nichtAllesGeladen } from "../../lib/planUngelesen.js"; import { faktenFuer } from "./abweichungTitel.js"; import { radarEinmal, radarVonGestern } from "./radarEinmal.js";
import { spaeterAn, spaeterOffen } from "../../lib/start1223/schlange.js"; import { REGEL_ANKER } from "../zwillingRegler/anker.js"; import { conceptResteAn } from "../zwillingRegler/conceptReste/schalter.js"; import { objektFuerFakt } from "../zwillingRegler/conceptReste/objekte.js";   // Z1 C-reste (13.12) R7 — AUS : rien

export const ZUSTAND_SCHALTER = "zwilling:ein_zustand_1213";
export function zustandAn() { try { return schalterAn(ZUSTAND_SCHALTER) === true; } catch { return false; } }

/** Les profils qui ne sont jamais servis au-delà de leurs titulaires (même liste que le serveur). */
export const GESCHUETZT = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "lohn_pruefung", "krankmeldung"]);
/** Les seuls champs d'un fait du Kompass qui partent (le serveur filtre aussi ; aucun montant). */
const FELDER = ["ic", "text", "ursache", "baustelle", "sid", "tag", "wochentag", "beginn", "ziel", "anker", "anzahl", "objekte", "person", "stand"];

let STAND = null;   // { fakten: [...], ich: [profils], gelesenAm }
let VERSION = 0;
const HOERER = new Set();
export function zustandSetzen(roh) { const neu = ohneErledigte(roh);
  STAND = neu && Array.isArray(neu.fakten) ? Object.freeze({ fakten: radarEinmal(neu.fakten), roh: neu.fakten.filter((f) => !radarVonGestern(f)), ich: Array.isArray(neu.ich) ? neu.ich : [], gelesenAm: neu.gelesenAm || null, vertreten: Array.isArray(neu.vertreten) ? neu.vertreten : [] }) : null;
  VERSION += 1; if (GEMELDET && !wartend) { MELDUNG = "ruhig"; GEMELDET = false; }   // P1 23.12 : relu après notre publication
  HOERER.forEach((f) => { try { f(); } catch { /* rien */ } });
}
export const zustandStand = () => STAND;
export const zustandVersion = () => VERSION;
export function zustandAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }

const ISO = /^\d{4}-\d{2}-\d{2}/;
/** Un fait du serveur, à la forme d'une entrée de la file (celle que Kompass, Lage et la bande savent peindre). */
export function faktAlsEintrag(f, erreichbar) {
  const d = f && typeof f.daten === "object" && f.daten ? f.daten : {};
  const ziel = d.ziel && erreichbar && erreichbar.has(d.ziel) ? d.ziel : "lage";
  const frist = f.frist && ISO.test(String(f.frist)) ? String(f.frist).slice(0, 10) : null;
  return {
    id: String(f.id),
    regel: f.regel || "kette_schritt_wartet",
    schwere: ["rot", "orange", "info"].includes(f.schwere) ? f.schwere : "info",
    ic: d.ic || (f.quelle === "netz" ? "kette" : f.quelle === "ereignis" ? "blitz" : "info"),
    impakt: null,
    text: String(f.titel || d.text || ""),
    ursache: d.ursache || (f.quelle === "netz" ? `${d.name || "Ablauf"}${d.nr ? ` · Schritt ${d.nr}${d.anzahl ? `/${d.anzahl}` : ""}` : ""}` : f.quelle === "ereignis" ? "Ereignis — betrifft dich" : f.titel && d.text && d.text !== f.titel ? String(d.text) : "Gemeldet im gemeinsamen Zustand"),
    besitzer: null,
    baustelle: d.baustelle || null, sid: d.sid || null, tag: d.tag || null, wochentag: d.wochentag || null, beginn: d.beginn || null,
    frist,
    beleg: { schicht: null, quelle: `zustand:${f.quelle}`, autor: null, zeit: f.erste_am || null },
    ziel,
    anker: d.anker || null,
    anzahl: typeof d.anzahl === "number" && !(f.quelle === "netz" && netzSchrittEinsAn()) ? d.anzahl : null,   // netz : `anzahl` = les pas de l'Ablauf (« Schritt 2/7 »), pas des cas
    objekte: Array.isArray(d.objekte) ? d.objekte : [],
    person: d.person || null, grund: null, stand: d.stand || null, betroffen: null,
    nichtGemessen: false,
    ...(f.quelle === "netz" && Array.isArray(d.traeger) ? { traeger: d.traeger.map((x) => String(x || "")).filter(Boolean) } : null),   // JUMEAU-2 24.12 : qui porte ce pas, dit par le fait lui-même (miroir du serveur, 20261224008300)
    zwillingVia: "zustand", zustandQuelle: f.quelle, zustandNeu: f.neu === true, ...(d.quelle_fakt ? { quelleFakt: String(d.quelle_fakt), quelleRegel: String(d.quelle_regel || "") } : null),   // 23.12 : une pré-alerte nomme le fait dont l'échéance approche
  };
}

/** La file d'un profil, complétée par le serveur : ce qui n'y est pas déjà (même identifiant) s'ajoute.
 *  Seulement pour un profil du compte connecté (le serveur a filtré pour lui). */
export function zustandMischen(profil, liste, erreichbar, stand = STAND) {
  if (!stand || !stand.ich.includes(profil)) return liste;
  const da = new Set(liste.map((e) => String(e.id).toLowerCase()));
  const plus = [];
  for (const f of faktenFuer(profil, mitNamen(profil, stand.fakten))) {   // S5 23.12 : le titre d'une Abweichung suit la règle de son registre
    if (!f || !f.id) continue;
    const lokal = f.quelle === "kompass" ? String(f.id).replace(/^kompass:/, "") : null;
    if (da.has(f.id) || (lokal && da.has(lokal)) || !pflegt(f, profil, stand.vertreten)) continue;
    if (f.quelle === "kompass" && !erreichbar.has("lage") && !(f.daten && erreichbar.has(f.daten.ziel))) continue;
    plus.push(faktAlsEintrag(lokal ? { ...f, id: lokal } : f, erreichbar));
  }
  return einzeilig(plus.length ? ohneDoppelteWarnung([...liste, ...plus]) : liste, stand.fakten);
}

/** Z1 · Q2 ligne 140 (13.12.2026, clé zwilling:q2_konzept_1213, avec zwilling:ein_zustand_1213) — UNE SEULE FILE : celle du
 *  serveur. Le navigateur continue de MESURER et de publier (zustandBeobachten), mais n'affiche plus sa file locale ni ne la
 *  fusionne : chaque écran lit les faits que zwilling_fakten_lesen a servis à ce profil (mêmes identifiants, même filtre
 *  d'atteignabilité que zustandMischen). Serveur pas encore lu (ou profil hors du compte) → `null` : l'appelant garde la file
 *  d'hier le temps de la première lecture (aucun mélange). */
export function zustandNurServer(profil, erreichbar, stand = STAND) {
  if (!stand || !stand.ich.includes(profil)) return null;
  const raus = [];
  const gesehen = new Set();
  const eigen = eigeneMessung(profil, stand);
  for (const f of faktenFuer(profil, mitNamen(profil, eigen ? eigen.fakten : stand.fakten))) {   // S5 23.12 : le titre d'une Abweichung suit la règle de son registre
    if (!f || !f.id) continue;
    const lokal = f.quelle === "kompass" ? String(f.id).replace(/^kompass:/, "") : null;
    const id = String(lokal || f.id).toLowerCase();
    if (gesehen.has(id) || !pflegt(f, profil, stand.vertreten)) continue;   // MA-2 23.12 : fremde Rechnungen nicht bei Kraftstoff, Material … (lib/regelPflege.js)
    if (f.quelle === "kompass" && !erreichbar.has("lage") && !(f.daten && erreichbar.has(f.daten.ziel))) continue;
    gesehen.add(id);
    raus.push(faktAlsEintrag(lokal ? { ...f, id: lokal } : f, erreichbar));
  }
  return ohneDoppelteWarnung(einzeilig(raus, stand.fakten));
}

/** Ce que ce navigateur a mesuré, prêt à publier : les règles dont une source a répondu, et leurs faits ouverts. */
export function messungAus(alle, welt, regeln, quelleLesen, inhaberVon) {
  const w = welt && typeof welt === "object" ? welt : {};
  const gemessen = regeln.filter((r) => r.quellen.some((q) => w[q] !== undefined && quelleLesen(w[q]).art !== "stumm")).map((r) => r.regel)
    .filter((c) => /^[a-z0-9_]{2,60}$/.test(c));
  const g = new Set(gemessen);
  const fakten = [];
  for (const e of alle) {
    if (!e || e.nichtGemessen || !g.has(e.regel)) continue;
    const id = String(e.id || "").toLowerCase();
    if (!/^[a-z0-9_:.#|-]{3,200}$/.test(id)) continue;
    const daten = {};
    for (const k of FELDER) if (e[k] != null) daten[k] = e[k];
    const a = REGEL_ANKER[e.regel];
    fakten.push({
      id, herkunft: e.regel, regel: e.regel, katalog_id: a ? a.id : null,
      ...(conceptResteAn() ? objektFuerFakt(e) : { objekt_art: e.sid ? "schicht" : e.baustelle ? "baustelle" : null, objekt_ref: e.sid || null }),
      titel: String(e.text || e.regel).slice(0, 300), daten,
      frist: e.frist && ISO.test(String(e.frist)) ? String(e.frist).slice(0, 10) : null,
      schwere: e.schwere, inhaber: inhaberFuer(e, inhaberVon(e.regel)), ...(e.medizinisch ? { medizinisch: true } : e.typUnbekannt ? { typUnbekannt: true } : null),   // le nom reste ici ; fuerAlle() l'ôte avant l'envoi
    });
  }
  return { gemessen, fakten };
}

// --- la publication, au plus une fois par minute, seulement quand la mesure a changé -----------------------------------
export const MELDEN_MS = 60 * 1000;
let letzterAbdruck = "";
let letzteZeit = 0;
let wartend = null;
let tor = null;   // porte réseau injectable : (name, args) => Promise
export function zustandTorSetzen(f) { tor = f; }
const abdruck = (m) => JSON.stringify([m.gemessen, m.fakten.map((f) => [f.id, f.titel, f.frist, f.schwere, f.daten.anzahl])]);

/** Appelé à chaque calcul de la file (clé AN) : retient la dernière mesure et la publie plus tard. */
export function zustandBeobachten(messung, { jetzt = Date.now(), planen = (f, ms) => setTimeout(f, ms) } = {}) {
  if (!messung || !messung.gemessen.length || nichtAllesGeladen()) return false;   // A4 24.12 : une lecture tombée → rien ne part ; le serveur fermait « LN fehlt » pour tous, faute de l'avoir relu ici
  GEMESSEN = messung; const a = abdruck(messung);
  if ((a === letzterAbdruck || schonGesagt(messung)) && !(pulsAn() && letzteZeit > 0 && jetzt - letzteZeit >= PULS_MS)) return false;   // K-R8 : AUS → comme hier
  wartend = messung; MELDUNG = "unterwegs"; GEMELDET = false; const nachGeste = jetzt < gesteBis && !!tor && tor.liestNach === true; if (nachGeste) gesteBis = 0; const eilt = gewachsen(messung) || nachGeste;   /* JUMEAU-2 24.12 : après un geste de la personne (décision fermée), la mesure part en secondes comme un fait neuf */   // Z0 23.12 (en bas) : ce que le serveur ne connaît pas encore part en secondes, pas après une minute
  const warte = eilt ? Math.max(SOFORT_RUHE_MS, letzteZeit + SOFORT_ABSTAND_MS - jetzt) : Math.max(0, letzteZeit + MELDEN_MS - jetzt); if (eilt && sofortPlanen(warte, jetzt, planen)) return true;
  if (!zustandBeobachten.geplant) {
    zustandBeobachten.geplant = true;
    const los = () => { if (spaeterOffen()) { planen(los, 250); return; } zustandBeobachten.geplant = false; zustandJetztMelden(); }; planen(los, spaeterAn() ? Math.max(warte, 250) : warte);   // Z4 23.12 : perf:app_start_spaeter_1223 AN → la mesure entière part ; AUS : comme hier
  }
  return true;
}
zustandBeobachten.geplant = false;

export async function zustandJetztMelden() {
  const m = wartend;
  if (!m || !tor) return null;
  wartend = null;
  const a = abdruck(m);
  letzteZeit = Date.now(); wacheAn();
  try {
    const r = await tor("zwilling_fakten_melden", { p_quelle: "kompass", p_herkunft: m.gemessen, p_fakten: m.fakten.map(fuerAlle) });
    letzterAbdruck = a; for (const [k, w] of jeRegel(m)) GESAGT.set(k, w); GEMELDET = true; GEMELDET_IDS = kennung(m); vorwarnungLos();
    return r;
  } catch { MELDUNG = "fehler"; abgleichFehler(); nochEinmal(m); return null; }
}
/** Bancs : remet la publication à zéro. */
export function _zustandZuruecksetzen() { ERLEDIGT.clear(); gesteBis = 0; clearTimeout(nachholUhr); nachholUhr = null; letzterAbdruck = ""; GESAGT.clear(); letzteZeit = 0; wartend = null; zustandBeobachten.geplant = false; tor = null; STAND = null; GEMELDET_IDS = null; ABGLEICH = null; wacheAus(); BEGONNEN = 0; BEENDET = 0; sofortNr += 1; sofortBis = Infinity; sofortZahl = 0; GEMESSEN = null; MELDUNG = "ruhig"; GEMELDET = false; gemeldet = false; vorwarnung = null; if (vorwarnUhr) clearTimeout(vorwarnUhr); vorwarnUhr = null; }
// K-R8 (C3, 19.12) — le pouls (utilisé par zustandBeobachten, plus haut) : sous concept:v2_ueberwachung_server_1219 AN, une mesure INCHANGÉE est republiée au plus toutes les 30 min,
// pour que le gardien serveur (20261219691900) distingue « ohne Messung » d'une situation stable. AUS : seulement quand la mesure change, comme hier.
export const PULS_MS = 30 * 60 * 1000;
export const UEBERWACHUNG_SERVER_SCHALTER = "concept:v2_ueberwachung_server_1219";
const pulsAn = () => { try { return schalterAn(UEBERWACHUNG_SERVER_SCHALTER) === true; } catch { return false; } };
// PLAN 1222 (22.12) — ce que ce navigateur a mesuré, pour l'état commun du Planspiel (en bas : les lignes citées plus haut ne bougent pas)
let GEMESSEN = null;   // la dernière mesure de ce navigateur (rien n'en sort de plus : lue par gemesseneRegeln)
/** PLAN 1222 — les règles dont une source a répondu ici → { [regel]: nombre de faits ouverts } ; null = rien de mesuré. Une règle absente n'est PAS « 0 ». */
export const gemesseneRegeln = () => (GEMESSEN ? Object.fromEntries(GEMESSEN.gemessen.map((r) => [r, GEMESSEN.fakten.filter((f) => f.regel === r).length])) : null); export const messungJetzt = () => GEMESSEN; export const messungLeihen = (m) => { GEMESSEN = m || null; };   /* der Planspiel-Worker misst nicht selbst: die Seite leiht ihm ihre letzte Messung (planspielFassung/host/leihe.js) */
// P1 (23.12.2026) — R5. Une mesure neuve attend jusqu'à une minute avant de partir, puis la file du serveur est relue. Entre les deux, cette file
// ne connaît pas encore ce que ce navigateur vient de mesurer : un écran qui la lit seule (zustandNurServer) disait « 0, ruhig ».
let MELDUNG = "ruhig", GEMELDET = false;   // "ruhig" | "unterwegs" (mesuré, pas encore revenu du serveur) | "fehler" (la publication est tombée)
/** Parmi ces identifiants mesurés ici, l'un manque-t-il encore à la file du serveur ? → false | "unterwegs" | "fehler". */
export function zustandFehltNoch(ids, stand = STAND) {
  if (MELDUNG === "ruhig" || !stand) return false;
  const da = new Set(stand.fakten.filter((f) => f && f.id).map((f) => String(f.id).replace(/^kompass:/, "").toLowerCase()));
  return ids.some((id) => !da.has(String(id).toLowerCase())) && MELDUNG;
}
/** Z4 23.12 — la même question pour toute la dernière mesure d'ici : false = la file du serveur la connaît (ou rien de mesuré). */ export const eigenesFehltNoch = () => (GEMESSEN ? zustandFehltNoch(GEMESSEN.fakten.map((f) => f.id)) : false);
// Z5 23.12 (fix:vorwarnung_eine_zeile_1223) — les préavis attendent que les cas soient publiés : avant eux, le serveur n'en voit aucun et n'en crée aucun.
import { kurzHash } from "./kurzHash.js"; import { einzeilig, vorwarnungEineZeileAn } from "./vorwarnung1223.js"; import { katalogLernen, katalogSagt } from "../zwillingNeu/kern/katalogMerk.js"; import { eigeneSicht, fremdGemessen, mitEigenen } from "../zwillingNeu/kern/teilweise.js"; import { fuerAlle, NACHWEIS_REGELN, nameFuer } from "../zwillingNeu/kern/nachweisName.js";
export const VORWARNUNG_WARTE_MS = 30 * 1000;   // personne ne publie (rien de mesuré) : ils partent quand même, d'autres ont pu publier
let gemeldet = false, vorwarnung = null, vorwarnUhr = null;
/** `melden` : la porte des préavis. AUS, ou sans état commun : tout de suite, comme hier. AN : après la première publication réussie, une fois. */
export function vorwarnungNachMeldung(melden) {
  if (!vorwarnungEineZeileAn() || !zustandAn() || gemeldet) { melden(); return; }
  vorwarnung = melden;
  if (!vorwarnUhr) vorwarnUhr = setTimeout(() => { vorwarnUhr = null; if (vorwarnung) vorwarnung(); }, VORWARNUNG_WARTE_MS);   // reste rangé : une publication plus tardive les relance
}
/** Le menu garde ses nombres en mémoire (App.jsx, fileZaehler) : sans cette dépendance, il montrait l'ancienne file jusqu'au prochain changement d'autre chose (24.12. : « Personal » vide, puis 59 à la page suivante). Sans état commun : 0. */
export const zustandVersionMenue = () => (zustandAn() ? VERSION : 0);
function vorwarnungLos() { gemeldet = true; if (vorwarnUhr) { clearTimeout(vorwarnUhr); vorwarnUhr = null; } const f = vorwarnung; vorwarnung = null; if (f) f(); }
/** Une publication tombée est refaite après MELDEN_MS, même si rien n'a été recalculé entre-temps. */
function nochEinmal(m) {
  if (!vorwarnungEineZeileAn() && !sofortAn()) return;
  if (!wartend) wartend = m;
  if (!zustandBeobachten.geplant) { zustandBeobachten.geplant = true; setTimeout(() => { zustandBeobachten.geplant = false; zustandJetztMelden(); }, MELDEN_MS); }
}
/** Z5 23.12 (AUS par défaut ; fiche docs/schalter/fix-netz-schritt-eins-1223.md) — un pas d'un Ablauf compte pour UN cas. AUS : pour autant que l'Ablauf a de pas, comme hier. */
export const NETZ_EINS_SCHALTER = "fix:netz_schritt_eins_1223";
const netzSchrittEinsAn = () => { try { return schalterAn(NETZ_EINS_SCHALTER) === true; } catch { return false; } };
// Z0 23.12 (clé zwilling:nach_planspiel_1223, AUS : comme hier) — UN NOMBRE NE DÉPEND PAS DU MOMENT. Au démarrage ce navigateur mesure une centaine de cas en
// quelques secondes ; il en publiait deux, puis attendait une minute : « 3 Sachen », puis 99. Une mesure qui a GRANDI (règle ou fait que le serveur n'a pas) part
// dès que les sources se taisent ; jusqu'à la relecture, `abgleichStand()` le dit et la liste l'écrit. Le reste (un fait parti, un texte changé) garde sa minute.
export const SOFORT_RUHE_MS = 2000, SOFORT_ABSTAND_MS = 5000, SOFORT_MAX = 30;
let GEMELDET_IDS = null, ABGLEICH = null, sofortNr = 0, sofortBis = Infinity, sofortZahl = 0;   // ABGLEICH : null = à jour, "laeuft", "fehler"
const sofortAn = () => { try { return schalterAn("zwilling:nach_planspiel_1223") === true; } catch { return false; } };
export const sofortAbgleichAn = () => zustandAn() && sofortAn(); const alleWochen = () => { try { return schalterAn("business:rechnung_fehlt_alle_wochen_1213") === true; } catch { return false; } };
/** Z0 23.12 (même clé) — ce qui est dit deux fois, et ce qu'un profil ne mesure pas lui-même (zwillingNeu/kern/teilweise.js). Ici, à la source : la Lage,
 *  le menu, le Leitwerk et Mein Zwilling lisent la même file. AUS : null, la file telle quelle. */
export const eigeneMessung = (profil, stand = STAND) => (sofortAn() && stand ? eigeneSicht(profil, stand.fakten, GEMESSEN, { alleWochen: alleWochen() }) : null);
/** 23.12 (même clé) — la file du serveur avec ce que ce navigateur vient de mesurer : le nombre n'attend plus la publication et la relecture. */
export const standMitEigenen = (profil, stand = STAND) => (sofortAn() ? mitEigenen(profil, stand, GEMESSEN, { alleWochen: alleWochen(), katalog: (r) => katalogSagt(stand.ich, r) }) : null);
export const nichtSelbst = (profil) => (sofortAn() ? fremdGemessen(profil, alleWochen()) : []);
/** Le nom d'un Nachweis : ce que ce profil peut lire (zwillingNeu/kern/nachweisName.js). */
function mitNamen(profil, fakten) {
  if (!fakten.some((f) => f && NACHWEIS_REGELN.includes(f.regel))) return fakten;
  const eigene = new Map(((GEMESSEN && GEMESSEN.fakten) || []).filter((f) => NACHWEIS_REGELN.includes(f.regel)).map((f) => [f.id, f])); return fakten.map((f) => nameFuer(profil, f, eigene));
}
const kennung = (m) => new Set([...m.gemessen.map((r) => `r:${r}`), ...m.fakten.map((f) => f.id)]);
function gewachsen(m) {
  if (!sofortAn() || !tor || !tor.liestNach) return false;
  if (GEMELDET_IDS && ![...kennung(m)].some((k) => !GEMELDET_IDS.has(k))) return false;
  if (!m.fakten.some((f) => !GEMELDET_IDS || !GEMELDET_IDS.has(f.id))) return false;   // une règle de plus, sans cas : rien à montrer de plus
  if (ABGLEICH === "fehler") return false;   // après un échec : la minute d'hier entre deux essais, et « wird gelesen » ne revient pas ; la réponse du serveur seule referme
  ABGLEICH = "laeuft"; return sofortZahl < SOFORT_MAX;
}
/** Chaque nouvelle mesure repousse un peu l'envoi (les sources arrivent l'une après l'autre), jamais au-delà de SOFORT_ABSTAND_MS après la première. */
function sofortPlanen(warte, jetzt, planen) {
  if (sofortBis === Infinity) sofortBis = Math.max(jetzt, letzteZeit) + SOFORT_ABSTAND_MS;
  const nr = ++sofortNr;
  planen(() => { if (nr !== sofortNr) return; sofortBis = Infinity; sofortZahl += 1; zustandJetztMelden(); }, Math.max(0, Math.min(warte, sofortBis - jetzt)));
  return true;
}
/** JUMEAU-2 24.12 — une personne vient de fermer une décision : la mesure qui en sort (sans ce fait) part en secondes, au lieu d'attendre la minute ;
 *  la porte relit ensuite (nachMelden), la carte quitte donc l'écran tout de suite. Dix secondes pour que la file se recalcule ; sans changement : rien ne part. */
let gesteBis = 0;
export function zustandNachGeste({ jetzt = Date.now() } = {}) { gesteBis = jetzt + 10000; }
/** 24.12 : l'écran sait que toutes les sources sont là : la mesure entière part maintenant, elle n'attend plus le silence. */
export function messungIstGanz() { if (ABGLEICH !== "laeuft" || !wartend) return; sofortNr += 1; sofortBis = Infinity; sofortZahl += 1; zustandJetztMelden(); }
// 24.12 (COORD2, en production) : refusée, tombée ou sans réponse, la publication laissait « wird gelesen … » pour toujours. La liste montre alors ce que l'appareil a mesuré.
export const ABGLEICH_FRIST_MS = 8000;
let wache = null;
const wacheAus = () => { clearTimeout(wache); wache = null; };
/** Elle court depuis la première publication sans réponse : une mesure de plus ne la repousse pas. */
function wacheAn() { if (ABGLEICH !== "laeuft" || wache) return; wache = setTimeout(() => { wache = null; if (ABGLEICH === "laeuft") { if (MELDUNG === "unterwegs") MELDUNG = "fehler"; abgleichFehler(); } }, ABGLEICH_FRIST_MS); }
/** laden.js : publié, mais la relecture n'a rien rendu. */
export const abgleichUngelesen = (marke) => { if (marke === BEGONNEN) abgleichFehler(); };
function abgleichFehler() { wacheAus(); if (ABGLEICH) { ABGLEICH = "fehler"; VERSION += 1; } HOERER.forEach((f) => { try { f(); } catch { /* rien */ } }); }
/** La file a été relue APRÈS la publication (laden.js) : elle contient ce que ce navigateur a mesuré, sauf s'il a déjà mesuré autre chose. */
// 24.12 : deux publications qui se suivent de près. La relecture de la première, partie avant que la seconde soit rangée, ne connaît pas encore tout : le nombre reculait un instant (102, 98, 102).
let BEGONNEN = 0, BEENDET = 0;
/** laden.js : une publication part ; la réponse est là (ou l'échec) → l'appel rendu. */
export const meldungLaeuft = () => { BEGONNEN += 1; let zu = false; return () => { if (!zu) { zu = true; BEENDET += 1; } }; };
/** À prendre quand une relecture PART ; à rendre à abgleichGelesen. */
export const leseMarke = () => (BEGONNEN === BEENDET ? BEGONNEN : -1);
export function abgleichGelesen(marke = BEGONNEN) { wacheAus(); if (marke !== BEGONNEN) { if (BEGONNEN !== BEENDET) wacheAn(); return; } if (sofortAn() && !wartend) katalogLernen(STAND, GEMESSEN); if (ABGLEICH && !wartend) { ABGLEICH = null; VERSION += 1; HOERER.forEach((f) => { try { f(); } catch { /* rien */ } }); } }
export const abgleichStand = () => ABGLEICH;

/** 23.12.2026 — UNE CAUSE, UNE LIGNE. « Frist heute: Rechnung fehlt » (pré-alerte du serveur) répète le fait qu'elle surveille,
 *  sans dire le chantier ; la carte du fait dit déjà le jour et « heute ». Le fait est dans la file → la pré-alerte s'efface.
 *  Il n'y est pas (droit, autre source) → elle reste. */
export function ohneDoppelteWarnung(liste) {
  const da = new Set(liste.map((e) => String(e.id).toLowerCase()));
  return ohneZweitesLos(ohneZweitenArtikel(liste.filter((e) => !e.quelleFakt || !(da.has(e.quelleFakt.toLowerCase()) || da.has(e.quelleFakt.replace(/^kompass:/, "").toLowerCase())))));
}
/** Z0, 24.12.2026 (JUMEAU-2 : « Artikel fast aufgebraucht » trois fois sans nom, et « Lager fast leer: 6 » pour trois articles). Le Nachbestell-Radar (assistenten.js,
 *  materialKonstate) et la règle `bestand_niedrig` disent le même article : la règle le nomme, le radar ne porte que son empreinte. La règle est dans la file → la ligne du
 *  radar s'efface. Elle n'y est pas (clé éteinte, droit) → elle reste, avec le nom que son titre porte (« Nachbestellen · X »). */
const RADAR_ARTIKEL = /^assistent:material_nachbestell_radar:artikel:([0-9a-f]{16})$/i, REGEL_ARTIKEL = /^bestand_niedrig:(.+)$/i;
export function ohneZweitenArtikel(liste) {
  if (!liste.some((e) => RADAR_ARTIKEL.test(String(e.id)))) return liste;
  const genau = new Set(liste.map((e) => REGEL_ARTIKEL.exec(String(e.id))).filter(Boolean).flatMap((m) => [kurzHash(m[1]), kurzHash(m[1].toLowerCase())]));
  return liste.filter((e) => { const m = RADAR_ARTIKEL.exec(String(e.id)); return !m || !genau.has(m[1].toLowerCase()); })
    .map((e) => { const n = RADAR_ARTIKEL.test(String(e.id)) && !(e.objekte || []).length ? /^Nachbestellen · (.+)$/.exec(String(e.text || "")) : null; return n ? { ...e, objekte: [n[1]] } : e; });
}

/** Z2 (24.12.2026) — le serveur répond de nouveau (laden.js) : la mesure dont l'envoi était tombé repart, une seule fois, sans attendre la minute.
 *  Au moins SOFORT_ABSTAND_MS après l'essai précédent : plusieurs sources qui reviennent ensemble ne font pas plusieurs envois. */
let nachholUhr = null;
export function meldungNachholen({ jetzt = Date.now(), planen = setTimeout } = {}) {
  if (MELDUNG !== "fehler" || !wartend || nachholUhr !== null) return false;
  nachholUhr = planen(() => { nachholUhr = null; if (MELDUNG === "fehler") zustandJetztMelden(); }, Math.max(0, letzteZeit + SOFORT_ABSTAND_MS - jetzt));
  return true;
}
/** Z1 25.12 (mesuré : page ouverte, Geschäftsführung) — UNE RÈGLE DONT LA SOURCE EST EN ROUTE NE FAIT PAS REPARTIR TOUT LE RESTE. Quand la source d'une règle se relit,
 *  cette règle manque un instant à la mesure, puis revient ; deux empreintes alternaient, les 106 faits repartaient chaque minute, et la file, « Mein Zwilling » et le
 *  Stopp se relisaient derrière. Une mesure dont CHAQUE règle est déjà partie, mot pour mot, n'apprend rien au serveur : une règle absente ne ferme rien. */
const GESAGT = new Map();   // règle → ses faits, tels que publiés en dernier
function jeRegel(m) { const x = new Map(m.gemessen.map((k) => [k, []])); for (const f of m.fakten) { const k = x.has(f.regel) ? f.regel : "?"; if (!x.has(k)) x.set(k, []); x.get(k).push([f.id, f.titel, f.frist, f.schwere, f.daten.anzahl]); } return new Map([...x].map(([k, l]) => [k, JSON.stringify(l)])); }
function schonGesagt(m) { return GESAGT.size > 0 && [...jeRegel(m)].every(([k, w]) => GESAGT.get(k) === w); }
/** A6 26.12 — CE QUE LA PERSONNE VIENT DE RÉGLER ICI QUITTE SA LISTE AU MÊME INSTANT (mesuré : 15 à 17 s, le temps que la mesure parte et que la file soit relue).
 *  Le fait (et sa pré-alerte) sort de l'état lu ; une relecture partie avant notre publication ne le ramène pas. Une minute au plus : si le serveur le dit encore
 *  après, il a raison et la ligne revient. `offen` : la personne est revenue en arrière, la ligne a de nouveau le droit d'être là. Les autres postes suivent par
 *  la publication, qui part tout de suite (zustandNachGeste). */
const ERLEDIGT = new Map(), ERLEDIGT_MS = 60 * 1000;
function ohneErledigte(neu) {
  if (!ERLEDIGT.size || !neu || !Array.isArray(neu.fakten)) return neu;
  const t = Date.now(); for (const [k, bis] of ERLEDIGT) if (bis <= t) ERLEDIGT.delete(k);
  const weg = (x) => ERLEDIGT.has(String(x || "").toLowerCase().replace(/^kompass:/, ""));
  return { ...neu, fakten: neu.fakten.filter((f) => !f || !(weg(f.id) || weg(f.daten && f.daten.quelle_fakt))) };
}
export function zustandErledigt(id, { offen = false } = {}) {
  const k = String(id || "").toLowerCase().replace(/^kompass:/, ""); if (!k) return;
  zustandNachGeste(); if (offen) { ERLEDIGT.delete(k); return; }
  ERLEDIGT.set(k, Date.now() + ERLEDIGT_MS); if (!STAND) return;
  STAND = Object.freeze({ ...STAND, fakten: ohneErledigte(STAND).fakten, roh: ohneErledigte({ fakten: STAND.roh }).fakten }); VERSION += 1;
  HOERER.forEach((f) => { try { f(); } catch { /* rien */ } });
}
/** A6 26.12 — LE MÊME LOS DEUX FOIS. La règle `lv_alarm` et le sens « LV-Wächter » (lvWaechterSinn1214.js) lisent les mêmes alarmes ; la Lage disait « Das bestellte Budget ist
 *  fast verbraucht » (zuständig : Projektmanager) et, plus bas, « Fast alles ist abgerufen » (zuständig : du) pour le même Los. La règle est dans la file → la ligne du sens
 *  s'efface, et la règle reprend ce qu'elle seule savait : les Schichten prévues qui sont touchées. Elle n'y est pas (clé éteinte, droit) → le sens reste. */
const SINN_LOS = /^assistent:lv_waechter:los:([0-9a-f]{16}):/i, REGEL_LOS = /^lv_alarm:lv-(?:ursache|alarm|verbrauch):([^:]+:[^:]+)/i, REICHT = /(?:^| · )(betrifft \d[^·]*?)(?= · |$)/;
export function ohneZweitesLos(liste) {
  if (!liste.some((e) => SINN_LOS.test(String(e.id)))) return liste;
  const los = new Map(); for (const e of liste) { const m = REGEL_LOS.exec(String(e.id)); if (m) for (const k of [m[1], m[1].toLowerCase()]) los.set(kurzHash(k), e); }
  const satz = new Map(), rest = liste.filter((e) => { const m = SINN_LOS.exec(String(e.id)), z = m && los.get(m[1].toLowerCase()); if (!z) return true; const r = REICHT.exec(String(e.ursache || "")); if (r) satz.set(z, r[1]); return false; });
  return satz.size ? rest.map((e) => (satz.has(e) ? { ...e, ursache: `${String(e.ursache || "").trim()} Das ${satz.get(e)}.`.trim() } : e)) : rest;
}
