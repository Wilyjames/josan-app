// ma-v22-k4 k4-2 : le segment « Für dich » de Team MA (MaChat), jeton A dd18 : deux lignes de
// App.jsx modifiées SUR PLACE (L21424 et L21433), aucune ligne ajoutée (22520), aucun import.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8").replace(/\n$/, "").split("\n");
const CHAT = readFileSync(new URL("../modules/chat/components/MaChatSchichten.jsx", import.meta.url), "utf8");

describe("MA-App v22 · Team MA : segment Für dich", () => {
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : banc de garde retiré — « App.jsx garde ses 22520 lignes ».
  it("le 3e bouton du sélecteur de segments", () => {
    const l = APP.filter((x) => x.includes('onClick={()=>setSeg("fd")}>{tt("Für dich")}</button>'));
    expect(l.length).toBe(1);
    expect(l[0]).toContain('<button className={seg==="dispo"?"on":""} onClick={()=>setSeg("dispo")}>');
  });
  it("le ternaire à trois branches passe par MaChatSchichten (déjà chargé), sans import de plus", () => {
    const l = APP.filter((x) => x.includes('):seg==="fd"?(<MaChatSchichten fuerDich '));
    expect(l.length).toBe(1);
    expect(l[0]).toContain("einreichen={einreichen}/>):(<>");
    expect(APP.filter((x) => /^import .*MaFuerDich/.test(x)).length).toBe(0);
  });
  it("MaChatSchichten : le wrapper rend MaFuerDich pour fuerDich, sinon l'écran des Schichten", () => {
    expect(CHAT).toContain('import MaFuerDich from "../../anforderungen/components/MaFuerDich.jsx";');
    expect(CHAT).toMatch(/export default function MaChatSchichten\(props\) \{\s*(if \(props\.gesendet\)[^\n]*\n\s*)?if \(props\.fuerDich\)/);
    expect(CHAT).toContain("einreichen({ tab: z })");
    expect(CHAT).toContain("<MaChatSchichtenInhalt {...props} />");
  });
});
