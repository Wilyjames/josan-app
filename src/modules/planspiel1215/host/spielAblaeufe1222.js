// ============================================================
//  PLANSPIEL · LES ABLÄUFE JOUABLES (compte 2, 22.12.2026, fenêtre C2-PS-KONZEPT-T5, mission 3 de COORD2 : « chaque chapitre du
//  concept a au moins un Ablauf jouable de bout en bout, en automatique jusqu'au niveau 4 »).
//  Trou trouvé (relevé dans la ville montée, scripts/planspiel-t5-trous-1222/releve.mjs) : sous planspiel:pupitre_1217 (AN en prod),
//  l'adaptateur de la ville retire les 53 Modelle v1 (window.PL_APP.ohneAlt) — or ce sont les SEULS Abläufe que le lecteur
//  d'histoires (docs/planspiel-1215/plan/p5-spiel.js) connaît : A.ablaeufe() est vide, aucune histoire « abl: » n'existe, et
//  chacun des 182 déclencheurs (« dr: ») s'arrête à « Der Zwilling erkennt es » sans jouer l'Ablauf. Le catalogue 1217
//  (700 Abläufe, planspiel:katalog_1217_1218 AN) n'alimente que les lecteurs, jamais le lecteur d'histoires.
//  Clé planspiel:t5_ablaeufe_spiel_1222, livrée AUS. Fiche : docs/schalter/planspiel-t5-ablaeufe-spiel-1222.md.
//  AN : PL_APP reçoit deux accesseurs NON énumérables — `spielAblaeufe()` : les 700 Abläufe du catalogue 1217 (lesen/
//  ablaeufeKatalog1217.gen.json, déjà dans ce morceau) à la forme du lecteur, plus, pour chaque Modell v1 retiré que le catalogue
//  remplace (KATALOG.json alt[].durch → host/spielErsatz1222.gen.json), une entrée sous l'id v1 qui joue son remplaçant (les
//  déclencheurs du Netz visent encore les ids v1) ; `spielAblauf(id)` : { name, texte } pour les noms et les pas.
//  Ce que le catalogue ne donne pas n'est pas inventé : pas de Frist par pas (« nicht gelesen ») ; un pas « system » est fait par
//  l'app (les Hände du Zwilling) ; un pas « jedes » (n'importe quel profil) n'a pas de bâtiment ; « lohn » reste gris.
//  Second trou (même relevé) : dans l'app, PL_APP.werte (les valeurs lues que la ville met à la place de celles du dessin) ne porte
//  jamais « autopilot.meister » : le moteur de la ville prend la valeur du dessin, le domaine Netz reste « aus » quel que soit le
//  niveau lu, et le lecteur dit toujours « Der Autopilot ist aus » — le mode automatique ne se voit jamais. AN : `werte` devient un
//  accesseur (énumérable, comme avant) qui rend les valeurs posées par l'hôte, plus « autopilot.meister » = la VRAIE clé de l'app
//  zwilling:autopilot_1214 (carte des clés, relue à chaque lecture). L'origine (herkunft, non énumérable) suit.
//  AUS : spielAnlegen rend l'objet tel quel (aucune propriété) : la ville d'hier, à l'octet. Rien n'est lu au serveur, rien écrit.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import KAT from "../lesen/ablaeufeKatalog1217.gen.json";
import ERSATZ from "./spielErsatz1222.gen.json";

export const SPIEL_ABL_SCHALTER = "planspiel:t5_ablaeufe_spiel_1222";
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const spielAblAn = (an = schalterAn) => { try { return an(SPIEL_ABL_SCHALTER) === true; } catch { return false; } };

/** Le lieu de la ville d'un pas fait par l'app elle-même (pas de profil) : les Hände du Zwilling. */
export const SYSTEM_ORT = "org.haende";
/** La clé de l'app qui allume l'Autopilot (lib/zwilling : zwilling:autopilot_1214) ; la ville la lit comme « autopilot.meister ». */
export const AUTOPILOT_SCHALTER = "zwilling:autopilot_1214";
const liste = (x) => (Array.isArray(x) ? x : []);

