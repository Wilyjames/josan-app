/** 24.12.2026 — la file du serveur a rempli ce bloc (62 lignes mesurées) : « Noch offen », les Ziele et le Zielgespräch partaient
 *  9 000 px plus bas. Une liste longue montre ses VORN plus graves et dit combien il y en a ; un clic les montre toutes.
 *  VORN ou moins : la liste d'hier, dans son ordre. */
export const VORN = 5;
const RANG = { rot: 0, orange: 1 };
const rang = (x) => RANG[x.schwere] ?? 2;
export const vorn = (faelle, alle) => (alle || faelle.length <= VORN ? faelle : [...faelle].sort((a, b) => rang(a) - rang(b)).slice(0, VORN));
