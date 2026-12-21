// ============================================================
//  n°299 — LE TEXTE DE L'ÉTIQUETTE AVAIT TROIS PRODUCTEURS.
//
//  « M-XXXXXX-002 » est le seul texte que l'homme LIT sur l'objet, et
//  celui qu'il RETAPE quand le scan échoue. Il s'écrivait à la main,
//  à l'identique, dans trois écrans :
//
//    · `MaterialVerfolgung.jsx`  l. 266 — ce qu'on IMPRIME sur la planche ;
//    · `MaterialAktionSheet.jsx` l.  77 — ce qu'on RÉAFFICHE après lecture ;
//    · `MaterialMaBereich.jsx`   l. 366 — ce que le SALARIÉ voit sur sa
//      fiche. Celui-là, la ligne de file ne l'avait pas vu : il sort du
//      balayage de famille (`padStart(3` + `matArtikelCode`), pas de la
//      lecture des deux fichiers nommés.
//
//  Les trois disaient la même chose le 20.08 — la planche rendait
//  `M-DAFD86-002`, la fiche rouvrait `📦M-DAFD86-002`. Ce n'était donc PAS
//  un défaut : c'était la FORME dont le n°287 est né (« l'étiquette et le
//  lecteur ne parlaient pas la même langue »). Trois copies d'une même
//  règle peuvent re-diverger sans qu'un seul banc l'aperçoive, parce
//  qu'aucun banc ne les compare L'UNE À L'AUTRE. Invariant SINGLE_SOURCE.
//
//  DEUX ÉTAGES.
//
//  UNIT  — `matEinheitCode` par la PORTE PUBLIQUE du module (`index.js`),
//          là même où les écrans la prennent.
//  KETTE — les vrais modules voisins, dans les DEUX sens :
//          · `lib/qr.js#matDeepLink` (autre module) → `scanArtikel` : la
//            charge du QR désigne l'article ET l'unité ;
//          · `matEinheitCode` → `scanArtikel` : le texte imprimé se relit ;
//          · et les DEUX encodages de la MÊME étiquette rendent le MÊME
//            couple — c'est le n°287 rejoué contre l'autorité unique.
//  GARDE — l'égalité des SURFACES, qui est l'objet même de la ligne :
//          plus une seule main ne réécrit la règle dans `src/`.
//
//  VALEUR ATTENDUE — elle ne vient pas du code mesuré : `M-DAFD86-002` est
//  la chaîne PHOTOGRAPHIÉE à l'écran le 20.08 en fermant le n°287.
//
//  HORS DE CE BANC, ET CONSIGNÉ : `lib/globalSuche.js` ne met que
//  `matArtikelCode(a)` dans sa botte de foin — le code d'unité imprimé n'y
//  entre pas. Mesuré à l'écran ce tick, porté à la RETEST-QUEUE ; un banc
//  qui l'affirmerait ici bénirait le défaut au lieu de le nommer.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
// La porte publique du module — pas le fichier interne.
import { matEinheitCode, matArtikelCode } from "../index.js";
import { scanArtikel, qrEinheiten } from "../logic.js";
import { matDeepLink } from "../../../lib/qr.js";

// L'article de la mesure du 20.08 : son id se termine par « dafd86 », donc
// son code court est « M-DAFD86 » — celui que l'écran a rendu.
const ART = { id: "mat-1755600000-dafd86", name: "P-Kegel", kategorie: "signalmittel", gruppe: "Signalisierung", qrAnzahl: 3, bestand: 3 };
const AUTRE = { id: "mat-1755600001-zzzz01", name: "P-Box", kategorie: "sonstiges", bestand: 5 };
const INVENTAR = [ART, AUTRE];

describe("n°299 · UNIT — une seule règle pour le texte de l'étiquette", () => {
  it("① sans numéro d'unité : le code d'article, rien de plus", () => {
    expect(matEinheitCode(ART, null)).toBe("M-DAFD86");
    expect(matEinheitCode(ART, undefined)).toBe("M-DAFD86");
    expect(matEinheitCode(ART, null)).toBe(matArtikelCode(ART));
  });

  it("② avec numéro : la chaîne mesurée à l'écran le 20.08", () => {
    expect(matEinheitCode(ART, 2)).toBe("M-DAFD86-002");
  });

  it("③ trois chiffres — rembourré en dessous, jamais tronqué au-dessus", () => {
    expect(matEinheitCode(ART, 7)).toBe("M-DAFD86-007");
    expect(matEinheitCode(ART, 42)).toBe("M-DAFD86-042");
    expect(matEinheitCode(ART, 100)).toBe("M-DAFD86-100");
    expect(matEinheitCode(ART, 1000)).toBe("M-DAFD86-1000");
  });

  it("④ zéro n'est pas une unité : aucun article ne porte « -000 »", () => {
    expect(matEinheitCode(ART, 0)).toBe("M-DAFD86");
    expect(matEinheitCode(ART, "")).toBe("M-DAFD86");
  });
});

