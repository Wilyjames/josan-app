// ============================================================
//  K-INNEN-REAL · 20.12.2026 (ordre n°136) — l'adaptateur de l'hôte, clé fix:innen_real_1220 (AUS par défaut).
//  Appelé par host/innen.js#innenLesen sur le modèle déjà construit. AUS ou refus → le modèle reçu
//  tel quel (la même référence : rendu d'avant à l'octet).
//  AN, intérieur de domaine (n°137) : états honnêtes (lib#echteObjekte) + marque `real1220`.
//  AN, intérieur d'un profil : pose `real1220` (lib/fixInnenReal1220.js#real1220Bauen). Pour le profil Kraftstoff, lit les DEUX
//  sources que l'intérieur du domaine Kraftstoff lit déjà (innenQuellenJe.js#JE_DOMAENE.kraftstoff : leitstand, fahrzeuge — la même
//  lecture que l'écran Kraftstoff), SEULEMENT si le profil qui regarde a l'écran Kraftstoff (« fuel »), et passe tout par le lecteur
//  du domaine (lesen/innen/kraftstoff.js, ses droits et sa KW). Une lecture qui échoue → « nicht gelesen », jamais 0.
//  Aucune écriture, aucune paie (lohnabzuege, konten, bewegungen jamais lus : le lecteur du domaine ne les lit pas).
// ============================================================
import { innenRealAn, kraftstoffReal, real1220Bauen, echteObjekte } from "../../../lib/fixInnenReal1220.js";
import { darfInnen } from "../lesen/innen/_innen.js";
import { JE_DOMAENE } from "./innenQuellenJe.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const istFehler = (v) => istObj(v) && (v.fehler != null || v.error != null);
const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || istFehler(r) ? null : r), () => null);

/** Les lectures Kraftstoff (injectables pour les bancs). */
export const KRAFTSTOFF_LESEN = Object.freeze({
  leitstand: () => JE_DOMAENE.kraftstoff.leitstand(),
  fahrzeuge: () => JE_DOMAENE.kraftstoff.fahrzeuge(),
  leser: () => import("../lesen/innen/kraftstoff.js").then((m) => m.lesenInnenKraftstoff),
});

/**
 * @param {string} domaene
 * @param {string|null} ziel   le profil regardé
 * @param {object} modell      le modèle de l'intérieur (déjà construit)
 * @param {object} quellen     les sources passées au lecteur (baustellen, mitarbeiter)
 * @param {{ an?: Function, rechte?: string[], profil?: string, heute?: string, kw?: string, lesen?: object }} o
 */
export async function innenReal1220(domaene, ziel, modell, quellen, { an, rechte = null, profil = null, heute = null, kw = null, lesen = KRAFTSTOFF_LESEN } = {}) {
  if (!istObj(modell) || modell.verweigert === true || typeof domaene !== "string" || !domaene || domaene === "projekte") return modell;   // Projekte : refusé au compte 3 (COORD3 23:46Z) — jamais touché
  if (!innenRealAn(an ? { schalter: an } : undefined)) return modell;
  // n°137 : tout intérieur de DOMAINE — états honnêtes (objekte en tableau : la Liste, le dessin et la fiche les lisent tous) ;
  // objekte imbriqués (Mitarbeiter, Baustelle) : universModell.js lit la clé et applique la même règle aux maisons qu'il fait.
  if (domaene !== "profil") {
    const E = echteObjekte(domaene, modell.objekte);
    // Kraftstoff : l'encadré « Kraftstoff in dieser Woche », compté sur les objets LUS d'avant la correction (sans maisons en plus)
    let kraftstoff = null;
    if (domaene === "kraftstoff") {
      const K = kraftstoffReal(modell, Array.isArray(quellen && quellen.fahrzeuge) ? quellen.fahrzeuge : null, { heute });
      kraftstoff = { zahlen: K.zahlen, nichtGelesen: K.nichtGelesen };
    }
    const geaendert = Array.isArray(modell.objekte) && (E.objekte.length !== modell.objekte.length || E.objekte.some((o, i) => o !== modell.objekte[i]));
    if (!geaendert && !kraftstoff) return modell;   // rien à corriger : le même objet (Mitarbeiter, Baustelle : universModell lit la clé)
    return { ...modell, ...(Array.isArray(modell.objekte) ? { objekte: E.objekte } : {}), real1220: { domaene, katalogOhneMeldung: E.katalogOhneMeldung, kraftstoff } };
  }
  let kraftstoff = null;
  if (ziel === "kraftstoff") {
    if (!darfInnen(rechte, ["fuel"])) kraftstoff = kraftstoffReal({ verweigert: true }, null);
    else {
      const [leitstand, fahrzeuge, leser] = await Promise.all([sicher(lesen.leitstand), sicher(lesen.fahrzeuge), sicher(lesen.leser)]);
      const q = istObj(quellen) ? quellen : {};
      const qq = { ...(leitstand ? { leitstand } : {}), ...(Array.isArray(fahrzeuge) ? { fahrzeuge } : {}),
        ...(Array.isArray(q.baustellen) ? { baustellen: q.baustellen } : {}), ...(Array.isArray(q.mitarbeiter) ? { mitarbeiter: q.mitarbeiter } : {}) };
      let D = null;
      try { D = typeof leser === "function" ? leser(qq, { profil, heute, rechte, kw }) : null; } catch { D = null; }
      kraftstoff = kraftstoffReal(D, Array.isArray(fahrzeuge) ? fahrzeuge : null, { heute });
    }
  }
  return { ...modell, real1220: real1220Bauen(modell, kraftstoff) };
}
