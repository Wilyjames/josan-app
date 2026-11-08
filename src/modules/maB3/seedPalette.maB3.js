// Fragment « palette » de B3 (Tank, Material, Meine Woche) du monde ?dev=ma&welt=palette (DEV seulement ; assemblé par ma-design/seedPalette.js).
// Ce fichier ne pose que des DONNÉES dans le monde (stammdaten, KW 46) ; les magasins Tank / Material / Fuhrpark / distances
// se remplissent par les dépôts du mode démo, dans modules/demo/maB3Palette.js (dossier des semis de démo), après le démarrage de l'App.
// Plan KW 46 : il appartient au fragment Plan (maDesign2) — « Du fährst » y est posé UNE fois (Mi. 11.11., BS-021). B3 n'y touche pas :
// la Fahrt de Meine Woche (1 Fahrt · 152 km · 28,05 €) est celle-là ; sa paire de distance est posée dans modules/demo/maB3Palette.js.
export const reihenfolge = 95;
const MA = "ma-13";
const START = "Lindenallee 8, 67346 Speyer";
const PREIS = 1.85;

export default function maB3Fragment(welt, h) {
  if (welt && welt.stammdaten) welt.stammdaten.preis = PREIS;   // 1,85 €/l comme sur l'image
  if (h && h.person) h.person({ id: MA, name: "MA-13", start: START });   // l'adresse de départ de la matrice de distances
  if (typeof window === "undefined") return;
  setTimeout(() => import("../demo/maB3Palette.js").then((m) => m.seedAlles()).catch((e) => console.error("seedPalette.maB3", e && e.message)), 2000);
}
