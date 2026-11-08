// Fragment « palette » de B3 (Tank, Material, Meine Woche) du monde ?dev=ma&welt=palette (DEV seulement ; assemblé par ma-design/seedPalette.js).
// Ce fichier ne pose que des DONNÉES dans le monde (stammdaten, KW 46) ; les magasins Tank / Material / Fuhrpark / distances
// se remplissent par les dépôts du mode démo, dans modules/demo/maB3Palette.js (dossier des semis de démo), après le démarrage de l'App.
// Plan KW 46 : il appartient au fragment Plan (maDesign2) — « Du fährst » y est posé UNE fois (Mi. 11.11., BS-021). B3 n'y touche pas :
// la Fahrt de Meine Woche (1 Fahrt · 152 km · 28,05 €) est celle-là ; sa paire de distance est posée dans modules/demo/maB3Palette.js.
import { paletteSaatWarten } from "../ma-design/paletteSaat.js";
import { planFahrten } from "../kraftstoff/verbrauchSchaetzung.js";
export const reihenfolge = 95;
const MA = "ma-13";
const START = "Lindenallee 8, 67346 Speyer";
const PREIS = 1.85;

/** Les paires (départ → chantier) des Fahrten de MA-13 dans le monde, telles que la Schätzung les cherchera. */
export function weltPaare(welt) {
  const ma13 = ((welt.stammdaten && welt.stammdaten.mitarbeiter) || []).find((x) => x && x.id === MA);
  if (!ma13) return [];
  const uk = welt.demoStates && welt.demoStates.unterkunft;
  const unterkuenfte = uk && Array.isArray(uk.unterkuenfte) ? uk.unterkuenfte : null;
  const paare = [];
  for (const week of welt.weeks || []) for (const f of planFahrten({ week, mitarbeiter: [ma13], unterkuenfte }))
    if (f.maId === MA && f.von && f.nach && !paare.some((q) => q.von === f.von && q.nach === f.nach)) paare.push({ von: f.von, nach: f.nach });
  return paare;
}

export default function maB3Fragment(welt, h) {
  if (welt && welt.stammdaten) welt.stammdaten.preis = PREIS;   // 1,85 €/l comme sur l'image
  if (h && h.person) h.person({ id: MA, name: "MA-13", start: START });   // l'adresse de départ de la matrice de distances
  // Die Fahrten von MA-13 im Plan des Mondes (Abfahrt = seine Adresse, Ziel = Adresse des Kastens) : DAS sind die Distanzpaare, die
  // die Schätzung nachschlägt — nie fest eingetragen (der Baum der Integration trägt eine andere Adresse als die Schale).
  // FIX-TANK 08.11 (n°28) : les paires se lisent par planFahrten, LA fonction de la Schätzung — lit du soir (Unterkunft du
  // monde, posée par le Profil) d'abord, domicile ensuite. Recopiées à la main, elles oubliaient l'Unterkunft : la Fahrt
  // partait de « Musterweg 5 », la matrice ne connaissait que le domicile, et la tuile disait « — · 1 × nicht berechnet ».
  const paare = welt ? weltPaare(welt) : [];
  if (typeof window === "undefined") return;
  // Das Semis läuft AUSSERHALB der Oktober-Kette : es trägt sich beim Monde ein (paletteSaatWarten), sonst schreibt es nach der Öffnung
  // des Mondes und die Glocke hält seine Avis für Ankünfte (7 Banner bei +4,2 s auf Tank, Material, Heute).
  paletteSaatWarten(new Promise((fertig) => {
    setTimeout(() => import("../demo/maB3Palette.js").then((m) => m.seedAlles(paare)).catch((e) => console.error("seedPalette.maB3", e && e.message)).finally(fertig), 2000);
  }));
}
