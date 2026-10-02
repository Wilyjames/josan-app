// ============================================================
//  DÉMONSTRATION · les leçons de la maison (Wortlaut 345, mission S6).
//
//  Ce que le visiteur doit trouver : dans les trois écrans de préparation, la
//  carte « Erfahrung » qui porte une leçon par domaine (Leistungsnachweis,
//  Unterkunft, Material), pour le client de la démo.
//
//  PAR LA PORTE : `lehrenRepository.lehreSchreiben`, qui vérifie la portée et
//  refuse une leçon sans SOURCE. La source est un document de la démo (posé
//  par `demo/dokumente.js`, joué avant) : une leçon ne tient pas en l'air.
//  Sans document, rien n'est semé et le semis le DIT : il n'invente pas une
//  source pour passer la porte.
//
//  Une leçon ne vise jamais une personne (la porte le refuse) : elle vaut
//  pour un client. Rejoué, le semis ne double rien : la porte reconnaît la
//  même leçon et rend « unveraendert ».
// ============================================================
import { lehrenRepository } from "../erfahrung/repository.js";
import { dokumentAblage } from "../dokument/ablage.js";

const LEHREN = Object.freeze([
  { bereich: "ln", aktion: "kontakt_unterschrift",
    text: "Bei diesem Kunden unterschreibt der Bauüberwacher den Leistungsnachweis nur am Ende der Schicht vor Ort. Den Kontakt am Vortag bestätigen." },
  { bereich: "unterkunft", aktion: "ankunft_pruefen",
    text: "Späte Ankunft nach 22 Uhr vorher mit der Unterkunft klären, sonst steht das Team vor verschlossener Tür." },
  { bereich: "material", aktion: "materialbedarf_pruefen",
    text: "Für diesen Kunden zwei Sh2-Scheiben mehr einplanen als bestellt: die Baustelle wird oft verlängert." },
]);

/** Le client de la démo : celui du premier jour actif de la semaine courante. */
function kundeDerDemo(l) {
  for (const w of [l.w1, l.w0]) {
    for (const b of (w && w.blocks) || []) {
      for (const D of (b && b.days) || []) {
        const k = String((D && D.kunde) || "").trim();
        if (k) return k;
      }
    }
  }
  return null;
}

export async function seede(l) {
  const vorhanden = await lehrenRepository.liste();
  if (vorhanden == null) return "Lehren nicht gelesen: nichts gesät";
  if (vorhanden.length) return `${vorhanden.length} Lehre(n) schon vorhanden: nichts gesät`;
  const kunde = kundeDerDemo(l);
  if (!kunde) return "kein Kunde im Plan der Demo: nichts gesät";
  const dokumente = await dokumentAblage.liste();
  const quelle = dokumente && dokumente.length
    ? { dokumente: [{ id: dokumente[0].id, version: dokumente[0].version }] } : null;
  if (!quelle) return "kein Dokument als Quelle: nichts gesät";
  let gesaet = 0;
  const abgelehnt = [];
  for (const x of LEHREN) {
    const r = await lehrenRepository.lehreSchreiben({ text: x.text, bereich: x.bereich, geltung: { kunde },
      aktion: x.aktion, quelle, von: "Demo", drole: "teamleiter" });
    if (r && r.refus) abgelehnt.push(`${x.bereich}: ${r.refus.code || "refus"}`);
    else if (r && r.neu) gesaet += 1;
  }
  return `${gesaet} Lehre(n) für ${kunde}` + (abgelehnt.length ? ` · abgelehnt: ${abgelehnt.join(", ")}` : "");
}
