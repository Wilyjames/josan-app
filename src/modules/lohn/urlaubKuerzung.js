// ============================================================
//  13.11.2026 · B5 — LE LOHNMANAGER DÉCIDE (réponse du propriétaire, 22:07Z :
//  « le Lohnmanager doit avoir les écrans pour décider » ; règle du 11.11 :
//  « l'app ne réduit rien d'elle-même »).
//
//  Le calcul B5 (`urlaubKuerzungUnbezahlt`, abwesenheitHinweise.js) devient une
//  PROPOSITION, montrée au seul profil qui porte le droit de décision. Lui seul
//  décide : appliquer (jours modifiables, motif) ou ne pas réduire (motif).
//  La décision est tracée (qui, quand, motif) et se reprend tant que le mois
//  n'est pas clos. Sans décision : rien n'est réduit, rien n'est montré aux
//  autres profils.
//
//  Clé `lohn:urlaub_kuerzung_entscheidung` (app_config.read_from, « an »),
//  AUS par défaut : AUS = l'encart B5 d'aujourd'hui, au caractère près ; les
//  portes d'écriture ci-dessous refusent. Fiche :
//  docs/schalter/lohn-urlaub-kuerzung-entscheidung.md.
//  Droit : `lohn.urlaubkuerzung_entscheiden` (neuf ; serveur : migration B5).
//  Magasin : `state:urlaubkuerzung` = { "<maId>|<jahr>": Eintrag }.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { hatRecht } from "../../lib/rechte.js";
import { clean } from "../../lib/format.js";

export const URLAUB_KUERZUNG_KEY = "state:urlaubkuerzung";
export const URLAUB_KUERZUNG_ENTSCHEIDUNG_SCHALTER = "lohn:urlaub_kuerzung_entscheidung";
export const URLAUB_KUERZUNG_RECHT = "lohn.urlaubkuerzung_entscheiden";
//  ROLLEN-VRAIS-DROITS (17.11) : le standard du catalogue est passé en place à hatRecht (plus de constante de rôles), tant que la table vivante ne l'a pas

let FORCIERT;   // banc : true/false force la clé ; undefined = la carte
export function urlaubKuerzungEntscheidungAn() {
  if (FORCIERT !== undefined) return FORCIERT;
  try { return schalterAn(URLAUB_KUERZUNG_ENTSCHEIDUNG_SCHALTER) === true; } catch { return false; }
}
export function urlaubKuerzungEntscheidungSetzen(an) { FORCIERT = an == null ? undefined : !!an; }

/** Le profil (ou la liste de profils) peut-il décider ? */
export const darfKuerzungEntscheiden = (drole) => !!drole && hatRecht(URLAUB_KUERZUNG_RECHT, drole, ["lohn", "master"]);

export const kuerzungSchluessel = (maId, jahr) => `${String(maId || "")}|${String(jahr || "")}`;
const R2 = (x) => Math.round(x * 100) / 100;

/** La décision EN VIGUEUR pour (maId, jahr), ou null (aucune, ou reprise). */
export function kuerzungEntscheidung(store, maId, jahr) {
  const e = store && typeof store === "object" ? store[kuerzungSchluessel(maId, jahr)] : null;
  return e && e.status === "gilt" ? e : null;
}

/** Les jours réellement retirés du droit pour (maId, jahr) : 0 sans décision « anwenden ». */
export function kuerzungTage(store, maId, jahr) {
  const e = kuerzungEntscheidung(store, maId, jahr);
  return e && e.entscheidung === "anwenden" ? +e.tage || 0 : 0;
}

/** Le contrôle d'une décision. Rend le texte de la faute (allemand, passé ensuite par tt), ou null. */
export function kuerzungFehler({ entscheidung, tage, grund, anspruch = null } = {}) {
  if (entscheidung !== "anwenden" && entscheidung !== "nicht") return "Entscheidung fehlt";
  if (!clean(grund)) return "Grund ist Pflicht";
  if (entscheidung === "nicht") return null;
  const t = Number(tage);
  if (!Number.isFinite(t) || t <= 0) return "Tage: eine Zahl größer 0";
  if (Math.round(t * 2) !== t * 2) return "Tage: in halben Tagen";
  if (anspruch != null && Number.isFinite(+anspruch) && t > +anspruch) return "Tage: höchstens der Urlaubsanspruch";
  return null;
}

/** Pur : le magasin après une décision. Refuse une seconde décision en vigueur (on reprend d'abord). */
export function kuerzungEintragen(store, { maId, name, jahr, monat, vorschlag, entscheidung, tage, grund, von, am, anspruch = null }) {
  const f = kuerzungFehler({ entscheidung, tage, grund, anspruch });
  if (f) throw new Error(f);
  const k = kuerzungSchluessel(maId, jahr);
  const alt = (store || {})[k];
  if (alt && alt.status === "gilt") throw new Error("Bereits entschieden — zuerst zurücknehmen");
  const verlauf = [...((alt && alt.verlauf) || []), ...(alt ? [{ ...alt, verlauf: undefined }] : [])];
  return { ...(store || {}), [k]: {
    maId: String(maId), name: clean(name), jahr: +jahr, monat: String(monat || ""),
    vorschlag: vorschlag && typeof vorschlag === "object" ? { tage: +vorschlag.tage || 0, kuerzung: R2(+vorschlag.kuerzung || 0) } : null,
    entscheidung, tage: entscheidung === "anwenden" ? R2(+tage) : 0, grund: clean(grund),
    von: clean(von) || null, am: am || new Date().toISOString(), status: "gilt",
    ...(verlauf.length ? { verlauf } : {}),
  } };
}

/** Pur : le magasin après la reprise d'une décision (elle reste lisible, `status: zurueckgenommen`). */
export function kuerzungZuruecknehmen(store, { maId, jahr, grund, von, am }) {
  if (!clean(grund)) throw new Error("Grund ist Pflicht");
  const k = kuerzungSchluessel(maId, jahr);
  const e = (store || {})[k];
  if (!e || e.status !== "gilt") throw new Error("Keine Entscheidung zum Zurücknehmen");
  return { ...store, [k]: { ...e, status: "zurueckgenommen", zurueck: { grund: clean(grund), von: clean(von) || null, am: am || new Date().toISOString() } } };
}
