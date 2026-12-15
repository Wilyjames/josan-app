// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — les quatre lecteurs purs (lots O1–O4, lesen/*.js).
//  Interface du contrat : lesen<Nom>(quellen, { profil, heute }) → { stand, eintraege, nichtGemessen }.
//  Tant qu'un lecteur n'est pas fusionné, son FACTICE ci-dessous tient la place : il ne rend que ce que les lectures
//  existantes donnent déjà (« Du bist dran » depuis « Mein Zwilling ») ; tout le reste est « nicht gemessen », jamais 0.
//  À la fusion d'un lot O : remplacer son factice par `import { lesen<Nom> } from "../lesen/<nom>.js"` dans LESER_O.
// ============================================================
import { schritteAus } from "./quellen.js";
import { lesenAblaeufe } from "../lesen/ablaeufe.js";   // O1 fusionné (15.12.)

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
  signale: lesenSignaleFaktisch,
  regelkreis: lesenRegelkreisFaktisch,
  wasWaere: lesenWasWaereFaktisch,
});

/** Chaque lecteur sur les mêmes quellen ; un lecteur qui jette = tout « nicht gemessen » pour lui. */
export function alleLesen(quellen, { profil, heute }, leser = LESER_O) {
  const aus = {};
  for (const [n, f] of Object.entries(leser)) {
    try {
      const r = f(quellen || {}, { profil, heute });
      aus[n] = r && Array.isArray(r.eintraege) ? r : { stand: "fehler", eintraege: [], nichtGemessen: [n] };
    } catch { aus[n] = { stand: "fehler", eintraege: [], nichtGemessen: [n] }; }
  }
  return aus;
}
