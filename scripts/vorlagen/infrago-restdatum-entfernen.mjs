// ============================================================
//  LE VIERGE INFRAGO, SANS SA DATE RÉSIDUELLE.
//
//  02.10.2026, Wilfrid : « InfraGO, date résiduelle. Votre vierge porte
//  "Datum, Unterschrift: 112.03.2026" efface cela toi mm fait attention aux
//  lignes ».
//
//  LE FAIT. Le formulaire vierge de l'InfraGO (conversion du classeur
//  `Vorlage LNW _Infrago-Josan_leer.xls`) porte, dans la case « Sachlich
//  richtig durch SAKRA », le texte « Datum, Unterschrift: 112.03.2026 » : le
//  reste d'une ancienne saisie dans la cellule S12. Laissée là, cette date se
//  lirait comme la date de signature de CHAQUE Leistungsnachweis.
//
//  CE QUE CE SCRIPT FAIT. Il retire du flux de dessin les SEULS glyphes de la
//  date, dans l'instruction de texte qui les porte. Il ne pose aucun cache :
//  un masque blanc cache sans retirer (la date resterait lisible par une
//  machine) et il aurait pu mordre sur le trait de la case. Aucune
//  instruction de tracé n'est touchée : les traits du formulaire restent tels
//  qu'ils sont, et le libellé « Datum, Unterschrift: » aussi.
//
//  LA GARDE. Le script exige de trouver la date EXACTEMENT UNE FOIS. Zéro ou
//  deux occurrences : il n'écrit rien et sort en rouge. Après l'écriture il
//  RELIT le fichier par pdf.js et vérifie trois choses : la date n'y est
//  plus, le libellé y est toujours, et aucun autre texte n'a changé.
//
//  Usage : node scripts/vorlagen/infrago-restdatum-entfernen.mjs <entrée.pdf> <sortie.pdf>
// ============================================================
import fs from "node:fs";
import { PDFDocument, PDFArray, PDFName, decodePDFRawStream } from "pdf-lib";

const [quelle, ziel] = process.argv.slice(2);
if (!quelle || !ziel) { console.error("Usage : <entrée.pdf> <sortie.pdf>"); process.exit(2); }
const REST = "112.03.2026";

async function texte(bytes) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), verbosity: 0 }).promise;
  const tc = await (await doc.getPage(1)).getTextContent();
  return tc.items.map((x) => String(x.str || "")).filter((s) => s.trim());
}

const roh = fs.readFileSync(quelle);
const vorher = await texte(roh);
const mitRest = vorher.filter((s) => s.includes(REST));
if (mitRest.length !== 1) { console.error(`ROUGE : « ${REST} » trouvé ${mitRest.length} fois dans le texte, attendu une.`); process.exit(3); }

const pdf = await PDFDocument.load(roh);
const page = pdf.getPage(0);
const inhalt = page.node.Contents();
const refs = inhalt instanceof PDFArray ? inhalt.asArray() : [inhalt];
if (refs.length !== 1) { console.error(`ROUGE : ${refs.length} flux de dessin, attendu un.`); process.exit(3); }
const flux = Buffer.from(decodePDFRawStream(pdf.context.lookup(refs[0])).decode()).toString("latin1");

// Les chiffres et le point, par leur glyphe. Lus dans le flux lui-même : la
// première instruction de texte écrit « Tel.: 0176-76068065 », dont on connaît
// les signes. On en tire la table au lieu de la supposer.
const erste = /\[((?:<[0-9A-Fa-f]{4}>|[-0-9.\s])+)\]\s*TJ/.exec(flux);
const glyphen = [...erste[1].matchAll(/<([0-9A-Fa-f]{4})>/g)].map((m) => m[1].toUpperCase());
const bekannt = "Tel.: 0176-76068065";
if (glyphen.length !== bekannt.length) { console.error("ROUGE : la première instruction de texte n'est pas celle attendue."); process.exit(3); }
const tabelle = new Map([...bekannt].map((z, i) => [z, glyphen[i]]));
// « 2 » et « 3 » ne sont pas dans ce numéro : les glyphes des chiffres se suivent.
const null_ = parseInt(tabelle.get("0"), 16);
const glyph = (z) => (z === "." ? tabelle.get(".") : (null_ + Number(z)).toString(16).toUpperCase().padStart(4, "0"));
for (const z of "01678") if (glyph(z) !== tabelle.get(z)) { console.error(`ROUGE : le glyphe de « ${z} » ne suit pas la suite des chiffres.`); process.exit(3); }
const gesucht = [...REST].map(glyph);

let treffer = 0;
const neu = flux.replace(/\[((?:<[0-9A-Fa-f]{4}>|[-0-9.\s])+)\]\s*TJ/g, (ganz, innen) => {
  const teile = [...innen.matchAll(/<([0-9A-Fa-f]{4})>|(-?[0-9.]+)/g)]
    .map((m) => (m[1] ? { g: m[1].toUpperCase() } : { n: m[2] }));
  const nurGlyphen = teile.filter((t) => t.g).map((t) => t.g);
  let ab = -1;
  for (let i = 0; i + gesucht.length <= nurGlyphen.length; i += 1) {
    if (gesucht.every((g, k) => nurGlyphen[i + k] === g)) { ab = i; break; }
  }
  if (ab < 0) return ganz;
  treffer += 1;
  // On garde tout ce qui précède le premier glyphe de la date, et tout ce qui
  // suit le dernier ; les crénages pris entre deux glyphes retirés partent avec.
  const out = [];
  let k = -1;
  for (const t of teile) {
    if (t.g) k += 1;
    const drin = t.g ? (k >= ab && k < ab + gesucht.length) : (k >= ab && k < ab + gesucht.length - 1);
    if (!drin) out.push(t.g ? `<${t.g}>` : t.n);
  }
  return `[${out.join("")}] TJ`;
});
if (treffer !== 1) { console.error(`ROUGE : la date a été trouvée ${treffer} fois dans le flux, attendu une. Rien n'est écrit.`); process.exit(3); }

const strom = pdf.context.flateStream(Buffer.from(neu, "latin1"));
page.node.set(PDFName.of("Contents"), pdf.context.register(strom));
const bytes = await pdf.save({ useObjectStreams: false });

const nachher = await texte(bytes);
const erwartet = vorher.map((s) => (s.includes(REST) ? s.replace(REST, "").trim() : s));
const gleich = nachher.length === erwartet.length && nachher.every((s, i) => s.trim() === erwartet[i].trim());
if (nachher.some((s) => s.includes(REST)) || !nachher.some((s) => s.trim() === "Datum, Unterschrift:") || !gleich) {
  console.error("ROUGE : la relecture ne rend pas le formulaire attendu. Rien n'est écrit.");
  for (let i = 0; i < Math.max(nachher.length, erwartet.length); i += 1) {
    if ((nachher[i] || "").trim() !== (erwartet[i] || "").trim()) console.error(`   ${i} : attendu « ${erwartet[i]} », lu « ${nachher[i]} »`);
  }
  process.exit(4);
}
fs.writeFileSync(ziel, bytes);
console.log(`FAIT : « ${REST} » retiré. ${vorher.length} textes avant, ${nachher.length} après, tous les autres identiques. ${bytes.length} octets → ${ziel}`);
