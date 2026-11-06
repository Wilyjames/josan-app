// ============================================================
//  BUGS-947 · L01 · S029-1 — le bouton confirmait un releve d heures qui n avait pas d heures
//
//  La liste ne filtre que sur `st==='offen'`. Le bouton de confirmation ne
//  regardait ni `r.von` ni `r.bis` : la boite s'ouvrait en annoncant
//  « undefined–undefined », et la ligne passait tout de meme a `st:'ok'` —
//  c'est-a-dire ENTRAIT DANS LE LOHN du mois.
//  S029-2, meme geste : l'ecriture repartait du `ist` du rendu, et aucune
//  serrure de mois clos ne la precedait.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S029-1 · le bouton confirmait un releve d heures qui n avait pas d heures", () => {
  it("le bouton est desarme quand il n y a pas d heures", () => {
    // 16.10.2026 — CE CAS EPINGLAIT LA BALISE ENTIERE, ordre des attributs
    // compris, et c'est MOI qui l'ai fait deriver : le banc
    // `audit-knopf-ohne-grund` m'a pris en flagrant delit de REFUS MUET sur ce
    // bouton-la, et le `title=` que j'ai pose entre `disabled` et `onClick` a
    // casse ma propre ancre. Le fait n'a pas bouge, il a GRANDI. On le derive
    // sur la balise, sans dependre de l'ordre des attributs.
    const i = APP.indexOf("disabled={!(r.von&&r.bis)}");
    expect(i, "le bouton n'est plus desarme sans heures").toBeGreaterThan(-1);
    const balise = APP.slice(APP.lastIndexOf("<button", i), APP.indexOf(">", i) + 1);
    expect(balise.startsWith("<button"), "l'attribut n'est plus sur un <button>").toBe(true);
    expect(balise).toContain('className="linkbtn"');
    expect(balise).toContain("disabled={!(r.von&&r.bis)}");
  });

  it("et il DIT pourquoi il refuse — un refus muet vaut une panne", () => {
    // Le commentaire de la maison pose trois lignes au-dessus promet « le refus
    // part avec sa raison ». Je l'avais cassee en posant le `disabled` seul.
    const i = APP.indexOf("disabled={!(r.von&&r.bis)}");
    const balise = APP.slice(APP.lastIndexOf("<button", i), APP.indexOf(">", i) + 1);
    const motif = balise.match(/title=\{([^}]*)\}/);
    expect(motif, "le bouton refuse sans motif").not.toBeNull();
    expect(motif[1], "le motif ne depend plus de la condition du refus")
      .toContain("!(r.von&&r.bis)");
    expect(motif[1], "le motif n'est pas une phrase").toMatch(/tt\("[^"]{10,}"\)/);
  });

  it("la garde est DOUBLE : desarmer un bouton n est pas une serrure", () => {
    // 16.10.2026 — la fenetre de 200 caracteres tenait encore, mais elle tenait
    // par chance : le `title=` l'a fait fremir. On borne par la LIGNE et on
    // mesure l'ORDRE, qui est le fait : le bouton est desarme, ET le geste
    // refuse quand meme s'il part (clavier, souris relachee ailleurs, re-rendu).
    const i=APP.indexOf('disabled={!(r.von&&r.bis)}');
    expect(i).toBeGreaterThan(-1);
    const l=APP.slice(APP.lastIndexOf("\n",i)+1,APP.indexOf("\n",i));
    const iGarde=l.indexOf("if(!(r.von&&r.bis))return;");
    expect(iGarde,"le geste ne rejuge plus la condition qui desarme le bouton")
      .toBeGreaterThan(l.indexOf("disabled={!(r.von&&r.bis)}"));
  });

  it("le mois clos est demande avant d ecrire dans le Lohn", () => {
    const i=APP.indexOf('disabled={!(r.von&&r.bis)}');
    const l=APP.slice(i,APP.indexOf("\n",i));
    // 04.11.2026 · AUD-D07-G2-001 : `e.date` n'existe pas sur allEinsaetze — la
    // garde ne se déclenchait JAMAIS. Le mois se lit sur la date construite.
    expect(l).toContain("const dB=e?dayDate(e.monday,e.tag):null;const mkB=dB?monthKey(dB):null;");
    expect(l).toContain("if(mkB&&await abschlussRepository.istGeschlossen(mkB)){await frage(");   // 27.10.2026 : le refus dit pourquoi (ist-eine-regel-drei-schirme), il est toujours demandé AVANT l'écriture
  });

  it("les deux ecritures partent de la valeur FRAICHE (S029-2)", () => {
    expect(APP).not.toContain("            setIst({...ist,[id]:{...r,st:\"ok\"}});");
    expect(APP).toContain("            setIst(p=>({...(p||{}),[id]:{...r,st:\"ok\"}}));");
    expect(APP).not.toContain("            setIst({...ist,[id]:{...r,st:\"abgelehnt\",motiv:String(a.text||\"\")}});");
    expect(APP).toContain("            setIst(p=>({...(p||{}),[id]:{...r,st:\"abgelehnt\",motiv:String(a.text||\"\")}}));");
  });

  it("setIst sait resoudre une forme fonctionnelle (sinon le miroir l ecrirait)", () => {
    //  ist-maid (06.11.2026, jeton App.jsx:2050) : la forme fonctionnelle passe TOUJOURS par frischerWert
    //  (résolue sur la valeur fraîche), enveloppée par istKarteMitMaId qui pose le maId de la cellule.
    expect(APP).toContain('const setIst=(v,opt)=>{const alt=frisch.current.ist||ist;const n=frischerWert(frisch,"ist",typeof v==="function"?(x)=>istKarteMitMaId(v(x),x,zbWochen()):istKarteMitMaId(v,alt,zbWochen()));');
    expect(APP).toContain('return spiegelSchreiben("state:ist",n);};');
  });
});
