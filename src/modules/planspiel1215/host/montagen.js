// ============================================================
//  PLANSPIEL V2 1218 · MONTAGES (ordre de la coordination, 21:41Z) — les vues livrées par les fenêtres sœurs, montées dans la
//  couche des intérieurs (host/innenSchicht.jsx), chacune sous SA clé (AUS : rien n'est lu, rien ne change) :
//   · E6 Zentrale (PLANSPIEL-2, f41f5e66bb) : clé planspiel:quartier_autopilot_1218 ET Leitung (chefin, master). Les éléments
//     de la ville listés par PLANSPIEL-2 (21:47Z) ouvrent ZentraleAnsicht — « Eingestellt » (réglé) ou « Getan » (fait) — au lieu
//     de leur intérieur générique. Lectures : celles du Steuerpult (pupitre/pupitreDaten.js#pultRohLesen) et schutzRegler(),
//     faites à l'ouverture, puis lesenZentrale (lesen/zentrale.js) ;
//   · E5 Quartiere (PLANSPIEL-2, 5d5a356e3e) : clés planspiel:quartiere_echt_1218 ET concept:v2_echte_daten_1217, profil du
//     bureau. Le bouton « Quartiere » de l'en-tête ouvre QuartiereAnsicht. Données : le calcul de la semaine que l'app a DÉJÀ
//     fait (v2/anschluss/echt.js#lauf sur l'état du relais appStand(), en cache, juges sans paie), puis lesenQuartiere ;
//   · QUELLEN (fenêtre QUELLEN, 940dd78014) : clé concept:v2_quellen_1218 ; sous la ligne « Stand » d'un intérieur, un tampon par
//     source (stempelAusInnen(innen.stand, { zeiten, jetzt })) ; l'heure = celle de la lecture de l'hôte, jamais inventée.
//  Hors de app.lesen (accord PLANSPIEL-2, 21:47Z) : aucune lecture tant que personne n'ouvre la vue. Rien n'est écrit.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { PLANSPIEL_LEITUNG, PLANSPIEL_PROFILE } from "./schalter.js"; import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : PLANSPIEL_LEITUNG.includes) */
import { QUARTIER_AUTOPILOT_SCHALTER } from "../lesen/zentrale.js";
import { QUARTIERE_ECHT_SCHALTER, V2_ECHTE_DATEN_SCHALTER_NAME, quartiereTextAn } from "../lesen/quartiere.js";

export { QUARTIER_AUTOPILOT_SCHALTER, QUARTIERE_ECHT_SCHALTER };
export const V2_QUELLEN_SCHALTER = "concept:v2_quellen_1218";

const txt = (v) => (v == null ? "" : String(v).trim());
const sicherAn = (an, k) => { try { return an(k) === true; } catch { return false; } };

/** E6 : la clé du quartier Autopilot et un profil de la Leitung. */
export const zentraleAn = (profil, an = schalterAn) => sicherAn(an, QUARTIER_AUTOPILOT_SCHALTER) && rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG);
/** E5 : les DEUX clés (quartiers réels, données réelles V2) et un profil du bureau. */
export const quartiereAn = (profil, an = schalterAn) => sicherAn(an, QUARTIERE_ECHT_SCHALTER) && sicherAn(an, V2_ECHTE_DATEN_SCHALTER_NAME) && PLANSPIEL_PROFILE.includes(profil);
/** QUELLEN : la clé du tampon. */
export const quellenStempelAn = (an = schalterAn) => sicherAn(an, V2_QUELLEN_SCHALTER);

// E6 · les entrées de la ville (PLANSPIEL-2, 21:47Z). « Eingestellt » : les Bereiche de l'Autopilot (marqués : filter), les
// niveaux et la main ; « Getan » : la trace de la main et le Verlauf. Les assistants de domaine (as.KS5, as.P14, as.T11–T13),
// phase.p1214 et schritt.7 gardent leur intérieur.
const EINGESTELLT = "quartier:eingestellt", GETAN = "quartier:getan";
export const ZENTRALE_EINGANG = Object.freeze({
  ...Object.fromEntries(["ap.geld", "ap.komm", "ap.ln", "ap.netz", "ap.plan", "ap.res", "ap.terrain", "ap.verw"].map((id) => [id, Object.freeze({ auswahl: EINGESTELLT, filter: true })])),
  ...Object.fromEntries(["auto.1", "auto.2", "auto.3", "auto.4", "auto.5", "as.Z21", "as.T14", "regler.autonomie", "hand"].map((id) => [id, Object.freeze({ auswahl: EINGESTELLT, filter: false })])),
  ...Object.fromEntries(["hand.spur", "auto.verlauf"].map((id) => [id, Object.freeze({ auswahl: GETAN, filter: false })])),
});

