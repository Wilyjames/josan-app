// Fragment « palette » de B3 (Tank, Material, Meine Woche) du monde ?dev=ma&welt=palette (DEV seulement ; assemblé par ma-design/seedPalette.js).
// Ce fichier ne pose que des DONNÉES dans le monde (stammdaten, KW 46) ; les magasins Tank / Material / Fuhrpark / distances
// se remplissent par les dépôts du mode démo, dans modules/demo/maB3Palette.js (dossier des semis de démo), après le démarrage de l'App.
// Plan KW 46 : il appartient au fragment Plan (maDesign2) — « Du fährst » y est posé UNE fois (Mi. 11.11., BS-021). B3 n'y touche pas :
// la Fahrt de Meine Woche (1 Fahrt · 152 km · 28,05 €) est celle-là ; sa paire de distance est posée dans modules/demo/maB3Palette.js.
import { paletteSaatWarten } from "../ma-design/paletteSaat.js";
export const reihenfolge = 95;
const MA = "ma-13";
const START = "Lindenallee 8, 67346 Speyer";
const PREIS = 1.85;

export default function maB3Fragment(welt, h) {
  if (welt && welt.stammdaten) welt.stammdaten.preis = PREIS;   // 1,85 €/l comme sur l'image
  if (h && h.person) h.person({ id: MA, name: "MA-13", start: START });   // l'adresse de départ de la matrice de distances
  // Die Fahrten von MA-13 im Plan des Mondes (Abfahrt = seine Adresse, Ziel = Adresse des Kastens) : DAS sind die Distanzpaare, die
  // die Schätzung nachschlägt — nie fest eingetragen (der Baum der Integration trägt eine andere Adresse als die Schale).
  const paare = [];
  const ma13 = welt && welt.stammdaten && (welt.stammdaten.mitarbeiter || []).find((x) => x && x.id === MA);
  for (const w of (welt && welt.weeks) || []) for (const b of w.blocks || []) for (const r of b.pers || []) for (const d of r.perDay || [])
    if (d && d.gemeldet === "MA-13" && d.auto && ma13 && ma13.start && b.addr && !paare.some((q) => q.von === ma13.start && q.nach === b.addr)) paare.push({ von: ma13.start, nach: b.addr });
  if (typeof window === "undefined") return;
  // Das Semis läuft AUSSERHALB der Oktober-Kette : es trägt sich beim Monde ein (paletteSaatWarten), sonst schreibt es nach der Öffnung
  // des Mondes und die Glocke hält seine Avis für Ankünfte (7 Banner bei +4,2 s auf Tank, Material, Heute).
  paletteSaatWarten(new Promise((fertig) => {
    setTimeout(() => import("../demo/maB3Palette.js").then((m) => m.seedAlles(paare)).catch((e) => console.error("seedPalette.maB3", e && e.message)).finally(fertig), 2000);
  }));
}
