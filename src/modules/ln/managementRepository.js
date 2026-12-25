// ============================================================
//  Repository LN-Management (PLAN-V2 §2.4 / §7 P4, cahier §13/§14).
//  Actions du LN-Manager sur le rec v1 de state:ln (rétrocompatible) :
//    akzeptieren / ablehnen(grund+note) / neuZuordnen / erhalten /
//    dateiLoeschen  — + un event_log KV « qui a fait quoi » (Wortlaut).
//
//  Le haken LN/RE (week.blocks[bi].days[d].ln/.re) N'est PAS écrit ici :
//  il vit dans le plan (React/updateWeek) — le hook s'en charge, exactement
//  comme le LNView v1. Ici : les recs state:ln + l'event_log + les RPC P4
//  best-effort (tant que le mapping clé KV ↔ ln_id n'est pas câblé).
//
//  Backends :
//    'kv'     → state:ln (format v1 strict) + state:eventlog (append-only).
//    'tables' → RPC P4 (ln_pruefen / ln_neu_zuordnen) EN PLUS, best-effort.
//  Mode DÉMO : backend 'kv' en mémoire — le banc de recette exerce le code réel.
// ============================================================
import { tagNachweisbar } from "../../lib/tagMarken.js"; import { betriebswertFolgen } from "../../lib/betriebswerte1225.js"; import { monatSatz } from "../../lib/monatUngelesen1224.js"; import { lnRecZaehltNicht, lnDigitalOhneDokumentAn, istDigitalOhneDokument } from "./digitalOhneDokument.js";   // M3 08.12 (revue) : Neu zuordnen
import { sGet, sSet, sSeriell, seriellesRepository, dualSchreiben } from "../../lib/storage.js"; import { monatSicherGelesen, MONAT_UNLESBAR } from "../abschluss/monatUnlesbar.js";   // H3 · tour 3 : le verrou de la case RE
import { torWache } from "../../lib/torwache.js"; import { schalterAn } from "../../data/backendFlag.js";   // AUDIT ba-13 : interrupteurs ln.als_erhalten_p062, ln.box_manuell_nur_ln
import { logEreignis as logEreignisLib, verlaufListe, verlaufListeGezielt, EVENTLOG_KEY } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
// 16.10.2026 · BUGS-947 R1-8 / R1-9 — les deux portes du monde « tables »
// vivent dans `ln/repository.js` : la résolution de l'uuid depuis la clé v1 et
// le miroir du sidecar v2kv. Ce module les ignorait toutes les deux.
import { LN_KEY, lnIdFinden, spiegleLnRec } from "./repository.js";
import { grundLabel, boxKey, kaestenDerWoche } from "./management.js";
import { lnRecAkzeptiert, lnMonatAusKey, monateImZeitraum } from "./logic.js"; import { abgelehnteTage, ohneAbgelehnte, notierteTage, gleicheTage } from "./abgelehnteTage.js";   // 24.12 : un jour refusé ne s'accepte pas avec la carte
import { demoPreviewDataUrl } from "../../lib/files.js";
import { clean as sauber } from "../../lib/format.js"; import { freigabeZielFehler, zuordnungMitStatus } from "../kraftstoff/logic.js";
import { notificationsRepository } from "../notifications/repository.js"; import { lnGlockenAus, lnGlockenNachAkzeptanz, lnGlockenNachAblehnung } from "./glockenNachEntscheidung.js"; import { lnAbgelehntEintragSchliessen } from "./abgelehntSchliesst.js";   // M8 nuit 21.11 · n°180 (clé ln:abgelehnt_schliesst_1121, AUS)
import { ttFor } from "../../i18n.js"; import { lnEskalationZiel } from "./eskalationZiel.js";   // L8 (30.11, C49)
// 04.09.2026 — reprendre une décision LN : le profil qui l'a le droit, et le
// mois qui refuse. `abschluss/repository.js` n'importe rien de `ln/` : pas de
// cycle (il ne connaît que `abschluss/logic.js`, qui lit `ln/logic.js` seul).
import { DROLE_LABEL, schreibRollen, SCHREIB_BEREICHE } from "../../lib/roles.js";
import { abschlussRepository } from "../abschluss/repository.js"; import { lnLohnMonatZu, lnLohnWirkungText, lnNachAbschlussText } from "./lnMonatSperre.js"; // R3.5.1 L-B1 : le Lohnmonat clos se note (voir le bloc en fin de fichier)

export { EVENTLOG_KEY }; // Verlauf global (§2.9 → lib/verlauf.js, Bloc 1.2)
export const TANKBELEG_ZUORDNUNG_KEY = "state:tankbelegzuordnung"; // Beleg → Baustellenkasten (+ note)
// n°436 — le magasin du Kraftstoff, nommé ici parce que ce module le TOUCHE
// (`tankbelegDateiLoeschen`, le seed de démo). Il ne lui appartient pas : toute
// écriture passe par la file de CETTE clé, jamais par celle du LN (voir plus bas).
const FUELREQ_KEY_LN = "state:fuelreq";
export const TANKBELEG_ZUORDNUNG_QK = ["ln", "tankbelegzuordnung"];
export let LN_ESKALATION_SCHWELLE = 2; betriebswertFolgen("ln_eskalation_ablehnungen", (n) => { LN_ESKALATION_SCHWELLE = n; });   // seuil escalade (décision actée, app_config) ; REGLER-100 : réglable, qui l'importe suit la valeur
const EVENTLOG_MAX = 500;                           // borne de rétention KV

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}
// Rollback 24.07 : la lecture revient au KV pour tout le monde. Le drapeau
// local de recette est purgé au démarrage (backendFlag.js) — on ne le lit plus.
function tablesAktiv() {
  return false;
}

// ============================================================
//  Event log — la trace UNIVERSELLE vit désormais dans lib/verlauf.js
//  (cahier §1, Bloc 1.2) : un seul helper pour toute l'app, sérialisé.
//  Ici : un wrapper qui garde le domaine « ln » par défaut, pour que les
//  dizaines d'appels historiques de ce module restent exacts tels quels.
// ============================================================
export function logEreignis(e) {
  return logEreignisLib({ domaene: "ln", akteur: "LN-Management", ...e });
}
export { verlaufListe };

// ============================================================
//  Écriture des recs state:ln (format v1 strict)
// ============================================================
/** 17.09.2026 (Gate Sweep ⑦) — LE MÊME VERDICT, DEUX FOIS, N'EST PAS DEUX
 *  VERDICTS. Les portes de ce magasin reçoivent l'état de l'ÉCRAN (`rec`) et
 *  écrivent par `setRec` : rien ne relisait ce que le magasin porte VRAIMENT.
 *  Un double clic réécrivait le même verdict et posait une seconde ligne au
 *  Verlauf — et sur `ablehnen`, il comptait un refus de plus, donc escaladait
 *  au Teamleiter pour un seul geste.
 *
 *  `schonSo` relit et répond « c'est déjà écrit », aux champs QUI COMPTENT :
 *  l'horodatage change à chaque appel, le comparer ferait échouer la
 *  comparaison à tous les coups. Rend l'état stocké, ou null.
 */
async function schonSo(key, felder) {
  const ln = await sGet(LN_KEY, {});
  const rec = (ln && ln[key]) || null;
  if (!rec) return null;
  for (const [k, v] of Object.entries(felder)) {
    const a = rec[k] == null ? "" : String(rec[k]);
    const b = v == null ? "" : String(v);
    if (a !== b) return null;
  }
  return { ln, rec };
} /** REV-LN 1111 · P062-1 — deux onglets : la décision stockée (accepté/refusé) que l'écran n'a PAS vue (autre état ou autre Prüfung) arrête le geste, rien n'est écrit. */ const LN_ENTSCHIEDEN_ST = ["geprueft", "whatsapp", "excel", "abgelehnt"]; async function inzwischenEntschieden(key, rec) { const g = ((await sGet(LN_KEY, {})) || {})[key] || null; if (!g || !LN_ENTSCHIEDEN_ST.includes(g.st)) return; if (String(g.st) === String((rec && rec.st) || "") && String(g.pruefTs || "") === String((rec && rec.pruefTs) || "")) return; throw new Error(ttFor("de", "Inzwischen entschieden — bitte die Ansicht neu laden")); }

/** 24.12.2026 — les jours qu'une confirmation de box peut couvrir : l'état FRAIS décide (le refus d'une autre personne compte). Tout refusé : rien ne s'écrit. */
async function boxTageFrei(b) {
  const r = ohneAbgelehnte(await sGet(LN_KEY, {}), b);
  if (r.ab.length && !r.tage.length) throw new Error(ttFor("de", ALLE_ABGELEHNT));
  return r;
}
const ALLE_ABGELEHNT = "Alle abgelehnt, neuer Leistungsnachweis fehlt";
const anzahlVon = (tage, frei) => (frei.ab.length ? frei.tage : tage || []).length, notiz = (ab) => (ab.length ? { abgelehnteTage: ab } : {});

async function setRec(key, rec) {
  const ln = await sGet(LN_KEY, {});
  const neu = { ...ln, [key]: rec };
  await sSet(LN_KEY, neu);
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 R1-9 — LA DÉCISION N'ARRIVAIT PAS AU MIROIR.
  //
  //  Toutes les portes de ce magasin écrivent par ici, et ici on n'écrivait
  //  que le KV. `ln/repository.js` appelle `spiegleLnRec` après CHACUNE de ses
  //  écritures (dépôt l.283, retrait l.296) précisément parce que, sous le
  //  backend « tables », `listeAusTabellen` sert le sidecar `v2kv` : laissé
  //  périmé, il rendait l'état d'AVANT la décision — une acceptation ou un
  //  refus du LN-Management disparaissait des lectures, et le Nachweis
  //  réapparaissait « à prüfen » comme si personne ne l'avait jugé.
  //
  //  Le miroir porte son propre `.catch` : l'attendre ne peut pas faire
  //  échouer la décision, et il ne coûte rien quand le double écriture est
  //  éteinte (le cas de la production aujourd'hui).
  // ------------------------------------------------------------
  if (dualSchreiben()) await spiegleLnRec(key, rec);
  return neu;
}

/** 16.10.2026 · BUGS-947 R1-8 — L'UUID DU LN POUR LES RPC P4.
 *
 *  `rpcPruefen` était appelée avec `rec.lnId`, et AUCUN code de la maison
 *  n'écrit ce champ : l'id était donc toujours absent, `rpcPruefen` sortait
 *  sur son garde-fou (« ln_id fehlt ») et `ln_pruefen` ne partait jamais. Le
 *  rec de l'écran garde la priorité s'il porte un id un jour ; sinon on le
 *  résout depuis la clé, exactement comme `einreichen` le fait déjà. */
export async function lnIdFuer(key, rec) {
  const ausRec = rec && rec.lnId;
  if (ausRec) return ausRec;
  return lnIdFinden(key);
}

// ---- RPC P4 best-effort (skip tant que l'id table n'est pas mappé) ----
async function rpcPruefen({ lnId, akzeptiert, grundId, note }) {
  if (!lnId) { console.warn("[ln-mgmt] RPC ln_pruefen übersprungen — ln_id fehlt"); return null; }
  const supabase = await sb();
  const { data, error } = await supabase.rpc("ln_pruefen", {
    p_ln_id: lnId, p_akzeptiert: !!akzeptiert, p_grund_id: grundId || null,
    p_note: note || null, p_request_id: rid(),
  });
  if (error) throw new Error("ln_pruefen: " + error.message);
  return data;
}

// ---- RPC P4-Korr : Zuordnung du LN sur un Leistungszeitraum (best-effort) ----
async function rpcZeitraumBestaetigen({ lnId }) {
  if (!lnId) { console.warn("[ln-mgmt] RPC ln_zuordnung_bestaetigen übersprungen — ln_id fehlt"); return null; }
  const supabase = await sb();
  const { data, error } = await supabase.rpc("ln_zuordnung_bestaetigen", { p_ln_id: lnId, p_request_id: rid() });
  if (error) throw new Error("ln_zuordnung_bestaetigen: " + error.message);
  return data;
}
async function rpcZeitraumManuell({ lnId, baustelleId, von, bis }) {
  if (!lnId || !baustelleId) { console.warn("[ln-mgmt] RPC ln_zuordnung_manuell übersprungen — id fehlt"); return null; }
  const supabase = await sb();
  const { data, error } = await supabase.rpc("ln_zuordnung_manuell", {
    p_ln_id: lnId, p_baustelle_id: baustelleId, p_von: von, p_bis: bis, p_request_id: rid(),
  });
  if (error) throw new Error("ln_zuordnung_manuell: " + error.message);
  return data;
}

// ============================================================
//  04.09.2026, ronde ABC — LE DOMAINE « ln » EST ENTRÉ DANS LA MATRICE :
//  CETTE PORTE Y RETOURNE.
//
//  CE QUI ÉTAIT MESURÉ (ronde 6, point 11) : le domaine n'existait pas dans
//  `SCHREIB_BEREICHE`, alors ce module portait SA PROPRE liste et sa propre
//  lecture de la surcharge — une matrice de droits recopiée à côté de la
//  matrice de droits. La ronde 7 a posé `ln: { standard: ["master","chefin",
//  "lnb"] }` dans `roles.js` : la liste vit donc à UN seul endroit, et c'est
//  `schreibRollen("ln", …)` qui la rend — surcharge, garde-fou « master n'est
//  jamais retirable » et copie défensive compris.
//
//  Les deux noms restent EXPORTÉS et rendent exactement ce qu'ils rendaient
//  (bancs `agenten-bau-ln-akzeptanz-zuruecknehmen`, `agenten-bau7-ln-schirm-
//  rendu`) : ce qui change, c'est la SOURCE. Le repli sur la liste écrite ici
//  ne sert plus qu'au cas où la table perdrait le domaine — un domaine ABSENT
//  rendrait `[]`, donc « personne ne décide », master compris.
// ============================================================
const LN_STANDARD_REPLI = ["master", "chefin", "lnb"];
export const LN_ENTSCHEIDER_STANDARD = (SCHREIB_BEREICHE.ln
  && Array.isArray(SCHREIB_BEREICHE.ln.standard) && SCHREIB_BEREICHE.ln.standard.length)
  ? [...SCHREIB_BEREICHE.ln.standard]
  : [...LN_STANDARD_REPLI];
export const lnEntscheider = (schreibRechte) => {
  const r = schreibRollen("ln", schreibRechte);
  return r.length ? r : [...LN_ENTSCHEIDER_STANDARD];
};
const lnRolleFehler = (rolle, schreibRechte) => (!rolle
  ? ttFor("de", "Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt")
  : !lnEntscheider(schreibRechte).includes(rolle)
  ? `${ttFor("de", "Nur")} ${lnEntscheider(schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${ttFor("de", "dürfen diese Entscheidung zurücknehmen")}`
  : null);

// Le verrou du mois clos — la MÊME question que partout ailleurs
// (`abschlussRepository.istGeschlossen`), posée avant de rouvrir un document
// sur lequel une facture s'est peut-être déjà appuyée.
const lnMonatVerriegelt = async (monat) => {
  const m = String(monat || "").trim();
  if (!m) return null;
  let zu; try { zu = await abschlussRepository.istGeschlossen(m); } catch { zu = "unlesbar"; } if (!zu && !monatSicherGelesen()) zu = "unlesbar";   // H3 · tour 3 : un registre illisible n'est pas un mois ouvert (décision b) ; le doute sur la CLÉ, lui, ne refuse toujours pas
  return zu === "unlesbar" ? monatSatz(`${MONAT_UNLESBAR} (${m}). Bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann.`) : zu ? monatSatz(`${ttFor("de", "Der Monat")} ${m} ${ttFor("de", "ist geschlossen.")} ${ttFor("de", "Monat wieder öffnen")}`) : null;
};

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S159-1 — LE VERROU DU MOIS CLOS ÉTAIT POSÉ SUR LA
//  MOITIÉ DES PORTES.
//
//  `ablehnen`, `neuZuordnen`, `boxNeuZuordnen`, `akzeptanzZuruecknehmen` et
//  `boxZuordnungAufheben` demandaient le mois ; `akzeptieren`, `alsErhalten`,
//  `boxAkzeptieren`, `boxManuellZuordnen`, `zeitraumAlleZuordnen` et
//  `lnHochladen` ne le demandaient pas. Or c'est le COMMENTAIRE de
//  `neuZuordnen` qui dit pourquoi il faut : « poser une preuve dans un mois
//  clos, c'est fabriquer une preuve que la clôture n'a jamais vue ». Accepter
//  un LN pose le haken sur la Baustelle et rend le chantier facturable ;
//  confirmer un Leistungszeitraum le fait sur une semaine entière d'un coup.
//
//  Le mois vient du paramètre quand l'appelant le connaît (les box, qui
//  portent leur période) et, à défaut, de la CLÉ elle-même — `lnMonatAusKey`,
//  qui lit le jour exact et l'année du dimanche. Aucun appelant n'a donc
//  besoin d'être retouché pour que la porte tienne.
//
//  LE DOUTE NE REFUSE JAMAIS : une clé illisible et un mois absent rendent
//  `null`, exactement comme `lnMonatVerriegelt` le fait déjà.
// ------------------------------------------------------------
// R3.3 — exportiert : « RE setzen ✓ » (hooks.js `reSetzen`) fragt dieselbe Sperre.
export const lnMonatVerriegeltFuer = async (monat, key) => {
  const m = String(monat || "").trim() || lnMonatAusKey(key);
  return lnMonatVerriegelt(m);
};

