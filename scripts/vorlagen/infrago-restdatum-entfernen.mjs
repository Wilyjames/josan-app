// ============================================================
//  LE VIERGE INFRAGO, SANS SA DATE RÉSIDUELLE.
//
//  02.10.2026, le propriétaire : « InfraGO, date résiduelle. Votre vierge porte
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

// ============================================================
//  DEUX ÉCRITURES DU TEXTE, UN SEUL TRAVAIL (02.10.2026, fenêtre 4).
//
//  Ce script a été écrit pour un vierge dont le texte est tracé en GLYPHES
//  hexadécimaux (`[<0037><0012>…] TJ`). Le vierge posé dans le dépôt depuis le
//  01.10 n'est plus celui-là : il vient du classeur Excel de le propriétaire, et son
//  texte est tracé en CHAÎNES LITTÉRALES (`[(Tel.)-4(:)…] TJ`). Le script
//  s'arrêtait alors sur une erreur de lecture (`erste` valait `null`), c'est-
//  à-dire qu'il ne disait pas ce qu'il ne savait pas lire.
//
//  Les deux chemins font exactement la même chose : retrouver la suite de
//  signes de la date dans un tableau TJ et la retirer en gardant tout le
//  reste. Seule change la façon dont un signe s'écrit dans le flux. Le
//  crénage pris ENTRE deux signes retirés part avec eux ; celui qui précède
//  le premier reste, parce qu'il appartient encore au texte gardé.
//
//  Les deux gardes ne bougent pas : la date doit être trouvée EXACTEMENT une
//  fois, et la relecture par pdf.js doit rendre le formulaire attendu.
// ============================================================

/** L'index où la suite cherchée commence dans les signes, ou -1. */
function suchen(zeichen, gesucht) {
  for (let i = 0; i + gesucht.length <= zeichen.length; i += 1) {
    if (gesucht.every((g, k) => zeichen[i + k] === g)) return i;
  }
  return -1;
}

/** Le contenu d'une chaîne PDF, signe par signe, ses échappements défaits.
 *  Un tableau et non une chaîne : il faut COMPTER les signes, et `\(` n'en
 *  est qu'un seul. */
function zeichenVon(s) {
  const out = [];
  const kurz = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] !== "\\") { out.push(s[i]); continue; }
    const c = s[i + 1];
    i += 1;
    if (kurz[c]) { out.push(kurz[c]); continue; }
    if (c >= "0" && c <= "7") {
      let o = c;
      while (o.length < 3 && s[i + 1] >= "0" && s[i + 1] <= "7") { o += s[i + 1]; i += 1; }
      out.push(String.fromCharCode(parseInt(o, 8)));
      continue;
    }
    out.push(c);
  }
  return out;
}

/** Une chaîne PDF depuis ses signes. Seuls les trois caractères que le format
 *  demande de protéger le sont : en protéger d'autres changerait des octets
 *  que personne n'a demandé de changer. */
const schreibe = (zeichen) => "(" + zeichen.map((c) => ("()\\".includes(c) ? "\\" + c : c)).join("") + ")";

const HEX = /\[((?:<[0-9A-Fa-f]{4}>|[-0-9.\s])+)\]\s*TJ/;
let treffer = 0;
let neu = flux;

if (HEX.test(flux)) {
  // ——— LE TEXTE EST TRACÉ EN GLYPHES.
  // Les chiffres et le point, par leur glyphe. Lus dans le flux lui-même : la
  // première instruction de texte écrit « Tel.: 0176-76068065 », dont on connaît
  // les signes. On en tire la table au lieu de la supposer.
  const erste = HEX.exec(flux);
  const glyphen = [...erste[1].matchAll(/<([0-9A-Fa-f]{4})>/g)].map((m) => m[1].toUpperCase());
  const bekannt = "Tel.: 0176-76068065";
  if (glyphen.length !== bekannt.length) { console.error("ROUGE : la première instruction de texte n'est pas celle attendue."); process.exit(3); }
  const tabelle = new Map([...bekannt].map((z, i) => [z, glyphen[i]]));
  // « 2 » et « 3 » ne sont pas dans ce numéro : les glyphes des chiffres se suivent.
  const null_ = parseInt(tabelle.get("0"), 16);
  const glyph = (z) => (z === "." ? tabelle.get(".") : (null_ + Number(z)).toString(16).toUpperCase().padStart(4, "0"));
  for (const z of "01678") if (glyph(z) !== tabelle.get(z)) { console.error(`ROUGE : le glyphe de « ${z} » ne suit pas la suite des chiffres.`); process.exit(3); }
  const gesucht = [...REST].map(glyph);

  neu = flux.replace(/\[((?:<[0-9A-Fa-f]{4}>|[-0-9.\s])+)\]\s*TJ/g, (ganz, innen) => {
    const teile = [...innen.matchAll(/<([0-9A-Fa-f]{4})>|(-?[0-9.]+)/g)]
      .map((m) => (m[1] ? { g: m[1].toUpperCase() } : { n: m[2] }));
    const ab = suchen(teile.filter((t) => t.g).map((t) => t.g), gesucht);
    if (ab < 0) return ganz;
    treffer += 1;
    const out = [];
    let k = -1;
    for (const t of teile) {
      if (t.g) k += 1;
      const drin = t.g ? (k >= ab && k < ab + gesucht.length) : (k >= ab && k < ab + gesucht.length - 1);
      if (!drin) out.push(t.g ? `<${t.g}>` : t.n);
    }
    return `[${out.join("")}] TJ`;
  });
} else {
  // ——— LE TEXTE EST TRACÉ EN CHAÎNES LITTÉRALES. Aucune table à retrouver :
  // le signe EST son propre code. La date ne s'y lit pourtant pas d'un seul
  // tenant, parce que le crénage la coupe signe par signe : `(1)4(1)4(2)…`.
  // On la cherche donc dans les signes recollés, pas dans le flux.
  const gesucht = [...REST];
  neu = flux.replace(/\[((?:\((?:[^()\\]|\\.)*\)|[-0-9.\s])+)\]\s*TJ/g, (ganz, innen) => {
    const teile = [];
    const tre = /\(((?:[^()\\]|\\.)*)\)|(-?[0-9.]+)/g;
    let m;
    while ((m = tre.exec(innen))) {
      if (m[1] != null) for (const c of zeichenVon(m[1])) teile.push({ z: c });
      else teile.push({ n: m[2] });
    }
    const ab = suchen(teile.filter((t) => t.z != null).map((t) => t.z), gesucht);
    if (ab < 0) return ganz;
    treffer += 1;
    const out = [];
    let puffer = [];
    const leeren = () => { if (puffer.length) { out.push(schreibe(puffer)); puffer = []; } };
    let k = -1;
    for (const t of teile) {
      if (t.z != null) {
        k += 1;
        if (k >= ab && k < ab + gesucht.length) continue;
        puffer.push(t.z);
        continue;
      }
      if (k >= ab && k < ab + gesucht.length - 1) continue;
      leeren();
      out.push(t.n);
    }
    leeren();
    return `[${out.join("")}] TJ`;
  });
}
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
