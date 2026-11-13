// 09.11.2026 · FIX-TEAM (Proprietaire, prod : « C'est ça ici pour écrire un nouveau message ? ») — la feuille « Neue Nachricht »
// de team.html#ma (s.k === 'neu') : Meine Baustellen · Disposition · Abteilungen · Gruppen. Pur : les sections à partir des
// lignes de chatsZeilen (les fils d'Abteilung VIDES compris : c'est ici qu'on écrit le premier message ; la liste les tait).
const SEKTIONEN = [["Meine Baustellen", (z) => z.art === "bau"], ["Disposition", (z) => z.art === "dispo"],
  ["Abteilungen", (z) => z.art === "abt"], ["Gruppen", (z) => z.art === "gruppe"]];
export function neuEmpfaenger(zeilen = []) {
  const offen = (zeilen || []).filter((z) => z && (!z.archiviert || z.art === "abt"));   // AUDIT2-1113 A2-ma-11 : idem « Abteilungen »
  return SEKTIONEN.map(([titel, pass]) => ({ titel, zeilen: offen.filter(pass) })).filter((s) => s.zeilen.length);
}