describe("n°299 · KETTE — imprimeuse ↔ lecteur, sur les vrais voisins", () => {
  it("⑤ chaque texte imprimé se relit sur le BON article et la BONNE unité", () => {
    const nrs = qrEinheiten(ART, {});
    expect(nrs).toEqual([1, 2, 3]);                       // l'amont donne bien 3 unités
    for (const nr of nrs) {
      const hit = scanArtikel(matEinheitCode(ART, nr), INVENTAR);
      expect(hit).toBeTruthy();
      expect(hit.artikelId).toBe(ART.id);
      expect(hit.einheitNr).toBe(nr);
      expect(hit.mehrdeutig).toEqual([]);
    }
  });

  it("⑥ `lib/qr.js#matDeepLink` — l'autre encodage désigne le même couple", () => {
    for (const nr of qrEinheiten(ART, {})) {
      const hit = scanArtikel(matDeepLink(ART.id, "https://josan-cockpit.de", nr), INVENTAR);
      expect(hit.artikelId).toBe(ART.id);
      expect(hit.einheitNr).toBe(nr);
    }
  });

  it("⑦ les DEUX faces d'une même étiquette rendent le MÊME couple", () => {
    for (const nr of qrEinheiten(ART, {})) {
      const parLeTexte = scanArtikel(matEinheitCode(ART, nr), INVENTAR);
      const parLeQr = scanArtikel(matDeepLink(ART.id, "https://josan-cockpit.de", nr), INVENTAR);
      expect(parLeTexte.artikelId).toBe(parLeQr.artikelId);
      expect(parLeTexte.einheitNr).toBe(parLeQr.einheitNr);
    }
  });

  it("⑧ le lecteur reste PLUS tolérant que l'imprimeuse — sinon une saisie juste est refusée", () => {
    // L'homme retape « M-DAFD86-7 » sans les zéros : l'imprimeuse n'écrit
    // jamais cette forme, le lecteur doit quand même l'accepter.
    const hit = scanArtikel("M-DAFD86-7", INVENTAR);
    expect(hit.artikelId).toBe(ART.id);
    expect(hit.einheitNr).toBe(7);
    // ... et la casse basse aussi, c'est ce qui est tapé au clavier.
    expect(scanArtikel("m-dafd86-002", INVENTAR).einheitNr).toBe(2);
  });

  it("⑨ un article SANS QR par unité : une étiquette, sans suffixe, qui se relit", () => {
    expect(qrEinheiten(AUTRE, {})).toEqual([null]);
    const code = matEinheitCode(AUTRE, null);
    expect(code).toBe("M-ZZZZ01");
    expect(scanArtikel(code, INVENTAR).artikelId).toBe(AUTRE.id);
  });
});

describe("n°299 · GARDE — plus aucune main ne réécrit la règle", () => {
  function quellen(dir = "src", out = []) {
    for (const nom of readdirSync(dir)) {
      const p = join(dir, nom);
      if (statSync(p).isDirectory()) { if (nom !== "__tests__") quellen(p, out); }
      else if ((nom.endsWith(".js") || nom.endsWith(".jsx")) && !nom.endsWith(".test.js"))
        out.push(p.replace(/\\/g, "/"));
    }
    return out;
  }

  it("⑩ les TROIS écrans lisent l'autorité, aucun ne la recopie", () => {
    for (const f of [
      "src/modules/material/components/MaterialVerfolgung.jsx",
      "src/modules/material/components/MaterialAktionSheet.jsx",
      "src/modules/material/components/MaterialMaBereich.jsx",
    ]) {
      const src = readFileSync(f, "utf8");
      expect(src, `${f} n'appelle pas l'autorité`).toMatch(/matEinheitCode\s*\(/);
    }
  });

  it("⑪ nulle part dans `src/` un code d'unité ne se fabrique à la main", () => {
    const coupables = [];
    for (const f of quellen()) {
      if (f.endsWith("modules/material/logic.js")) continue;   // l'autorité elle-même
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/padStart\(\s*3/g)) {
        // Seule est en cause la règle DU MATÉRIEL : `projekte/logic.js` a son
        // propre « N-007 » de Nachtrag, qui est sa propre autorité.
        const autour = src.slice(Math.max(0, m.index - 200), m.index + 60);
        if (!/matArtikelCode/.test(autour)) continue;
        coupables.push(`${f}:${src.slice(0, m.index).split("\n").length}`);
      }
    }
    expect(coupables, `copies de la règle : ${coupables.join(" · ")}`).toEqual([]);
  });

  it("⑫ l'autorité sort par la porte publique — un 4ᵉ écran ne peut l'atteindre que par là", () => {
    const index = readFileSync("src/modules/material/index.js", "utf8");
    expect(index).toMatch(/\bmatEinheitCode\b/);
  });
});
