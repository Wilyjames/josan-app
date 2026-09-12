// =============================================================================
//  GARDE — le moteur OCR reste chez nous (audit du 12.09.2026)
// =============================================================================
//
//  CE QUE CE BANC EMPECHE DE REVENIR. Avant le 12.09, `createWorker("deu")`
//  etait appele sans options. tesseract.js allait alors chercher son worker et
//  son coeur WebAssembly sur cdn.jsdelivr.net, et son dictionnaire sur
//  tessdata.projectnaptha.com. Mesure de l epoque : la chaine
//  « https://cdn.jsdelivr.net/npm/tesseract.js@v${…}/dist/worker.min.js » etait
//  dans le bundle LIVRE. Du code executable entrait donc dans l application
//  depuis des domaines que nous ne controlons pas, au moment ou un Mitarbeiter
//  photographie un Tankbeleg, avec sa session sous la main, et son adresse IP
//  qui part avec.
//
//  POURQUOI UN BANC ET PAS SEULEMENT UN COMMENTAIRE. Le defaut ne se voit pas :
//  l OCR marche exactement pareil dans les deux cas. Retirer les trois chemins
//  ne casse rien a l ecran, ne rougit aucun test existant, et rouvre la porte
//  en silence. Seule une garde ecrite le dit.
//
//  MESURE A L ECRAN DU 12.09 : la sonde a lu « 123,45 EUR » sur une image
//  fabriquee, avec une politique de securite appliquee dans la page qui
//  INTERDISAIT jsdelivr et tessdata. Une lecture qui reussit alors que les CDN
//  sont refuses ne peut pas les avoir appeles.
// =============================================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ICI = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const OCR = readFileSync(join(ICI, "..", "ocr.js"), "utf8");
const PKG = JSON.parse(readFileSync(join(ICI, "..", "..", "..", "..", "package.json"), "utf8"));

describe("le moteur OCR est servi par notre domaine", () => {
  it("① les trois chemins sont poses, sinon tesseract va chez jsdelivr", () => {
    expect(OCR, "workerPath manquant : le worker viendrait du CDN").toMatch(/workerPath:\s*["']\/ocr\/worker\.min\.js["']/);
    expect(OCR, "corePath manquant : le coeur WebAssembly viendrait du CDN").toMatch(/corePath:\s*["']\/ocr\/["']/);
    expect(OCR, "langPath manquant : le dictionnaire viendrait d un troisieme domaine").toMatch(/langPath:\s*["']\/ocr["']/);
  });

  it("② le dictionnaire est servi tel quel, donc gzip false", () => {
    // Le defaut de tesseract.js attend « <langue>.traineddata.gz ». Nous servons
    // le fichier non compresse tel qu il vit dans le depot : sans ce drapeau,
    // la requete cherche un .gz qui n existe pas, et l OCR echoue en silence.
    expect(OCR).toMatch(/gzip:\s*false/);
  });

  it("③ aucun domaine tiers dans le CODE (la prose a le droit de les nommer)", () => {
    // Premiere version de ce banc : elle cherchait le domaine dans TOUT le
    // fichier et rougissait sur le commentaire qui explique le defaut. Une
    // garde qui interdit de NOMMER le probleme pousse a effacer l explication :
    // c est le contraire du but. On retire donc les commentaires avant de lire.
    const code = OCR
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");
    expect(code, "un domaine tiers est revenu dans le code").not.toMatch(/jsdelivr|unpkg|projectnaptha/i);
  });

  it("④ le build copie le moteur, sinon les chemins locaux pointent sur du vide", () => {
    // Les trois chemins ci-dessus ne valent que si dist/ocr/ est rempli. C est
    // scripts/ocr-assets.mjs qui le fait, et il doit tourner A CHAQUE build.
    expect(PKG.scripts.build, "le build ne copie plus le moteur OCR").toContain("ocr-assets.mjs");
  });
});
