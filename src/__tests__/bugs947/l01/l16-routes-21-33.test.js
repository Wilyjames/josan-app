// ============================================================
//  BUGS-947 · L01 · DEFAUTS ROUTES PAR L16 — n°21 et n°33.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("n°21 — changer de semaine pendant un calcul de km", () => {
  const i = APP.indexOf("const calc=async(force,schon)=>{");
  const corps = APP.slice(i, APP.indexOf("const effKm=(k)=>{", i));

  it("chaque calcul porte le numero de la generation ou il est ne", () => {
    expect(i).toBeGreaterThan(0);
    expect(corps).toContain("const calc=async(force,schon)=>{const lauf=kmLauf.current;");
    expect(APP).toContain("const busy=useRef(false);const kmLauf=useRef(0);");
  });

  it("il n'ECRIT plus rien si la generation a change sous lui", () => {
    expect(corps).toContain("if(lauf!==kmLauf.current)return;setAkm(a=>({...a,[k]:km}));");
    expect(corps).toContain("if(lauf!==kmLauf.current)return;setFail(f);setRun(false);busy.current=false;");
  });

  it("et le changement de semaine ouvre une generation ET libere le verrou", () => {
    // LE VRAI NŒUD, et c'est pourquoi `busy` ne suffisait pas : `busy`
    // EMPECHAIT le calcul de la semaine neuve de demarrer tant que celui de
    // l'ancienne courait. On avait donc le choix entre une ecriture dans la
    // mauvaise semaine et aucune ecriture du tout.
    const e = APP.slice(APP.indexOf("useEffect(()=>{kmLauf.current++;"));
    expect(e.slice(0, 160)).toContain("kmLauf.current++;busy.current=false;");
    expect(e.slice(0, 260)).toContain("},[week.tag]);");
  });

  it("la regle, jouee : le calcul d'avant n'ecrit pas chez la semaine d'apres", () => {
    const kmLauf = { current: 0 };
    const ecrit = [];
    const calc = (nom) => {
      const lauf = kmLauf.current;
      return {
        schreiben: (v) => { if (lauf !== kmLauf.current) return "abandonne"; ecrit.push(nom + ":" + v); return "ok"; },
      };
    };
    const alt = calc("S40");
    expect(alt.schreiben(10)).toBe("ok");
    kmLauf.current += 1;                       // la semaine change
    const neu = calc("S41");
    expect(alt.schreiben(20), "l'ancien calcul a ecrit chez la semaine neuve").toBe("abandonne");
    expect(neu.schreiben(30)).toBe("ok");
    expect(ecrit).toEqual(["S40:10", "S41:30"]);
  });
});

describe("n°33 — le rapport hebdomadaire ne compare plus des chiffres mensuels", () => {
  it("l'indice du radar qui compare deux MOIS ne nait qu'en mode mois", () => {
    expect(APP).toContain("if(i>0&&mode!==\"woche\"){   // n°6"); expect(APP).toContain("const m0=SV&&SV.marge!=null?"); expect(APP).toContain("anker:vorMonatSchluessel(selM)+\"-15\""); // 27.10.2026 liste des modules n°6 : les deux marges viennent de la Statistik (useFirmenErgebnisse), le mois précédent reste le mois civil précédent
  });

  it("et le radar se recalcule quand on change de mode", () => {
    expect(APP).toContain("return out;},[proMonat,selM,G,KM,ausGedeckt,mode,SE,SV]);");   // n°6 : SE/SV (Statistik) en dépendances
  });

  it("le reste du rapport lisait DEJA la periode, et les deux comparaisons mensuelles etaient gardees", () => {
    // Ce qui restait, et que L16 a vu : le radar entrait dans le rapport
    // SANS garde de mode (`if(radar.length)t+=…HINWEISE…`), et son premier
    // indice parle de « Vormonat ». Un rapport de SEMAINE portait donc une
    // phrase sur le mois precedent. Le reste etait sain :
    const i = APP.indexOf("let t=mode===\"woche\"?`JOSAN-BAHNBETRIEB · WOCHENBERICHT");
    expect(i).toBeGreaterThan(0);
    const corps = APP.slice(i, APP.indexOf("return t;},[proMonat,selM,sum", i));
    expect(corps).toContain("if(prev&&mode!==\"woche\")");
    expect(corps).toContain("if(vorjahr&&mode!==\"woche\")");
    expect(corps).toContain("if(radar.length)t+=");
    // et le titre dependait bien du mode :
    expect(corps).toContain("mode===\"woche\"?`JOSAN-BAHNBETRIEB · WOCHENBERICHT");
  });

  it("le mot « Vormonat » ne peut plus sortir en mode semaine", () => {
    const i = APP.indexOf("const radar=useMemo(()=>{const out=[];");
    const corps = APP.slice(i, APP.indexOf("return out;},[proMonat,selM,G,KM,ausGedeckt,mode]);", i));
    const iVormonat = corps.indexOf("unter Vormonat");
    const iGarde = corps.indexOf("mode!==\"woche\"");
    expect(iVormonat).toBeGreaterThan(-1);
    expect(iGarde).toBeGreaterThan(-1);
    expect(iGarde, "la garde de mode ne precede plus la phrase du Vormonat")
      .toBeLessThan(iVormonat);
  });
});
