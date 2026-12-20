// ============================================================
//  gros-1 (08.12.2026) — StammdatenSchirm, read_from["stamm:fix_gros1_1208"].
//  Chaque correctif est une branche `stammSchalterAn(FIX_GROS1)` posée DEVANT le
//  geste d'avant, qui reste mot pour mot (AUS = l'app d'avant). Formes de source :
//  l'écran ne se monte pas sans DOM. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const S = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
const vor = (an, alt) => { const i = S.indexOf(an), j = S.indexOf(alt); expect(i, an).toBeGreaterThan(-1); expect(j, alt).toBeGreaterThan(i); };

describe("gros-1 · Stammdaten", () => {
  it("la clé et ses imports", () => {
    expect(S).toContain('import { FIX_GROS1, kaskadeFehlerText, schichtenMitFunktion } from "../../lib/fixGros1.js";');
    expect(S).toContain('import { geprueftSchreiben } from "../lohn/stammdatenRueckleser.js";');
  });
  it("n°9 : AN = la Sperrregel relue ; AUS = « true » d'avant", () => {
    vor('if(stammSchalterAn(FIX_GROS1))return (await geprueftSchreiben(setStammdaten(sdNeu),(f)=>dokumentRegel(f)===r))!=="verloren";', "setStammdaten(sdNeu);return true;}});");
  });
  it("n°2 : l'échec de la cascade se dit en rouge sous AN, le console.warn d'avant reste", () => {
    expect(S).toContain('console.warn("[verwaltung] Dokumente des entfernten Mitarbeiters:",e&&e.message);if(stammSchalterAn(FIX_GROS1))toast(tt(kaskadeFehlerText(e)),"err");');
  });
  it("n°13 : upd rend faux sur refus ; AN = le compte Urlaub n'avance qu'après la fiche", () => {
    expect(S).toContain('catch(e){toast(tt(schreibFehlerText(e)),"err");return false;}');
    vor('if(stammSchalterAn(FIX_GROS1)){upd(m.id,"urlaubTage",zahlWert(v)).then((ok)=>{if(ok===false)return;urlaubAnspruchAusFiche(', 'upd(m.id,"urlaubTage",zahlWert(v));urlaubAnspruchAusFiche(m.id,zahlWert(v)).catch((e)=>console.warn("[urlaub] Konto",e));}}/>');
  });
  it("n°12 : AN = question nommant code et Schichten, catalogue et journal après relecture", () => {
    const i = S.indexOf('title={tt("Funktion entfernen")} onClick={async()=>{');
    expect(i).toBeGreaterThan(-1);
    const b = S.slice(i, S.indexOf("</button></td></tr>", i));
    expect(b).toContain("schichtenMitFunktion(data&&data.weeks,f.code,funktionsCode)");
    expect(b.indexOf("await frage(")).toBeLessThan(b.indexOf("await geprueftSchreiben("));
    expect(b.indexOf('if(st==="verloren")return;setEigeneFunktionen(nr);')).toBeLessThan(b.indexOf('aktion:"funktion_entfernt"'));
    expect(b).toContain('const nr=arr.filter((_,j)=>j!==i);setStammdaten({...sd,funktionen:nr});setEigeneFunktionen(nr);');   // AUS
  });
  it("n°31 : AN = GeduldigesFeld (sortie), relu, Verlauf ; AUS = l'input d'avant", () => {
    vor('{stammSchalterAn(FIX_GROS1)?<GeduldigesFeld className="inp" type="number" min={VORSCHAU_HORIZONT_MIN}', ':<input className="inp" type="number" min={VORSCHAU_HORIZONT_MIN} max={VORSCHAU_HORIZONT_MAX}');
    expect(S).toContain('aktion:"regeln_geaendert",ref:"vorschauHorizontTage"');
  });
});
