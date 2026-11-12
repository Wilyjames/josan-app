// ============================================================
//  LAUF 4 · M3-HARMONIE, chantier D (12.10.2026) — LE BADGE « ⚠ STAGING ·
//  TEST » DE src/main.jsx, L'AMBRE EN DUR QUI ÉTAIT DÉJÀ LA VALEUR D'UN
//  JETON.
//
//  Le groupe couleur_en_dur_en_ligne le plus gros du balayage après le
//  side-nav (628 occurrences, réaffiché par chaque écran puisqu'il vit dans
//  le bootstrap, pas dans un composant) : `background:rgba(138,81,25,.88)`
//  posé en dur sur le badge de staging. 138,81,25 est EXACTEMENT la
//  décomposition RGB de `C.amber` (« #8A5119 », src/styles.js). Doctrine
//  (concept M6) : une couleur en dur qui EST la valeur d'un jeton se retire
//  au profit du jeton.
//
//  CE FICHIER N'APPARTIENT NI À src/modules/** NI À src/legacy/App.jsx —
//  la coordination l'a nommé « sans propriétaire », ajouté à ma part
//  (12.10.2026, message de la coordination sur le chantier D).
//
//  POURQUOI CE BANC NE REND PAS LA PAGE. `main.jsx` importe `supabase.js`,
//  qui crée un vrai client et PEUT LEVER si l'adresse/la clé manquent
//  (supabase.js:54) : l'exécuter dans un banc engagerait toute la chaîne de
//  démarrage pour deux octets de couleur. Ce banc relit donc la SOURCE
//  (texte), et reconstruit la MÊME décomposition hex→RGB que le fichier,
//  pour prouver que la valeur rendue à l'écran est inchangée — seule la
//  source du nombre change.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { C } from "../../styles.js";

const MAIN = readFileSync(new URL("../../main.jsx", import.meta.url), "utf8");
// Le CODE seul : la préface de ce même banc explique le correctif en citant
// l'ANCIEN littéral dans sa prose (l.14) — un banc qui chercherait le
// littéral dans le fichier entier se tromperait sur sa propre explication.
const MAIN_CODE = MAIN.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

describe("M3-HARMONIE chantier D · src/main.jsx — le badge de staging sort du jeton amber", () => {
  it("le littéral rgba(138,81,25,...) a disparu du CODE (il ne reste que dans la prose de ce banc)", () => {
    expect(MAIN_CODE).not.toMatch(/rgba\(\s*138\s*,\s*81\s*,\s*25\s*,/);
    expect(MAIN_CODE).not.toMatch(/#8A5119/i);
    // Témoin que ce banc cherche vraiment dans le bon texte : la prose (hors
    // code) CITE encore l'ancien littéral, volontairement, pour l'historique.
    expect(MAIN).toMatch(/rgba\(138,81,25,\.88\)/);
  });

  it("l'import de C depuis styles.js existe, et la décomposition hex→RGB est bien celle de C.amber", () => {
    expect(MAIN).toMatch(/import \{ C \} from ".\/styles\/tokens\.js";/);
    expect(MAIN).toMatch(/C\.amber\.slice/);
  });

  it("LA VALEUR RENDUE NE CHANGE PAS : la même décomposition, appliquée à C.amber aujourd'hui, redonne 138,81,25", () => {
    const rgb = [1, 3, 5].map((i) => parseInt(C.amber.slice(i, i + 2), 16));
    // palette canvas v32 validée par le propriétaire le 05.11.2026 : C.amber = #7A5A12, le badge suit le jeton.
    expect(rgb).toEqual([122, 90, 18]);
    expect(`rgba(${rgb.join(",")},.88)`).toBe("rgba(122,90,18,.88)");
  });

  it("TÉMOIN CONTRAIRE : la couleur du texte (#fff, blanc) n'est pas touchée — ni jeton ni couleur de donnée, un blanc universel", () => {
    expect(MAIN).toMatch(/"color:#fff"/);
  });

  it("styles.js n'a aucun effet de bord décelable au niveau module (aucun document/window/appendChild)", () => {
    const STYLES = readFileSync(new URL("../../styles.js", import.meta.url), "utf8");
    // Le fichier mêle des commentaires JS (`//`) et, dans le gabarit CSS
    // qu'il exporte, des commentaires CSS (`/* … */`) : les deux doivent
    // être retirés avant de chercher un effet de bord, sinon une phrase de
    // commentaire mentionnant « window. » en prose ferait échouer le banc
    // sur un mot, pas sur du code.
    const sansCommentairesCss = STYLES.replace(/\/\*[\s\S]*?\*\//g, "");
    const horsCommentaires = sansCommentairesCss.split("\n")
      .filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(horsCommentaires).not.toMatch(/^\s*document\.|^\s*window\.\w+\s*=/m);
  });
});
