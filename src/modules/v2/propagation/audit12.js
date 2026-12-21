// ============================================================
//  V2 · PROPAGATION · audit12.js (compte 2, fenêtre C2-AUDIT-12, lot I16, 19.12.2026) — CORRECTIFS DE L'AUDIT DU §12.
//  Rapport : docs/plan-1217/audit/AUDIT-12.md. Clé concept:v2_audit_12_1219 (AUS, Empfehlung: an).
//  AJOUT SEULEMENT : ereignisse.js, dossier.js, benachrichtigung.js et index.js (moteur aktiviert) ne sont pas touchés ;
//  personne n'importe ce fichier ; clé AUS → `signaleNachAudit12` rend EXACTEMENT la sortie de `signaleBilden`.
//
//  Écarts corrigés (moteur pur, aucune écriture, aucun envoi) :
//   · 12.3 r. 1 « qui doit agir » : `handeln` = premier profil de `reagieren` ; pour « Schicht ohne Besetzung » (ausfall) et
//     l'alerte grave (arbeitsunfall) la liste serveur commence par « chefin » → la GF agissait, la Einsatzleitung « observait »,
//     et l'escalade ne partait jamais (la GF était déjà destinataire). Ici : le porteur du type de signal V2 du même fait
//     (signalPlan.js), la GF seulement à l'échéance (règle de signalPlan : GF au 3e palier).
//   · 12.3 r. 1 « ce qui a changé » : `was` était la liste des ids internes (« fahrer_fehlt, panne ») → titre allemand du fait
//     et, s'il y en a, ce qui a changé (« Datum », « Mengen »…).
//   · 12.2 rejeu : le même envoi rejoué (reconnexion) comptait une 2e « Meldung » → `ereignisseRejeu` ne garde qu'un envoi
//     identique (même id, canal, version, heure, texte) ; deux canaux distincts restent deux Meldungen.
//   · 12.2 « la version de chaque objet atteint et les actions déjà réalisées » : `dossierAkte`.
//   · 12.1 « critère de fin » : `abschlussStand` (fermé seulement au résultat vérifié du profil qui agit).
//   · 12.2 un fait, un id : `serverId` (règle `ereignis:<art serveur>:<objektArt>:<objektRef>`, ereignisse.js:118).
//   · DÉCISION COORD 1 (REPONSES 01:42, lot I94 C2-AUDIT12-GF) : Arbeitsunfall et santé → la GF reste destinataire
//     IMMÉDIATE (`gfSofort`), sous la même clé ; seuls les autres faits gardent « GF à l'échéance ».
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — `manuell(d)` : aucune marque déduite, aucune escalade automatique.
//  Jamais de montant : aucun champ de montant n'entre ni ne sort d'ici.
//  PUR : importe ./ereignisse.js, ./benachrichtigung.js et ../../signale1216/signalPlan.js (données, aucun import).
// ============================================================
import { ereignisDef, ereignisNormalisieren } from "./ereignisse.js";
import { signaleBilden } from "./benachrichtigung.js";
import { signalVon } from "../../signale1216/signalPlan.js";
import { abschlussNachweisAn, nachweisAbschluss } from "./abschlussNachweis.js";   // 12.1 l. 894 (concept:v2_abschluss_nachweis_1220) : AUS = rien
export { V2_ABSCHLUSS_NACHWEIS_SCHALTER, abschlussNachweisAn, nachweisDossier, nachweisAbschluss, nachweisZustand, nachweisStaendeAusVorschau } from "./abschlussNachweis.js";

export const V2_AUDIT_12_SCHALTER = "concept:v2_audit_12_1219";