/** Pur : un pas du catalogue 1217 → un pas du lecteur ({ nr, p, ps, titel, frist, ort? }). */
export function schrittAus(s, nr) {
  const p = s && typeof s.profil === "string" ? s.profil : null;
  const titel = String((s && s.titel) || "").trim() || null;
  if (p === "system") return { nr, p: null, ps: [], titel, frist: null, ort: SYSTEM_ORT, system: true };
  if (!p || p === "jedes") return { nr, p: null, ps: [], titel, frist: null, jedes: p === "jedes" };
  return { nr, p, ps: [p], titel, frist: null };
}

/** Pur : le catalogue 1217 (et la table des remplaçants) → les Abläufe du lecteur. */
export function spielListe(kat = KAT, ersatz = ERSATZ) {
  const A = liste(kat && kat.ablaeufe).filter((a) => a && a.id && liste(a.schritte).length)
    .map((a) => (a.bereich === "lohn"   // Lohn bleibt außen : chaque pas gris, l'Ablauf jamais joué
      ? { id: a.id, name: String(a.name || a.id), lohn: true, schritte: a.schritte.map((s, i) => ({ nr: Number.isInteger(s.nr) ? s.nr : i + 1, p: "lohn", ps: ["lohn"], titel: null, frist: null })), katalog1217: true }
      : { id: a.id, name: String(a.name || a.id), schritte: a.schritte.map((s, i) => schrittAus(s, Number.isInteger(s.nr) ? s.nr : i + 1)), katalog1217: true }));
  const nach = new Map(A.map((a) => [a.id, a]));
  const E = (ersatz && ersatz.ersatz) || {};
  const alias = Object.entries(E).filter(([alt, neu]) => !nach.has(alt) && nach.has(neu))
    .map(([alt, neu]) => ({ ...nach.get(neu), id: alt, ersetztDurch: neu }));
  return [...A, ...alias];
}

/** Pur : { name, texte } d'un Ablauf de la liste (null : inconnu) ; un alias v1 dit son remplaçant. */
export function ablaufInfo(liste0, id) {
  const a = liste(liste0).find((x) => x.id === id);
  if (!a) return null;
  return { name: a.ersetztDurch ? `${a.name} (ersetzt „${String(id).replace(/_/g, " ")}“)` : a.name, texte: a.schritte.map((s) => s.titel || "") };
}

/** Pur : les valeurs lues (`w`, posées par l'hôte, ou null) avec « autopilot.meister » = `meister` (true/false). */
export function mitAutopilot(w, meister) {
  const out = { ...(w && typeof w === "object" ? w : {}), "autopilot.meister": meister === true };
  const h = w && typeof w === "object" ? w.herkunft : undefined;
  if (h && typeof h === "object") Object.defineProperty(out, "herkunft", { value: { ...h, "autopilot.meister": "Automatisch" }, enumerable: false, configurable: true, writable: true });
  return out;
}

/** Pose sur PL_APP `spielAblaeufe`, `spielAblauf` (non énumérables) et l'accesseur `werte`, clé AN seulement. AUS : rien. */
export function spielAnlegen(app, { an = spielAblAn, kat = KAT, ersatz = ERSATZ, schalter = schalterAn } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "spielAblaeufe") || !an()) return app;
  let L = null;
  const alle = () => (L || (L = spielListe(kat, ersatz)));
  Object.defineProperty(app, "spielAblaeufe", { enumerable: false, configurable: true, value: () => alle() });
  Object.defineProperty(app, "spielAblauf", { enumerable: false, configurable: true, value: (id) => ablaufInfo(alle(), id) });
  let roh = Object.prototype.hasOwnProperty.call(app, "werte") ? app.werte : undefined, fuer = null, merk = null;
  Object.defineProperty(app, "werte", { enumerable: true, configurable: true,
    get() { let m = false; try { m = schalter(AUTOPILOT_SCHALTER) === true; } catch { m = false; } if (merk && fuer === roh && merk["autopilot.meister"] === m) return merk; fuer = roh; merk = mitAutopilot(roh, m); return merk; },
    set(v) { roh = v; merk = null; } });
  return app;
}