// R3.5.1 · L-B1 (Inhaber-Entscheid 28.10 11:40Z) — le Lohnmonat clos d'un LN :
// demandé (même autorité que la clôture), NOTÉ, jamais refusé. Le pourquoi
// au long : le bloc « R3.5.1 · L-B1 » en fin de fichier. `lnLohnMonatFuer`
// lit chaque mois de la période, puis le mois de l'appelant ou de la clé ;
// le doute (clé illisible, lecture qui jette) ne note rien.
const lnLohnMonatFuer = (monat, key, von = null, bis = null) =>
  lnLohnMonatZu([...monateImZeitraum(von, bis), String(monat || "").trim() || lnMonatAusKey(key)]);
const lohnVermerk = (m, rueck = false) => (m ? { nachAbschluss: m, vermerk: rueck ? lnNachAbschlussText(m) : lnLohnWirkungText(m) } : {});

// ============================================================
//  05.09.2026 · S06 — LE REFUS PARTAIT SANS ESCALADE.
//
//  MESURÉ À L'ÉCRAN (S06, run 05.09) : `Koordination` — « fonctionnel, vide
//  de toute escalade LN » ; les cloches `einsatzleiter` et `projektmanager`
//  ne recevaient rien. Un Leistungsnachweis refusé ne produisait qu'UNE
//  cloche, au déposant, plus — à partir du 2ᵉ refus seulement — une cloche
//  `dispo:teamleiter`. Le refus du CLIENT (« Donnerstag: nur 9,00 h
//  gemeldet ») n'atteignait donc personne qui puisse le traiter : ni celui
//  qui connaît le terrain (einsatzleiter, qui détient le procès-verbal de
//  retard), ni celui qui décide d'un Nachtrag (projektmanager).
//
//  UNE PROPOSITION, JAMAIS UNE DÉCISION. L'app n'ouvre pas de Nachtrag et ne
//  corrige aucune heure : elle POSE LE FAIT sur la table de la Koordination
//  — `quelle: "auto_vorschlag"`, `besitzerRolle: "einsatzleiter"`, statut
//  `offen` — et laisse les humains trancher. C'est la convention déjà en
//  place pour les Vorschläge repris automatiquement (`vorschlagKey`).
//
//  UNE SEULE ENTRÉE, MÊME APRÈS DEUX REFUS. L'id est DÉTERMINISTE
//  (`ln-abgelehnt:<key>`) : re-refuser, ou revenir après un F5, met à jour
//  l'entrée existante au lieu d'en semer une deuxième — et comme le statut
//  n'est PAS renvoyé, une entrée déjà close par la Koordination ne se
//  rouvre pas toute seule (`todoSpeichern` conserve ce que l'appelant ne
//  nomme pas).
//
//  TOUT EST BEST-EFFORT : une Koordination indisponible ne doit jamais
//  empêcher un refus d'être enregistré — le fait principal est le refus.
// ============================================================
export const LN_ABLEHNUNG_EMPFAENGER = ["einsatzleiter", "projektmanager"];

/** 23.12.2026 : « 2026-12-22 » se lit « 22.12.2026 » ; tout autre texte reste. */
const datumText = (d) => sauber(d).replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1");
export async function lnAblehnungEskalieren({
  key, baustelle = "", wer = "", motiv = "", anzahl = 1, akteur = null, datum = null,
} = {}) {
  if (!key) return null;
  const ort = [sauber(baustelle), datumText(datum)].filter(Boolean).join(" · ") || "Baustelle";
  const titel = `LN abgelehnt: ${ort}`;
  // LAUF 4 ln-l123 L-3 — LE TOUR DANS LE TEXTE : un second refus au même motif
  // écrivait la même cloche à l'identique, qui gardait son « lu » ; l'Einsatzleitung
  // n'était pas réalertée. Le premier refus garde son texte d'avant.
  const text = `${titel}${sauber(motiv) ? " · Grund: " + sauber(motiv) : ""}`
    + `${sauber(wer) ? " · " + sauber(wer) : ""}`
    + `${+anzahl > 1 ? ` · ${+anzahl}×` : ""}`;
  // ① les deux cloches ciblées — elles disent LE FAIT, pas une consigne.
  for (const drole of LN_ABLEHNUNG_EMPFAENGER) {
    try {
      await notificationsRepository.sende({
        an: "dispo:" + drole, typ: "ln_abgelehnt_eskalation", prioritaet: "wichtig",
        id: `ln-abgelehnt-esk:${drole}:${key}`,
        titel, text, ziel: lnEskalationZiel(drole),   // L8 (30.11, C49) : la cible suit le menu du destinataire (eskalationZiel.js)
      });
    } catch (e) { console.warn("[ln-mgmt] eskalation-notif", e); }
  }
  // ② l'entrée de Koordination — une PROPOSITION ouverte, pas une décision.
  let todo = null;
  try {
    const m = await import("../koordination/repository.js");
    todo = await m.koordinationRepository.todoSpeichern({
      id: `ln-abgelehnt:${key}`,
      titel,
      beschreibung: `${sauber(motiv) || "Ohne Grund"}`
        + `${sauber(wer) ? " — " + sauber(wer) : ""}`
        + (anzahl > 1 ? ` (${anzahl}× abgelehnt)` : ""),
      besitzerRolle: "einsatzleiter",
      prioritaet: "wichtig",
      quelle: "auto_vorschlag",
      vorschlagKey: `ln-abgelehnt:${key}`,
      zugewiesenVon: "lnb",
      gesetztVon: akteur || "lnb",
      refTabelle: "ln",
      refId: key,
    });
  } catch (e) { console.warn("[ln-mgmt] eskalation-koordination", e); }
  return { todo, empfaenger: LN_ABLEHNUNG_EMPFAENGER };
}

