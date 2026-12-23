// ============================================================
//  08.11.2026 · MA-DESIGN (jeton A 07:44Z, App.jsx L19917) — « MA-13 · Profil · Sakra » en bas du panneau du bureau
//  (dk-*.png) : l'hôte passe rolle = « Sakra » quand le MA est Sakra (istSakra), rien sinon.
//  Mutant tué : l'hôte sans rolle (①), ou MaNav qui ignore rolle (②).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import MaNav from "../MaNav.jsx";
import { mitN457Delta } from "../../../__tests__/_n457-quelle-delta.js";   // n°457 : la nav lit istSakraRolle (clé AUS = istSakra) — delta nommé, strict

describe("MaNav · rolle du panneau", () => {
  it("① l'hôte passe rolle (Sakra ou rien), sur la seule ligne <MaNav>", () => {
    const app = mitN457Delta(readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8"));
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toContain('<MaNav tab={tab} setTab={(t)=>{setAntrOeffne(null);setTab(t);}} name={name} rolle={istSakra(data,name)?tt("Sakra"):""} pastille={MaHeuteTor.palettePastille(maPastille)}/>');
  });
  it("② le panneau dit « Profil · Sakra », et « Profil » seul sans rolle", () => {
    const mit = renderToStaticMarkup(<MaNav tab="heute" name="MA-13" rolle="Sakra" breit />);
    expect(mit).toContain("Profil · Sakra");
    const ohne = renderToStaticMarkup(<MaNav tab="heute" name="MA-13" breit />);
    expect(ohne).toContain("Profil");
    expect(ohne).not.toContain("Sakra");
  });
});
