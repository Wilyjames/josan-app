// A4 (23.12.2026) : le titre « Mein Material » disait toujours « Alles sauber zurück. », au-dessus de « 10 Teile bei dir ».
// Il ne le dit plus que si c'est lu et vrai. Pas encore lu : rien. Pur.
export function heldSatz({ gelesen = true, bei = 0, unterwegs = 0, pruefung = 0 } = {}) {
  if (gelesen === false) return "";
  return bei + unterwegs + pruefung > 0 ? "Noch nicht alles zurück." : "Alles sauber zurück.";
}
