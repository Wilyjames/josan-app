// ============================================================
//  01.10.2026 · Wortlaut 336 et 337 — QUEL ORIGINAL POUR QUEL GABARIT, ET LE
//  REMPLISSAGE. Une seule table : un gabarit qui n'y figure pas n'a pas
//  d'original, et sort par le moteur de la maison comme avant.
//
//  PUR : les octets de l'original sont PASSÉS (`vorlage`). Ce fichier ne
//  charge rien ; c'est `laden.js` qui va chercher le fichier, et un banc lui
//  donne les octets lus sur le disque.
// ============================================================
import { PDFDocument, PDFName, StandardFonts } from "pdf-lib";
import { normDokument } from "../objekt.js";
import { checklisteFuellen } from "./checkliste.js";
import { kontrolleFuellen } from "./kontrolle.js";
import { lnwFuellen } from "./lnw.js";

export const ORIGINAL_CHECKLISTE = "baustellen-checkliste";
export const ORIGINAL_KONTROLLE = "interne-baustellenkontrolle";
export const ORIGINAL_LNW_FWD = "lnw-fwd";
export const ORIGINAL_LNW_INFRAGO = "lnw-infrago";

/** L'identifiant du GABARIT → l'original qui le porte. Le FSG s'écrit sur le
 *  formulaire du FWD : Wilfrid a remis UN vierge « pour fwd et fsg ». */
const NACH_GABARIT = Object.freeze({
  "Baustellen-Checkliste": ORIGINAL_CHECKLISTE,
  "JOS-QM-FB-IBK-001": ORIGINAL_KONTROLLE,
  "LNW-FWD": ORIGINAL_LNW_FWD,
  "LNW-FSG": ORIGINAL_LNW_FWD,
  "LNW-INFRAGO": ORIGINAL_LNW_INFRAGO,
});
export const ORIGINALE = Object.freeze([...new Set(Object.values(NACH_GABARIT))]);

/** L'original d'un gabarit, ou `null` : ce gabarit n'en a pas. */
export function originalSchluessel(gabarit) {
  const id = String((gabarit && gabarit.id) || "").trim();
  return Object.prototype.hasOwnProperty.call(NACH_GABARIT, id) ? NACH_GABARIT[id] : null;
}

const FUELLER = Object.freeze({
  [ORIGINAL_CHECKLISTE]: (ctx) => checklisteFuellen(ctx),
  [ORIGINAL_KONTROLLE]: (ctx) => kontrolleFuellen(ctx),
  [ORIGINAL_LNW_FWD]: (ctx) => lnwFuellen(ctx, "fwd"),
  [ORIGINAL_LNW_INFRAGO]: (ctx) => lnwFuellen(ctx, "infrago"),
});

/**
 *  Remplit l'original. Rend :
 *   · `pdf`        le document pdf-lib, pages de l'original remplies ;
 *   · `seiten`     le nombre de pages de formulaire ;
 *   · `beiblatt`   `{ abschnitte, tabellen, mitKopf }` : ce que la feuille
 *                  annexe doit porter, parce que le formulaire ne l'a pas ;
 *   · `protokoll`  `{ geschrieben, gekuerzt }` : chaque texte posé, et ceux
 *                  qui n'ont pas tenu dans leur case.
 */
export async function fuelleOriginal({ gabarit, dokument, vorlage }) {
  const schluessel = originalSchluessel(gabarit);
  if (!schluessel) throw new Error("Für diese Vorlage ist kein Original hinterlegt");
  const D = normDokument(dokument);
  if (!D) throw new Error("Kein gültiges Dokument");
  if (!vorlage || !vorlage.length) throw new Error("Das Original der Vorlage fehlt");
  // LES PAGES DE L'ORIGINAL SONT REPRISES DANS UN DOCUMENT NEUF, et c'est une
  // mesure du 02.10.2026 : deux des quatre vierges portent des objets de
  // génération 1 (des révisions de leur logiciel d'origine). Réenregistrés
  // tels quels par pdf-lib, pdf.js les relisait avec « Inconsistent
  // generation in XRef », et la Checkliste ne s'ouvrait plus du tout
  // (« Invalid Root reference »). Reprises dans un document neuf, les mêmes
  // pages se relisent sans un avertissement. Le dessin de la page n'est pas
  // touché : c'est son enveloppe qui est refaite.
  const quelle = await PDFDocument.load(vorlage);
  const pdf = await PDFDocument.create();
  for (const seite of await pdf.copyPages(quelle, quelle.getPageIndices())) pdf.addPage(seite);
  const leer = async () => quelle;
  const fonts = {
    normal: await pdf.embedFont(StandardFonts.Helvetica),
    fett: await pdf.embedFont(StandardFonts.HelveticaBold),
  };
  const protokoll = { geschrieben: [], gekuerzt: [] };
  const beiblatt = await FUELLER[schluessel]({ pdf, leer, fonts, G: gabarit, D, protokoll });
  return { pdf, schluessel, seiten: pdf.getPageCount(), beiblatt, protokoll };
}

/** Ajoute les pages d'un second PDF (la feuille annexe) à la suite. */
export async function anhaengen(pdf, bytes) {
  const quelle = await PDFDocument.load(bytes);
  const seiten = await pdf.copyPages(quelle, quelle.getPageIndices());
  for (const s of seiten) pdf.addPage(s);
  return seiten.length;
}

/** L'impression s'ouvre d'elle-même quand le lecteur ouvre la pièce : la
 *  même commande que `autoPrint` de l'autre moteur. */
export function druckenBeimOeffnen(pdf) {
  pdf.catalog.set(PDFName.of("OpenAction"), pdf.context.obj({ Type: "Action", S: "Named", N: "Print" }));
}
