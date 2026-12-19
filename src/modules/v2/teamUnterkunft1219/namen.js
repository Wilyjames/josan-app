// ============================================================
//  K-R40 · namen.js — QUI EST NOMMÉ, ET COMMENT (règle des fenêtres du compte 3, « Écran »).
//   · un des 15 profils du bureau → le vrai nom (absent : « eine Person ») ;
//   · Mitarbeiter → « Du » pour lui-même ; il ne voit QUE lui-même (les autres lignes sont retirées par `sichtbareTeam`) ;
//   · sinon → « eine Person ». Jamais un id.
//  BUERO : recopie de anschluss/namenSicht.js BUERO (banc : égalité) — non importé, ce fichier reste pur et léger.
// ============================================================
export const BUERO = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
  "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
export const EINE_PERSON = "eine Person";
export const DU = "Du";

const txt = (v) => (v == null ? "" : String(v)).trim();
const profile = (a) => {
  const l = a && Array.isArray(a.droles) && a.droles.length ? a.droles : a && a.drole ? [a.drole] : [];
  return l.map((d) => txt(d).toLowerCase()).filter(Boolean);
};
export const istBuero = (akteur) => profile(akteur).some((p) => BUERO.includes(p));
export const istMitarbeiter = (akteur) => !istBuero(akteur) && profile(akteur).includes("mitarbeiter");

/** Le libellé d'une personne de l'équipe pour cet acteur. */
export function nennen(person, akteur) {
  if (istBuero(akteur)) return txt(person && person.name) || EINE_PERSON;
  if (istMitarbeiter(akteur) && txt(akteur.maId) && txt(person && person.id) === txt(akteur.maId)) return DU;
  return EINE_PERSON;
}

/** L'équipe que cet acteur peut voir : tout le monde pour le bureau, lui seul pour un Mitarbeiter, tous (anonymes) sinon. */
export function sichtbareTeam(team, akteur) {
  const l = (Array.isArray(team) ? team : []).filter((p) => p && txt(p.id));
  if (istMitarbeiter(akteur)) return l.filter((p) => txt(p.id) === txt(akteur.maId));
  return l;
}
