// ============================================================
//  M3 · nuit 30.11.2026 — lot L8 vague 2 (C50-ONB) — L'AUSTRITT PRÉVIENT LA PAIE.
//  Décision de la propriétaire (vague 2) : « suis tes recommandations ».
//
//  MESURÉ (vague 1) : le calcul paie DÉJÀ le solde AZK bezahlbar le mois de la
//  sortie (lohn/nachweis.js → azkFolgemonat.js#azkSchlussauszahlung) ; mais
//  rien ne dit à la Lohnbuchhaltung qu'un Austritt vient d'être saisi, et si
//  le mois de la sortie est DÉJÀ clos, cette Schlussauszahlung ne passe jamais.
//
//  CE QUE FAIT CE MODULE, et rien d'autre : sous
//  read_from["lohn:austritt_glocke_1130"] = "an", le geste « Mitarbeiter
//  entfernen » (Austritt, StammdatenSchirm) pose UNE cloche
//  `austritt_lohn_schluss` à `dispo:lohn` : le jour, le mois de paie, et une
//  ALERTE si ce mois est clos. Une proposition au Lohn — jamais un calcul,
//  jamais un Abzug, aucune donnée de paie lue (seul le statut du mois l'est).
//  L'Urlaubsabgeltung n'est PAS calculée ici : règle à trancher par la propriétaire.
//  AUS (absent / autre) = rien n'est envoyé, aucune lecture.
//
//  30.11 (vague 3, lot F4, C50) — LE RAPPEL « URLAUBSABGELTUNG PRÜFEN ». Sous
//  read_from["lohn:austritt_urlaubsabgeltung_1130"] = "an" (clé neuve, AUS), la MÊME
//  cloche (elle vit déjà sous lohn:austritt_glocke_1130) dit en plus à la
//  Lohnbuchhaltung de vérifier l'Urlaubsabgeltung. Une phrase, rien d'autre :
//  aucun solde de congé lu, aucun montant, aucun calcul, aucune écriture.
//  AUS = la cloche d'hier, octet pour octet.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // le lecteur PUR (aucun effet de bord à l'import : t36/E2 juge le DOM de Stammdaten)
import { ansichtenVon } from "../../lib/roles.js";
import { clean } from "../../lib/format.js";

export const AUSTRITT_LOHN_SCHALTER = "lohn:austritt_glocke_1130";
export const AUSTRITT_LOHN_TYP = "austritt_lohn_schluss";
export const AUSTRITT_URLAUBSABGELTUNG_SCHALTER = "lohn:austritt_urlaubsabgeltung_1130";
export const URLAUBSABGELTUNG_SATZ = " Urlaubsabgeltung prüfen.";
/** Seule la valeur "an" allume ; toute erreur de lecture = AUS. */
export function urlaubsabgeltungHinweisAn() { try { return schalterAn(AUSTRITT_URLAUBSABGELTUNG_SCHALTER) === true; } catch { return false; } }

const deTag = (iso) => String(iso || "").replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, "$3.$2.$1");
const deMonat = (m) => String(m || "").replace(/^(\d{4})-(\d{2})$/, "$2.$1");

/** La cloche, pure : `geschlossen` vrai / faux / null (statut illisible). */
export function austrittLohnGlocke({ maId, name, datum, geschlossen = false, urlaubsabgeltung = false } = {}) {
  const tag = String(datum || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag) || !clean(maId)) return null;
  const monat = tag.slice(0, 7);
  const wer = clean(name) || clean(maId);
  const zu = geschlossen === true;
  const ziel = (() => { try { return ansichtenVon("lohn").includes("lohnmonat") ? { view: "lohnmonat" } : null; } catch { return null; } })();
  return {
    id: `austritt-lohn:${clean(maId)}:${tag}`,
    an: "dispo:lohn",
    typ: AUSTRITT_LOHN_TYP,
    prioritaet: zu ? "kritisch" : "wichtig",
    titel: zu ? "Austritt in abgeschlossenem Lohnmonat" : "Austritt — Schlussabrechnung prüfen",
    text: `${wer}: Austritt am ${deTag(tag)} (Lohnmonat ${deMonat(monat)}).`
      + (zu
        ? " Achtung: dieser Lohnmonat ist bereits abgeschlossen — die Schlussabrechnung (bezahlbarer AZK-Saldo) läuft nur im Austrittsmonat. Bitte den Monat öffnen oder die Schlussabrechnung von Hand prüfen."
        : geschlossen === null
          ? " Der Abschluss-Status des Monats war nicht lesbar — bitte die Schlussabrechnung prüfen."
          : " Die Schlussabrechnung (bezahlbarer AZK-Saldo) läuft mit diesem Lohnmonat — bitte prüfen.")
      + (urlaubsabgeltung === true ? URLAUBSABGELTUNG_SATZ : ""),   // F4 (vague 3) : la phrase seule, aucun calcul
    ...(ziel ? { ziel } : {}),
    daten: { maId: clean(maId), austritt: tag, monat, monatGeschlossen: geschlossen, ...(urlaubsabgeltung === true ? { urlaubsabgeltungPruefen: true } : {}) },
  };
}

/** Le geste : sous AN, lit le statut du mois et envoie la cloche. Rend la cloche envoyée, ou null. */
export async function austrittLohnMelden({ maId, name, datum, istGeschlossen, senden } = {}) {
  let an;
  try { an = schalterAn(AUSTRITT_LOHN_SCHALTER); } catch { an = false; }
  if (!an) return null;
  const tag = String(datum || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) return null;
  let geschlossen;
  try {
    // A6 24.12 : `istGeschlossen` rend vrai aussi quand le mois est ILLISIBLE ; `sperrStand` le distingue.
    const lies = istGeschlossen || (async (m) => { const s = await (await import("../abschluss/repository.js")).abschlussRepository.sperrStand(m); return s === "unbekannt" ? null : s === "zu"; });
    const zu = await lies(tag.slice(0, 7)); geschlossen = zu === null ? null : !!zu;
  } catch { geschlossen = null; }
  const n = austrittLohnGlocke({ maId, name, datum: tag, geschlossen, urlaubsabgeltung: urlaubsabgeltungHinweisAn() });
  if (!n) return null;
  const schick = senden || (async (x) => (await import("../notifications/repository.js")).notificationsRepository.sende(x));
  await schick(n);
  return n;
}
