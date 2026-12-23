// MA-DESIGN · Heute : une ligne de la liste à faire → son icône et sa couleur (table de la maquette).
export const ZEILE_BILD = [
  [/^unterschreiben/, "pen", "red"], [/^ln$/, "doc", "red"], [/^(bestaetigen|weitere)/, "plan", "blue"],
  [/^ist-/, "stunden", "gold"], [/^nachweise/, "doc", "amber"], [/^psa-/, "tool", "gold"], [/^praesenz-/, "users", "gold"],
  [/^einweisung-/, "learn", "blue"], [/^(team-)?unterweisung/, "learn", "blue"], [/^fg$/, "car", "gold"],
  [/^tankbeleg/, "receipt", "amber"], [/^verfuegbarkeit/, "inbox", "blue"], [/^k-/, "list", "blue"],
];
export const zeileBild = (id) => (ZEILE_BILD.find(([re]) => re.test(String(id || ""))) || [null, "list", "blue"]).slice(1);
