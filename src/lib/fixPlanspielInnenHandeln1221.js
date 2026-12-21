// ============================================================
//  C2-INTERIEURS-COMPLETS · 21.12.2026 — « IN DER APP ERLEDIGEN » sur la fiche d'un objet d'intérieur (clé
//  fix:planspiel_innen_handeln_1221, AUS). Plainte du Chef (21.12) : « Pourquoi les intérieurs ne sont pas faits ? » — en mode
//  « nur Bild », la fiche d'une maison montrait ses valeurs et ses liens, AUCUN geste : on ne pouvait rien FAIRE du concept.
//  PUR : ni lecture, ni écriture, ni React. Entrée : le modèle de l'intérieur DÉJÀ LU (le même objet que la fiche reçoit).
//   · les Abläufe de l'objet : ceux du modèle (`ablaeufe`) dont la liste `objekte` contient l'id de l'objet (le lecteur du
//     domaine les y a mis d'après l'état LU de l'objet) ; leurs pas ouverts avec le nombre lu ;
//   · les gestes de l'objet : ceux du modèle (`gesten`, catalogue du concept) dont `fuer` contient l'id de l'objet ET dont le
//     lien profond est une adresse de l'app (« /… ») — le geste se fait dans le VRAI écran, avec sa porte et ses droits.
//  Rien d'inventé : un objet dans aucun Ablauf → aucun geste ; `gesten`/`ablaeufe` non lus (chaîne) → « nicht gelesen ».
//  Paie : aucune règle ici (ordre du Chef 21.12) — ce que le lecteur du domaine met dans le modèle est montré tel quel.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HANDELN_SCHALTER = "fix:planspiel_innen_handeln_1221";
/** Les intérieurs servis : paquet 1 (W2) ; paquets 2 à 4 (C2-INNEN2, 21.12) : W1, W3, W4, Fahrgemeinschaft, Mitarbeiter, Projekte.
 *  Baustelle : les ids des maisons (universModell) ne sont pas ceux des Abläufe → la maison porte `handelnId` (clé
 *  fix:planspiel_innen_bild_quellen_1221) ; Profil : chaque maison porte la source de SES gestes (`handelnQuelle`, son domaine). */
export const HANDELN_DOMAENEN = Object.freeze(["kraftstoff", "fuhrpark", "material", "unterkunft",
  "baustelle", "wochenplan", "berichte",
  "antraege", "finanzen", "kommunikation", "verwaltung",
  "qm", "signale", "zwilling", "profil",
  "fahrgemeinschaft", "mitarbeiter", "projekte"]);
export const NG = "nicht gelesen";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v).trim());

/** Vrai seulement si la carte dit « an » et que l'intérieur est servi ; toute erreur = AUS. */
export function handelnAn(domaene, { schalter = schalterAn } = {}) {
  if (!HANDELN_DOMAENEN.includes(domaene)) return false;
  try { return schalter(HANDELN_SCHALTER) === true; } catch { return false; }
}

/**
 * Ce qu'on peut faire pour l'objet `objektId` du modèle `innen`.
 * → { ablaeufe: [{ ablaufId, name, schritte: [{ nr, titel, offen }] }] | NG, gesten: [{ titel, link }] | NG }
 */
export function handelnFuer(innen, objektId) {
  const id = txt(objektId);
  const I = istObj(innen) ? innen : {};
  let ablaeufe = NG;
  if (Array.isArray(I.ablaeufe)) {
    ablaeufe = I.ablaeufe.filter((a) => istObj(a) && Array.isArray(a.objekte) && a.objekte.includes(id))
      .map((a) => ({ ablaufId: txt(a.ablaufId), name: txt(a.name) || null,
        schritte: (Array.isArray(a.schritte) ? a.schritte : []).filter((s) => istObj(s) && typeof s.offen === "number" && s.offen > 0 && txt(s.titel))
          .map((s) => ({ nr: s.nr, titel: txt(s.titel), offen: s.offen })) }));
  }
  let gesten = NG;
  if (Array.isArray(I.gesten)) {
    const vu = new Set();
    gesten = [];
    for (const g of I.gesten) {
      if (!istObj(g) || !Array.isArray(g.fuer) || !g.fuer.includes(id)) continue;
      const titel = txt(g.titel), link = txt(g.link);
      if (!titel || !link.startsWith("/")) continue;
      const k = `${titel}|${link}`; if (vu.has(k)) continue; vu.add(k);
      gesten.push({ titel, link });
    }
  }
  return { ablaeufe, gesten };
}

/** Baustelle : l'id d'une maison (universModell#baustelleObjekte : « unterkunft:<von>:<i> », « tagesbericht:<i> », « ln:<i> ») → l'id
 *  que le lecteur met dans ses Abläufe (« unterkunft:<von> », « tagesbericht:<datum> », « ln:<datum> ») ; une Schicht : la même. */
export function baustelleAblaufId(innen, id) {
  const s = txt(id), O = istObj(innen) && istObj(innen.objekte) ? innen.objekte : null;
  if (!O) return s;
  const u = /^unterkunft:(.*):(\d+)$/.exec(s);
  if (u) return `unterkunft:${u[1]}`;
  const d = /^(tagesbericht|ln):(\d+)$/.exec(s);
  if (d) { const l = Array.isArray(O[d[1] === "ln" ? "ln" : "tagesberichte"]) ? O[d[1] === "ln" ? "ln" : "tagesberichte"].filter(istObj) : []; const z = l[Number(d[2])]; return z ? `${d[1]}:${txt(z.datum) || d[2]}` : s; }
  return s;
}
