// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — les quatre lecteurs purs (lots O1–O4, lesen/*.js).
//  Interface du contrat : lesen<Nom>(quellen, { profil, heute }) → { stand, eintraege, nichtGemessen }.
//  Tant qu'un lecteur n'est pas fusionné, son FACTICE ci-dessous tient la place : il ne rend que ce que les lectures
//  existantes donnent déjà (« Du bist dran » depuis « Mein Zwilling ») ; tout le reste est « nicht gemessen », jamais 0.
//  À la fusion d'un lot O : remplacer son factice par `import { lesen<Nom> } from "../lesen/<nom>.js"` dans LESER_O.
// ============================================================
import { schritteAus } from "./quellen.js";
import { lesenAblaeufe } from "../lesen/ablaeufe.js";   // O1 fusionné (15.12.)
import { lesenSignale } from "../lesen/signale.js";      // O2 fusionné (15.12.)
import { lesenRegelkreis } from "../lesen/regelkreis.js"; // O3 fusionné (15.12.)
import { lesenWasWaere } from "../lesen/wasWaere.js";     // O4 fusionné (15.12.)
import { quellenFuer } from "./quellenLeser.js";

const FAKTISCH = "faktisch";

export function lesenAblaeufeFaktisch(quellen = {}, { profil = null } = {}) {
  const l = schritteAus(quellen && quellen.meinZwilling);
  if (l == null) return { stand: FAKTISCH, eintraege: [], nichtGemessen: ["dran"] };
  return { stand: FAKTISCH, eintraege: l.map((s) => ({ art: "dran", profil, ...s })), nichtGemessen: ["ablaeufe"] };
}
export const lesenSignaleFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["signale", "ereignisse"] });
export const lesenRegelkreisFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["regelkreis"] });
export const lesenWasWaereFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["wasWaere"] });

export const LESER_O = Object.freeze({
  ablaeufe: lesenAblaeufe,
  signale: lesenSignale,
  regelkreis: lesenRegelkreis,
  wasWaere: lesenWasWaere,
});

/** Chaque lecteur sur SES quellen (quellenFuer) ; un lecteur qui jette = tout « nicht gemessen » pour lui. */
export function alleLesen(quellen, { profil, heute, versuche = [] }, leser = LESER_O) {
  const q = quellen || {};
  let je = {}; try { je = quellenFuer(q, { heute, karte: q.karte || null, versuche }); } catch { je = {}; }
  const aus = {};
  for (const [n, f] of Object.entries(leser)) {
    try {
      const r = f(je[n] || q, { profil, heute });
      aus[n] = r && Array.isArray(r.eintraege) ? r : { stand: "fehler", eintraege: [], nichtGemessen: [n] };
    } catch { aus[n] = { stand: "fehler", eintraege: [], nichtGemessen: [n] }; }
  }
  return aus;
}
