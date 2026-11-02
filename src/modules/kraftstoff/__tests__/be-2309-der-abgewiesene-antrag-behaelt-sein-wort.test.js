// ============================================================
//  23.09.2026 (bloc BE, tour 3) — LE REFUS DU MAGASIN RESTE ECRIT A L ETAPE ⑤.
//
//  Mesure a l ecran (mitarbeiter-kraftstoff-anfrage) : « ⛽ Anfrage senden »
//  clique, le stepper reste a l etape ⑤, aucun mot. Lu dans le code : le
//  `catch` de `senden` ne faisait qu un toast, qui s eteint en quelques
//  secondes ; `.errbox` ne portait que les controles LOCAUX. Un Mitarbeiter
//  qui detourne les yeux ne sait plus pourquoi rien n est parti. Famille
//  « un refus exige son motif » : le motif reste ecrit dans la ligne
//  d erreur, comme pour les controles locaux, ET le toast garde sa voix.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HIER = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(HIER, "..", "components", "KraftstoffAnfrage.jsx"), "utf8");

describe("KraftstoffAnfrage#senden — le refus du magasin ne vit pas que dans un toast", () => {
  it("le catch de senden ecrit le motif dans `fehler` (la ligne .errbox), en plus du toast", () => {
    const senden = SRC.slice(SRC.indexOf("const senden = async () => {"));
    // La fonction se ferme sur « \n  }; » (deux espaces) ; un `setBusy(false)`
    // vit AVANT le catch (branche de l adresse), on ne coupe donc pas dessus.
    const bloc = senden.slice(0, senden.indexOf("\n  };") + 5);
    expect(bloc, "le catch existe").toMatch(/catch \(err\) \{/);
    expect(bloc, "le toast garde sa voix, traduit").toMatch(/toast && toast\(tt\(err\.message\), "err"\)/);
    expect(bloc, "et le motif reste ecrit : setFehler dans le meme catch").toMatch(/catch \(err\) \{[^}]*setFehler\(/);
  });
  it("la ligne d erreur est rendue hors des etapes : `fehler` s affiche aussi a l etape ⑤", () => {
    expect(SRC).toMatch(/\{fehler && <div className="errbox">\{tt\(fehler\)\}<\/div>\}/);
  });
});