// ============================================================
//  Façade LN-Management
// ============================================================
const _lnManagementRepositoryRoh = {
  async list() { return sGet(LN_KEY, {}); },

  /** Akzeptieren : coche le LN (le haken est posé par le hook via updateWeek).
   *  Écrit le rec v1 'geprueft' — le LNView v1 le relit à l'identique. */
  async akzeptieren({ key, rec, akteur, baustelle, wer, monat = null, hakenVorher = null }) {
    const schonGeprueft = await schonSo(key, { st: "geprueft" });
    if (schonGeprueft) return { ln: schonGeprueft.ln, rec: schonGeprueft.rec };
    // BUGS-947 S159-1 : accepter pose le haken et rend le chantier facturable.
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : Lohnmonat clos → noté.
    const lz = await lnLohnMonatFuer(monat, key); /* keine Lohnwirkung, plus de refus */ await inzwischenEntschieden(key, rec); const jetztDa = (await sGet(LN_KEY, {}))[key]; if (jetztDa && rec && jetztDa.fileId && rec.fileId && jetztDa.fileId !== rec.fileId) throw new Error(ttFor("de", "Der Nachweis wurde inzwischen ersetzt — bitte die Ansicht neu laden"));   // MOD-LN 1111 · 6 : le Sakra a redéposé pendant la Prüfung — on ne juge pas une pièce que l'écran n'a pas montrée
    if (tablesAktiv())
      await rpcPruefen({ lnId: await lnIdFuer(key, rec), akzeptiert: true }).catch((e) => console.error("[ln-mgmt] RPC", e));
    const neuRec = {
      ...(rec && rec.st !== "excel" ? rec : {}),
      st: "geprueft",
      pruefer: akteur || "LN-Management",
      pruefTs: new Date().toISOString(), ...(Array.isArray(hakenVorher) ? { hakenVorher: hakenVorher.filter((d) => Number.isInteger(d) && d >= 0 && d < 7) } : {}),   // REV-LN 1111 · P062 (TRANCHÉ) : les croix du plan d'AVANT l'acceptation — la reprise les laisse
    };
    delete neuRec.verdachtFalschZugeordnet;
    const ln = await setRec(key, neuRec);
    await logEreignis({ aktion: "ln_akzeptiert", akteur, ref: key, details: { baustelle, wer, ...lohnVermerk(lz) } }); lnGlockenAus(lnGlockenNachAkzeptanz(key)); lnAbgelehntEintragSchliessen(key, akteur);   // NUIT 1121 : jugé — ses cloches tombent (tâche de fond, glockenNachEntscheidung.js)
    return { ln, rec: neuRec, lohnMonatZu: lz || null };
  },

  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : UN LN ACCEPTÉ S'INVALIDE.
  //
  //  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, ligne 92) :
  //  `akzeptieren` (juste au-dessus) écrit `st:"geprueft"` — le document est
  //  validé, le haken tombe sur la Baustelle, le chantier devient facturable.
  //  La seule reprise vivait DANS LE LEGACY (`App.jsx:6960-6963`, un `<select>`
  //  de `LN_STATI` sans motif, sans trace, sans rôle) : dans le module que le
  //  LN-Management utilise vraiment, la carte acceptée ne portait plus qu'une
  //  chip. Un LN accepté sur la mauvaise Baustelle, ou accepté avant qu'on
  //  s'aperçoive qu'il manquait une page, restait « geprueft » pour toujours —
  //  et une facture partait dessus.
  //
  //  LA REPRISE REMET LE LN « À PRÜFEN » (`hochgeladen` → lnStatus
  //  « eingereicht ») : le fichier reste, le Sakra n'est pas accusé, le
  //  LN-Manager reprend son examen. Rien n'est effacé — `akzeptanzZurueck`
  //  garde qui avait accepté, quand, et pourquoi on est revenu dessus.
  //
  //  LE RÔLE. Le domaine « ln » n'existe pas dans `SCHREIB_BEREICHE`
  //  (src/lib/roles.js n'appartient pas à cette session) : la liste ci-dessous
  //  est celle que l'audit nomme pour cette décision — master, chefin, lnb —
  //  et elle LIT DÉJÀ la surcharge `schreibRechte.ln`. Le jour où le domaine
  //  entre dans la matrice, cette porte le suit sans être retouchée.
  // ============================================================
  async akzeptanzZuruecknehmen({ key, rec, grund, akteur, rolle = null, schreibRechte = null,
    monat = null, baustelle, wer, maId = null, sprache = "de" }) {
    const rf = lnRolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!grund || !String(grund).trim()) throw new Error(ttFor("de", "Grund ist Pflicht"));
    if (!key) throw new Error("LN nicht gefunden");
    const ln = await sGet(LN_KEY, {});
    await inzwischenEntschieden(key, rec); const alt = ln[key] || rec || null;   // AUDIT ba-13 ln-04 : P062-1, et le stock passe avant l'écran
    // 11.09.2026 (agent des gestes libres F3, mesuré deux fois sur le staging) : la carte disait
    // « ✓ AKZEPTIERT » et le bouton « ↩ Entscheidung zurücknehmen » était offert, mais cette porte
    // n'acceptait que `geprueft` ; or « per WhatsApp erhalten » (alsErhalten) écrit `whatsapp` et
    // l'import Excel `excel`, les trois que mapStatus rend « akzeptiert ». Tout LN accepté par le
    // LN-Management hors app était donc irréprenable, et l'écran le promettait quand même. La
    // reprise rend un LN numérique à « hochgeladen » (le fichier reste) et un LN reçu hors app à
    // « angefordert » (st vide : rien n'a jamais été déposé dans l'app).
    // 24.09.2026 : la liste vit dans logic.js, que l'écran lit aussi pour
    // n'offrir ce bouton que là où cette porte l'acceptera.
    if (!lnRecAkzeptiert(alt)) throw new Error(ttFor("de", "Dieser LN ist nicht akzeptiert"));
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung)
    const lz = await lnLohnMonatFuer(monat, key); // le mois clos se NOTE (« nach Abschluss »)
    const jetzt = new Date().toISOString();
    const neuRec = {
      ...alt,
      st: alt.st === "geprueft" ? "hochgeladen" : "",
      pruefer: undefined, pruefTs: undefined,
      akzeptanzZurueck: { von: akteur || "LN-Management", ts: jetzt, grund: String(grund).trim(),
        warPruefer: alt.pruefer || null, warPruefTs: alt.pruefTs || null },
    };
    const neuLn = await setRec(key, neuRec);
    await logEreignis({ aktion: "ln_akzeptanz_zurueckgenommen", akteur, ref: key,
      vorher: "akzeptiert", nachher: "eingereicht", grund: String(grund).trim(),
      details: { baustelle, wer, warPruefer: neuRec.akzeptanzZurueck.warPruefer, ...lohnVermerk(lz, true) } });
    // La cloche part à celui qui a déposé le LN : son document redevient à
    // examiner, il doit pouvoir répondre. `id` déterministe (notifications/
    // repository.js:270) — reprendre deux fois le même LN ne sonne qu'une fois.
    try {
      if (maId) await notificationsRepository.sende({
        an: "ma:" + maId, typ: "ln_akzeptanz_zurueck", prioritaet: "wichtig",
        id: `ln-akzeptanz-zurueck:${key}`,
        titel: ttFor(sprache || "de", "Entscheidung zurückgenommen"),
        text: `${baustelle || ""} — ${String(grund).trim()}`,
        ziel: { tab: "antr", bereich: "ln" },
      });
    } catch (e) { console.warn("[ln-mgmt] notification", e); }
    return { ln: neuLn, rec: neuRec, lohnMonatZu: lz || null, nachAbschluss: !!lz };
  },

  // ============================================================
  //  04.09.2026 — S77 : LE CHANTIER A DISPARU, LE NACHWEIS RESTE JUSTE.
  //
  //  CE QUI ÉTAIT MESURÉ : quand une Baustelle sort du plan — annulée par le
  //  client, replanifiée ailleurs, effacée d'un Wochenplan — le LN ACCEPTÉ qui
  //  la couvrait restait coché sur un jour qui n'existe plus. Les deux seules
  //  portes de retour ACCUSENT quelqu'un : `ablehnen` somme le Sakra de
  //  corriger (cloche « abgelehnt », compteur d'escalade), `akzeptanzZurueck-
  //  nehmen` remet le document « à prüfen » et prévient le Sakra que sa pièce
  //  est réexaminée. Ici PERSONNE N'EST EN FAUTE : le document est bon, le
  //  Prüfer avait raison, c'est le chantier qui est parti.
  //
  //  DÉCOUPLER N'EST NI REFUSER NI REPRENDRE. Le rec garde son fichier, son
  //  Prüfer et son heure d'acceptation (`warPruefer` / `warPruefTs`), et
  //  reçoit `entkoppelt` : qui, quand, pourquoi, et quelle Baustelle a disparu.
  //  Le statut retombe sur `hochgeladen` — « déposé, à réattribuer » — parce
  //  que c'est le seul état que les lecteurs v1 savent lire (`mapStatus`), et
  //  parce que la suite est une RÉATTRIBUTION (`neuZuordnen`), pas un examen à
  //  refaire. Le compteur `anzahlAblehnungen` n'est pas touché : un chantier
  //  disparu n'est pas un rejet, et il ne doit jamais nourrir l'escalade.
  //
  //  Même trilogie que les autres reprises LN : rôle du domaine « ln », motif
  //  obligatoire, verrou du mois clos (une facture s'est peut-être appuyée sur
  //  ce jour) — plus la cloche au Sakra QUAND ON LE CONNAÎT, avec des mots qui
  //  ne l'accusent pas.
  // ============================================================
  async entkoppeln({ key, rec, grund, akteur, rolle = null, schreibRechte = null,
    monat = null, baustelle, wer, maId = null, sprache = "de" }) {
    const rf = lnRolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!grund || !String(grund).trim()) throw new Error(ttFor("de", "Grund ist Pflicht"));
    if (!key) throw new Error("LN nicht gefunden");
    const ln0 = await sGet(LN_KEY, {});
    await inzwischenEntschieden(key, rec); const alt = ln0[key] || rec || null;   // AUDIT ba-13 ln-05 : P062-1, et le stock passe avant l'écran
    if (!alt || alt.st !== "geprueft") throw new Error(ttFor("de", "Dieser LN ist nicht akzeptiert"));
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung)
    const lz = await lnLohnMonatFuer(monat, key); // le mois clos se NOTE (« nach Abschluss »)
    const jetzt = new Date().toISOString();
    const neuRec = {
      ...alt,
      st: "hochgeladen",
      pruefer: undefined, pruefTs: undefined,
      entkoppelt: { von: akteur || "LN-Management", ts: jetzt, grund: String(grund).trim(),
        warPruefer: alt.pruefer || null, warPruefTs: alt.pruefTs || null,
        warBaustelle: baustelle || "" },
    };
    const ln = await setRec(key, neuRec);
    await logEreignis({ aktion: "ln_entkoppelt", akteur, ref: key,
      vorher: "akzeptiert", nachher: "entkoppelt", grund: String(grund).trim(),
      details: { baustelle, wer, warPruefer: neuRec.entkoppelt.warPruefer, ...lohnVermerk(lz, true) } });
    // La cloche NE REPROCHE RIEN : elle informe celui qui a déposé la pièce
    // que son chantier a disparu du plan et que son Nachweis attend une
    // nouvelle affectation. `id` déterministe — découpler deux fois le même LN
    // ne sonne qu'une fois.
    try {
      if (maId) await notificationsRepository.sende({
        an: "ma:" + maId, typ: "ln_entkoppelt", prioritaet: "normal",
        id: `ln-entkoppelt:${key}`,
        titel: ttFor(sprache || "de", "Baustelle entfallen — Nachweis wird neu zugeordnet"),
        text: `${baustelle || ""} — ${String(grund).trim()}`,
        ziel: { tab: "antr", bereich: "ln" },
      });
    } catch (e) { console.warn("[ln-mgmt] notification", e); }
    return { ln, rec: neuRec, lohnMonatZu: lz || null, nachAbschluss: !!lz };
  },

  /** Ablehnen avec motif standardisé + note libre → le Sakra est sommé de
   *  corriger. Compte les rejets ; escalade Teamleiter à partir du 2ᵉ. */
  async ablehnen({ key, rec, grundId, note, akteur, baustelle, wer, maId, sprache, datum = null }) {
    // 17.09.2026 (Gate Sweep ⑤) — UN REFUS NOMME SON MOTIF. Le motif est SOIT
    // celui du catalogue (`grundId`, que l'écran pose d'office), SOIT la note
    // libre — c'est celui qui doit corriger qui les lit, et « abgelehnt » sans
    // un mot ne se corrige pas. Les deux vides, en revanche, ne disent rien.
    if (!String(grundId || "").trim() && !String(note || "").trim())
      throw new Error("Grund ist Pflicht");
    // 17.09.2026 (Gate Sweep ④) — un mois clos ne se rejuge pas : une facture
    // s'appuie peut-être déjà sur ce Nachweis. R3.5.1 L-B1 (Inhaber-Entscheid
    // 28.10 11:40Z) : juger un LN n'écrit pas le Lohn — le refus passe, noté.
    const lz = await lnLohnMonatFuer(String(datum || "").slice(0, 7), key);
    // 17.09.2026 (Gate Sweep ⑦) — LE DOUBLE CLIC, PAS LE SECOND JUGEMENT. Un
    // même Nachweis PEUT être refusé deux fois : c'est le n°211 (« le refus ne
    // se comptait pas »), et le compteur doit avancer — deux refus, deux
    // jugements. Ce qu'on arrête ici est le doigt qui glisse : le MÊME refus,
    // le MÊME motif, à quelques secondes. Au-delà, c'est une décision.
    const schonAbgelehnt = await schonSo(key,
      { st: "abgelehnt", grundId: grundId || "", note: note || "" });
    // LE DISCRIMINANT EST L'ÉTAT QUE L'APPELANT A VU. Un second jugement part
    // de l'écran RAFRAÎCHI : son `rec` porte le compteur du premier refus. Un
    // double clic, lui, parle encore de l'état d'AVANT — il propose un refus
    // sur un Nachweis qu'il croit non refusé. C'est celui-là qu'on arrête.
    const veraltet = !!schonAbgelehnt
      && (((rec && rec.anzahlAblehnungen) || 0)
        < ((schonAbgelehnt.rec || {}).anzahlAblehnungen || 0));
    if (veraltet) return { ln: schonAbgelehnt.ln, rec: schonAbgelehnt.rec, eskalation: false }; await inzwischenEntschieden(key, rec); const jetztDa = (await sGet(LN_KEY, {}))[key]; if (jetztDa && rec && jetztDa.fileId && rec.fileId && jetztDa.fileId !== rec.fileId) throw new Error(ttFor("de", "Der Nachweis wurde inzwischen ersetzt — bitte die Ansicht neu laden"));   // MOD-LN 1111 · 6
    if (tablesAktiv())
      await rpcPruefen({ lnId: await lnIdFuer(key, rec), akzeptiert: false, grundId, note }).catch((e) => console.error("[ln-mgmt] RPC", e));
    // ------------------------------------------------------------
    //  16.10.2026 · BUGS-947 S159-2 — LE COMPTEUR DE REFUS SE LISAIT À
    //  L'ÉCRAN.
    //
    //  `anzahl` partait du `rec` que l'APPELANT a vu. La garde du dessus
    //  (`veraltet`) n'arrête un écran périmé que si le motif ET la note sont
    //  les MÊMES : un second refus avec un autre motif, décidé depuis un
    //  écran qui n'avait pas été rafraîchi, écrivait donc 1 par-dessus un 2
    //  déjà stocké. C'est le seuil d'escalade Teamleiter
    //  (LN_ESKALATION_SCHWELLE) qui se perdait là — le n°211 (« le refus ne se
    //  comptait pas ») sous une autre forme. On prend le PLUS GRAND des deux :
    //  l'écran peut être en retard, il n'est jamais en avance.
    // ------------------------------------------------------------
    const gespeichert = (await sGet(LN_KEY, {}))[key] || null;
    const anzahl = Math.max(
      (gespeichert && Number(gespeichert.anzahlAblehnungen)) || 0,
      (rec && Number(rec.anzahlAblehnungen)) || 0,
    ) + 1;
    const neuRec = {
      ...(rec && rec.st !== "excel" ? rec : {}),
      st: "abgelehnt",
      motiv: grundLabel(grundId),
      grundId: grundId || "",
      note: note || "",
      anzahlAblehnungen: anzahl,
      pruefer: akteur || "LN-Management",
      pruefTs: new Date().toISOString(),
    };
    delete neuRec.verdachtFalschZugeordnet;
    const ln = await setRec(key, neuRec);
    const eskalation = anzahl >= LN_ESKALATION_SCHWELLE;
    await logEreignis({ aktion: "ln_abgelehnt", akteur, ref: key, details: { baustelle, wer, grundId, note, anzahl, eskalation, ...lohnVermerk(lz) } }); lnGlockenAus(lnGlockenNachAblehnung(key));   // NUIT 1121 : jugé — « eingereicht » tombe, le refus sonne juste après sous d'autres ids
    // AUDIT 24.07 : le refus était seulement JOURNALISÉ. Celui qui a déposé le
    // LN n'en savait rien — il ne pouvait donc jamais en fournir un corrigé, et
    // le chantier restait non facturable sans que personne ne s'en aperçoive.
    const L = sprache || "de";
    // ------------------------------------------------------------
    //  Test final 10.08 · S-083 — LE MOTIF DOIT PARLER SA LANGUE.
    //
    //  Mesuré en production, Sakra en roumain : l'ENVELOPPE arrivait
    //  traduite — « Dovadă de prestație respinsă · Dovada ta de prestație
    //  (LN) a fost respinsă » — et le MOTIF, seul contenu actionnable,
    //  restait en allemand : « Unleserlich / schlechte Qualität ». Sept
    //  motifs au catalogue, aucun traduit nulle part. Celui qui doit
    //  corriger lisait donc une phrase polie dans sa langue et une consigne
    //  dans une autre.
    //
    //  Le motif STANDARDISÉ appartient à l'app : il se traduit. La NOTE
    //  libre, non — un humain l'a écrite dans ses mots, et l'app n'invente
    //  pas sa traduction. Le Sakra reçoit donc sa consigne dans sa langue,
    //  et le commentaire tel qu'il a été écrit.
    //
    //  UN MOTIF PAR DESTINATAIRE. Trouvé en vérifiant la correction
    //  ci-dessus, en production : l'escalade partait au Teamleiter avec le
    //  motif traduit pour le SAKRA — « Ilizibil / calitate slabă » dans la
    //  cloche allemande de la coordination. Traduire, c'est traduire POUR
    //  QUELQU'UN ; un texte n'a pas une langue, il a un lecteur.
    // ------------------------------------------------------------
    const motivFuer = (lang) =>
      [ttFor(lang, grundLabel(grundId)), String(note || "").trim()].filter(Boolean).join(" — ");
    const motiv = motivFuer(L);           // pour le Sakra
    const motivIntern = motivFuer("de");  // pour la coordination (langue du bureau)
    try {
      if (maId)
        await notificationsRepository.sende({
          an: "ma:" + maId, typ: "ln_abgelehnt", prioritaet: "wichtig",
          id: `ln-abgelehnt:${key}`,
          titel: ttFor(L, "Leistungsnachweis abgelehnt"),
          text: `${ttFor(L, "Dein Leistungsnachweis wurde abgelehnt")} · ${baustelle || ""}`
            + `${motiv ? " — " + motiv : ""}`
            // LAUF 4 ln-l123 L-3 — le tour : le second refus au même motif réveille le Sakra.
            + `${+anzahl > 1 ? ` (${+anzahl}×)` : ""}`,
          ziel: { tab: "antr", bereich: "ln" },
        });
      // Escalade : au-delà du seuil, ce n'est plus une affaire entre deux
      // personnes — la coordination doit reprendre la main.
      if (eskalation)
        await notificationsRepository.sende({
          an: "dispo:teamleiter", typ: "ln_eskalation", prioritaet: "kritisch",
          id: `ln-eskalation:${key}`,
          titel: `LN ${anzahl}× abgelehnt — Eskalation`,
          text: `${baustelle || "Baustelle"}${wer ? " · " + wer : ""}${motivIntern ? " — " + motivIntern : ""}.`,
          ziel: { view: "ln" },
        });
    } catch (e) { console.warn("[ln-mgmt] notification", e); }
    // S06 (05.09) — l'escalade part DÈS LE PREMIER refus : les deux cloches
    // qui peuvent agir (einsatzleiter, projektmanager) et l'entrée ouverte de
    // Koordination. Best-effort : le refus est déjà écrit.
    const eskaliert = await lnAblehnungEskalieren({
      key, baustelle, wer, motiv: motivIntern, anzahl, akteur, datum,
    });
    return { ln, rec: neuRec, eskalation, anzahl, eskaliert, lohnMonatZu: lz || null };
  },

  /** Re-Zuordnung : un LN juste mais mal affecté est déplacé vers le bon
   *  Baustellen-Tag. Le statut redevient « à prüfen » (le nouveau haken sera
   *  posé après acceptation) ; l'ancien haken est retiré par le hook.
   *
   *  ============================================================
   *  05.09.2026 — S99 · LA SEULE PORTE LN QUI NE DEMANDAIT PAS LE MOIS.
   *
   *  MESURÉ (S99, porte 2) : « Kemal (lnb) tente de re-zuordnen
   *  P-LN-HANAU-37 à un autre chantier — refus motivé ». Le refus n'existait
   *  pas. Les TROIS reprises voisines de ce même repository —
   *  `akzeptanzZuruecknehmen`, `entkoppeln`, `boxZuordnungAufheben` —
   *  appellent toutes `lnMonatVerriegelt` avant d'écrire. La RÉAFFECTATION,
   *  qui est pourtant le geste le plus lourd des quatre (elle retire le LN
   *  d'un jour ET le pose sur un autre : un haken décoché, un second coché),
   *  ne posait la question NULLE PART.
   *
   *  DEUX MOIS, PAS UN. Une réaffectation touche deux jours : celui d'où le
   *  LN part et celui où il arrive. Un seul des deux suffit à interdire —
   *  sortir un LN d'un septembre clos vide la preuve d'une facture déjà
   *  partie ; en poser un dans un septembre clos fabrique une preuve que la
   *  clôture n'a jamais vue. On demande donc pour les deux.
   *
   *  LE DOUTE NE REFUSE JAMAIS : `lnMonatVerriegelt` rend `null` sur un mois
   *  inconnu — les appelants qui ne savent pas dater (imports, bancs
   *  historiques) écrivent comme avant. C'est l'écran qui sait, et qui passe.
   *  ============================================================ */
  /** @rueckweg entkoppeln — un LN rattaché se détache. */
  async neuZuordnen({ vonKey, zielKey, rec, akteur, vonBaustelle, zielBaustelle,
    monat = null, zielMonat = null }) {
    if (vonKey === zielKey) return { ln: await sGet(LN_KEY, {}), rec, unveraendert: true };
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 14:5xZ) : passe après la clôture, sans Lohnwirkung ; les DEUX mois demandés, le premier
    const lz = (await lnLohnMonatFuer(monat, vonKey)) // clos se note (« nach Abschluss »)
      || (await lnLohnMonatFuer(zielMonat, zielKey));
    const ln = await sGet(LN_KEY, {});
    if (!(vonKey in ln) && ln[zielKey] && ln[zielKey].umgehaengtVon === vonKey) return { ln, rec: ln[zielKey], unveraendert: true }; // R3.5.1 : le 2ᵉ clic trouve le LN déjà déplacé — rien n'est réécrit (gate-sweep DOUBLE CLICK)
    const neu = { ...ln }; if (ln[zielKey] && ["hochgeladen", "digital", "geprueft", "whatsapp", "excel"].includes(ln[zielKey].st) && !lnRecZaehltNicht(ln[zielKey])) throw new Error(ttFor("de", "Am Ziel liegt bereits ein Leistungsnachweis — zuerst dort entfernen oder die Entscheidung zurücknehmen"));   // MOD-LN 1111 · 4 : le Nachweis du jour cible (déposé ou accepté) disparaissait sans corbeille ni trace
    const moved = {
      ...(rec || {}),
      st: rec && rec.st === "digital" ? (lnDigitalOhneDokumentAn() ? (istDigitalOhneDokument(rec) ? "" : "hochgeladen") : "digital") : "hochgeladen",   // AUDIT ba-13 ln-06 : « whatsapp » est une décision, elle ne suit pas le LN sur un autre chantier ; M3 08.12 (clé ln:digital_ohne_dokument_zaehlt_nicht_1208, AUS = hier) : « digital » ne se recopie plus — avec pièce « hochgeladen », sans pièce « fehlt »
      pruefer: undefined, pruefTs: undefined,
      umgehaengtVon: vonKey, umgehaengtVonBaustelle: vonBaustelle || "",
      umgehaengtAm: new Date().toISOString(),
    };
    delete moved.verdachtFalschZugeordnet;
    // REV-LN 1111 · 22-ln.md (b) : la pièce REFUSÉE du jour cible va à la corbeille du rec déplacé, pas au néant (§7 « on archive »)
    const zielAlt = ln[zielKey] && ln[zielKey].fileId ? ln[zielKey] : null;
    const zielErsetzt = zielAlt ? { fileId: zielAlt.fileId, fname: zielAlt.fname || "", st: zielAlt.st || null } : null;
    if (zielErsetzt && !(moved.dateiPapierkorb && moved.dateiPapierkorb.fileId)) moved.dateiPapierkorb = { fileId: zielErsetzt.fileId, fname: zielErsetzt.fname, von: akteur || "LN-Management", ts: moved.umgehaengtAm, grund: "Am Ziel ersetzt (Neu-Zuordnung)" };
    delete neu[vonKey];
    neu[zielKey] = moved;
    await sSet(LN_KEY, neu, vonKey !== zielKey ? { entfernen: [vonKey] } : undefined);   // 3.5.4 (Listen-Wache) : le déplacement retire vonKey, annoncé
    await logEreignis({
      aktion: "ln_neu_zugeordnet", akteur, ref: zielKey,
      details: { vonKey, zielKey, vonBaustelle, zielBaustelle, ...(zielErsetzt ? { zielErsetzt } : {}), ...lohnVermerk(lz, true) },
    });
    return { ln: neu, rec: moved, lohnMonatZu: lz || null, nachAbschluss: !!lz };
  },

  /** P4-Korr — accepte le Vorschlag de Leistungszeitraum d'une Baustellenbox :
   *  la Zuordnung couvre TOUT le span (les haken LN de chaque jour du Zeitraum
   *  sont posés par le hook via updateWeek). Écrit la box rec `${tag}|${bi}|box`
   *  (inerte pour les lecteurs v1) + Verlauf. En 'tables' : RPC best-effort. */
  /** @rueckweg akzeptanzZuruecknehmen — une acceptation se reprend. */
  async boxAkzeptieren({ tag, bi, von, bis, vonD, bisD, tage, baustelle, akteur, lnId, monat = null }) {
    const frei = await boxTageFrei({ tag, bi, tage, vonD, bisD }), schonBox = await schonSo(boxKey(tag, bi),
      { typ: "vorschlag", bestaetigt: true, von: von || null, bis: bis || null });
    if (schonBox && gleicheTage(notierteTage(schonBox.rec), frei.ab)) return { ln: schonBox.ln, rec: schonBox.rec };
    // BUGS-947 S159-1 : la confirmation couvre TOUTE la période — chacun de
    // ses mois est demandé, pas seulement celui du premier jour.
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : un mois clos se note,
    // il ne refuse plus (keine Lohnwirkung).
    const lz = await lnLohnMonatFuer(monat, boxKey(tag, bi), von, bis);
    if (tablesAktiv())
      await rpcZeitraumBestaetigen({ lnId }).catch((e) => console.error("[ln-mgmt] RPC", e));
    const rec = {
      typ: "vorschlag", bestaetigt: true, von: von || null, bis: bis || null,
      vonD, bisD, tage: frei.tage, ...notiz(frei.ab), akteur: akteur || "LN-Management",
      ts: new Date().toISOString(), baustelle: baustelle || "",
    };
    const ln = await setRec(boxKey(tag, bi), rec);
    await logEreignis({ aktion: "ln_zeitraum_akzeptiert", akteur, ref: boxKey(tag, bi),
      details: { baustelle, von, bis, anzahl: anzahlVon(tage, frei), ...notiz(frei.ab), ...lohnVermerk(lz) } });
    return { ln, rec, lohnMonatZu: lz || null };
  },

  /** P4-Korr — Zuordnung manuelle d'une Baustellenbox : la période (et, côté
   *  tables, la Baustelle) est ajustée par le LN-Manager puis confirmée d'emblée.
   *  Les jours retenus sont cochés, les autres décochés (par le hook). */
  /** @rueckweg boxZuordnungAufheben — une affectation manuelle se défait. */
  async boxManuellZuordnen({ tag, bi, von, bis, vonD, bisD, tage, baustelle, baustelleId, akteur, lnId, monat = null }) {
    if (schalterAn("ln.box_manuell_nur_ln")) { const nein = torWache("ln")("boxManuellZuordnen"); if (nein) throw new Error(nein); }   /* AUDIT ba-13 ln-08 : confirmer la période vaut acceptation — sous AN, seul un profil « ln » */ const frei = await boxTageFrei({ tag, bi, tage, vonD, bisD }), schonManuell = await schonSo(boxKey(tag, bi),
      { typ: "manuell", bestaetigt: true, von: von || null, bis: bis || null });
    if (schonManuell && gleicheTage(notierteTage(schonManuell.rec), frei.ab)) return { ln: schonManuell.ln, rec: schonManuell.rec };
    // BUGS-947 S159-1 / R3.5.1 L-B1 : même règle que `boxAkzeptieren`, même geste
    // — chaque mois de la période est demandé ; un mois clos se note, il ne
    // refuse plus (Inhaber-Entscheid 28.10 11:40Z).
    const lz = await lnLohnMonatFuer(monat, boxKey(tag, bi), von, bis);
    if (tablesAktiv())
      await rpcZeitraumManuell({ lnId, baustelleId, von, bis }).catch((e) => console.error("[ln-mgmt] RPC", e));
    const rec = {
      typ: "manuell", bestaetigt: true, von: von || null, bis: bis || null,
      vonD, bisD, tage: frei.tage, ...notiz(frei.ab), akteur: akteur || "LN-Management",
      ts: new Date().toISOString(), baustelle: baustelle || "",
    };
    const ln = await setRec(boxKey(tag, bi), rec);
    await logEreignis({ aktion: "ln_zeitraum_manuell", akteur, ref: boxKey(tag, bi),
      details: { baustelle, von, bis, anzahl: anzahlVon(tage, frei), ...notiz(frei.ab), ...lohnVermerk(lz) } });
    return { ln, rec, lohnMonatZu: lz || null };
  },

  /** P4-Korr — Leistungszeitraum sur PLUSIEURS Baustellen (Wortlaut §86 :
   *  einstellen le Zeitraum → attribué à TOUS les chantiers de la période). Le
   *  hook a déjà coché le haken LN sur les jours couverts de chaque box (via
   *  updateWeek) ; ici on persiste EN UNE PASSE les box recs des boxes
   *  entièrement couvertes (confirmation manuelle) + le Verlauf. Miroir KV du
   *  RPC ln_zeitraum_zuordnen. */
  /** @rueckweg boxZuordnungAufheben — ce qu'une période a rattaché en bloc se défait pièce par pièce. */
  async zeitraumAlleZuordnen({ tag, von, bis, boxRecs: alleRecs = [], baustellen = [], anzahlTage = 0, akteur, anr = null, tageJeBox = [] }) {
    // BUGS-947 S159-1 : cette porte rattache une période à TOUS les chantiers
    // qu'elle couvre, d'un seul geste. Chacun de ses mois est demandé ;
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : un mois clos se note.
    const lz = await lnLohnMonatFuer(null, null, von, bis);
    const ln = await sGet(LN_KEY, {});
    // 24.12.2026 — les jours refusés restent refusés, dans chaque Kasten (`tageJeBox` : [{ bi, tage }], aussi les Kasten couverts en partie).
    const abJe = Object.fromEntries((tageJeBox || []).map((x) => [x.bi, abgelehnteTage(ln, { tag, ...x })])), abAnzahl = Object.values(abJe).reduce((n, x) => n + x.length, 0);
    if (abAnzahl && tageJeBox.every((x) => abJe[x.bi].length === x.tage.length)) throw new Error(ttFor("de", ALLE_ABGELEHNT));
    const boxRecs = alleRecs.map(({ key, rec }) => { const bi = Number(String(key).split("|").at(-2)), f = ohneAbgelehnte(ln, { tag, bi, tage: rec.tage, vonD: rec.vonD, bisD: rec.bisD }); return { key, rec: f.ab.length ? { ...rec, tage: f.tage, ...notiz(f.ab) } : rec, leer: f.ab.length > 0 && !f.tage.length }; }).filter((x) => !x.leer);
    // 17.09.2026 (Gate Sweep ⑦) — le même bloc, deux fois, n'est pas deux
    // rattachements : si chaque box porte déjà son rec, rien n'est réécrit et
    // le Verlauf ne reçoit pas une seconde ligne pour le même geste.
    const alleSchon = boxRecs.length > 0 && boxRecs.every(({ key, rec }) => {
      const a = (ln && ln[key]) || null;
      return a && a.typ === rec.typ && String(a.von || "") === String(rec.von || "")
        && String(a.bis || "") === String(rec.bis || "") && !!a.bestaetigt === !!rec.bestaetigt && gleicheTage(notierteTage(a), notierteTage(rec));
    });
    if (alleSchon) return { ln, abgelehnt: abJe };
    const neu = { ...ln };
    for (const { key, rec } of boxRecs) neu[key] = rec;
    await sSet(LN_KEY, neu);
    const perAnr = !!(anr && String(anr).trim());
    await logEreignis({ aktion: perAnr ? "ln_anr_zugeordnet" : "ln_zeitraum_alle", akteur,
      ref: perAnr ? `${tag}|anr|${anr}` : `${tag}|zeitraum`,
      details: { von: von || null, bis: bis || null, ...(perAnr ? { anr } : {}),
        anzahlBaustellen: baustellen.length, baustellen, anzahlTage: anzahlTage - abAnzahl, ...(abAnzahl ? { abgelehnteTage: abAnzahl } : {}), ...lohnVermerk(lz) } });
    return { ln: neu, abgelehnt: abJe, lohnMonatZu: lz || null };
  },

  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : UN LEISTUNGSZEITRAUM CONFIRMÉ SE RETIRE
  //  (audit SZENARIEN-100, ligne 95).
  //
  //  CE QUI ÉTAIT MESURÉ : `boxAkzeptieren` / `boxManuellZuordnen` posent le
  //  haken LN sur TOUS les jours du Zeitraum d'un coup — c'est tout leur
  //  intérêt, et c'est aussi tout le danger. Un Zeitraum confirmé sur la
  //  mauvaise box couvrait une semaine entière de prestations comme
  //  « justifiées », et la seule sortie offerte était la RÉAFFECTATION
  //  (`boxNeuZuordnen`) : il fallait donc désigner une AUTRE Baustelle pour
  //  défaire une attribution qui n'aurait dû exister nulle part. Aucun bouton
  //  ne disait simplement « ce LN ne couvre pas cette période ».
  //
  //  LA REPRISE NE DÉTRUIT RIEN : le box rec reste, `bestaetigt` retombe à
  //  `false`, et `zuordnungZurueck` garde qui avait confirmé, quand, et
  //  pourquoi on est revenu dessus. Les jours redeviennent « ohne LN » — c'est
  //  le hook qui décoche, comme il coche à l'aller. Rôle habilité (même liste
  //  que les autres reprises LN), motif obligatoire, verrou du mois clos : une
  //  facture s'est peut-être déjà appuyée sur cette période.
  // ============================================================
  async boxZuordnungAufheben({ tag, bi, grund, akteur, rolle = null, schreibRechte = null,
    monat = null, baustelle }) {
    const rf = lnRolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!grund || !String(grund).trim()) throw new Error(ttFor("de", "Grund ist Pflicht"));
    const key = boxKey(tag, bi);
    const ln0 = await sGet(LN_KEY, {});
    const alt = ln0[key] || null;
    if (!alt || !alt.bestaetigt)
      throw new Error(ttFor("de", "Für diese Baustelle ist kein Leistungszeitraum bestätigt"));
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung)
    const lz = await lnLohnMonatFuer(monat, key, alt.von, alt.bis); // noté « nach Abschluss »
    const jetzt = new Date().toISOString();
    const neuRec = { ...alt, bestaetigt: false, tage: [],
      zuordnungZurueck: { von: akteur || "LN-Management", ts: jetzt, grund: String(grund).trim(),
        warTage: Array.isArray(alt.tage) ? alt.tage : [],
        warVon: alt.von || null, warBis: alt.bis || null, warAkteur: alt.akteur || null } };
    const ln = await setRec(key, neuRec);
    await logEreignis({ aktion: "ln_zeitraum_aufgehoben", akteur, ref: key,
      vorher: "bestaetigt", nachher: "offen", grund: String(grund).trim(),
      details: { baustelle, von: alt.von || null, bis: alt.bis || null,
        anzahl: (Array.isArray(alt.tage) ? alt.tage : []).length, ...lohnVermerk(lz, true) } });
    return { ln, rec: neuRec, lohnMonatZu: lz || null, nachAbschluss: !!lz };
  },

  /** P4-Korr — réassignation d'un LN de Baustellenbox à une AUTRE Baustellenbox
   *  (Wortlaut §86 : « sil est deja assigné … reassigner a un nouveau
   *  chantier »). Le hook décoche l'ancienne box et coche la nouvelle (updateWeek) ;
   *  ici on déplace le box rec et journalise.
   *
   *  05.09.2026 — S99 : même trou que `neuZuordnen`, même bouchon. Une box
   *  couvre un Leistungszeitraum ENTIER : la réaffecter décoche puis recoche
   *  une semaine de haken d'un coup. Les deux mois sont demandés. */
  /** @rueckweg boxZuordnungAufheben — une réaffectation se défait comme la première. */
  async boxNeuZuordnen({ vonBoxKey, zielBoxKey, rec, akteur, vonBaustelle, zielBaustelle,
    monat = null, zielMonat = null }) {
    if (vonBoxKey === zielBoxKey) return { ln: await sGet(LN_KEY, {}), unveraendert: true };
    // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 14:5xZ) : une réaffectation après la
    // clôture passe, sans Lohnwirkung ; les DEUX mois sont demandés, le premier
    const lz = (await lnLohnMonatFuer(monat, vonBoxKey)) // clos se note (« nach Abschluss »)
      || (await lnLohnMonatFuer(zielMonat, zielBoxKey));
    // ------------------------------------------------------------
    //  16.10.2026 · BUGS-947 S159-4 — UNE BOX SANS RATTACHEMENT SE
    //  RÉAFFECTAIT, ET COUVRAIT ALORS TOUS LES JOURS.
    //
    //  L'écran propose la réaffectation pour toute box `!needsLn`, et une box
    //  peut être couverte sans AUCUN box rec (ses jours portent leur propre
    //  Nachweis). `rec` arrivait alors `null`, `moved` valait
    //  `{ typ:"manuell", bestaetigt:true }` — sans `tage` — et `boxDeckt` lit
    //  un tableau `tage` absent comme « couvre TOUS les jours ». La
    //  réaffectation fabriquait donc, sur le chantier cible, une couverture
    //  totale que personne n'avait accordée.
    //
    //  Rien à déplacer : on le dit, au lieu d'inventer un rattachement. Et
    //  `tage` est TOUJOURS un tableau — jamais absent.
    // ------------------------------------------------------------
    if (!rec || !rec.bestaetigt)
      throw new Error(ttFor("de", "Für diese Baustelle ist kein Leistungszeitraum bestätigt"));
    const ln = await sGet(LN_KEY, {});
    const neu = { ...ln }, zielTeile = String(zielBoxKey).split("|"), ab = abgelehnteTage(ln, { tag: zielTeile.slice(0, -2).join("|"), bi: Number(zielTeile.at(-2)), tage: [0, 1, 2, 3, 4, 5, 6] });   // 24.12 : au Kasten cible, un jour refusé reste refusé
    const recOhneNotiz = { ...rec }; delete recOhneNotiz.abgelehnteTage;   // la note du Kasten d'origine ne suit pas
    const moved = {
      ...recOhneNotiz, typ: "manuell", bestaetigt: true,
      tage: (Array.isArray(rec.tage) ? rec.tage : []).filter((d) => !ab.includes(d)), ...notiz(ab),
      umgehaengtVon: vonBoxKey, umgehaengtVonBaustelle: vonBaustelle || "",
      umgehaengtAm: new Date().toISOString(), akteur: akteur || "LN-Management",
    };
    delete neu[vonBoxKey];
    neu[zielBoxKey] = moved;
    await sSet(LN_KEY, neu, vonBoxKey !== zielBoxKey ? { entfernen: [vonBoxKey] } : undefined);   // 3.5.4 (Listen-Wache)
    await logEreignis({ aktion: "ln_neu_zugeordnet", akteur, ref: zielBoxKey,
      details: { vonKey: vonBoxKey, zielKey: zielBoxKey, vonBaustelle, zielBaustelle, art: "box", ...lohnVermerk(lz, true) } });
    return { ln: neu, rec: moved, lohnMonatZu: lz || null, nachAbschluss: !!lz };
  },

  /** Source (c) — le LN-Manager uploade LUI-MÊME un LN (Wortlaut : « soit le LN
   *  manager peut lui meme l upload et le zuordnen a un chantier selon le
   *  einsatzzeitraum »). Crée un rec quelle='ln_manager' à la clé cible (jour ou
   *  box) ; le Leistungszeitraum est ensuite posé via boxManuellZuordnen /
   *  boxAkzeptieren. Reste 'hochgeladen' (à prüfen/zuordnen). */
  /** @rueckweg dateiLoeschen — un dépôt se retire (corbeille, puis dateiWiederherstellen). */
  async lnHochladen({ key, fileId, fname, akteur, baustelle, von, bis, tage, clientRequestId = null, monat = null, ersetzenBestaetigt = false }) {
    // BUGS-947 S159-1 demandait le mois et refusait. R3.5.1 L-B1
    // (Inhaber-Entscheid 28.10 11:40Z) : un LN se dépose TOUJOURS ; le Lohnmonat
    // clos se note au Verlauf (`details.nachAbschluss`), il ne refuse plus —
    // keine Lohnwirkung.
    const lz = await lnLohnMonatFuer(monat, key);
    const jetzt = new Date().toISOString();
    // ----------------------------------------------------------
    //  Cette porte était la SEULE de ce magasin à écrire un rec NEUF : toutes
    //  ses voisines complètent l'existant (`{ ...alt, … }`). Posée sur un jour
    //  qui portait déjà un Nachweis — le Baustellen-Postfach et la propagation
    //  aux chantiers de même A-Nummer le font sans rien demander — elle
    //  emportait d'un coup le statut, le nom du Sakra qui avait fourni la
    //  pièce, la trace de sa Prüfung, la référence du fichier, et jusqu'au
    //  billet de corbeille d'une pièce déjà retirée. La doctrine est écrite
    //  deux portes plus haut, à `dateiLoeschen` : une pièce qui porte une
    //  preuve va à la CORBEILLE, jamais au néant, et ce qui est remplacé se dit.
    // ----------------------------------------------------------
    const ln0 = await sGet(LN_KEY, {});
    const alt = ln0[key] || null;
    const altFile = alt && alt.fileId && alt.fileId !== fileId ? alt.fileId : null;
    // 17.09.2026 (Gate Sweep ⑦) — DÉPOSER DEUX FOIS LE MÊME FICHIER n'est pas
    // deux dépôts : sans cette relecture, le second clic remettait la pièce
    // déjà posée à la corbeille et écrivait une ligne de plus.
    if (alt && alt.fileId && alt.fileId === fileId && alt.st === "hochgeladen")
      return { ln: ln0, rec: alt };
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — ET QUAND
    // LE DEPOT NE NOMME PAS SON FICHIER. La garde du dessus est armee par le
    // `fileId` : un depot SANS fileId — le chemin du Drehbuch, que la mesure de
    // K2 nomme `state:ln.undefined` — la laissait inerte. Mesure du banc rouge :
    // 2 lignes `ln_hochgeladen` pour un seul Nachweis, et un bloc `ersetzt` qui
    // declarait la piece remplacante d'elle-meme. L'envoi porte donc sa propre
    // clef, frappee par l'EMETTEUR a chaque envoi.
    const ruf = String(clientRequestId || "").trim() || null;
    if (ruf && alt && alt.clientRequestId === ruf) return { ln: ln0, rec: alt }; if (alt && lnRecAkzeptiert(alt) && !ersetzenBestaetigt) throw new Error(ttFor("de", "Für diesen Tag liegt bereits ein geprüfter Leistungsnachweis vor — ersetzen nur nach Bestätigung"));   // REV-LN 1111 · P092-3 : un LN accepté ne se remplace pas en silence
    const korb = alt && alt.dateiPapierkorb && alt.dateiPapierkorb.fileId
      // Le billet déjà posé ne se réécrit pas : deux dépôts successifs ne font
      // pas disparaître la première pièce retirée.
      ? alt.dateiPapierkorb
      : altFile
        ? { fileId: altFile, fname: (alt && alt.fname) || "",
            von: akteur || "LN-Management", ts: jetzt, grund: null }
        : null;
    const rec = {
      st: "hochgeladen",
      quelle: "ln_manager",
      fileId: fileId || null,
      fname: fname || "",
      wer: akteur || "LN-Management", ...(alt && +alt.anzahlAblehnungen > 0 ? { anzahlAblehnungen: +alt.anzahlAblehnungen } : {}),   // MOD-LN 1111 · 5 (S-085) : le compte des refus est de l'histoire, il survit au dépôt de remplacement
      ...(von ? { von } : {}),
      ...(bis ? { bis } : {}), ...(/^\d{4}-\d{2}-\d{2}$/.test(String(von || "")) && /^\d{4}-\d{2}-\d{2}$/.test(String(bis || "")) ? { zeitraum: { von: String(von) <= String(bis) ? von : bis, bis: String(von) <= String(bis) ? bis : von } } : {}),   // REV-LN 1111 · P062 (TRANCHÉ) : le dépôt du LN-Management porte sa période comme celui du Sakra — les autres jours de la box sont COUVERTS (plus « Ohne LN »)
      ...(Array.isArray(tage) && tage.length ? { tage } : {}),
      ...(korb ? { dateiPapierkorb: korb } : {}),
      ...(ruf ? { clientRequestId: ruf } : {}),
      ...(alt ? { ersetzt: { st: alt.st || null, quelle: alt.quelle || null,
        wer: alt.wer || null, pruefer: alt.pruefer || null,
        fileId: alt.fileId || null, fname: alt.fname || "",
        von: akteur || "LN-Management", ts: jetzt } } : {}),
      ts: jetzt,
    };
    const ln = await setRec(key, rec);
    await logEreignis({ aktion: "ln_hochgeladen", akteur, ref: key,
      vorher: (alt && alt.st) || null, nachher: "hochgeladen",
      details: { baustelle, quelle: "ln_manager", von, bis,
        ...(alt ? { ersetzt: alt.st || "vorhanden" } : {}), ...lohnVermerk(lz) } });
    return { ln, rec, lohnMonatZu: lz || null };
  },

  /** « per WhatsApp / analog erhalten » : LN reçu hors app → rec 'whatsapp',
   *  le haken est posé par le hook (comme LNView v1). */
  /** @rueckweg akzeptanzZuruecknehmen — la réception se défait avec l'acceptation qu'elle prépare. */
  async alsErhalten({ key, rec, akteur, baustelle, wer, monat = null }) {
    const schonErhalten = await schonSo(key, { st: "whatsapp" });
    if (schonErhalten) return { ln: schonErhalten.ln, rec: schonErhalten.rec }; if (schalterAn("ln.als_erhalten_p062")) await inzwischenEntschieden(key, rec);   /* AUDIT ba-13 ln-01 : P062-1 sous interrupteur */ const jetztDa = (await sGet(LN_KEY, {}))[key]; if (jetztDa && rec && jetztDa.fileId && rec.fileId && jetztDa.fileId !== rec.fileId) throw new Error(ttFor("de", "Der Nachweis wurde inzwischen ersetzt — bitte die Ansicht neu laden"));   // AUDIT ba-13 ln-03 : comme akzeptieren (MOD-LN 1111 · 6)
    // BUGS-947 S159-1 : « erhalten » pose le haken, comme l'acceptation —
    // et suit donc sa règle R3.5.1 L-B1 : le Lohnmonat clos se note.
    const lz = await lnLohnMonatFuer(monat, key);
    const neuRec = {
      ...(rec && rec.st !== "excel" ? rec : {}),
      st: "whatsapp", wer: (rec && rec.wer) || wer || "",
      pruefer: akteur || "LN-Management", ts: new Date().toISOString(),
    };
    const ln = await setRec(key, neuRec);
    await logEreignis({ aktion: "ln_erhalten", akteur, ref: key, details: { baustelle, wer, ...lohnVermerk(lz) } }); lnGlockenAus(lnGlockenNachAkzeptanz(key)); lnAbgelehntEintragSchliessen(key, akteur);   // NUIT 1121 : « erhalten » vaut jugé — mêmes cloches (sous la clé de glockenNachEntscheidung.js)
    return { ln, rec: neuRec, lohnMonatZu: lz || null };
  },

  /** Gestion des fichiers reçus (Wortlaut) : bearbeiten & löschen. Supprime le
   *  fichier, garde les métadonnées (statut/nom/Nachweis) — miroir SpeicherView. */
  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : UN NACHWEIS NE S'ÉVAPORE PAS
  //  (audit SZENARIEN-100, ligne 97).
  //
  //  CE QUI ÉTAIT MESURÉ : `sSet("file:" + fileId, null)` DÉTRUISAIT le
  //  binaire, et les deux boutons 🗑 de `LnManagementView` l'appelaient sans
  //  la moindre confirmation — un doigt sur un téléphone, et la PREUVE d'une
  //  prestation facturable était partie. Le Sakra qui l'avait déposée n'avait
  //  aucun moyen de la remettre : il fallait la redemander au chantier.
  //
  //  LA DOCTRINE DE LA MAISON, appliquée mot pour mot : une pièce qui porte
  //  une preuve va à la CORBEILLE, jamais au néant. Le binaire RESTE dans le
  //  magasin ; ce qui change, c'est que le LN ne le désigne plus (`fileId:
  //  null` — les lecteurs voient exactement ce qu'ils voyaient), et que
  //  `dateiPapierkorb` NOMME qui l'a retiré, quand, pourquoi, et sous quel id
  //  le fichier attend. `dateiWiederherstellen` le raccroche.
  //
  //  Le motif reste FACULTATIF ICI : six appelants historiques (les scénarios
  //  et le Baustellen-Postfach) n'en passent pas, et un refus les casserait
  //  sans rien protéger. C'est l'ÉCRAN qui l'exige, par la `frage()` de la
  //  maison — comme partout où un geste se confirme.
  // ============================================================
  async dateiLoeschen({ key, rec, akteur, baustelle, art = "ln", grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — LE MOTIF PASSE DE L'ÉCRAN À LA PORTE. Le
    // 04.09 l'avait laissé facultatif ICI parce que six appelants historiques
    // n'en passaient pas ; depuis, les deux écrans qui retirent une pièce le
    // demandent (`frage()` dans LnManagementView et le Baustellen-Postfach) et
    // le passent. La règle de la maison vaut donc pour la porte aussi : ce qui
    // retire une preuve dit pourquoi (n°403 — la porte écran n'est pas la
    // porte réseau).
    if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
    // 17.09.2026 (Gate Sweep ⑦) — la pièce est déjà à la corbeille : le second
    // clic ne repose pas un billet et n'écrit pas une seconde ligne.
    const schonWeg = await schonSo(key, { fileId: null, freigegeben: true });
    if (schonWeg && schonWeg.rec.dateiPapierkorb)
      return { ln: schonWeg.ln, rec: schonWeg.rec };
    const jetzt = new Date().toISOString();
    // 16.10.2026 · BUGS-947 S159-5 — L'ÉTAT D'AVANT SE LIT AU MAGASIN. `neuRec`
    // se bâtissait sur le seul `rec` de l'appelant : un écran en retard
    // réécrivait par-dessus des champs plus récents (statut, pruefer, compteur
    // de refus, billet de corbeille). Toutes les autres portes de ce magasin
    // relisent (`schonSo`, `ln0[key]`) ; celle-ci ne le faisait pas.
    const gespeichert = (await sGet(LN_KEY, {}))[key] || null;
    const alt = gespeichert || rec || {};
    const neuRec = { ...alt, fileId: null, dateien: undefined, freigegeben: true, freiTs: jetzt,   // MOD-LN 1111 · 7 : un LN à plusieurs PDF part ENTIER à la corbeille (sinon la carte restait « à ouvrir » sans rien à ouvrir)
      ...(alt.fileId
        ? { dateiPapierkorb: { fileId: alt.fileId, fname: alt.fname || "", ...(Array.isArray(alt.dateien) && alt.dateien.length > 1 ? { dateien: alt.dateien } : {}),
              von: akteur || "LN-Management", ts: jetzt,
              grund: String(grund || "").trim() || null } }
        : {}) };
    const ln = await setRec(key, neuRec);
    await logEreignis({ aktion: "datei_geloescht", akteur, ref: key,
      vorher: alt.fileId || null, nachher: null,
      grund: String(grund || "").trim() || undefined,
      details: { baustelle, art, fname: alt.fname || null } });
    return { ln, rec: neuRec };
  },

  /** Le retour de la corbeille : le binaire n'a jamais bougé, on le RACCROCHE.
   *  Rien ne se restaure tout seul — c'est un geste, avec sa trace. */
  async dateiWiederherstellen({ key, rec, akteur, baustelle, art = "ln" }) {
    const ln0 = await sGet(LN_KEY, {});
    const alt = rec || ln0[key] || null;
    const korb = alt && alt.dateiPapierkorb;
    if (!korb || !korb.fileId) throw new Error(ttFor("de", "Keine gelöschte Datei zu diesem Nachweis"));
    // Le cas habituel vient de `dateiLoeschen` : le rec n'a plus de fileId, et
    // le billet se vide. Mais depuis que `lnHochladen` met à la corbeille la
    // pièce qu'il remplace, le rec peut en porter une AUTRE : on ÉCHANGE alors
    // au lieu de lâcher, sinon le retour de l'ancienne rendrait la nouvelle
    // introuvable — le mal auquel la corbeille répond.
    const abgeloest = alt.fileId && alt.fileId !== korb.fileId ? alt.fileId : null;
    const neuRec = { ...alt, ...(abgeloest && lnRecAkzeptiert(alt) ? { st: "hochgeladen", pruefer: undefined, pruefTs: undefined } : {}), fileId: korb.fileId, fname: korb.fname || alt.fname || "", ...(Array.isArray(korb.dateien) && !abgeloest ? { dateien: korb.dateien } : {}),   // MOD-LN 1111 · 7 : le retour de corbeille rend TOUS les PDF
      dateiPapierkorb: abgeloest
        ? { fileId: abgeloest, fname: alt.fname || "", von: akteur || "LN-Management",
            ts: new Date().toISOString(), grund: null }
        : null,
      dateiWiederhergestellt: { von: akteur || "LN-Management", ts: new Date().toISOString() } };
    const ln = await setRec(key, neuRec);
    await logEreignis({ aktion: "datei_wiederhergestellt", akteur, ref: key,
      vorher: null, nachher: korb.fileId,
      details: { baustelle, art, fname: korb.fname || null } });
    return { ln, rec: neuRec };
  },

  // ==========================================================
  //  n°436 (11.09.2026) — DEUX FILES POUR UNE SEULE CLÉ, ET UN `catch` QUI
  //  AVALAIT LA PERTE.
  //
  //  MESURÉ SUR LE STAGING (build cwRzQsHN, campagne VT2609, cinq fois de
  //  suite) : un Tankbeleg déposé directement au Baustellen-Postfach puis
  //  retiré par son 🗑 quittait le dossier, n'arrivait JAMAIS au Papierkorb
  //  des Tankbelege, et restait entier dans le magasin — ni `geloescht`, ni
  //  `dateiGeloescht`. Rejoué au banc (dateien/__tests__/n436-…) : quand
  //  cette porte-ci et une porte du Kraftstoff touchent `state:fuelreq` en
  //  même temps, l'une des deux écritures disparaît sans un mot.
  //
  //  POURQUOI. `state:fuelreq` appartient au `kraftstoffRepository`, qui est
  //  sérialisé sur CETTE clé (`seriellesRepository(FUELREQ_KEY, …)`). Cette
  //  porte-ci vit dans le repository du LN, sérialisé sur `state:ln` : son
  //  lire-modifier-écrire de `state:fuelreq` se faisait donc HORS de la file
  //  de ce magasin. Deux écrivains, deux files, une seule clé — c'est le
  //  lost update que `seriellesRepository` existe précisément pour empêcher
  //  (storage.js, en-tête de `sSeriell`). Et le `catch {}` « best effort »
  //  achevait le travail : même une collision remontée par le serveur était
  //  avalée, donc jamais rejouée par `mitWiederholung`, et jamais dite à
  //  l'écran — d'où le silence total après la confirmation.
  //
  //  LE REMÈDE, en deux gestes.
  //   ① La mutation entre dans la file de SA clé (`sSeriell(FUELREQ_KEY_LN)`).
  //     Pas de ré-entrance possible : on tient la file `state:ln`, on demande
  //     celle de `state:fuelreq`, et le Kraftstoff ne demande jamais l'inverse.
  //   ② Ce qui échoue se DIT (l'erreur remonte à l'appelant, qui a un toast).
  //
  //  n°430 — ET LE BINAIRE NE MEURT PLUS. `sSet("file:…", null)` DÉTRUISAIT
  //  la pièce photographiée. Depuis le 04.09 le Beleg, lui, va au Papierkorb
  //  et se restaure ; il revenait donc sans sa preuve, pour une pièce qui
  //  porte de l'argent. Le fichier est maintenant DÉTACHÉ, pas effacé : son
  //  identifiant, son nom et le motif vivent dans `dateiPapierkorb` — la
  //  même construction que `dateiLoeschen` pour un LN, deux portes plus haut
  //  (« le binaire n'a jamais bougé, on le RACCROCHE »).
  // ==========================================================
  /** Détache le fichier d'un Tankbeleg (le Beleg reste ; la pièce est gardée). */
  async tankbelegDateiLoeschen({ belegId, dateiId, akteur, grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — même règle que pour un LN deux portes plus
    // haut : détacher la pièce d'un Tankbeleg (qui porte de l'argent) se
    // motive. Les deux boutons de l'écran posent la question avant d'appeler.
    if (!sauber(grund)) throw new Error("Grund ist Pflicht");
    const jetzt = new Date().toISOString();
    // Audit 23.07 : sans purge de la référence, une LIGNE FANTÔME restait
    // listée (dateiId mort, rien à ouvrir). Le beleg garde son historique.
    // Le Beleg est adressé par SON identifiant, et le rejeu ne réécrit pas le
    // billet de corbeille déjà posé : deux clics ne font qu'un seul retrait.
    const entnehmen = (b) => {
      const fileId = dateiId || b.dateiId || null;
      const schon = b.dateiPapierkorb && b.dateiPapierkorb.fileId ? b.dateiPapierkorb : null;
      const ohne = (l) => (Array.isArray(l) ? l.filter((x) => x !== fileId) : l), inTeilen = fileId && Array.isArray(b.teile) ? b.teile.map((t, i) => (t && Array.isArray(t.dateien) && t.dateien.includes(fileId) ? i : -1)).filter((i) => i >= 0) : []; return { ...b, dateiId: null, dateiGeloescht: true, ...(fileId && Array.isArray(b.dateien) ? { dateien: ohne(b.dateien) } : {}), ...(inTeilen.length ? { teile: b.teile.map((t) => (t && Array.isArray(t.dateien) ? { ...t, dateien: ohne(t.dateien) } : t)) } : {}),   // M10-B2 (04.12) : la pièce quitte aussi dateien et teile[].dateien (Leitstand, file Lexoffice) ; le billet note ses Teile
        ...(schon || !fileId ? {} : { dateiPapierkorb: { fileId, fname: b.dateiName || b.fname || "",
          von: akteur || "LN-Management", ts: jetzt, grund: sauber(grund) || null, ...(inTeilen.length ? { teile: inTeilen } : {}) } }) };
    };
    // ------------------------------------------------------------
    //  16.10.2026 · BUGS-947 S159-6 — « ok: true » POUR UN BELEG QUI N'EXISTE
    //  PAS. Si `state:fuelreq` manque, ou si aucun Beleg ne porte `belegId`,
    //  le bloc sortait sans rien écrire — et la porte journalisait quand même
    //  `datei_geloescht` puis rendait `{ ok: true, papierkorb: true }`. Le
    //  registre affirmait un retrait qui n'a pas eu lieu, et l'écran
    //  l'annonçait. Ce qui n'a pas été trouvé se dit.
    // ------------------------------------------------------------
    let gefunden = false;
    await sSeriell(FUELREQ_KEY_LN, async () => {
      const S = await sGet(FUELREQ_KEY_LN, null);
      if (!S || !Array.isArray(S.belege)) return;
      if (!S.belege.some((b) => b && b.id === belegId)) return; const b0 = S.belege.find((b) => b && b.id === belegId);
      gefunden = true; if (!b0.dateiId && b0.dateiGeloescht) { gefunden = "schon"; return; }   // MOD-LN 1111 · 10 : la pièce est déjà à la corbeille — le second clic n'écrit ni le Beleg ni une seconde ligne au Verlauf
      await sSet(FUELREQ_KEY_LN, { ...S,
        belege: S.belege.map((b) => (b.id === belegId ? entnehmen(b) : b)) });
    });
    if (!gefunden) throw new Error(ttFor("de", "Beleg nicht gefunden")); if (gefunden === "schon") return { ok: true, papierkorb: true };
    await logEreignis({ aktion: "datei_geloescht", akteur, ref: belegId,
      grund: sauber(grund) || undefined,
      dateien: dateiId ? [dateiId] : undefined,
      // La pièce n'est pas détruite : le journal dit OÙ la retrouver.
      details: { art: "tankbeleg", papierkorb: true } });
    return { ok: true, papierkorb: true };
  },

  // ---- Tankbeleg → Baustellenkasten (+ note explicative), sidecar KV ----
  /** Map des attributions de Tankbelege : belegId → { baustelleKey, baustelle, note }. */
  async tankbelegZuordnungList() { return sGet(TANKBELEG_ZUORDNUNG_KEY, {}); },
  async tankbelegDateiWiederherstellen({ belegId, akteur }) { let r = null; await sSeriell(FUELREQ_KEY_LN, async () => { const S = await sGet(FUELREQ_KEY_LN, null); const b0 = S && Array.isArray(S.belege) ? S.belege.find((b) => b && b.id === belegId) : null; if (!b0) return; const korb = b0.dateiPapierkorb && b0.dateiPapierkorb.fileId ? b0.dateiPapierkorb : null; if (!korb) { r = b0.dateiId ? "schon" : "leer"; return; } r = korb; await sSet(FUELREQ_KEY_LN, { ...S, belege: S.belege.map((b) => (b && b.id === belegId ? zurueckHaengen(b, korb) : b)) }); }); if (!r) throw new Error(ttFor("de", "Beleg nicht gefunden")); if (r === "leer") throw new Error(ttFor("de", "Keine Datei im Papierkorb")); if (r === "schon") return { ok: true, unveraendert: true }; await logEreignis({ aktion: "datei_wiederhergestellt", akteur, ref: belegId, dateien: [r.fileId], details: { art: "tankbeleg", papierkorb: false } }); return { ok: true }; }, /** 12.11.2026 · AB-122 (M1.ba-03) — LE RETOUR DU RETRAIT : la pièce détachée par `tankbelegDateiLoeschen` attendait dans `dateiPapierkorb` un retour qui n'existait que pour un Beleg supprimé en entier (kraftstoff `wiederherstellen`). On la RACCROCHE ici ; second clic : rien. */
  /** Attribue un Tankbeleg reçu à un Baustellenkasten avec une note explicative
   *  (Wortlaut §94 : plusieurs Tankbelege → un même Kasten). Ré-appel =
   *  réattribution (note mise à jour). Miroir KV du RPC tankbeleg_baustelle_zuordnen. */
  /** Libérer une attribution PROPOSÉE par la machine (Wortlaut 25.07, 34) :
   *  « tout ce qui se fait automatiquement doit tjrs etre freigegeben par
   *  l'homme … je parle des zuordnung ». Tant que ce geste n'a pas eu lieu,
   *  la proposition se voit mais ne compte dans aucun chiffre. */
  async tankbelegZuordnungFreigeben({ belegId, akteur, ohneGlocke = false }) {
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    const alt = (z || {})[belegId];
    if (!alt) throw new Error("Zuordnung nicht gefunden");
    if (!alt.automatisch || alt.status === "freigegeben") return alt;   // déjà humaine
    await (await import("../kraftstoff/repository.js")).tankbelegMonatsTor(belegId);   // 06.11.2026 (AUDIT-KOSTEN K18) : libérer rend la proposition COMPTABLE — un mois clos n'en reçoit plus
    // 16.10.2026 · BUGS-947 S159-7 — LA NOTE DU RATTACHEMENT N'EST PAS UN
    // STATUT. `note: "Freigegeben"` écrasait le texte que la Zuordnung
    // automatique avait écrit pour EXPLIQUER son choix (§94 : « plusieurs
    // Tankbelege → un même Kasten, chacun avec une note »). La libération est
    // déjà dite par `status`, `freigegebenVon` et `freigegebenAm` : la note
    // reste celle qui explique, et le texte d'avant est gardé s'il existait.
    const rec = { ...alt, status: "freigegeben",
      ...(sauber(alt.note) ? { noteVorher: alt.note } : {}),
      freigegebenVon: akteur || null, freigegebenAm: new Date().toISOString() };
    const w = await zuordnungAendern(belegId, (frisch) => (frisch && frisch.automatisch && frisch.status !== "freigegeben" ? { ...frisch, status: "freigegeben", ...(sauber(frisch.note) ? { noteVorher: frisch.note } : {}), freigegebenVon: rec.freigegebenVon, freigegebenAm: rec.freigegebenAm } : undefined)); if (!w.geschrieben) { if (!w.rec) throw new Error("Zuordnung nicht gefunden"); return w.rec; } // 27.10.2026 (audit, défaut 8) : relu dans la file de la clé — une proposition libérée ou retirée entre-temps ne se relibère pas
    await logEreignis({ aktion: "tankbeleg_zuordnung_freigegeben", akteur, ref: belegId,
      details: { baustelle: alt.baustelle, art: "tankbeleg" } });
    // 17.09.2026 (Gate Sweep ⑩) — LA LIBÉRATION A UN LECTEUR. Tant qu'une
    // proposition de la machine n'est pas libérée, elle ne compte dans aucun
    // chiffre (Wortlaut 25.07, 34) ; le jour où un homme la libère, l'euro du
    // Beleg entre dans les coûts du chantier — et c'est le Kraftstoff, qui
    // tient ce compte, qui doit l'apprendre. L'id est déterministe : une
    // cloche par Beleg, qui se remplace au lieu de s'empiler.
    if (!ohneGlocke) try {   /* AUTO-GELD 14.12 (DOK, risque C) : le Geld-Autopilot passe ohneGlocke — sa cloche est groupée au serveur (geld_autopilot_zuordnung_glocke), une par profil et par jour */
      await notificationsRepository.sende({
        id: `tankbeleg-frei:${belegId}`, an: "dispo:kraftstoff",
        typ: "tankbeleg_zuordnung_freigegeben", prioritaet: "info",
        titel: "Tankbeleg-Zuordnung freigegeben",
        text: `${alt.baustelle || "—"} — die vorgeschlagene Zuordnung ist jetzt bestätigt und zählt.`,
        ziel: { view: "fuel" },
      });
    } catch (e) { console.warn("[ln-mgmt] Glocke Freigabe", e); }
    try { queryClient.invalidateQueries({ queryKey: ["ln"] }); } catch { /* hors React */ }
    return rec;
  },

  /** Refuser la proposition : l'attribution disparaît, le Beleg redevient
   *  libre. On ne garde pas une proposition rejetée — elle repolluerait la file. */
  async tankbelegZuordnungVerwerfen({ belegId, akteur, grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — écarter une proposition se motive : elle
    // disparaît de la file, et le journal doit dire pourquoi elle n'était pas
    // la bonne (sinon la machine la reproposera, et personne ne saura).
    if (!sauber(grund)) throw new Error("Grund ist Pflicht");
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    const alt = (z || {})[belegId];
    if (!alt || !alt.automatisch || alt.status === "freigegeben") return null;
    const w = await zuordnungAendern(belegId, (frisch) => (frisch && frisch.automatisch && frisch.status !== "freigegeben" ? null : undefined)); // 27.10.2026 (audit, défaut 8) : retirée dans la file de la clé, sur l'état relu
    if (!w.geschrieben) return null;
    // (les autres attributions sont celles qu'on vient de relire : aucune n'est effacée)
    await logEreignis({ aktion: "tankbeleg_zuordnung_verworfen", akteur, ref: belegId,
      grund: sauber(grund), details: { baustelle: alt.baustelle, art: "tankbeleg" } });
    try { queryClient.invalidateQueries({ queryKey: ["ln"] }); } catch { /* hors React */ }
    return { belegId };
  },

  async tankbelegZuordnen({ belegId, baustelleKey, baustelle, note, akteur }) {
    if (!belegId || !baustelleKey) return { zuordnung: await sGet(TANKBELEG_ZUORDNUNG_KEY, {}) };
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — la même attribution, deux fois, n'est pas
    // deux décisions : le Beleg est déjà sur ce chantier avec cette note.
    const altZu = (z || {})[belegId];
    if (altZu && altZu.baustelleKey === baustelleKey
      && String(altZu.note || "") === String(note || "")) return { zuordnung: z, rec: altZu };
    await (await import("../kraftstoff/repository.js")).tankbelegMonatsTor(belegId);   // 06.11.2026 (AUDIT-KOSTEN K18) : un mois clos ne bouge jamais
    // Un geste humain EST la décision : il vaut tout de suite, sans libération.
    const rec = { baustelleKey, baustelle: baustelle || "", note: note || "",
      von: akteur || "LN-Management", ts: new Date().toISOString() };
    const { zuordnung: neu } = await zuordnungAendern(belegId, () => rec); // 27.10.2026 (audit, défaut 8) : seule l'entrée de CE Beleg s'écrit, sur la carte relue dans sa file
    // (l'écriture vit dans `zuordnungAendern`, une ligne plus haut)
    // 24.09.2026 (bloc BE, relecture des droits) — POSER, C EST AUSSI
    // REMPLACER, ET SANS GRUND. La porte ecrase ce que le Beleg portait :
    //  · une proposition de la machine (`belegAutoZuordnen`, automatisch +
    //    « vorschlag ») devient une Zuordnung humaine, donc COMPTABLE, sans
    //    passer par `tankbelegZuordnungFreigeben` (domaine `ln`), sans sa
    //    trace `tankbeleg_zuordnung_freigegeben` ni sa cloche ;
    //  · une Zuordnung du LN-Management change de chantier, l euro avec elle ;
    //  · un rattachement multiple (`ziele`, Zeitraum ou A-Nr) est aplati sur
    //    un seul chantier.
    // Depuis que le Kraftstoff passe cette porte (domaine
    // `tankbeleg_zuordnung`), le journal dit donc d ou part le Beleg
    // (`vorher`), ou il va (`nachher`) et ce qui a ete remplace
    // (`details.ersetzt` : auteur, note, proposition ou non, multiple ou non).
    // La premiere pose ne change pas de forme. Refuser le remplacement a un
    // profil hors `ln` serait une regle de droit : elle est posee a Proprietaire,
    // la porte ne la tranche pas.
    const ersetzt = altZu ? {
      von: altZu.von || null, note: altZu.note || null,
      automatisch: !!altZu.automatisch, status: altZu.status || null,
      mehrfach: Array.isArray(altZu.ziele),
    } : null;
    const vorherZiel = !ersetzt ? null
      : (ersetzt.mehrfach
        ? altZu.ziele.filter(Boolean).map((x) => x.baustelle || x.baustelleKey).join(" + ")
        : (altZu.baustelle || altZu.baustelleKey || ""))
        + (ersetzt.automatisch && ersetzt.status !== "freigegeben" ? " (Vorschlag)" : "");
    await logEreignis({ aktion: "tankbeleg_zugeordnet", akteur, ref: belegId,
      vorher: vorherZiel, nachher: ersetzt ? (baustelle || baustelleKey) : null,
      details: { baustelle, note, art: "tankbeleg", ...(ersetzt ? { ersetzt } : {}) } });
    try { queryClient.invalidateQueries({ queryKey: TANKBELEG_ZUORDNUNG_QK }); } catch { /* hors React */ }
    return { zuordnung: neu, rec };
  },

  /** Tankbeleg → PLUSIEURS Baustellenkästen d'un coup (Wortlaut §131 : par
   *  Leistungszeitraum ; §139 : par A-Nummer + Einsatzzeitraum). Écrit un rec
   *  multi-cibles `{ ziele:[{baustelleKey,baustelle}], note, modus, anr,
   *  zr_von, zr_bis }` (normalisé à la lecture par tankbelegZiele). Miroir KV. */
  async tankbelegMehrfachZuordnen({ belegId, ziele = [], note, modus, anr = null, zrVon = null, zrBis = null, akteur }) {
    if (!belegId || !ziele.length) return { zuordnung: await sGet(TANKBELEG_ZUORDNUNG_KEY, {}) };
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — même bloc, mêmes cibles, même note : rien
    // à réécrire, et surtout pas une seconde ligne au Verlauf.
    const altMehr = (z || {})[belegId];
    const gleicheZiele = !!altMehr && Array.isArray(altMehr.ziele)
      && altMehr.ziele.length === ziele.length
      && altMehr.ziele.every((x, i) => x.baustelleKey === ziele[i].baustelleKey)
      && String(altMehr.note || "") === String(note || "") && String(altMehr.zr_von || "") === String(zrVon || "") && String(altMehr.zr_bis || "") === String(zrBis || "") && String(altMehr.anr || "") === String(anr || "") && altMehr.modus === (modus === "anr" ? "anr" : "zeitraum");   // MOD-LN 1111 · 14
    if (gleicheZiele) return { zuordnung: z, rec: altMehr };
    await (await import("../kraftstoff/repository.js")).tankbelegMonatsTor(belegId);   // 06.11.2026 (AUDIT-KOSTEN K18) : un mois clos ne bouge jamais
    const rec = {
      ziele: ziele.map((x) => ({ baustelleKey: x.baustelleKey, baustelle: x.baustelle || "" })),
      note: note || "", modus: modus === "anr" ? "anr" : "zeitraum", anr: anr || null,
      zr_von: zrVon || null, zr_bis: zrBis || null,
      von: akteur || "LN-Management", ts: new Date().toISOString(),
    };
    const { zuordnung: neu } = await zuordnungAendern(belegId, () => rec); // 27.10.2026 (audit, défaut 8) : même file, même relecture que `tankbelegZuordnen`
    // (l'écriture vit dans `zuordnungAendern`, une ligne plus haut)
    await logEreignis({ aktion: modus === "anr" ? "tankbeleg_anr_zugeordnet" : "tankbeleg_zeitraum_zugeordnet",
      akteur, ref: belegId, details: { anzahl: ziele.length, baustellen: ziele.map((x) => x.baustelle),
        anr: anr || null, von: zrVon || null, bis: zrBis || null, art: "tankbeleg" } });
    try { queryClient.invalidateQueries({ queryKey: TANKBELEG_ZUORDNUNG_QK }); } catch { /* hors React */ }
    return { zuordnung: neu, rec };
  },

  /** Annule l'attribution d'un Tankbeleg à un Baustellenkasten. */
  async tankbelegAufheben({ belegId, akteur, baustelle, grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — le Beleg retourne à la file libre : le
    // journal dit pourquoi il quitte ce chantier (c'est un euro qui change de
    // chantier, pas un détail d'affichage).
    if (!sauber(grund)) throw new Error("Grund ist Pflicht");
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    // 17.09.2026 (Gate Sweep ⑦) — rien à défaire deux fois : si l'attribution
    // n'existe plus, le second clic repart sans écrire ni tracer.
    if (!(z || {})[belegId]) return { zuordnung: z || {} };
    await (await import("../kraftstoff/repository.js")).tankbelegMonatsTor(belegId);   // 06.11.2026 (AUDIT-KOSTEN K18) : un mois clos ne bouge jamais
    const { zuordnung: neu } = await zuordnungAendern(belegId, (frisch) => (frisch ? null : undefined)); // 27.10.2026 (audit, défaut 8) : retirée dans la file de la clé, sur l'état relu
    // (les autres attributions sont celles qu'on vient de relire :
    //  une pose simultanée du Kraftstoff n'est plus effacée)
    await logEreignis({ aktion: "tankbeleg_aufgehoben", akteur, ref: belegId,
      grund: sauber(grund), details: { baustelle, art: "tankbeleg" } });
    try { queryClient.invalidateQueries({ queryKey: TANKBELEG_ZUORDNUNG_QK }); } catch { /* hors React */ }
    return { zuordnung: neu };
  },

  logEreignis, verlaufListe,
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
// Bloc 27b (P14-J4, n°85 SYNCHRONISATION) : ce repository ÉCRIT le magasin
// state:ln (akzeptieren/ablehnen/neuZuordnen/…) — il doit donc partager la
// MÊME file sérielle que lnRepository. Sous une clé à part ("ln:management"),
// un dépôt de LN et une acceptation simultanés s'écrasaient mutuellement
// (lost update : le read-modify-write de l'un repassait par-dessus l'autre).
export const lnManagementRepository = seriellesRepository(LN_KEY, _lnManagementRepositoryRoh, {
  // 17.09.2026 — domaine `ln`. LES SIX PORTES DU POSTFACH prennent `dateien` :
  // le Baustellen-Postfach y admet deja le Teamleiter et le Kraftstoff
  // (BaustellenPostfach.jsx : DARF_LN, DARF_TANK), que `ln` ne nomme pas.
  // 24.09.2026 (bloc BE, tour 6c, decision de Proprietaire) — `tankbelegZuordnen`
  // prend `tankbeleg_zuordnung` (roles.js) : `ln` + le Kraftstoff, qui pose
  // depuis son Leitstand la Zuordnung qu il pouvait deja defaire. Les portes
  // Freigeben/Verwerfen restent sous `ln`. MAIS POSER, C EST AUSSI REMPLACER
  // (voir `tankbelegZuordnen`) : le Kraftstoff peut, sans Grund, rendre
  // comptable une proposition de la machine, deplacer une Zuordnung du
  // LN-Management, aplatir un rattachement multiple. Le journal le dit
  // (`vorher`, `details.ersetzt`) ; le refuser est une question posee a Proprietaire.
  wache: torWache("ln", {
    je: { lnHochladen: "dateien", boxManuellZuordnen: "dateien", dateiLoeschen: "dateien", tankbelegAufheben: "dateien", tankbelegDateiLoeschen: "dateien", tankbelegMehrfachZuordnen: "dateien", tankbelegZuordnen: "tankbeleg_zuordnung" },
    ohneWache: ["list", "tankbelegZuordnungList", "verlaufListe"],   // W4 · 27.10.2026 : verlaufListe est une LECTURE (le Verlauf LN, smoke Staging tl/qm)
  }),
});

// ============================================================
//  Seed DÉMO — enrichit la recette du LN-Management (après seedeDemoLn) :
//    · 1 LN « eingereicht » supplémentaire soupçonné mal zugeordnet
//      (→ démonstration de la re-Zuordnung),
//    · un event_log réaliste (akzeptiert / abgelehnt / neu_zugeordnet) pour
//      que le Verlauf « qui a fait quoi » ne soit pas vide.
//  Idempotent : merge par clé dans state:ln ; le Verlauf n'est semé qu'une fois.
// ============================================================
import { weekEinsaetze as _weekEinsaetze } from "../../lib/woche.js";
import { statusWirkung as _statusWirkung, isSakraFn as _isSakraFn } from "../../lib/lohn.js";
import { isX as _isX, slug as _slug } from "../../lib/format.js";
import { weekIndexForDate } from "../../lib/woche.js";
import { today0 } from "../../lib/dates.js";
import { lnKey as _lnKey } from "./logic.js";

export function seedeDemoLnManagement(weeks, basis = {}) {
  const merged = { ...(basis || {}) };
  if (!weeks || !weeks.length) return merged;

  // Semaine « courante » (celle que le LN-Manager regarde) ; repli : la plus fournie.
  let wi = -1;
  try { wi = weekIndexForDate({ weeks }, today0()); } catch { /* wi bleibt -1 */ }
  if (wi < 0) {
    let best = -1;
    weeks.forEach((w, i) => { const n = (w.blocks || []).length; if (n > best) { best = n; wi = i; } });
  }
  const week = weeks[wi] || weeks[0];
  const eins = _weekEinsaetze(week);
  const now = new Date().toISOString();

  // Candidats : Baustellen-Tage zählenden, avec Sakra, sans rec ni haken.
  //   · 1er → LN fourni par un MITARBEITER (source b) mais peut-être mal affecté
  //     (→ démonstration de la re-Zuordnung),
  //   · 2e  → LN uploadé DIRECTEMENT par le LN-Manager (source c, quelle=ln_manager).
  const freie = [];
  (week.blocks || []).forEach((b, bi) => {
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (!(tagNachweisbar(b, d))) continue;
      if (!_statusWirkung(D.status).zaehlt) continue;
      if (_isX(D.ln)) continue;
      const key = _lnKey(week.tag, bi, d);
      if (merged[key]) continue;
      const sak = eins.find((e) => e.block === bi && e.tag === d && _isSakraFn(e.funktion));
      if (!sak) continue;
      freie.push({ key, baustelle: (b.titles && b.titles[d]) || "Baustelle", sakra: sak.name });
    }
  });
  const ziel = freie[0] || null;
  if (ziel) {
    // Même correction que dans le seed LN : un justificatif qu'on demande de
    // RE-AFFECTER doit pouvoir être ouvert, sinon la démonstration s'arrête au
    // premier clic.
    const fidZ = "lnf-demo-mz-" + (_slug(ziel.baustelle) || "b");
    const fnZ = `LN_${_slug(ziel.baustelle) || "baustelle"}.svg`;
    seedLnVorschauEinmal(fidZ, fnZ, ziel.baustelle);
    merged[ziel.key] = {
      st: "hochgeladen", quelle: "mitarbeiter", wer: ziel.sakra, fileId: fidZ,
      fname: fnZ, verdachtFalschZugeordnet: true, ts: now,
    };
  }
  const znmg = freie[1] || null;
  if (znmg) {
    const fidN = "lnf-demo-lnm-" + (_slug(znmg.baustelle) || "b");
    const fnN = `LN_${_slug(znmg.baustelle) || "baustelle"}_LNM.svg`;
    seedLnVorschauEinmal(fidN, fnN, znmg.baustelle);
    merged[znmg.key] = {
      st: "hochgeladen", quelle: "ln_manager", wer: "LN-Management", fileId: fidN,
      fname: fnN, ts: now,
    };
  }

  // Verlauf de démo (une seule fois) — « qui a fait quoi ».
  seedVerlaufEinmal();
  // B3 — contenu du fichier de l'LN akzeptiert (state:ln|…|0|0 = fileId lnf-demo-kl) :
  // rend l'onglet « Dateien » non vide (öffnen + löschen démontrables).
  seedLnDateiEinmal();
  // …et l'aperçu du LN « BÜ Wiesloch » écrit en dur dans demoData.
  seedLnVorschauEinmal("lnf-demo-wiesloch", "ln_wiesloch.svg", "BÜ Wiesloch");
  // Tankbelege : 2 Tankbelege sur un MÊME Baustellenkasten, chacun avec une note.
  seedTankbelegDemoEinmal(week);

  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S158-8 — L'ÉCRITURE DU SEMIS ÉTAIT MUETTE.
  //
  //  Les cinq aides de semis portent chacune son `try/catch` et disent ce qui
  //  rate ; celle-ci, non : `sSet` était appelée sans `await` NI `.catch`, donc
  //  un échec partait en rejet de promesse non capté — la démonstration
  //  s'ouvrait sur un LN-Management vide et personne ne savait pourquoi.
  //
  //  La fonction reste SYNCHRONE à dessein. La rendre `async` (la forme que le
  //  rapport propose) ferait entrer une promesse dans l'état React de ses deux
  //  appelants historiques — `setLnStateS(seedeDemoLnManagement(…))`,
  //  src/legacy/App.jsx l.1476 et l.3016 — qui appartient au lot L01. C'est
  //  noté au rapport pour la coordination ; ici, ce qui ratait en silence
  //  parle.
  // ------------------------------------------------------------
  Promise.resolve(sSet(LN_KEY, merged))
    .catch((e) => console.warn("[ln-mgmt] seed state:ln", e));
  try { queryClient.invalidateQueries({ queryKey: ["ln"] }); } catch { /* hors React */ }
  return merged;
}

// ------------------------------------------------------------
//  Seed DÉMO Tankbelege → Baustellenkasten (Wortlaut §94 : plusieurs Tankbelege
//  sur un même Kasten, chacun avec une note explicative). Non destructif : ajoute
//  un 2ᵉ Tankbeleg avec fichier au sidecar Kraftstoff (state:fuelreq) — sans
//  toucher les scénarios existants — et attribue les DEUX au 1er Kasten de la
//  semaine dans state:tankbelegzuordnung. Idempotent (clé de garde).
// ------------------------------------------------------------
const DEMO_TB_PNG = demoPreviewDataUrl("Tankbeleg Material", "Kraftstoff-Beleg", "beleg");

// B3 — contenu de démo pour le fichier LN akzeptiert (référencé par le rec
// state:ln `${w1.tag}|0|0` fileId "lnf-demo-kl"). Aperçu autonome et lisible,
// et supprimable depuis l'onglet « Dateien » du LN-Managements. Idempotent (garde par clé).
const DEMO_LN_PNG = demoPreviewDataUrl("Leistungsnachweis", "Kaiserslautern Hbf", "dokument");
/** Aperçu autonome pour un LN de démo — idempotent, jamais destructif. */
async function seedLnVorschauEinmal(fileId, fname, baustelle) {
  try {
    const cur = await sGet("file:" + fileId, null);
    if (cur && String(cur.data || "").length > 500) return;
    await sSet("file:" + fileId, { name: fname, type: "image/svg+xml",
      data: demoPreviewDataUrl("Leistungsnachweis", baustelle || "Baustelle", "dokument") });
  } catch (e) { console.warn("[ln-mgmt] seed vorschau", e); }
}

async function seedLnDateiEinmal() {
  try {
    const cur = await sGet("file:lnf-demo-kl", null);
    if (cur && String(cur.data || "").length > 500) return; // déjà seedé et visible
    await sSet("file:lnf-demo-kl", { name: "LN_kaiserslautern_hbf.svg", type: "image/svg+xml", data: DEMO_LN_PNG });
  } catch (e) { console.warn("[ln-mgmt] seed ln-datei", e); }
}
async function seedTankbelegDemoEinmal(week) {
  try {
    const S = await sGet(FUELREQ_KEY_LN, null);
    if (!S) return; // Kraftstoff pas encore seedé
    // Kasten cible = 1er Baustellenkasten de la semaine courante.
    const kaesten = kaestenDerWoche(week);
    const kasten = kaesten[0] || null;
    if (!kasten) return;

    // Ajoute un 2ᵉ Tankbeleg AVEC fichier (self-contained : anfrage terminale
    // 'beleg_erhalten' → n'affecte pas la file « eingereicht » du Kraftstoff).
    const belege = Array.isArray(S.belege) ? S.belege : [];
    if (!belege.some((b) => b.id === "kfb-demo-ln7")) {
      await sSet("file:kfd-demo-ln7", { name: "tankbeleg_material.png", type: "image/png", data: DEMO_TB_PNG });
      const a7 = { id: "kfa-demo-ln7", maId: "arvid-brachfeld", name: "Arvid Brachfeld",
        schichtId: null, schichtInfo: null, besonderheit: true,
        besonderheitGrund: "Diesel für Materialtransport zur Baustelle",
        fahrzeugId: "fz-corsa", fahrzeugTyp: "auto",
        startAdresse: "Lager Rodgau", zielAdresse: kasten.title, hinRueck: true, umwege: [],
        kmEinfach: 44.2, kmBerechnet: 88.4, betragVorschlag: 26.5, betragFreigegeben: 27,
        status: "beleg_erhalten", bearbeitungNotiz: "Materialfahrt — freigegeben (Demo)",
        createdAt: new Date(Date.now() - 20 * 3600000).toISOString(), clientRequestId: "demo-kf-ln7" };
      const tx7 = { id: "kft-demo-ln7", anfrageId: a7.id, betrag: 27, gesendetAm: new Date(Date.now() - 19 * 3600000).toISOString() };
      const b7 = { id: "kfb-demo-ln7", transaktionId: tx7.id, dateiId: "kfd-demo-ln7",
        belegBetrag: 26.9, betragGesendet: 27, ocrBetrag: 26.9, ocrStatus: "vorschlag",
        status: "eingereicht", erinnerungsStufe: 0,
        createdAt: new Date(Date.now() - 18 * 3600000).toISOString(), verbuchtDifferenz: 0 };
      await sSet(FUELREQ_KEY_LN, {
        ...S,
        anfragen: [...(S.anfragen || []), a7],
        transaktionen: [...(S.transaktionen || []), tx7],
        belege: [...belege, b7],
      });
    }

    // Attribue kfb-demo-6 (Timon) ET kfb-demo-ln7 (Fabian) au MÊME Kasten,
    // chacun avec une note explicative (idempotent : merge par belegId).
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    if (!(z && z["kfb-demo-ln7"])) {
      const ts = new Date().toISOString();
      await sSet(TANKBELEG_ZUORDNUNG_KEY, {
        ...(z || {}),
        "kfb-demo-6": { baustelleKey: kasten.key, baustelle: kasten.title,
          note: "Ersatzteilfahrt Sicherungstechnik — dem Chantier zugeordnet.", von: "LN-Management", ts },
        "kfb-demo-ln7": { baustelleKey: kasten.key, baustelle: kasten.title,
          note: "Materialtransport Lager → Baustelle — selber Chantier.", von: "LN-Management", ts },
      });
    }
    try { queryClient.invalidateQueries({ queryKey: TANKBELEG_ZUORDNUNG_QK }); } catch { /* hors React */ }
    try { queryClient.invalidateQueries({ queryKey: ["kraftstoff"] }); } catch { /* hors React */ }
    try { queryClient.invalidateQueries({ queryKey: ["ln", "fuelreq"] }); } catch { /* hors React */ }
  } catch (e) { console.warn("[ln-mgmt] seed tankbeleg", e); }
}

async function seedVerlaufEinmal() {
  try {
    // 12.10.2026 · n°484 — LA GARDE « DÉJÀ SEMÉ » SE DEMANDE À LA FENÊTRE, pas
    // à la clef : celle-ci ne porte plus que le jour en cours, et un semis de
    // la veille se relirait comme absent, donc se referait chaque jour.
    const fenster = await verlaufListeGezielt({ aktionen: DEMO_LN_AKTIONEN });   // AUD-X-002 (04.11.2026) : la fenêtre ciblée sur les aktions du semis, plus le journal entier
    if (fenster.some((e) => e && e.demo && e.domaene === "ln")) return; // déjà semé
    const cur = await sGet(EVENTLOG_KEY, []);
    const t = (minAgo) => new Date(Date.now() - minAgo * 60000).toISOString();
    const demoEvents = [
      { aktion: "ln_akzeptiert", ref: "demo", akteur: "LN-Management",
        details: { baustelle: "Wörth Hafen", wer: "Enno Sandmark" }, ts: t(180) },
      { aktion: "ln_abgelehnt", ref: "demo", akteur: "LN-Management",
        details: { baustelle: "Kaiserslautern Hbf", wer: "Arvid Brachfeld", grundId: "unleserlich", anzahl: 1 }, ts: t(95) },
      { aktion: "ln_neu_zugeordnet", ref: "demo", akteur: "LN-Management",
        details: { vonBaustelle: "Speyer Bf", zielBaustelle: "Mannheim Rbf" }, ts: t(40) },
      { aktion: "rechnung_zugeordnet", ref: "demo", akteur: "LN-Management",
        details: { baustelle: "Kaiserslautern Hbf", nr: "26010", betrag: 3200 }, ts: t(70) },
      { aktion: "rechnung_manuell_zugeordnet", ref: "demo", akteur: "Geschäftsführung",
        details: { baustelle: "BÜ Wiesloch", nr: "26005", betrag: 900, manuell: true }, ts: t(55) },
    ].map((e) => ({ id: rid(), domaene: "ln", demo: true, ...e }));
    const neu = [...(Array.isArray(cur) ? cur : []), ...demoEvents].slice(-EVENTLOG_MAX);
    await sSet(EVENTLOG_KEY, neu);
    try { queryClient.invalidateQueries({ queryKey: ["eventlog"] }); } catch { /* hors React */ }
  } catch (e) { console.warn("[ln-mgmt] seed verlauf", e); }
}

// ------------------------------------------------------------
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 8) — LA CARTE DES ATTRIBUTIONS
//  S'ÉCRIT DANS SA PROPRE FILE. Les portes Tankbeleg de ce repository
//  tournent dans la file `state:ln` ; le Kraftstoff écrit la même clé
//  `state:tankbelegzuordnung` depuis la file `state:fuelreq`. Chacun
//  réécrivait la carte ENTIÈRE lue avant l'attente réseau : l'écriture de
//  l'autre disparaissait. Ici, la lecture-modification-écriture passe par
//  `sSeriell(TANKBELEG_ZUORDNUNG_KEY)` et RELIT à l'intérieur ; `fn` reçoit
//  l'attribution actuelle du Beleg (ou `null`) et rend la nouvelle, `null`
//  pour la retirer, `undefined` pour ne rien écrire.
//  MÊME CONTRAT, MOT POUR MOT, que `kraftstoff/repository.js#zuordnungAendern`
//  (le Kraftstoff ne peut pas importer ce fichier : cycle). La copie vit ici
//  pour que l'écriture se LISE dans ce fichier, comme les autres écritures
//  de ses portes. Pas d'interblocage : cette file n'attend personne.
// ------------------------------------------------------------
async function zuordnungAendern(belegId, fn) {
  return sSeriell(TANKBELEG_ZUORDNUNG_KEY, async () => {
    const roh = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    const z = { ...(roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {}) };
    const alt = z[belegId] === undefined ? null : z[belegId];
    const neu = zuordnungMitStatus(fn(alt)); if (neu) { const fF = freigabeZielFehler(await sGet("state:fuelreq", null), belegId, neu); if (fF) throw new Error(fF); }   // 27.10.2026 (Inhaber 3) : la même règle que la file du Kraftstoff · E7 G6-013 : le statut toujours dans la liste fermée
    if (neu === undefined) return { geschrieben: false, zuordnung: z, rec: alt };
    if (neu === null) delete z[belegId];
    else z[belegId] = neu;
    await sSet(TANKBELEG_ZUORDNUNG_KEY, z);
    return { geschrieben: true, zuordnung: z, rec: neu };
  });
}

// ------------------------------------------------------------
//  R3.5.1 · L-B1 — INHABER-ENTSCHEID 28.10.2026 11:40Z (Wortlaut) :
//  « on doit toujours pouvoir envoyer les Leistungsnachweise à tout moment …
//  mais un Lohn fermé est fermé ».
//
//  MESURÉ (retest 3.5) : m01 dépose un LN pour le 01.10, octobre est clos ;
//  `akzeptieren` refusait (« Der Monat 2026-10 ist geschlossen. ») et le LN
//  restait pendu. Le LN ne fait pas le Lohn : aucun lecteur du Lohn ne lit
//  `state:ln` ni le haken `ln` du plan, et la clôture (`monatsabschluss`) n'est
//  pas écrite ici. Les portes qui DÉPOSENT et qui JUGENT un LN neuf
//  (`lnHochladen`, `akzeptieren`, `alsErhalten`, `ablehnen`, `boxAkzeptieren`,
//  `boxManuellZuordnen`, `zeitraumAlleZuordnen`) passent donc, et notent le
//  Lohnmonat clos au Verlauf (`details.nachAbschluss`, `details.vermerk`) —
//  la règle EXT-05b de la facture (erlauben, aber verfolgen).
//
//  28.10.2026 · Inhaber-Entscheid 14:5xZ (Wortlaut, PR #20) : « auch die
//  Rücknahmen (Akzeptanz zurücknehmen, entkoppeln, neu zuordnen,
//  Box-Zuordnung aufheben, MA „entfernen“) sind im geschlossenen Monat
//  erlaubt, ohne Lohnwirkung … sichtbarer Vermerk „nach Abschluss“ +
//  Verlauf ». `akzeptanzZuruecknehmen`, `entkoppeln`, `neuZuordnen`,
//  `boxNeuZuordnen` et `boxZuordnungAufheben` passent donc aussi ; leur
//  Verlauf porte `vermerk` = « nach Abschluss — Lohnmonat MM/JJJJ geschlossen
//  — keine Lohnwirkung » et ils rendent `nachAbschluss: true`.
//  `lnMonatVerriegelt` ne garde plus que « RE setzen ✓ » (hooks.js), qui
//  touche la facture.
// ------------------------------------------------------------

// AUD-X-002 (04.11.2026) — les aktions du semis de démo du Verlauf LN
// (seedVerlaufEinmal) : la garde « déjà semé » ne relit qu'elles. En fin de
// fichier : managementRepository.js est cité par numéro de ligne.
const DEMO_LN_AKTIONEN = ["ln_akzeptiert", "ln_abgelehnt", "ln_neu_zugeordnet", "rechnung_zugeordnet", "rechnung_manuell_zugeordnet"];

// ============================================================
//  S-CHANTIER ln-11 (12.11.2026, M1.ba-13) — LA PROPAGATION D'UN LN AUX BOXES SŒURS, EN UNE ÉCRITURE.
//  `gleicheBaustellenLnRec` (hooks.js) appelait `lnHochladen` box par box : 25 boxes sœurs = 50 lectures
//  et 25 écritures de state:ln EN ENTIER, plus 25 traces. La porte groupée `lnHochladenMehrere` lit
//  state:ln UNE fois, juge chaque clé par la règle de `lnHochladen`, écrit UNE fois, puis fait le miroir
//  et la trace `ln_hochgeladen` de CHAQUE box, comme avant. Une box refusée (LN geprüft, REV-LN 1111 ·
//  P092-3) est sautée et nommée dans `uebersprungen` : avant, le `catch` du hook la sautait en silence.
//  EN FIN DE FICHIER, et `lnHochladen` N'EST PAS TOUCHÉE : ce fichier est cité par numéro de ligne
//  (fichiers de jour du Gate Sweep, lauf4/kontrollen ① et ⑦). La règle du rec est donc RECOPIÉE de
//  `lnHochladen` (ci-dessous, mot pour mot) ; le banc m2-s-chantier/ln-11-propagation-une-ecriture
//  compare, cas par cas, le rec des deux portes : une dérive de l'une sans l'autre le rend rouge.
// ============================================================
/** La règle du rec d'un dépôt du LN-Management (copie de `lnHochladen`), sans magasin.
 *  Rend `{ gleich: true }` (rien à écrire) ou `{ rec }` ; lève le refus. */
function lnHochladenRecBauen(alt, { fileId, fname, akteur, von, bis, tage, clientRequestId = null, ersetzenBestaetigt = false }, jetzt) {
  const altFile = alt && alt.fileId && alt.fileId !== fileId ? alt.fileId : null;
  // 17.09.2026 (Gate Sweep ⑦) — DÉPOSER DEUX FOIS LE MÊME FICHIER n'est pas
  // deux dépôts : sans cette relecture, le second clic remettait la pièce
  // déjà posée à la corbeille et écrivait une ligne de plus.
  if (alt && alt.fileId && alt.fileId === fileId && alt.st === "hochgeladen")
    return { gleich: true };
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — ET QUAND
  // LE DEPOT NE NOMME PAS SON FICHIER. La garde du dessus est armee par le
  // `fileId` : un depot SANS fileId — le chemin du Drehbuch, que la mesure de
  // K2 nomme `state:ln.undefined` — la laissait inerte. Mesure du banc rouge :
  // 2 lignes `ln_hochgeladen` pour un seul Nachweis, et un bloc `ersetzt` qui
  // declarait la piece remplacante d'elle-meme. L'envoi porte donc sa propre
  // clef, frappee par l'EMETTEUR a chaque envoi.
  const ruf = String(clientRequestId || "").trim() || null;
  if (ruf && alt && alt.clientRequestId === ruf) return { gleich: true }; if (alt && lnRecAkzeptiert(alt) && !ersetzenBestaetigt) throw new Error(ttFor("de", "Für diesen Tag liegt bereits ein geprüfter Leistungsnachweis vor — ersetzen nur nach Bestätigung"));   // REV-LN 1111 · P092-3 : un LN accepté ne se remplace pas en silence
  const korb = alt && alt.dateiPapierkorb && alt.dateiPapierkorb.fileId
    // Le billet déjà posé ne se réécrit pas : deux dépôts successifs ne font
    // pas disparaître la première pièce retirée.
    ? alt.dateiPapierkorb
    : altFile
      ? { fileId: altFile, fname: (alt && alt.fname) || "",
          von: akteur || "LN-Management", ts: jetzt, grund: null }
      : null;
  const rec = {
    st: "hochgeladen",
    quelle: "ln_manager",
    fileId: fileId || null,
    fname: fname || "",
    wer: akteur || "LN-Management", ...(alt && +alt.anzahlAblehnungen > 0 ? { anzahlAblehnungen: +alt.anzahlAblehnungen } : {}),   // MOD-LN 1111 · 5 (S-085) : le compte des refus est de l'histoire, il survit au dépôt de remplacement
    ...(von ? { von } : {}),
    ...(bis ? { bis } : {}), ...(/^\d{4}-\d{2}-\d{2}$/.test(String(von || "")) && /^\d{4}-\d{2}-\d{2}$/.test(String(bis || "")) ? { zeitraum: { von: String(von) <= String(bis) ? von : bis, bis: String(von) <= String(bis) ? bis : von } } : {}),   // REV-LN 1111 · P062 (TRANCHÉ) : le dépôt du LN-Management porte sa période comme celui du Sakra — les autres jours de la box sont COUVERTS (plus « Ohne LN »)
    ...(Array.isArray(tage) && tage.length ? { tage } : {}),
    ...(korb ? { dateiPapierkorb: korb } : {}),
    ...(ruf ? { clientRequestId: ruf } : {}),
    ...(alt ? { ersetzt: { st: alt.st || null, quelle: alt.quelle || null,
      wer: alt.wer || null, pruefer: alt.pruefer || null,
      fileId: alt.fileId || null, fname: alt.fname || "",
      von: akteur || "LN-Management", ts: jetzt } } : {}),
    ts: jetzt,
  };
  return { rec };
}
const _lnPropagationRoh = {
  /** @rueckweg dateiLoeschen — chaque dépôt propagé se retire comme un dépôt seul (corbeille, puis dateiWiederherstellen). */
  async lnHochladenMehrere(liste) {
    const eintraege = (Array.isArray(liste) ? liste : []).filter((e) => e && e.key);
    if (!eintraege.length) return { ln: null, geschrieben: [], uebersprungen: [] };
    const jetzt = new Date().toISOString();
    const ln0 = await sGet(LN_KEY, {});
    const neu = { ...(ln0 || {}) };
    const geschrieben = []; const uebersprungen = [];
    for (const e of eintraege) {
      const alt = neu[e.key] || null;
      let bau;
      try { bau = lnHochladenRecBauen(alt, e, jetzt); }
      catch (err) { uebersprungen.push({ key: e.key, grund: String((err && err.message) || err) }); continue; }
      if (bau.gleich) continue;
      neu[e.key] = bau.rec;
      geschrieben.push({ e, alt, rec: bau.rec, lz: await lnLohnMonatFuer(e.monat == null ? null : e.monat, e.key) });
    }
    if (!geschrieben.length) return { ln: ln0, geschrieben: [], uebersprungen };
    await sSet(LN_KEY, neu);
    if (dualSchreiben()) for (const g of geschrieben) await spiegleLnRec(g.e.key, g.rec);   // comme setRec, rec par rec
    for (const { e, alt, lz } of geschrieben)
      await logEreignis({ aktion: "ln_hochgeladen", akteur: e.akteur, ref: e.key,
        vorher: (alt && alt.st) || null, nachher: "hochgeladen",
        details: { baustelle: e.baustelle, quelle: "ln_manager", von: e.von, bis: e.bis,
          ...(alt ? { ersetzt: alt.st || "vorhanden" } : {}), ...lohnVermerk(lz) } });
    return { ln: neu, geschrieben: geschrieben.map((g) => ({ key: g.e.key, rec: g.rec, lohnMonatZu: g.lz || null })), uebersprungen };
  },
};
// Même file que les autres portes de state:ln (sSeriell sur LN_KEY), même domaine que `lnHochladen` (« dateien »).
lnManagementRepository.lnHochladenMehrere = seriellesRepository(LN_KEY, _lnPropagationRoh, {
  wache: torWache("ln", { je: { lnHochladenMehrere: "dateien" } }),
}).lnHochladenMehrere;
//  HOTFIX LN-PAPIER (12.11.2026, propriétaire via M2) — LE CHOIX DU LN PAR
//  SCHICHT, FAIT PAR LE LN-MANAGER (écran 07, « BAUSTELLEN OHNE LN/RE »).
//  Sous AN de `ln:vorbereitet_nur_auf_wunsch` seulement ; qui écrit le LN
//  (lnb, master, chefin) ; rangé dans state:ln sous `<tag>|<bi>|lnart`
//  (lib/lnPapier.js). Passer à « papier » arrête la préparation de ce Schicht
//  (dokument/planFolger.js) et N'EFFACE RIEN de ce qui existe. En fin de
//  fichier : ce fichier est cité par numéro de ligne.
// ============================================================
import { lnPapierDarf, lnVorbereitetNurAufWunsch, lnArtKey, LN_ART } from "../../lib/lnPapier.js";
export const LN_ART_AUS = "Die Wahl zwischen vorbereitetem und Papier-LN ist nicht eingeschaltet.";
export const LN_ART_KEIN_RECHT = "Keine Berechtigung: nur LN-Management, Geschäftsführung und Master wählen den LN.";
export async function lnArtSetzen({ tag, bi, art, akteur = "", rolle = null }) {
  if (!lnVorbereitetNurAufWunsch()) throw new Error(LN_ART_AUS);
  if (!lnPapierDarf(rolle)) throw new Error(LN_ART_KEIN_RECHT);
  if (art !== LN_ART.VORBEREITET && art !== LN_ART.PAPIER) throw new Error("LN: vorbereitet oder Papier");
  if (!tag || bi == null || bi === "") throw new Error("Schicht fehlt");
  const key = lnArtKey(tag, bi);
  const ln0 = (await sGet(LN_KEY, {})) || {};
  const alt = ln0[key] || null;
  if (alt && alt.art === art) return { ln: ln0, rec: alt, unveraendert: true };
  const rec = { art, wer: akteur || "LN-Management", ts: new Date().toISOString() };
  await sSet(LN_KEY, { ...ln0, [key]: rec });
  await logEreignis({ aktion: "ln_art_gewaehlt", akteur, ref: key, details: { art, vorher: (alt && alt.art) || null } });
  return { ln: { ...ln0, [key]: rec }, rec };
}

// M10-B2 (04.12) — le retour d'une pièce de Tankbeleg (tankbelegDateiWiederherstellen) : dateiId, et les listes qu'elle
// avait quittées (`dateien` en tête, ses Teile notés au billet) ; un Beleg ancien sans `dateien` reste sans `dateien`.
function zurueckHaengen(b, korb) {
  const f = korb.fileId;
  const teile = Array.isArray(korb.teile) ? korb.teile : [];
  return { ...b, dateiId: f, dateiGeloescht: false, dateiPapierkorb: null,
    ...(Array.isArray(b.dateien) ? { dateien: [f, ...b.dateien.filter((x) => x !== f)] } : {}),
    ...(teile.length && Array.isArray(b.teile) ? { teile: b.teile.map((t, i) => (t && teile.includes(i) && Array.isArray(t.dateien) && !t.dateien.includes(f) ? { ...t, dateien: [f, ...t.dateien] } : t)) } : {}) };
}
