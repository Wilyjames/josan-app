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

/** NUIT 1121 : le Zeitraum d'un Nachweis (`{ von, bis }`, ISO au magasin) comme l'écran dit ses jours :
 *  « Mi 04.11. → Do 05.11. » ; un seul jour, une seule fois ; rien de lisible → "". */
export function suiviZeitraum(z) {
  const von = suiviTag(z && z.von), bis = suiviTag(z && z.bis);
  return von && bis && von !== bis ? `${von} → ${bis}` : von || bis;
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
export const SUIVI_STIL = `.ln-suivi{display:grid;gap:var(--sp-3);min-width:0;text-align:left}
.ln-suivi .mx-hero{margin:0}
.ln-suivi-zurueck{justify-self:start}
.ln-suivi .mx-sec-h h3{display:flex;align-items:center;gap:var(--sp-2)}
.ln-suivi .mx-sec-h h3 .mx-i{width:18px;height:18px;color:var(--mx-gold-tief)}
.ln-suivi .mx-sec-h small{margin-left:auto;font-weight:var(--mx-fw-stark);color:var(--mx-gold-tief)}
@media (max-width:519px){.maapp .ln-suivi .mx-hst.c4{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ln-suivi-liste{display:grid;gap:var(--sp-2);padding:var(--sp-1) var(--sp-3) var(--sp-3)}
.ln-suivi-karte{display:grid;gap:var(--sp-3);padding:var(--sp-3);border-radius:var(--mx-r);background:var(--grund);box-shadow:inset 0 0 0 1px var(--linie-weich);border-left:4px solid var(--st-warn)}
.ln-suivi-karte.ton-r{border-left-color:var(--st-gefahr)}
.ln-suivi-karte.ton-b{border-left-color:var(--st-info)}
.ln-suivi-karte.ton-g{border-left-color:var(--st-ok)}
.ln-suivi-kopf,.ln-suivi-zeile{display:flex;align-items:center;gap:var(--sp-3);min-width:0}
.ln-suivi-zeile{flex-wrap:wrap;padding:var(--sp-2) var(--sp-4)}
.ln-suivi-zeile+.ln-suivi-zeile{border-top:1px solid var(--linie-weich)}
.ln-suivi-zeilen{padding-bottom:var(--sp-2)}
.ln-suivi-tx{flex:1;min-width:0;display:grid;gap:2px}
.ln-suivi-zeile>.ln-suivi-tx{flex:1 1 9rem}
.ln-suivi-zeile>.mx-mini{min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;text-align:left}
.ln-suivi-tx b{font-size:var(--mx-fs-lg);font-weight:var(--mx-fw-stark);line-height:1.25}
.ln-suivi-tx small{color:var(--tx-muted);font-size:var(--mx-fs-sm);line-height:1.35;overflow-wrap:anywhere}
.ln-suivi-ri{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--st-warn-fl);color:var(--st-warn)}
.ln-suivi-ri .mx-i{width:19px;height:19px}
.ln-suivi-ri.ton-r{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.ln-suivi-ri.ton-b{background:var(--mx-info-fl);color:var(--st-info)}
.ln-suivi-ri.ton-g{background:var(--st-ok-fl);color:var(--st-ok)}
.ln-suivi-ri.ton-p{background:var(--linie-weich);color:var(--tx-muted)}
.ln-suivi-ri.gross{width:56px;height:56px;border-radius:18px}
.ln-suivi-ri.gross .mx-i{width:28px;height:28px}
.ln-suivi-abl{display:grid;gap:var(--sp-1);padding:var(--sp-2) var(--sp-3);border-radius:12px;background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--mx-fs-md)}
.ln-suivi-abl span{font-weight:var(--fw-text)}
.ln-suivi-dateien{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.ln-suivi-datei{display:inline-flex;align-items:center;gap:var(--sp-2);min-width:0;max-width:100%;padding:var(--sp-2) var(--sp-3);border-radius:12px;background:var(--flaeche);box-shadow:inset 0 0 0 1px var(--linie);color:var(--mx-gold-tief);font-weight:var(--fw-text);font-size:var(--mx-fs-sm)}
.ln-suivi-datei .mx-i{flex:none;width:16px;height:16px}
.ln-suivi-zrb{display:grid;gap:var(--sp-1)}
.ln-suivi-leise{color:var(--tx-muted);font-size:var(--mx-fs-sm)}
.ln-suivi-akt{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.ln-suivi-akt .ln-suivi-leise{flex:1 1 100%}
.ln-suivi .mx-mini .mx-i{width:15px;height:15px}
.ln-suivi .mx-btn .mx-i{width:20px;height:20px}
.ln-suivi .mx-btn{white-space:normal;text-align:center}
.ln-suivi-ok{padding-bottom:var(--sp-3)}
.ln-suivi-leer{display:grid;justify-items:center;gap:var(--sp-2);padding:var(--sp-6) var(--sp-4);text-align:center}
.ln-suivi-leer>b{font-size:var(--mx-fs-xl);font-weight:var(--mx-fw-stark)}
.ln-suivi-leer .empty{color:var(--tx-muted);font-size:var(--mx-fs-md);padding:0;border:0;background:none}
.ln-suivi-mehr>summary{cursor:pointer;list-style:none;padding-bottom:var(--sp-4)}
.ln-suivi-mehr>summary::-webkit-details-marker{display:none}
.ln-suivi-mehr>summary>.mx-i{flex:none;width:18px;height:18px;color:var(--mx-blass);transition:transform .15s}
.ln-suivi-mehr[open]>summary>.mx-i{transform:rotate(90deg)}
.ln-suivi-mehr>.mx-lead{padding-bottom:var(--sp-3)}
.ln-suivi-zr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:var(--sp-1)}
.ln-suivi-kurz{min-width:0;overflow-wrap:anywhere}
.ln-suivi-dat{container-type:inline-size;width:100%;min-width:0;box-sizing:border-box}
@container (max-width:170px){.ln-suivi-dat .datum-icon{display:none}.ln-suivi-dat.ln-suivi-dat.ln-suivi-dat .datum-anzeige{left:var(--sp-2);right:var(--sp-2);font-size:var(--fs-sm);letter-spacing:0}}
@container (max-width:118px){.ln-suivi-dat.ln-suivi-dat.ln-suivi-dat .datum-anzeige{left:var(--sp-1);right:var(--sp-1);font-size:var(--fs-xs)}}`;
