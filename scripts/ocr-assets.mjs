// =============================================================================
//  scripts/ocr-assets.mjs — le moteur OCR servi par NOTRE domaine (12.09.2026)
// =============================================================================
//
//  POURQUOI. Mesure de l audit du 12.09 : la chaine
//  « https://cdn.jsdelivr.net/npm/tesseract.js@v${r}/dist/worker.min.js » etait
//  dans le bundle livre. Au moment ou un Mitarbeiter photographie un Tankbeleg,
//  tesseract.js fabriquait un worker qui faisait `importScripts` vers jsdelivr,
//  puis allait chercher son coeur WebAssembly et son dictionnaire allemand sur
//  des domaines tiers. Autrement dit : DU CODE EXECUTABLE entrait dans
//  l application depuis un domaine que nous ne controlons pas, avec la session
//  de l utilisateur sous la main. Et l adresse IP du salarie partait avec.
//
//  CE QUE CE SCRIPT FAIT. Il copie dans `dist/ocr/` ce que le paquet installe
//  porte deja : le worker, les six variantes du coeur, et le dictionnaire
//  allemand. `src/modules/kraftstoff/ocr.js` pointe sur ces chemins locaux.
//
//  POURQUOI PAS DANS LE DEPOT. Vingt-quatre mega-octets de binaires dans git,
//  pour toujours, alors que `node_modules` les porte deja et que leur version
//  doit suivre celle du paquet : la copie au build coute une seconde et ne ment
//  jamais sur la version. Cloudflare, lui, ne televerse que ce qui a change
//  d un deploiement a l autre.
//
//  LES SIX VARIANTES, ET PAS UNE SEULE. tesseract.js choisit son coeur AU
//  MOMENT DE L EXECUTION selon ce que le navigateur sait faire (SIMD, relaxed
//  SIMD, LSTM seul). N en poser qu une serait parier sur le navigateur du
//  prochain salarie, et perdre en silence. Elles sont auto-portantes : le
//  binaire WebAssembly est embarque dans le `.wasm.js`, il n y a donc pas de
//  second fichier a servir a cote.
// =============================================================================
import { readdir, mkdir, copyFile, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const RACINE = process.cwd();
const CIBLE = path.join(RACINE, "dist", "ocr");

const SOURCES = [
  { de: path.join(RACINE, "node_modules", "tesseract.js", "dist", "worker.min.js"), vers: "worker.min.js" },
  { de: path.join(RACINE, "deu.traineddata"), vers: "deu.traineddata" },
];

async function existe(p) {
  try { await stat(p); return true; } catch { return false; }
}

await mkdir(CIBLE, { recursive: true });

let poses = 0;
let manquants = 0;

for (const s of SOURCES) {
  if (!(await existe(s.de))) {
    console.error(`  x ABSENT : ${s.de}`);
    manquants++;
    continue;
  }
  await copyFile(s.de, path.join(CIBLE, s.vers));
  poses++;
}

// Les six coeurs, tels que le paquet les porte. On copie ce qui EXISTE plutot
// qu une liste ecrite en dur : une mise a jour du paquet qui ajoute ou retire
// une variante ne casse alors rien, et le compte final le dit.
const DOSSIER_COEUR = path.join(RACINE, "node_modules", "tesseract.js-core");
if (await existe(DOSSIER_COEUR)) {
  const fichiers = (await readdir(DOSSIER_COEUR)).filter((f) => f.endsWith(".wasm.js"));
  for (const f of fichiers) {
    await copyFile(path.join(DOSSIER_COEUR, f), path.join(CIBLE, f));
    poses++;
  }
  if (!fichiers.length) {
    console.error("  x AUCUNE variante .wasm.js trouvee dans tesseract.js-core");
    manquants++;
  }
} else {
  console.error(`  x ABSENT : ${DOSSIER_COEUR}`);
  manquants++;
}

if (manquants) {
  // Un OCR qui tombe en silence est pire que pas d OCR du tout : la saisie
  // manuelle du Mitarbeiter fait foi, mais personne ne saurait POURQUOI la
  // lecture automatique a cesse. On fait donc echouer le build, bruyamment.
  console.error(`\n${manquants} source(s) manquante(s) : le moteur OCR ne serait pas servi. Build interrompu.`);
  process.exit(1);
}

console.log(`✓ Moteur OCR posé dans dist/ocr/ : ${poses} fichiers`);
