// ROUGE VOULU (A.u-prep2) jusqu'à la pose de PATCHS-APPJSX/P100-12.md par le porteur d'App.jsx.
// P100-12 — Lage → recherche d'une personne → Entrée : l'app écrivait DEUX entrées d'historique
// (`/bestaetigungen`, puis `/bestaetigungen/person-…`) ; il fallait deux « Retour » pour la Lage.
// Le banc EXÉCUTE les vraies lignes d'App.jsx : la fin de `onNavigate` et l'effet d'adresse.
import { describe, it, expect } from "vitest";
import { APP, zeileNr, ausfuehren } from "./_app.js";

// la fin de onNavigate (la ligne « personId »), sans la fermeture JSX `}}/>}`
const navZeile = () => { const z = APP[zeileNr('if(z&&z.personId&&v==="bestaetigungen")')].trim(); expect(z.endsWith("}}/>}")).toBe(true); return z.slice(0, -"}}/>}".length); };
// l'effet d'adresse : la ligne « ersetzen » et celle qui écrit
const effektCode = () => { const i = zeileNr("const ersetzen=!ortGeschrieben.current"); expect(APP[i + 1]).toContain("ortSchreiben(ortPfad,ersetzen);ortGeschrieben.current=true;"); return APP[i] + "\n" + APP[i + 1]; };

function welt() {
  const w = { ortGeschrieben: { current: true }, ortErsetzenNaechst: { current: false }, ortObjektFolgt: { current: null }, schrieb: [], person: null };
  w.navigieren = (view, v, z) => ausfuehren(navZeile(), { z, v, view, setPersonZiel: (p) => { w.person = p; }, ortObjektFolgt: w.ortObjektFolgt });
  w.adresse = (ortPfad) => ausfuehren(effektCode(), { ortPfad, ortGeschrieben: w.ortGeschrieben, ortErsetzenNaechst: w.ortErsetzenNaechst, ortObjektFolgt: w.ortObjektFolgt, ortSchreiben: (pfad, ersetzen) => w.schrieb.push([pfad, !!ersetzen]) });
  return w;
}

describe("u-prep2 · P100-12 — une personne ouverte par la recherche = UNE entrée d'historique", () => {
  it("Lage → recherche → Personalakte : l'écran s'AJOUTE, la personne le REMPLACE (un seul Retour jusqu'à la Lage)", () => {
    const w = welt();
    w.navigieren("lage", "bestaetigungen", { personId: "ma-7" });
    expect(w.person && w.person.id).toBe("ma-7");
    w.adresse("/bestaetigungen");
    w.adresse("/bestaetigungen/person-1a2b3c");
    expect(w.schrieb).toEqual([["/bestaetigungen", false], ["/bestaetigungen/person-1a2b3c", true]]);
  });
  it("la marque ne sert qu'une fois : fermer la personne puis en ouvrir une autre à la main AJOUTE", () => {
    const w = welt();
    w.navigieren("lage", "bestaetigungen", { personId: "ma-7" });
    w.adresse("/bestaetigungen"); w.adresse("/bestaetigungen/person-1a2b3c");
    w.adresse("/bestaetigungen"); w.adresse("/bestaetigungen/person-9z9z");
    expect(w.schrieb.slice(2)).toEqual([["/bestaetigungen", false], ["/bestaetigungen/person-9z9z", false]]);
  });
  it("si la personne ne s'ouvre pas et qu'on part ailleurs, la marque tombe : rien n'est remplacé plus tard", () => {
    const w = welt();
    w.navigieren("lage", "bestaetigungen", { personId: "inconnu" });
    w.adresse("/bestaetigungen"); w.adresse("/plan/kw46-2026"); w.adresse("/bestaetigungen"); w.adresse("/bestaetigungen/person-1a2b3c");
    expect(w.schrieb.map((x) => x[1])).toEqual([false, false, false, false]);
  });
  it("témoin : déjà sur Bestätigungen, la recherche d'une personne AJOUTE son adresse (Retour revient à la liste)", () => {
    const w = welt();
    w.navigieren("bestaetigungen", "bestaetigungen", { personId: "ma-7" });
    w.adresse("/bestaetigungen/person-1a2b3c");
    expect(w.schrieb).toEqual([["/bestaetigungen/person-1a2b3c", false]]);
  });
  it("témoin : Wortlaut 454 — `ortErsetzenNaechst` remplace toujours, une fois", () => {
    const w = welt();
    w.ortErsetzenNaechst.current = true;
    w.adresse("/lage/dossier-x"); w.adresse("/plan/kw46-2026");
    expect(w.schrieb).toEqual([["/lage/dossier-x", true], ["/plan/kw46-2026", false]]);
  });
});
