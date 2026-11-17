// ============================================================
//  17.11.2026 · HF21 — LE SUIVI DES LEISTUNGSNACHWEISE DU MITARBEITER, v2 (pur).
//  Hotfix du propriétaire (13:40Z, 4 captures au téléphone) : l'écran « Team › Anträge › Leistungsnachweise »
//  empilait une règle longue, des cartes hautes, deux champs de date l'un sous l'autre, six grosses cartes
//  « Nicht möglich » avec des dates ISO et des heures brutes, puis le Sakra-Kanal entier.
//  Ce fichier ne lit aucun magasin et n'écrit rien : il range les MÊMES entrées (celles de l'hôte) autrement.
//  Interrupteur : read_from["ui:ma_ln_suivi_v2"] = "an" (AUS : l'écran d'hier, mot pour mot).
//  Fiche : docs/schalter/ui-ma-ln-suivi-v2.md.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DAYS_S } from "../../lib/dates.js";
import { uhrzeitAnzeige } from "../../lib/uhrzeitAnzeige.js";

export const LN_SUIVI_V2_SCHALTER = "ui:ma_ln_suivi_v2";
export const lnSuiviV2An = () => { try { return schalterAn(LN_SUIVI_V2_SCHALTER) === true; } catch { return false; } };

const zwei = (n) => String(n).padStart(2, "0");
/** Un jour au format de l'app : « Di 06.10. ». Accepte une Date ou un jour ISO (« 2026-10-06 ») ; sinon rend le texte reçu. */
export function suiviTag(x) {
  if (x instanceof Date && !Number.isNaN(x.getTime())) return `${DAYS_S[(x.getDay() + 6) % 7]} ${zwei(x.getDate())}.${zwei(x.getMonth() + 1)}.`;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x == null ? "" : x).trim());
  if (!m) return String(x == null ? "" : x).trim();
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return `${DAYS_S[(d.getDay() + 6) % 7]} ${m[3]}.${m[2]}.`;
}
/** « Di 06.10. · 22:00 – 05:00 » : le jour puis l'horaire écrit comme partout dans l'app (« AB 08:00 » → « ab 08:00 »). */
export function suiviWann(tag, uhrzeit) {
  const t = suiviTag(tag), u = uhrzeitAnzeige(uhrzeit);
  return [t, u].filter(Boolean).join(" · ");
}

const ZU_TUN = ["abgelehnt", "angefordert"];   // le refus d'abord : c'est lui qui presse
const LAUFEND = ["eingereicht", "abgeleitet"];
const zeit = (e) => (e && e.dd instanceof Date ? e.dd.getTime() : 0);
/**
 *  Les mêmes entrées, rangées par ce qu'elles demandent :
 *   · zuTun      : à déposer ou à corriger (refusées d'abord, puis les plus anciennes) ;
 *   · inPruefung : déposées, en contrôle (ou à signer) ;
 *   · erledigt   : acceptées / signées, les plus récentes d'abord ;
 *   · nichtMoeglich : tel que reçu.
 *  `zahlen` : le résumé de tête. Rien n'est filtré : zuTun + inPruefung + erledigt = toutes les entrées.
 */
export function suiviTeile(eintraege, nichtMoeglich) {
  const alle = Array.isArray(eintraege) ? eintraege.filter(Boolean) : [];
  const nm = Array.isArray(nichtMoeglich) ? nichtMoeglich.filter(Boolean) : [];
  const zuTun = alle.filter((e) => ZU_TUN.includes(e.status)).sort((a, b) => ZU_TUN.indexOf(a.status) - ZU_TUN.indexOf(b.status) || zeit(a) - zeit(b));
  const inPruefung = alle.filter((e) => LAUFEND.includes(e.status)).sort((a, b) => zeit(a) - zeit(b));
  const erledigt = alle.filter((e) => !ZU_TUN.includes(e.status) && !LAUFEND.includes(e.status)).sort((a, b) => zeit(b) - zeit(a));
  return { zuTun, inPruefung, erledigt, nichtMoeglich: nm,
    zahlen: { zuTun: zuTun.length, inPruefung: inPruefung.length, erledigt: erledigt.length, nichtMoeglich: nm.length } };
}

/**
 *  Les deux dates de la période sur UNE ligne au téléphone. Même remède que le profil (profilStil.js, REVUE 1111) :
 *  la boîte du champ est un conteneur ; sous 170 px l'icône s'efface et le calque passe en petit, sur toute la largeur.
 *  Jetons seulement. Injectée par l'écran (<style>), elle ne touche aucun autre champ de date.
 */
export const SUIVI_STIL = `.ln-suivi-zahlen{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-1);margin:var(--sp-2) 0}
.ln-suivi-zr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:var(--sp-1)}
.ln-suivi-kurz{min-width:0;overflow-wrap:anywhere}
.ln-suivi-dat{container-type:inline-size;width:100%;min-width:0;box-sizing:border-box}
@container (max-width:170px){.ln-suivi-dat .datum-icon{display:none}.ln-suivi-dat.ln-suivi-dat.ln-suivi-dat .datum-anzeige{left:var(--sp-2);right:var(--sp-2);font-size:var(--fs-sm);letter-spacing:0}}
@container (max-width:118px){.ln-suivi-dat.ln-suivi-dat.ln-suivi-dat .datum-anzeige{left:var(--sp-1);right:var(--sp-1);font-size:var(--fs-xs)}}`;
