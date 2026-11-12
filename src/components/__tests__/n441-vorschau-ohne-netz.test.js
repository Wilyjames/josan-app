// ============================================================
//  n°441 — L'APERÇU D'UNE PIÈCE NE DEMANDE RIEN AU RÉSEAU.
//
//  ORDRE DE LE PROPRIÉTAIRE (12.09.2026) : « corrige », sur deux défauts mesurés en
//  production par la recette rz-fixed-im-rahmen. Celui-ci : l'aperçu faisait
//  `fetch(file.data)` sur une data-URL, ce que le navigateur traite comme une
//  requête réseau. Notre `connect-src` (public/_headers) ne permet pas `data:`,
//  d'où « Fetch API cannot load data:application/pdf;… » et un écran bloqué sur
//  « PDF wird geladen … ». Le geste réussissait quand la page venait du cache
//  du Service Worker (pas d'en-tête CSP) et échouait quand elle venait du
//  réseau : le même clic marchait ou non selon d'où venait la page.
//
//  CE BANC GARDE LES TROIS PIÈCES DU RAISONNEMENT :
//   ① le remède est dans le code — la data-URL se décode sur place, en octets ;
//   ② l'ingrédient du défaut vit toujours dans la maison — `connect-src` ne
//     permet toujours pas `data:`, donc remettre un `fetch` ramène le défaut le
//     jour même ;
//   ③ le composant n'appelle plus `fetch` du tout : c'est cela qu'on vérifie,
//     pas une intention écrite en commentaire.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { dataUrlZuBlob } from "../../lib/data-url.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

describe("n°441 · l'aperçu décode, il ne télécharge pas", () => {
  it("① une data-URL base64 rend un Blob du bon type et de la bonne taille", () => {
    // « Hallo » en base64, en application/pdf pour suivre le chemin du PDF.
    const blob = dataUrlZuBlob("data:application/pdf;base64,SGFsbG8=");
    expect(blob).toBeTruthy();
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBe(5);
  });

  it("① bis le nom de fichier glissé dans l'en-tête ne change ni le type ni les octets", () => {
    // C'est la forme que jsPDF produit : `data:application/pdf;filename=…;base64,…`
    const blob = dataUrlZuBlob("data:application/pdf;filename=generated.pdf;base64,SGFsbG8=");
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBe(5);
  });

  it("une data-URL non encodée se lit aussi", () => {
    const blob = dataUrlZuBlob("data:text/plain,Hallo%20Welt");
    expect(blob.type).toBe("text/plain");
    expect(blob.size).toBe(10);
  });

  it("ce qui n'est pas une data-URL, ou est illisible, rend null — jamais un Blob vide", () => {
    expect(dataUrlZuBlob("")).toBeNull();
    expect(dataUrlZuBlob(null)).toBeNull();
    expect(dataUrlZuBlob("https://exemple.test/a.pdf")).toBeNull();
    expect(dataUrlZuBlob("data:application/pdf;base64")).toBeNull();   // pas de virgule
    expect(dataUrlZuBlob("data:application/pdf;base64,@@@@")).toBeNull(); // base64 cassé
  });

  it("③ le composant n'appelle plus `fetch` — le commentaire ne suffirait pas", () => {
    const src = lies("src/components/DateiVorschau.jsx");
    const code = src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code, "un fetch dans ce composant ramène le défaut n°441").not.toMatch(/\bfetch\s*\(/);
    expect(code).toContain("dataUrlZuBlob(file.data)");
  });

  it("② l'ingrédient du défaut vit toujours : connect-src ne permet pas data:", () => {
    const headers = lies("public/_headers");
    const zeile = headers.split("\n").find((l) => l.includes("Content-Security-Policy")) || "";
    expect(zeile, "la politique doit toujours être là").toContain("connect-src");
    const connect = /connect-src ([^;]+);/.exec(zeile);
    expect(connect, "connect-src se lit dans la politique").toBeTruthy();
    // Si un jour `data:` y entrait, ce banc rougirait pour qu'on RELISE le
    // remède — pas parce que ce serait faux, mais parce que la raison d'être du
    // décodage aurait changé.
    expect(connect[1], "tant que data: est interdit, l'aperçu doit décoder lui-même")
      .not.toContain("data:");
  });
});
