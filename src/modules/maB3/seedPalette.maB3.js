// Fragment « palette » de B3 (Tank, Material, Meine Woche) du monde ?dev=ma&welt=palette (DEV seulement ; assemblé par ma-design/seedPalette.js).
// Ce fichier ne pose que des DONNÉES dans le monde (stammdaten, KW 46) ; les magasins Tank / Material / Fuhrpark / distances
// se remplissent par les dépôts du mode démo, dans modules/demo/maB3Palette.js (dossier des semis de démo), après le démarrage de l'App.
// Plan KW 46 : pas de dépôt (le rôle « mitarbeiter » n'a pas le droit d'écrire l'Einsatztabelle) — on pose « Du fährst » sur la ligne
// de MA-13 du lundi, dans le monde. En dernier (95) : la semaine est celle du fragment Heute (90), on n'y ajoute que ce drapeau.
export const reihenfolge = 95;
const MA = "ma-13";
const START = "Lindenallee 8, 67346 Speyer";
const PREIS = 1.85;
const BAU = "Hafenblock 3, 67059 Ludwigshafen";

export default function maB3Fragment(welt, h) {
  if (welt && welt.stammdaten) welt.stammdaten.preis = PREIS;   // 1,85 €/l comme sur l'image
  if (h && h.person) h.person({ id: MA, name: "MA-13", start: START });   // l'adresse de départ de la matrice de distances
  const ma13 = welt && welt.stammdaten && (welt.stammdaten.mitarbeiter || []).find((x) => x && x.id === MA);
  if (ma13 && !ma13.start) ma13.start = START;   // la personne existe déjà (fragment Heute) : on n'y ajoute que l'adresse
  if (h && h.woche) {
    const kw46 = h.woche("2026-11-09"); const bl = (kw46.blocks || [])[0];
    if (bl) {
      if (!bl.addr) bl.addr = BAU;
      const zeile = (bl.pers || []).find((r) => r && r.perDay && r.perDay[0] && r.perDay[0].gemeldet === "MA-13");
      if (zeile) zeile.perDay[0] = { ...zeile.perDay[0], auto: "X" };
    }
  }
  if (typeof window === "undefined") return;
  setTimeout(() => import("../demo/maB3Palette.js").then((m) => m.seedAlles()).catch((e) => console.error("seedPalette.maB3", e && e.message)), 2000);
}
