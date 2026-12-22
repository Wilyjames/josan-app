// ============================================================
//  PLANSPIEL · WENN-EINS P1 (compte 2, 22.12.2026, fenêtre C2-PS-WENN-EINS) — UNE seule entrée de simulation dans « Wenn? ».
//  Chef : « Les interactions sont vraiment nulles, pas dignes d'un jumeau numérique d'une grande entreprise. »
//  Clé planspiel:wenn_eins_1222, livrée AUS. Fiche : docs/schalter/planspiel-wenn-eins-1222.md.
//  AN : à la place du bloc « Probe auf der echten Woche », l'onglet commence par la QUESTION métier (concept 10.3) et COMBINE
//  plusieurs événements sur une copie de la semaine lue (WennEins1222.jsx, calcul wennEinsModell1222.js) ; la liste dessous
//  ne montre plus les entrées sans effet (Hebel « nicht gemessen ») ni la phrase devenue fausse sur la Machbarkeit.
//  AUS : personne ne lit ce fichier au-delà de la clé ; `wennSim` monte la Probe d'hier, la ville est identique à l'octet.
//  Ce fichier n'importe RIEN de la V2 (chargé avec la ville) : le composant arrive par import() à l'ouverture de l'onglet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const WENN_EINS_SCHALTER = "planspiel:wenn_eins_1222";
/** P2 : l'ergebnis, les options et la propagation dans la ville (fiche docs/schalter/planspiel-wenn-eins-optionen-1222.md). */
export const WENN_EINS_OPTIONEN = "planspiel:wenn_eins_optionen_1222";
export const optionenAn = (an = schalterAn) => { try { return an(WENN_EINS_OPTIONEN) === true; } catch { return false; } };
/** P4 : le lundi 05:40 → 05:52 rejoué, et la liste de ce qui n'est pas calculé (fiche docs/schalter/planspiel-wenn-eins-montag-1222.md). */
export const WENN_EINS_MONTAG = "planspiel:wenn_eins_montag_1222";
export const montagAn = (an = schalterAn) => { try { return an(WENN_EINS_MONTAG) === true; } catch { return false; } };
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const wennEinsAn = (an = schalterAn) => { try { return an(WENN_EINS_SCHALTER) === true; } catch { return false; } };

const liste = (x) => (Array.isArray(x) ? x : []);

/** Les entrées de la liste « Wenn? » (lesen/wasWaere.js) que l'entrée unique remplace : un Hebel dont l'effet n'est pas calculé,
 *  et « Machbarkeit … wird sie nicht durchgespielt » (elle l'est désormais, juste au-dessus). Lohn reste : sa phrase est vraie. */
export const ohneWirkung = (e) => !!e && (e.art === "hebel" || (e.art === "machbarkeit" && e.grau === true));
/** Ce que la ville appelle (p1b-app.js) : la même lecture, sans ces entrées ni leurs lignes « nicht gemessen » (id « hebel:… »). */
export const listeOhneLeeres = (r) => ({ ...r, eintraege: liste(r && r.eintraege).filter((e) => !ohneWirkung(e)), nichtGemessen: liste(r && r.nichtGemessen).filter((x) => !/^hebel:/.test(String(x && x.id))) });

const SCHLIMM = Object.freeze({ nicht_moeglich: 2, zu_bestaetigen: 1, bereit: 0, entfaellt: 1 });
const WORT = Object.freeze({ schlecht: ["Probe: nicht möglich", "rot"], ersatz: ["Probe: Ersatz gefunden", "gold"], besser: ["Probe: wird möglich", "ok"],
  weg: ["Probe: fällt weg", "rot"], gleich: ["Probe: nicht betroffen", "ok"] });

/** Le mot d'un groupe de lignes (jamais un chiffre : la ville ne dessine pas une quantité, p3-karte.js). */
export function gruppenWort(zeilen) {
  const z = liste(zeilen);
  if (!z.length) return WORT.gleich;
  if (z.every((x) => x.nachher === "entfaellt")) return WORT.weg;
  if (z.some((x) => x.nachher === "nicht_moeglich" && x.vorher !== "nicht_moeglich")) return z.every((x) => x.nachher !== "nicht_moeglich" || x.teil) ? ["Probe: teilweise möglich", "gold"] : WORT.schlecht;
  const da = z.filter((x) => x.nachher !== "entfaellt");
  if (da.length && da.every((x) => (SCHLIMM[x.nachher] ?? 0) < (SCHLIMM[x.vorher] ?? 0))) return WORT.besser;
  return da.some((x) => x.nachher === "nicht_moeglich") ? ["Probe: weiter nicht möglich", "rot"] : WORT.ersatz;
}

export const PROFIL_JE_ART = Object.freeze({ person: ["prof.teamleiter"], fahrzeug: ["prof.fuhrpark"], bett: ["prof.unterkunft"], nachweis: ["prof.verwaltung"], auftrag: ["prof.projektmanager"], baustelle: ["prof.projektmanager"], frist: [] });

/** Les étiquettes de la ville pour un résultat (pur) : Einsatzleitung, les profils que chaque événement concerne, les Projekte der Woche. */
export function stadtMarkenEins(r, projekte = null) {
  if (!r || r.fehler || !liste(r.ereignisse).length) return null;
  const z = liste(r.zeilen), karte = { "prof.einsatzleiter": gruppenWort(z) };
  for (const e of r.ereignisse) for (const id of PROFIL_JE_ART[e.art] || []) {
    const hier = z.filter((x) => liste(x.ursachen).includes(e.id));
    if (!karte[id] || hier.length) karte[id] = gruppenWort(hier);
  }
  ["A", "B", "C"].forEach((b, i) => {
    const p = liste(projekte)[i]; if (!p || !p.name) return;
    const hier = z.filter((x) => x.wo === p.name);
    if (hier.length) karte[`bs.${b}`] = gruppenWort(hier);
  });
  return { karte, orte: Object.keys(karte) };
}
