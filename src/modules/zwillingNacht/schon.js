// ============================================================
//  24.12.2026 · T3, lot 2c — SCHON AUSGEFALLEN. PUR.
//  Une absence est dans l'état de l'app et la personne est encore inscrite sur une Schicht à venir : c'est une panne déjà là. La liste est
//  celle de la ville (optimum/zwillingModell.js, schonAusgefallen : une entrée par personne et par jour). Ici on la range : UNE panne par
//  personne, du premier au dernier jour touché. S'y ajoutent les véhicules que l'état dit « werkstatt » ou « stillgelegt » (wagenAus). Le plan se calcule ailleurs (rechnen.js), par le même appel que la nuit.
//  Pourquoi dans la Lage : une panne enregistrée sur un autre appareil (le Mitarbeiter, la Verwaltung) n'ouvre aucune carte chez
//  l'Einsatzleitung ; ici elle la trouve, avec son plan, sans rien de plus sur le serveur.
// ============================================================
const L = (v) => (Array.isArray(v) ? v : []);
const SCHWERE = { ohne: 0, teil: 1, hand: 2, bereit: 3 };

/** [{ art: "ausfall", personId, von }] → [{ art: "person", id, tag, bis }], une par personne, triées. */
export function pannenAus(ausfaelle) {
  const m = new Map();
  for (const a of L(ausfaelle)) {
    if (!a || a.art !== "ausfall" || !a.personId || !a.von) continue;
    const id = String(a.personId), p = m.get(id);
    if (!p) m.set(id, { art: "person", id, tag: a.von, bis: a.von }); else { if (a.von < p.tag) p.tag = a.von; if (a.von > p.bis) p.bis = a.von; }
  }
  return [...m.values()].sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : a.id < b.id ? -1 : 1));
}
/** Les véhicules hors service dans l'état → [{ art: "fahrzeug", id, tag: heute, bis: null }]. Celui qui n'ouvre aucune heure tombe au calcul (« ruhig »). */
export function wagenAus(stand, heute, ausser = []) {
  return L(stand && stand.fuhrpark && stand.fuhrpark.fahrzeuge).filter((f) => f && f.id != null && ausser.includes(f.status)).map((f) => ({ art: "fahrzeug", id: String(f.id), tag: heute, bis: null }))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
}
/** Le plus grave d'abord, puis le plus d'heures. */
export const geordnet = (plaene) => [...L(plaene)].sort((a, b) => SCHWERE[a.zustand] - SCHWERE[b.zustand] || b.minutenVerlust - a.minutenVerlust || (a.id < b.id ? -1 : 1));

const mz = (n, eins, viele) => (n === 1 ? eins : viele);
/** La phrase, en tête de la ligne. Rien de tombé : "" (la ligne ne dit rien de plus). */
export function schonSatz(plaene) {
  const l = L(plaene), n = l.length;
  if (!n) return "";
  const bereit = l.filter((p) => p.zustand === "bereit").length, hand = l.filter((p) => p.zustand === "hand").length, offen = n - bereit - hand;
  const fz = l.filter((p) => p.art === "fahrzeug").length, pe = n - fz;
  const wer = [pe ? mz(pe, "1 Person", `${pe} Personen`) : "", fz ? mz(fz, "1 Fahrzeug", `${fz} Fahrzeuge`) : ""].filter(Boolean).join(", ");
  const t = [`Schon ausgefallen: ${wer}, noch eingeplant.`];
  if (bereit) t.push(bereit === n ? (n === 1 ? "Der Ersatzplan liegt bereit." : "Für alle liegt ein Ersatzplan bereit.") : `Für ${bereit} liegt ein Ersatzplan bereit.`);
  if (hand) t.push(`Für ${hand} steht der Weg fest, er ist von Hand zu gehen.`);
  if (offen) t.push(`Für ${offen} gibt es noch keine volle Lösung.`);
  return t.join(" ");
}
