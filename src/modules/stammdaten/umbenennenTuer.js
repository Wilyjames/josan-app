// S2, 25.12.2026 — Der Name einer Person ändert sich an EINER Stelle : App.jsx zieht Plan, Bestätigungen, Zeiten und Anträge mit.
// App.jsx legt seine Funktion hier ab, Wily nimmt dieselbe wie der Schirm « Stammdaten ». Ohne sie (App nicht offen) : null.
let tuer = null;
export const umbenennenAnmelden = (fn) => { tuer = typeof fn === "function" ? fn : null; };
export const umbenennenTuer = () => tuer;
