// ============================================================
//  V2 · ANSICHT · zeitluecken1220/folgewoche.js (compte 3, 20.12.2026) — concept §13.6 l. 984 « Que faire quand la semaine suivante
//  reste illisible ? » (13-40, 13-41) : le comparateur garde la DERNIÈRE LECTURE COMPLÈTE avec son heure et son périmètre, dit si
//  elle est encore utilisable, propose une relecture ; chargement / erreur / accès limité / non publiée / lue sans ligne sont
//  distingués ; une VARIANTE DÉPENDANTE reste consultable comme hypothèse, son application attend les données indispensables.
//  Clé concept:v2_vergleich_folgewoche_1220 (AUS) ET concept:v2_echte_daten_1217. Cette clé NE TOUCHE PAS au module v2/vergleich
//  ni à sa clé (qui reste AUS) : la carte se monte dans l'écran Zeit, seule.
//  SOURCE RÉELLE : l'état que le relais du Wochenplan a déjà déposé (anschluss/appStand.js : weeks + l'heure de dépôt) et le
//  droit de lecture (L.darf.plan). Aucune lecture réseau, aucune écriture, aucune migration.
//  CE QUE L'APP DIT ET NE DIT PAS : le relais ne dit ni « en chargement », ni « erreur », ni « non publiée », ni « sans ligne ».
//   → états distingués : « kein_zugriff » (droit) et « gelesen » (semaine déposée) ; tout le reste : « nicht gelesen », avec
//     « Grund: nicht gelesen ». Jamais un état inventé.
//  « Dernière lecture complète » : mémoire de la SESSION (module), alimentée seulement quand la semaine est vraiment déposée ;
//  sans mémoire : « Keine vollständige Lesung in dieser Sitzung ». Rien n'est persisté.
//  PUR (sauf la mémoire de session).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { naechsteWoche } from "../../zeit/zeitachse.js";
import { nachbarWochen } from "../../anschluss/quellenZeit.js";
import { wocheWaehlen } from "../../anschluss/echt.js";
import { datumText, datumUhr } from "../../anschluss/quellenZeitVoll.js";

export const V2_FOLGEWOCHE = "concept:v2_vergleich_folgewoche_1220";
export const ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const NICHT_GELESEN = "nicht gelesen";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict. */
export const folgewocheAn = () => an(V2_FOLGEWOCHE) && an(ECHTE_DATEN);

// -- la mémoire de la SESSION : { [montag de la Folgewoche]: { zeitpunkt: minute|null, umfang } } ------------------
let LETZTE = Object.freeze({});
export const letzteLesungen = () => LETZTE;
export function _folgewocheLeeren() { LETZTE = Object.freeze({}); }
/** Note la lecture complète d'une Folgewoche vraiment déposée (même contenu → même objet). */
export function lesungMerken(montag, zeitpunkt, umfang) {
  const alt = LETZTE[montag];
  if (alt && alt.zeitpunkt === zeitpunkt && alt.umfang === umfang) return false;
  LETZTE = Object.freeze({ ...LETZTE, [montag]: Object.freeze({ zeitpunkt, umfang }) });
  return true;
}

/**
 * @param o { stand, L, zeiten, jetzt, heute, maxAlter, versuch, letzte }
 *   stand : appStand() (weeks, week) ou null ; L : lecteur (darf.plan) ; zeiten : appStandZeiten() ; jetzt : minute ; heute : « AAAA-MM-JJ » ;
 *   maxAlter : { Wochenplan?: minutes } (décision métier, table maxalter) ; versuch : ms du dernier « Neu lesen » ou null ;
 *   letzte : la mémoire (défaut : celle de la session).
 * @returns null (rien à dire : pas de semaine) | { von, bis, stand, text, verwendbar, variante, letzte, gueltigkeit, relesen, variantenText }
 */