/** Ce qu'un clic sur `id` ouvre de la Zentrale ; null = pas une entrée (ou clé AUS, ou hors Leitung). */
export function zentraleWas(id, { profil = null, an = schalterAn } = {}) {
  const s = txt(id), e = Object.prototype.hasOwnProperty.call(ZENTRALE_EINGANG, s) ? ZENTRALE_EINGANG[s] : null;
  if (!e || !zentraleAn(profil, an)) return null;
  return { art: "innen", ref: { domaene: "zentrale", auswahl: e.auswahl, ...(e.filter ? { filter: { element: s } } : {}) } };
}

/**
 * E6 : les lectures du Steuerpult, puis le lecteur pur. `roh` = pultRohLesen, `schutz` = schutzRegler, `lesen` = lesenZentrale,
 * `gen` = lesen/pupitre.gen.json (portes des bancs). → l'entrée de la couche { art, domaene, modell, auswahl, filter }.
 */
export async function zentraleLesen(ref, { profil = null, heute = null, roh, schutz, lesen, gen } = {}) {
  let r = null; try { r = await roh({ profil }); } catch { r = null; }
  let schutzRegler = null; try { schutzRegler = schutz(); } catch { schutzRegler = null; }
  const q = r ? { pupitreGen: gen || null, karte: r.karte, ablaufStufen: r.ablaufStufen, autopilotStufen: r.autopilot, auftraege: r.auftraege, netzVerlauf: r.netzVerlauf, schutzRegler }
    : { pupitreGen: gen || null, schutzRegler };
  let modell = null; try { modell = lesen(q, { profil, heute }); } catch { modell = null; }
  if (!modell || typeof modell !== "object") return { art: "fehler", domaene: "zentrale" };
  return { art: "innen", domaene: "zentrale", modell, auswahl: (ref && ref.auswahl) || null, filter: (ref && ref.filter) || null, anker: (ref && ref.anker) || null };
}

/**
 * E5 : le calcul de la semaine que l'app a déjà fait (lauf sur l'état du relais), puis le lecteur pur. `stand` = appStand,
 * `laufen` = lauf, `lesen` = lesenQuartiere ; `quellen` = les sources des intérieurs (mitarbeiter, baustellen : [{ id, name }]).
 */
export async function quartiereLesen(ref, { profil = null, heute = null, rechte = null, quellen = null, stand, laufen, lesen, woche = null, montag = null } = {}) {
  // ZEIT 1218 (H5 : un seul curseur de KW) : `woche` = le lundi de la semaine de la ville ; le calcul V2 de CETTE semaine si le
  // relais l'a lue (`montag` = echt.js#montagVon), sinon rien (« Daten fehlen ») — jamais une autre semaine à sa place
  let l = null;
  try {
    let s = stand();
    if (s && woche) { const w = Array.isArray(s.weeks) && typeof montag === "function" ? s.weeks.find((x) => montag(x) === woche) : null; s = w ? { ...s, week: w } : null; }
    l = s ? laufen(s, { heute: heute || "" }) : null;   // `heute` ne choisit la semaine que si le relais n'en a pas (echt.js#wocheWaehlen)
  } catch { l = null; }
  const q = { lauf: l, mitarbeiter: quellen && Array.isArray(quellen.mitarbeiter) ? quellen.mitarbeiter : null, baustellen: quellen && Array.isArray(quellen.baustellen) ? quellen.baustellen : null,
    // fix:planspiel_quartiere_text_1220 : la carte n'est transmise que si la clé est « an » (AUS : la même entrée qu'avant)
    ...(quellen && quartiereTextAn(quellen) ? { karte: quellen.karte } : {}) };
  let modell = null; try { modell = lesen(q, { profil, heute, rechte, selbst: null }); } catch { modell = null; }
  if (!modell || typeof modell !== "object") return { art: "fehler", domaene: "quartiere" };
  return { art: "innen", domaene: "quartiere", modell, auswahl: (ref && ref.auswahl) || null };
}

/** QUELLEN : la minute de lecture de chaque source d'un intérieur (celle de la lecture de l'hôte) ; non lue : absente. */
export function quellenZeiten(quellen, minute) {
  const z = {};
  if (!Number.isInteger(minute) || !quellen || typeof quellen !== "object") return z;
  for (const [k, v] of Object.entries(quellen)) if (v != null) z[k] = minute;
  return z;
}