/** La clé, lue dans la carte read_from déjà lue (aucune lecture de plus). Seul « an » allume. */
export function audit12An(karte) {
  try { return !!karte && typeof karte === "object" && karte[V2_AUDIT_12_SCHALTER] === "an"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Profils de direction : jamais porteurs d'un fait au départ (signalPlan.js:12-13, GF/Admin au 3e palier ou pour LEUR décision). */
export const LEITUNG_OBEN = Object.freeze(["chefin", "master"]);

/** Événement §12.1 → type de signal V2 qui porte le même fait (son `an[0]` = qui agit). Même table que
 *  reprise/c2-einstellen-b-1219 propagation/voreinstellung.js EREIGNIS_SIGNAL (pas encore fusionnée : à unifier). */
export const HANDELN_SIGNAL = Object.freeze({
  nicht_verfuegbar: "ma_absage", schicht_verschoben: "fahrt_nach_planaenderung", fahrer_fehlt: "fahrgemeinschaft_problem",
  panne: "fz_panne", material_fehlt: "material_nicht_bereit", unterkunft_weg: "unterkunft_problem", terrain_alarm: "ma_notfall",
  nachweis_ablauf: "nachweis_blockiert_einsatz", schicht_ende: "ln_fehlt", ln_abgelehnt: "ln_klaerung",
});

/** Projekte et Geld : manuel (ordre du Chef, PROMPT-COMPTE-2 §2bis). */
export const MANUELL = Object.freeze(["anfrage", "auftrag_geaendert", "lv_knapp", "rechnung", "baustellenende"]);

/** Le profil qui agit pour un événement (id de EREIGNISSE). */
export function handelnFuer(defId) {
  const typ = HANDELN_SIGNAL[defId];
  const s = typ ? signalVon(typ) : null;
  const ausPlan = s ? (s.an || []).find((p) => !LEITUNG_OBEN.includes(p) && p !== "mitarbeiter") : null;
  if (ausPlan) return ausPlan;
  const def = ereignisDef(defId);
  const r = def ? def.reagieren : [];
  return r.find((p) => !LEITUNG_OBEN.includes(p)) || r[0] || null;
}

/** Un dossier est-il « manuel » (Projekte/Geld) ? */
export const manuell = (d) => !!d && (d.geld === true || (d.ursachen || []).some((u) => MANUELL.includes(u.typ)));

/** Arbeitsunfall et tout fait de santé (DÉCISION COORD 1, REPONSES 01:42, lot I94) : la Geschäftsführung est TOUJOURS
 *  prévenue tout de suite. Lu du catalogue (ereignisse.js : `art: "arbeitsunfall"` ou `gesundheit: true`) ou du dossier. */
export function gfSofort(d) {
  if (!d) return false;
  if (d.gesundheit === true) return true;
  return (d.ursachen || []).some((u) => { const def = ereignisDef(u.typ); return !!def && (def.art === "arbeitsunfall" || def.gesundheit === true); });
}

/** Les destinataires d'un dossier, porteur en tête, sans la direction (elle reçoit l'escalade à l'échéance) — sauf si
 *  la direction est le seul profil, et sauf Arbeitsunfall / santé (`gfSofort`) : la direction de `reagieren` reste
 *  destinataire immédiate, après la voie métier (le porteur agit toujours en premier). */
export function empfaengerFuer(d) {
  const typen = (d && d.ursachen ? d.ursachen : []).map((u) => u.typ);
  const handeln = typen.map(handelnFuer).find(Boolean) || (d && d.reagieren ? d.reagieren[0] : null);
  const rest = (d && d.reagieren ? d.reagieren : []).filter((p) => p !== handeln && !LEITUNG_OBEN.includes(p));
  const liste = handeln ? [handeln, ...rest] : rest;
  if (!liste.length) return [...((d && d.reagieren) || [])];
  if (!gfSofort(d)) return liste;
  const leitung = ((d && d.reagieren) || []).filter((p) => LEITUNG_OBEN.includes(p) && !liste.includes(p));
  return [...liste, ...leitung];
}

/** Vocabulaire allemand de ce qui a changé (benachrichtigung.js WICHTIGE_AENDERUNGEN + NACHTRAG_AENDERUNG du fichier voisin des événements factures, C2-EVENTS-FACTURES ; non importé). */
export const AENDERUNG_WORT = Object.freeze({
  anweisung: "Anweisung", datum: "Datum", empfaenger: "Empfänger", mengen: "Mengen", posten: "Posten", versionen: "Version",
  storno: "Storno", zuordnung: "Zuordnung", fehlt: "fehlt",
});

/** « Ce qui a changé », en allemand, sans motif (santé) ni montant. */
export function wasText(d) {
  if (!d) return "";
  if (d.gesundheit) return "Schicht ohne Besetzung";
  const titel = [...new Set((d.ursachen || []).map((u) => (ereignisDef(u.typ) || {}).titel).filter(Boolean))];
  const aend = [...new Set((d.aenderung || []).map((a) => AENDERUNG_WORT[a]).filter(Boolean))];
  return `${titel.join(", ") || "Ereignis"}${aend.length ? ` · geändert: ${aend.join(", ")}` : ""}`;
}

/** L'id d'un fait selon la règle du serveur (art serveur, sinon id du catalogue). */
export function serverId(e) {
  const n = e && e.def ? e : ereignisNormalisieren(e);
  if (!n) return null;
  const def = ereignisDef(n.def);
  return `ereignis:${(def && def.art) || n.def}:${n.objektArt}:${n.objektRef}`.toLowerCase();
}

/** Rejeu idempotent : un envoi identique rejoué ne compte qu'une fois ; l'id est ramené à la règle du serveur. */
export function ereignisseRejeu(roh = []) {
  const gesehen = new Set(), out = [];
  for (const x of Array.isArray(roh) ? roh : []) {
    const n = x && x.def ? x : ereignisNormalisieren(x);
    if (!n) continue;
    const id = serverId(n);
    const k = [id, n.kanal, n.version, n.zeit, n.text].join("|");
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    out.push({ ...n, id });
  }
  return out;
}

/**
 * La fiche du dossier (12.2) : la version de chaque objet atteint et les actions déjà réalisées.
 * @param objektVersionen { "engagement:<id>"|"<objektArt>:<objektRef>": version } — lues par l'appelant
 * @param aktionen [{ dossierId, geste, profil, zeit }]
 * Objet sans version lue → « nicht gelesen » (jamais inventée).
 */
export function dossierAkte(d, { objektVersionen = {}, aktionen = [] } = {}) {
  if (!d) return null;
  const objekte = [d.quelle, ...(d.engagements || []).map((id) => `engagement:${id}`)];
  const versionen = objekte.map((o) => ({ objekt: o, version: Number.isInteger(objektVersionen[o]) ? objektVersionen[o] : "nicht gelesen" }));
  const erledigt = (Array.isArray(aktionen) ? aktionen : []).filter((a) => a && a.dossierId === d.id)
    .map((a) => ({ geste: txt(a.geste), profil: txt(a.profil), zeit: Number.isInteger(a.zeit) ? a.zeit : null }))
    .sort((a, b) => (a.zeit ?? 0) - (b.zeit ?? 0));
  return { dossierId: d.id, quelle: d.quelle, ursachen: (d.ursachen || []).map((u) => u.ereignis), versionen, aktionen: erledigt };
}

/** Le critère de fin (12.1) : fermé seulement quand le profil qui agit a « ergebnisGeprueft ».
 *  3e argument (lot c3/v2-abschluss-ln-1220) : { karte, lnAnnahmen }. Clé concept:v2_abschluss_ln_1220 AUS (ou carte absente) :
 *  l'objet d'hier, à l'identique. AN, dossier d'un LN refusé : fermé seulement si, EN PLUS, la pièce lue est recevable et
 *  acceptée par le destinataire habilité (`lnAbschluss`) ; non lue → « offen », avec « nicht gelesen ». */
/** 12.1 l. 895 (lot c3/v2-erste-schicht-bedingungen-1220) : dossier « Aufnahme » sans conditions calculées → ouvert, « nicht gelesen ». */
const ERSTE_SCHICHT_NICHT_GELESEN = Object.freeze({ gelesen: false, zu: false, text: "Bedingungen für den ersten Einsatz: nicht gelesen" });
/** 12.1 l. 900 (lot c3/v2-baustelle-abschluss-1220) : dossier « Baustellenende » sans liste calculée → ouvert, « nicht gelesen ». */
const BAUSTELLE_ABSCHLUSS_NICHT_GELESEN = Object.freeze({ gelesen: false, zu: false, text: "Abschlussliste der Baustelle: nicht gelesen" });
export function abschlussStand(d, marken = {}, { karte = null, lnAnnahmen = null, nachweisStaende = null, ersteSchicht = null, baustelleAbschluss = null } = {}) {   // nachweisStaende (lot c3/v2-abschluss-nachweis-1220) : clé AUS = ignoré ; ersteSchicht (lot c3/v2-erste-schicht-bedingungen-1220) : conditions DÉJÀ calculées par l'appelant, clé AN seulement (absent = hier)
  if (!d) return null;
  const kriterium = [...new Set((d.ursachen || []).map((u) => (ereignisDef(u.typ) || {}).abschluss).filter(Boolean))];
  const handeln = empfaengerFuer(d)[0] || null;
  const m = (marken && handeln && marken[`${d.id}|${handeln}`]) || {};
  const zu = m.ergebnisGeprueft === true;
  const ln = abschlussLnAn(karte) ? lnAbschluss(d, { lnAnnahmen }) : null;
  const nw = abschlussNachweisAn(karte) ? nachweisAbschluss(d, { nachweisStaende }) : null;   // 12.1 l. 894 : dossier d'un titre échu, clé AN seulement
  const es = ersteSchicht && typeof ersteSchicht === "object" && (d.ursachen || []).some((u) => u && u.typ === "aufnahme") ? ersteSchicht[d.id] || ERSTE_SCHICHT_NICHT_GELESEN : null;   // 12.1 l. 895 : nouvelle personne
  const ba = baustelleAbschluss && typeof baustelleAbschluss === "object" && (d.ursachen || []).some((u) => u && u.typ === "baustellenende") ? baustelleAbschluss[d.id] || BAUSTELLE_ABSCHLUSS_NICHT_GELESEN : null;   // 12.1 l. 900 : fin d'un chantier (lot c3/v2-baustelle-abschluss-1220)
  if (nw || es || ba) {
    const fertig = zu && (!nw || nw.zu) && (!ln || ln.zu) && (!es || es.zu) && (!ba || ba.zu);
    const zusatz = [ln ? ln.text : null, nw ? nw.text : null, es ? es.text : null, ba ? ba.text : null].filter(Boolean).join(" · ");
    return { dossierId: d.id, stand: fertig ? "abgeschlossen" : "offen", handeln, kriterium, ...(ln ? { ln: { gelesen: ln.gelesen, zu: ln.zu, text: ln.text } } : {}),
      ...(nw ? { nachweis: { gelesen: nw.gelesen, zu: nw.zu, text: nw.text } } : {}), ...(es ? { ersteSchicht: { gelesen: es.gelesen, zu: es.zu, text: es.text } } : {}), ...(ba ? { baustelleAbschluss: { gelesen: ba.gelesen, zu: ba.zu, text: ba.text } } : {}),
      text: fertig ? `Ergebnis geprüft · ${zusatz}` : `Offen bis: ${kriterium.join(" · ") || "Kriterium nicht gelesen"} · ${zusatz}` };
  }
  if (ln) {
    const fertig = zu && ln.zu;
    return { dossierId: d.id, stand: fertig ? "abgeschlossen" : "offen", handeln, kriterium, ln: { gelesen: ln.gelesen, zu: ln.zu, text: ln.text },
      text: fertig ? `Ergebnis geprüft · ${ln.text}` : `Offen bis: ${kriterium.join(" · ") || "Kriterium nicht gelesen"} · ${ln.text}` };
  }
  return { dossierId: d.id, stand: zu ? "abgeschlossen" : "offen", handeln, kriterium,
    text: zu ? "Ergebnis geprüft" : `Offen bis: ${kriterium.join(" · ") || "Kriterium nicht gelesen"}` };
}

// ------------------------------------------------------------
//  LOT c3/v2-abschluss-ln-1220 — concept 12.1 l. 897 (12-14) : « LN rejeté ou incomplet » → le dossier ne se clôt que sur
//  « une version recevable et prise en compte par le destinataire habilité ». Clé concept:v2_abschluss_ln_1220 (AUS).
//  Source de l'acceptation : la pièce (leistungsnachweise : status, version, geprueft_von, geprueft_am) rattachée au fait
//  `ln:<objektRef>`, lue par l'appelant (`lnAnnahmen`, clé = d.quelle). Aucune lecture n'existe aujourd'hui côté V2 qui
//  rattache la pièce au fait (la lecture ln/ruecklauf.js v2_ln_ruecklauf_lesen ne rend aucun identifiant) → « nicht gelesen », et le dossier reste ouvert.
// ------------------------------------------------------------
export const V2_ABSCHLUSS_LN_SCHALTER = "concept:v2_abschluss_ln_1220";
/** La clé, lue dans la carte read_from déjà lue (aucune lecture de plus). Seul « an » allume. */
export function abschlussLnAn(karte) {
  try { return !!karte && typeof karte === "object" && karte[V2_ABSCHLUSS_LN_SCHALTER] === "an"; } catch { return false; }
}
//  Vocabulaire de leistungsnachweise (status angefordert · eingereicht · abgelehnt · akzeptiert ; geprueft_von, geprueft_am,
//  version) : « akzeptiert » est posé par la porte d'acceptation (droit LN) et nomme le contrôleur dans geprueft_von. Aucune personne
//  affichée (geprueft_von n'est que testé présent), aucun montant. Aucun import neuf (le banc de mutation I94 recopie ce fichier).
const ANNAHME = "Annahme beim berechtigten Empfänger";
const BERLIN_TAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
/** « TT.MM.JJJJ » (jour de Berlin) d'un instant ISO ; illisible → null. */
export function datumText(iso) {
  const t = typeof iso === "string" && iso.trim() ? Date.parse(iso) : NaN;
  if (!Number.isFinite(t)) return null;
  const teile = Object.fromEntries(BERLIN_TAG.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return teile.day && teile.month && teile.year ? `${teile.day}.${teile.month}.${teile.year}` : null;
}
/**
 * L'état de la pièce APRÈS le refus. `z` = { status, version, geprueft_von, geprueft_am } lue par l'appelant (aucune lecture ici).
 * `abgelehntVersion` (facultatif) : la version refusée ; donnée → seule une version PLUS RÉCENTE est recevable.
 * Ligne absente ou illisible → « nicht gelesen », jamais « angenommen ». → { gelesen, angenommen, text }
 */
export function lnAnnahme(z, { abgelehntVersion = null } = {}) {
  const status = z && typeof z === "object" && typeof z.status === "string" ? z.status : null;
  if (!status) return { gelesen: false, angenommen: false, text: `${ANNAHME}: nicht gelesen` };
  const version = Number.isInteger(z.version) && z.version >= 1 ? z.version : null;
  if (Number.isInteger(abgelehntVersion) && version === null) return { gelesen: false, angenommen: false, text: "Version nach der Ablehnung: nicht gelesen" };
  if (Number.isInteger(abgelehntVersion) && version <= abgelehntVersion) return { gelesen: true, angenommen: false, text: "Noch keine neue Fassung nach der Ablehnung" };
  if (status === "akzeptiert") {
    const wer = typeof z.geprueft_von === "string" && z.geprueft_von.trim() !== "";
    const am = datumText(z.geprueft_am);
    if (!wer || !am) return { gelesen: false, angenommen: false, text: `Angenommen, aber ${!wer ? "berechtigter Empfänger" : "Datum der Annahme"}: nicht gelesen` };
    return { gelesen: true, angenommen: true, text: `Annehmbare Fassung${version ? ` (Version ${version})` : ""} vom berechtigten Empfänger angenommen am ${am}` };
  }
  if (status === "eingereicht") return { gelesen: true, angenommen: false, text: `Neue Fassung eingereicht, ${ANNAHME} offen` };
  if (status === "abgelehnt") return { gelesen: true, angenommen: false, text: "Noch abgelehnt, keine annehmbare Fassung" };
  if (status === "angefordert") return { gelesen: true, angenommen: false, text: "Neue Fassung angefordert, noch nicht eingereicht" };
  return { gelesen: false, angenommen: false, text: `${ANNAHME}: nicht gelesen` };
}
/** Un dossier dont une cause est « LN abgelehnt ». */
export const lnDossier = (d) => !!d && (d.ursachen || []).some((u) => u && u.typ === "ln_abgelehnt");
/** L'état de clôture LN d'un dossier ; pas un dossier LN → null. → { dossierId, zu, gelesen, text } */
export function lnAbschluss(d, { lnAnnahmen = null } = {}) {
  if (!lnDossier(d)) return null;
  const z = lnAnnahmen && typeof lnAnnahmen === "object" && Object.prototype.hasOwnProperty.call(lnAnnahmen, d.quelle) ? lnAnnahmen[d.quelle] : null;
  const a = lnAnnahme(z);
  return { dossierId: d.id, zu: a.angenommen, gelesen: a.gelesen, text: a.text };
}

/**
 * Les signaux 12.3 corrigés. Clé AUS (ou carte illisible) → exactement `signaleBilden(dossiers, opts)`.
 * Clé AN : porteur = type de signal V2 du même fait, direction à l'échéance seulement, `was` en allemand ;
 * dossier manuel (Projekte/Geld) : aucune escalade automatique.
 */
export function signaleNachAudit12(dossiers = [], opts = {}, karte = null) {
  if (!audit12An(karte)) return signaleBilden(dossiers, opts);
  const liste = Array.isArray(dossiers) ? dossiers : [];
  const umgestellt = liste.map((d) => ({ ...d, reagieren: empfaengerFuer(d) }));
  const jeId = new Map(umgestellt.map((d) => [d.id, d]));
  return signaleBilden(umgestellt, opts).map((s) => {
    const d = jeId.get(s.dossierId);
    const out = { ...s, was: wasText(d) };
    if (d && manuell(d)) out.eskalation = null;
    return out;
  });
}

// ------------------------------------------------------------
//  LOT c3/v2-dossier-akte-1220 — concept 12.2 l. 908 (12-21, 12-22) : « Le dossier conserve un identifiant d'événement source,
//  un identifiant d'incident, la version de chaque objet atteint et les actions déjà réalisées. » Clé concept:v2_dossier_akte_1220
//  (AUS). `dossierAkte` (plus haut) reçoit enfin un appelant V2 ; `akteZeilen` en fait des lignes LISIBLES, sans aucun id technique :
//  un identifiant devient « sorte du fait + objet + date TT.MM.JJJJ (+ heure) ». Ce qui n'est pas lu : « nicht gelesen ».
//  Projekte/Geld (`manuell`) : rien (aucune fiche). Santé : jamais le motif (« Schicht ohne Besetzung »). PUR, aucun import neuf.
// ------------------------------------------------------------
export const V2_DOSSIER_AKTE_SCHALTER = "concept:v2_dossier_akte_1220";
/** La clé, lue dans la carte read_from déjà lue. Seul « an » allume. */
export function dossierAkteAn(karte) {
  try { return !!karte && typeof karte === "object" && karte[V2_DOSSIER_AKTE_SCHALTER] === "an"; } catch { return false; }
}
/** Le mot allemand d'une sorte d'objet (objektArt du catalogue) ; une personne reste « eine Person ». */
export const OBJEKT_WORT = Object.freeze({ schicht: "Schicht", engagement: "Schicht", ln: "Leistungsnachweis", fahrzeug: "Fahrzeug", material: "Material",
  unterkunft: "Unterkunft", person: "eine Person", dokument: "Dokument", baustelle: "Baustelle", funktion: "Funktion", lv_position: "LV-Position" });
const BERLIN_ZEIT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** Minutes (depuis 1970) → « TT.MM.JJJJ, hh:mm Uhr » (heure de Berlin) ; illisible → null. */
export function zeitpunkt(min) {
  if (!Number.isInteger(min)) return null;
  const t = Object.fromEntries(BERLIN_ZEIT.formatToParts(new Date(min * 60000)).map((x) => [x.type, x.value]));
  return t.day && t.month && t.year && t.hour && t.minute ? `${t.day}.${t.month}.${t.year}, ${t.hour}:${t.minute} Uhr` : null;
}
/** La Schicht d'un objet (« engagement:<id> » ou « schicht:schicht|<id> ») ; sinon null. */
const schichtVon = (art, ref) => (art === "engagement" ? ref : art === "schicht" && ref.startsWith("schicht|") ? ref.slice(8) : null);
/** Un objet du dossier → référence lisible (jamais l'id) : « Schicht 16.12.2026, 06:00 Uhr » ; date non lue : « (Datum nicht gelesen) ». */
export function objektReferenz(objekt, { beginnVon = {} } = {}) {
  const o = txt(objekt); const i = o.indexOf(":");
  const art = i > 0 ? o.slice(0, i) : ""; const ref = i > 0 ? o.slice(i + 1) : "";
  const s = schichtVon(art, ref);
  if (s !== null) return `Schicht ${zeitpunkt(beginnVon && beginnVon[s]) || "(Datum nicht gelesen)"}`;
  return `${OBJEKT_WORT[art] || "Objekt"} (Datum nicht gelesen)`;
}
/**
 * 12.2 — la fiche du dossier, en lignes lisibles. → [{ art: "vorfall"|"ereignis"|"version"|"getan", text }] ; dossier manuel → null.
 * @param beginnVon  { [engagementId]: minutes du début de la Schicht } (le plan déjà calculé)
 * @param objektVersionen  versions entières lues par l'appelant (aucune source aujourd'hui → « nicht gelesen »)
 * @param aktionen  [{ dossierId, geste, profil, zeit }] lues par l'appelant, ou null (non lues → « nicht gelesen »)
 * @param bestaetigung  (engagementId) → texte de la version de la Bestätigung (lu ailleurs) ou null
 */
export function akteZeilen(d, { beginnVon = {}, objektVersionen = {}, aktionen = null, bestaetigung = null } = {}) {
  if (!d || manuell(d)) return null;
  const akte = dossierAkte(d, { objektVersionen, aktionen: Array.isArray(aktionen) ? aktionen : [] });
  const quelle = objektReferenz(d.quelle, { beginnVon });
  const n = (d.ursachen || []).length;
  const out = [{ art: "vorfall", text: `Vorfall: ${quelle}${n > 1 ? ` · ${n} Ursachen` : ""}` }];
  for (const u of d.ursachen || []) {
    const titel = d.gesundheit ? "Schicht ohne Besetzung" : (ereignisDef(u && u.typ) || {}).titel || "Ereignis";
    const m = u && Number.isInteger(u.meldungen) && u.meldungen > 1 ? ` · ${u.meldungen} Meldungen` : "";
    out.push({ art: "ereignis", text: `Auslösendes Ereignis: ${titel} · ${quelle}${m} · Meldezeit: nicht gelesen` });
  }
  const gesehen = new Set();
  for (const v of akte.versionen) {
    const ref = objektReferenz(v.objekt, { beginnVon });
    const o = txt(v.objekt); const i = o.indexOf(":"); const s = i > 0 ? schichtVon(o.slice(0, i), o.slice(i + 1)) : null;
    const k = s !== null ? `s|${s}` : `o|${o}`;
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    let bv = null;
    if (s !== null && typeof bestaetigung === "function") { try { bv = bestaetigung(s) || null; } catch { bv = null; } }
    out.push({ art: "version", text: `Erreicht: ${ref} · Version: ${v.version === "nicht gelesen" ? "nicht gelesen" : v.version}${bv ? ` · ${bv}` : ""}` });
  }
  if (!Array.isArray(aktionen)) out.push({ art: "getan", text: "Schon getan: nicht gelesen" });
  else out.push({ art: "getan", text: akte.aktionen.length
    ? `Schon getan (dein Profil): ${akte.aktionen.map((a) => `${a.geste} ${a.zeit === null ? "(Zeit nicht gelesen)" : `am ${zeitpunkt(a.zeit) || "(Zeit nicht gelesen)"}`}`).join("; ")}`
    : "Schon getan (dein Profil): noch nichts" });
  return out;
}
