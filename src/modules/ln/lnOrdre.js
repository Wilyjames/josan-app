// ============================================================
//  12.11.2026 · LN-ORDRE, WAGON W2 — QUATRE GROUPES AU LIEU DE CINQ BEREICHE.
//
//  Ordre du propriétaire (12.11) : « réorganiser efficacement le module LN,
//  c'est trop touffu ». Concept : docs/ln-ordre/KONZEPT.md §5 (décision D3 :
//  le LN préparé ne se fait que sur commande, donc « Vorbereiten » quitte le
//  premier rang et va dans « Mehr »).
//
//  INTERRUPTEUR AUS par défaut : `read_from["ln:ordre_reiter"] = "an"`.
//  À AUS, l'écran d'hier à l'identique (les cinq Bereiche de lnBereiche.js).
//  À AN : quatre groupes — Zu tun · Baustellen · Abrechnung · Mehr. AUCUN
//  onglet n'est retiré ni renommé : chaque `seg` existant appartient à
//  exactement un groupe, et toutes les adresses (`lnZiel`, recherche,
//  cloches) ouvrent le même onglet qu'hier. Runbook : docs/schalter/ln-ordre-reiter.md.
// ============================================================
import { schalterAn, readFromKarte } from "../../data/backendFlag.js";

export const LN_ORDRE_REITER_SCHALTER = "ln:ordre_reiter";
let ERZWUNGEN;   // undefined = la carte read_from ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnOrdreReiterSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** AN : les quatre groupes. Absent, autre valeur, carte illisible : AUS. */
export function lnOrdreReiterAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_ORDRE_REITER_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  WAGON W1 — UNE SEULE TÊTE. `read_from["ln:ordre_kopf"] = "an"`, AUS par
//  défaut. À AN : les quatre tuiles de chiffres (Ohne LN · Ohne RE · Zu prüfen ·
//  Tage komplett) et le bandeau rouge « Schichten OHNE LN » quittent l'écran ;
//  ils doublaient la tête (LnKopf), qui reprend « ohne RE », le seul chiffre
//  qu'elle ne disait pas. Le bandeau « autres semaines » reste (info unique).
//  Runbook : docs/schalter/ln-ordre-kopf.md.
// ------------------------------------------------------------
export const LN_ORDRE_KOPF_SCHALTER = "ln:ordre_kopf";
let KOPF_ERZWUNGEN;
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnOrdreKopfSetzen(an) { KOPF_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnOrdreKopfAn() {
  if (KOPF_ERZWUNGEN !== undefined) return KOPF_ERZWUNGEN;
  try { return schalterAn(LN_ORDRE_KOPF_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  WAGON W3 — « ZU TUN » SANS RUPTURE. `read_from["ln:ordre_zutun"] = "an"`,
//  AUS par défaut. À AN : chaque ligne de la lecture « Eingang » du
//  LN-Postfach porte « Prüfen », qui ouvre la ligne complète du dossier (ses
//  gestes habituels : Annehmen, Korrektur anfordern…) au-dessus de la liste,
//  avec l'aperçu. Avant : la lecture Eingang n'avait aucun bouton (ET:68), il
//  fallait revenir sur « Zu tun » et chercher le dossier (6-7 clics). La
//  décision reste dans le Postfach, sous les mêmes droits (postfachRechte).
//  Runbook : docs/schalter/ln-ordre-zutun.md.
// ------------------------------------------------------------
export const LN_ORDRE_ZUTUN_SCHALTER = "ln:ordre_zutun";
let ZUTUN_ERZWUNGEN;
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnOrdreZutunSetzen(an) { ZUTUN_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnOrdreZutunAn() {
  if (ZUTUN_ERZWUNGEN !== undefined) return ZUTUN_ERZWUNGEN;
  try { return schalterAn(LN_ORDRE_ZUTUN_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  WAGON W6 — LA DÉCISION AU LN-MANAGER (décision D1 du propriétaire, 12.11 :
//  « le droit Leistungsnachweise, surtout le LN-Manager »).
//  `read_from["ln:ordre_entscheid_ln"] = "an"`, AUS par défaut. À AN :
//  dans le LN-Postfach, Annehmen, Korrektur anfordern (et Annahme
//  zurücknehmen, la demande aux destinataires) et Archivieren demandent EN
//  PLUS le droit `ln` (darfSchreiben("ln"), la même matrice que
//  l'écran principal). Déposer, ranger, libérer restent sous « dateien » :
//  Büro et Dispo déposent toujours le papier.
//  LIMITE DITE : la porte serveur du Postfach juge encore « dateien »
//  (POSTFACH_BEREICH) — l'écran ne montre plus le geste, la porte ne le
//  refuse pas encore ; la migration est l'affaire de M2 (runbook).
//  Runbook : docs/schalter/ln-ordre-entscheid-ln.md.
// ------------------------------------------------------------
export const LN_ORDRE_ENTSCHEID_SCHALTER = "ln:ordre_entscheid_ln";
let ENTSCHEID_ERZWUNGEN;
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnOrdreEntscheidSetzen(an) { ENTSCHEID_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnOrdreEntscheidAn() {
  if (ENTSCHEID_ERZWUNGEN !== undefined) return ENTSCHEID_ERZWUNGEN;
  // 12.11 : la base lit le MÊME interrupteur (migration umlauf-natur ②, forme « schalter » = "ein") ;
  // l'écran accepte donc « an » ET « ein », pour qu'une seule valeur allume l'écran et la base.
  try { return schalterAn(LN_ORDRE_ENTSCHEID_SCHALTER) === true || readFromKarte()[LN_ORDRE_ENTSCHEID_SCHALTER] === "ein"; } catch { return false; }
}
/** Les gestes de DÉCISION du Postfach, réservés au droit `ln` sous AN. */
export const LN_ENTSCHEID_GESTEN = Object.freeze(["annehmen", "korrektur", "archivieren"]);

// ------------------------------------------------------------
//  WAGON W5 — SIGNATURE : UN MOT. `read_from["ln:ordre_unterschrift"] = "an"`,
//  AUS par défaut. À AN : les deux boutons qui libèrent une Fassung pour la
//  signature disent le même verbe, « Zur Unterschrift senden » — hier
//  « ✅ Bereit zur Unterschrift » (LN-Postfach) et « 🔓 Zur Unterschrift
//  freigeben » (Dokument-Schirm). Les deux font déjà le même geste (libérer
//  + sonner chez les destinataires, zurUnterschrift.js). L'ÉTAT garde son nom
//  (« Bereit zur Unterschrift », lib/dokument/vertrauen.js : non touché).
//  Ce que W5 NE fait PAS (dit au runbook) : fusionner les deux familles de
//  cloches — le serveur gère rappels et retrait par préfixe.
//  Runbook : docs/schalter/ln-ordre-unterschrift.md.
// ------------------------------------------------------------
export const LN_ORDRE_UNTERSCHRIFT_SCHALTER = "ln:ordre_unterschrift";
let UNTERSCHRIFT_ERZWUNGEN;
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnOrdreUnterschriftSetzen(an) { UNTERSCHRIFT_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnOrdreUnterschriftAn() {
  if (UNTERSCHRIFT_ERZWUNGEN !== undefined) return UNTERSCHRIFT_ERZWUNGEN;
  try { return schalterAn(LN_ORDRE_UNTERSCHRIFT_SCHALTER) === true; } catch { return false; }
}
/** Le verbe unique de la libération pour signature (sous AN). */
export const ZUR_UNTERSCHRIFT_SENDEN = "Zur Unterschrift senden";
/** W5 (b) · 12.11 (VERDICT M2 …43ef) — « Zur Unterschrift senden » EN UN GESTE dans la
 *  Vorbereitung (LnwTab, « An den Sakra senden ») : sous AN, la Fassung est LIBÉRÉE (si
 *  elle ne l'est pas déjà — `freigeben` rend « unveraendert ») PUIS envoyée par la porte
 *  `versenden`. Une seule cloche : celle de `versenden` (pas de zurUnterschriftMelden ici).
 *  Un refus de la libération arrête tout (rien n'est envoyé). Sous AUS : `versenden`
 *  seul, appel identique à celui d'hier. src/lib/dokument n'est PAS touché : les deux
 *  portes gardent leurs droits (dateien pour freigeben, dokument-senden pour versenden). */
export async function zurUnterschriftSenden({ ablage, id, gabarit, empfaenger, von, an = lnOrdreUnterschriftAn() }) {
  if (!an) return ablage.versenden(id, gabarit, { empfaenger, von });
  const f = await ablage.freigeben(id, { von, gabarit, empfaenger });
  if (!f || f.refus) return f || { refus: { code: "freigabe_ohne_antwort" } };
  const v = await ablage.versenden(id, gabarit, { empfaenger, von });
  return { ...(v || {}), freigabe: f.freigabe || null };
}

// ------------------------------------------------------------
//  WAGON W4a — CHAQUE PROFIL SON ÉCRAN (écran principal LN).
//  `read_from["ln:ordre_profil"] = "an"`, AUS par défaut. À AN : sur les cartes
//  « Nach Tag » et « Ohne LN (Zeitraum) », un bouton dont la PORTE refuserait
//  le profil n'est plus offert (doctrine de la maison : « l'écran ne promet
//  plus ce que la porte refuse », bancs be-2409 et p012-1). La porte de chaque
//  geste est celle de managementRepository.js (`wache: torWache("ln", { je })`,
//  l. 1294) et de hooks.js (`sakraAnschreiben` : ln). AUCUN droit ne change ;
//  le Teamleiter garde « LN anfordern / Erneut erinnern » (ln_anforderung).
//  Le Baustellen-Postfach n'est pas touché ici (attente de M2).
//  Runbook : docs/schalter/ln-ordre-profil.md.
// ------------------------------------------------------------
export const LN_ORDRE_PROFIL_SCHALTER = "ln:ordre_profil";
let PROFIL_ERZWUNGEN;
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnOrdreProfilSetzen(an) { PROFIL_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnOrdreProfilAn() {
  if (PROFIL_ERZWUNGEN !== undefined) return PROFIL_ERZWUNGEN;
  try { return schalterAn(LN_ORDRE_PROFIL_SCHALTER) === true; } catch { return false; }
}

// ------------------------------------------------------------
//  WAGON W7 — LA FEUILLE DU MODULE (D4). `read_from["ln:ordre_css"] = "an"`,
//  AUS par défaut. À AN : l'écran porte `data-ln-css="an"`, et les règles de
//  src/modules/ln/ln-ordre.css (toutes bornées à cet attribut) s'appliquent.
//  Runbook : docs/schalter/ln-ordre-css.md.
// ------------------------------------------------------------
export const LN_ORDRE_CSS_SCHALTER = "ln:ordre_css";
let CSS_ERZWUNGEN;
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnOrdreCssSetzen(an) { CSS_ERZWUNGEN = an == null ? undefined : !!an; }
export function lnOrdreCssAn() {
  if (CSS_ERZWUNGEN !== undefined) return CSS_ERZWUNGEN;
  try { return schalterAn(LN_ORDRE_CSS_SCHALTER) === true; } catch { return false; }
}

/** Les quatre groupes. Même forme que LN_BEREICHE (LnBereiche.jsx les lit tels quels). */
export const LN_ORDRE_GRUPPEN = Object.freeze([
  { id: "zutun", icon: "inbox", ic: "📥", titel: "Zu tun",
    unter: "Was heute erledigt werden muss: prüfen, hochladen, zuordnen.",
    segs: ["offen", "ar", "postfach"] },
  { id: "baustellen", icon: "link", ic: "🔗", titel: "Baustellen",
    unter: "Welche Baustelle in welchem Zeitraum noch ohne LN ist.",
    segs: ["zeitraum"] },
  { id: "abrechnung", icon: "euro", ic: "💶", titel: "Abrechnung",
    unter: "Rechnungen, Tankbelege und Präsenz der Woche.",
    segs: ["rechnung", "tankbelege", "praesenz"] },
  { id: "mehr", icon: "verlauf", ic: "📊", titel: "Mehr",
    unter: "Vorbereitung auf Bestellung, Sakra, Dossier, Archiv.",
    segs: ["lnw", "kanal", "dossier", "klassisch", "qualitaet", "dateien", "verlauf"] },
]);

/** Le mot d'un onglet sous AN, quand il change ; sinon celui d'hier (LN_REITER_LABEL). */
export const LN_ORDRE_REITER_LABEL = Object.freeze({ lnw: "Vorbereiten (auf Bestellung)" });

/** L'onglet ouvert par défaut sous AN : la file du jour (« Nach Tag », écran 07). */
export const LN_ORDRE_START = "offen";

/** Le groupe d'un onglet ; un inconnu tombe dans « zutun » (le groupe de l'onglet par défaut). */
export function gruppeVon(seg) {
  const g = LN_ORDRE_GRUPPEN.find((x) => x.segs.includes(seg));
  return g ? g.id : "zutun";
}

/** Le premier onglet VISIBLE d'un groupe (`da(seg)` dit s'il se montre). */
export function ersterOrdreReiter(gruppeId, da = () => true) {
  const g = LN_ORDRE_GRUPPEN.find((x) => x.id === gruppeId);
  if (!g) return LN_ORDRE_START;
  return g.segs.find((s) => da(s)) || g.segs[0];
}

/** Le travail ouvert par groupe, avec les chiffres que l'écran a déjà. « Mehr » ne compte rien. */
export function ordreZahlen({ zuPruefen = 0, ohneLn = 0, rechnungen = 0, tankbelege = 0 } = {}) {
  return { zutun: zuPruefen, baustellen: ohneLn, abrechnung: rechnungen + tankbelege, mehr: 0 };
}