export function folgewocheModell({ stand = null, L = null, zeiten = {}, jetzt, heute = "", maxAlter = {}, versuch = null, letzte = LETZTE } = {}) {
  if (!Number.isInteger(jetzt)) return null;   // sans heure de jugement, ni âge ni « verwendbar » : rien plutôt qu'un état inventé
  const w = wocheWaehlen(stand, heute);
  if (L && L.gelesen === false) return { von: null, bis: null, stand: null, text: `Folgewoche: ${NICHT_GELESEN} · Rechte ${NICHT_GELESEN}`, verwendbar: false, variante: "hypothese", letzte: null,
    gueltigkeit: null, relesen: null, variantenText: "Variante nur als Annahme ansehbar, Anwendung wartet" };
  if (L && L.darf && L.darf.plan === false) {
    const n = naechsteWoche({ stand: "kein_zugriff" }, jetzt);   // aucune date, aucun périmètre pour un profil sans droit
    return { von: null, bis: null, stand: "kein_zugriff", text: n.text, verwendbar: false, variante: n.variante, letzte: null, gueltigkeit: null, relesen: null,
      variantenText: "Variante nur als Annahme ansehbar, Anwendung wartet" };
  }
  if (!w.von) return { von: null, bis: null, stand: null, text: `Folgewoche: ${NICHT_GELESEN} · keine Woche gezeigt`, verwendbar: false, variante: "hypothese", letzte: null,
    gueltigkeit: null, relesen: "Relesen vorgeschlagen: den Wochenplan liest die App beim Öffnen der Woche.", variantenText: "Variante nur als Annahme ansehbar, Anwendung wartet" };
  const f = nachbarWochen(stand && stand.weeks, w.von).folgewoche;
  const gelesenZ = Number.isInteger(zeiten && zeiten.weeks) ? zeiten.weeks : null;
  const alt = (letzte && letzte[f.von]) || null;
  // la lecture complète à citer : la semaine déposée MAINTENANT, sinon la dernière de la session
  const lv = f.gelesen ? { zeitpunkt: gelesenZ, umfang: `Woche ${datumText(f.von)}–${datumText(f.bis)}` } : alt;
  const zuletzt = lv && Number.isInteger(lv.zeitpunkt) ? { zeitpunkt: lv.zeitpunkt, umfang: lv.umfang, version: null } : null;
  const versuchMin = Number.isFinite(versuch) ? Math.floor(versuch / 60000) : null;
  let n, text;
  if (f.gelesen) { n = naechsteWoche({ stand: "gelesen", letzteVollstaendig: zuletzt }, jetzt); text = `Folgewoche ${datumText(f.von)}–${datumText(f.bis)}: gelesen · ${gelesenZ == null ? "Lesezeit nicht gemessen" : `Stand ${datumUhr(gelesenZ)}`}`; }
  else {
    const rest = lv ? (zuletzt ? `Letzte vollständige Lesung ${datumUhr(zuletzt.zeitpunkt)} · ${lv.umfang}` : `Letzte vollständige Lesung: Lesezeit nicht gemessen · ${lv.umfang}`) : "Keine vollständige Lesung in dieser Sitzung";
    n = { variante: "hypothese", verwendbar: false };
    text = `Folgewoche ${datumText(f.von)}–${datumText(f.bis)}: ${NICHT_GELESEN} · Grund: ${NICHT_GELESEN} · ${rest}${versuchMin != null ? ` · letzter Versuch ${datumUhr(versuchMin)}` : ""}`;
  }
  // « encore utilisable » : seulement avec une durée de validité décidée par le métier (table maxalter) ; sinon « nicht festgelegt »
  let gueltigkeit = null;
  if (lv && !f.gelesen) {
    const m = maxAlter && Number.isInteger(maxAlter.Wochenplan) && maxAlter.Wochenplan > 0 ? maxAlter.Wochenplan : null;
    if (!Number.isInteger(lv.zeitpunkt)) gueltigkeit = "Verwendbarkeit nicht gemessen";
    else if (m == null) gueltigkeit = "Gültigkeitsdauer für den Wochenplan nicht festgelegt";
    else gueltigkeit = jetzt > lv.zeitpunkt + m ? `abgelaufen seit ${datumUhr(lv.zeitpunkt + m)}` : `noch verwendbar bis ${datumUhr(lv.zeitpunkt + m)}`;
  }
  return { von: f.von, bis: f.bis, stand: f.gelesen ? "gelesen" : null, text, verwendbar: f.gelesen, variante: n.variante, letzte: lv, gueltigkeit,
    relesen: f.gelesen ? null : "Relesen vorgeschlagen: den Wochenplan liest die App beim Öffnen der Woche.",
    variantenText: f.gelesen ? "Eine Variante, die von der Folgewoche abhängt, ist anwendbar" : "Variante nur als Annahme ansehbar, Anwendung wartet" };
}
