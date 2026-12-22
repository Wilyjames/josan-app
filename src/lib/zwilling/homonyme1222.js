// D6 (RECETTE-60, R11) — deux personnes du même nom confondues dans la Machbarkeit et le Wochenplan : la seconde, libre et
//  qualifiée, était dite « anderweitig eingeplant ». Clé fix:homonyme_1222, AUS par défaut : la clé par le nom, comme hier.
//  AN : l'identité est le maId que la Schicht porte. Une Schicht sans maId (ou au maId inconnu des Stammdaten) se rattache par le
//  nom seulement si UNE personne le porte ; si plusieurs le portent, personne n'est choisi : « à confirmer » pour chacune.
import { schalterAn } from "../schalterKarte.js";
import { clean, namensSchluessel } from "../format.js";

export const HOMONYME_SCHALTER = "fix:homonyme_1222";
export const ZUORDNUNG_UNKLAR = "zuordnung_unklar";
export const ZUORDNUNG_UNKLAR_TEXT = "gleicher Name im Plan: Person klären";
export function homonymeAn() {
  try { return schalterAn(HOMONYME_SCHALTER) === true; } catch { return false; }
}
const txt = (v) => String(v == null ? "" : v).trim();

/** Le registre des personnes : `personKey(ma)`, `vonSchicht({ maId, name })` → { schluessel:[clé], unklar }, `anzeige(ma)`. */
export function personenRegister(mitarbeiter) {
  const ids = new Set(), jeName = new Map();
  const personKey = (ma) => txt(ma && ma.id) || `name:${namensSchluessel(ma && ma.name)}`;
  for (const ma of Array.isArray(mitarbeiter) ? mitarbeiter : []) {
    if (!ma) continue;
    if (txt(ma.id)) ids.add(txt(ma.id));
    const nk = namensSchluessel(ma.name);
    if (!nk) continue;
    if (!jeName.has(nk)) jeName.set(nk, []);
    if (!jeName.get(nk).includes(personKey(ma))) jeName.get(nk).push(personKey(ma));
  }
  const gleiche = (name) => jeName.get(namensSchluessel(name)) || [];
  return {
    personKey, mehrfach: (name) => gleiche(name).length > 1,
    vonSchicht: ({ maId, name } = {}) => {
      if (txt(maId) && ids.has(txt(maId))) return { schluessel: [txt(maId)], unklar: false };
      const l = gleiche(name);
      return { schluessel: [...l], unklar: l.length > 1 };
    },
    /** Deux noms pareils se distinguent à l'écran par le Kürzel, sinon par le numéro. */
    anzeige: (ma) => { const n = clean(ma && ma.name); return gleiche(n).length > 1 ? `${n} (${clean(ma.kuerzel) || txt(ma.id) || "?"})` : n; },
  };
}
