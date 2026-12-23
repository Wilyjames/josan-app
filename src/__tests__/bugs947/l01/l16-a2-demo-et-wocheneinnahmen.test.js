// ============================================================
//  BUGS-947 · L01 · ANNEXE A.2 DU RAPPORT L16
//  « App.jsx LL1132-1141 » — « Demo laden » ecrasait le plan sans un mot.
//  « App.jsx LL1811 »      — le bandeau Geld d'une semaine ignorait le
//                            registre des factures, et comptait la meme
//                            facture entiere dans chaque semaine (= la
//                            moitie restante du defaut n°53).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { wochenEinnahmen, montagVon, montageDerPeriode, anrsDerZeile, tagVon }
  from "../../../lib/bugs947/wochenGeld.js";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("A.2/LL1132-1141 — la demo demande avant d'ecraser", () => {
  const l = (APP.match(/^.*const useDemo=async\(\)=>.*$/m) || [""])[0];

  it("le geste commence par une question, et par rien d'autre", () => {
    expect(l).not.toBe("");
    // La question precede le premier ecrivain : `demoData()` lui-meme ne
    // part qu'apres. (Avant, la ligne commencait par `const d=demoData();`.)
    const iFrage = l.indexOf("await frage({");
    const iDemo = l.indexOf("demoData()");
    expect(iFrage, "la demo ne demande rien").toBeGreaterThan(-1);
    expect(iFrage, "elle demande apres avoir commence").toBeLessThan(iDemo);
    expect(l).toContain("gefahr:true");
    expect(l).toContain("Dieser Schritt ist unwiderruflich.");
  });

  it("mais elle ne demande rien quand il n'y a rien a perdre", () => {
    expect(l).toContain("if(((data&&data.weeks)||[]).length&&!await frage({");
  });

  it("la regle, jouee sur les trois cas", async () => {
    const trace = [];
    const useDemo = async (data, antwort) => {
      if (((data && data.weeks) || []).length && !await Promise.resolve(antwort)) return "abgebrochen";
      trace.push("geladen"); return "geladen";
    };
    // ① un monde vierge : aucune question, la demo se charge.
    expect(await useDemo({ weeks: [] }, "jamais demande")).toBe("geladen");
    expect(await useDemo(null, "jamais demande")).toBe("geladen");
    // ② un plan existe et l'homme dit non : RIEN n'est ecrit.
    expect(await useDemo({ weeks: [{ tag: "S40" }] }, false)).toBe("abgebrochen");
    // ③ un plan existe et l'homme dit oui : la demo se charge.
    expect(await useDemo({ weeks: [{ tag: "S40" }] }, true)).toBe("geladen");
    expect(trace).toEqual(["geladen", "geladen", "geladen"]);
  });

  it("et le premier ecrivain du geste est bien derriere la question", () => {
    // `persistAll` est celui qui part vers le depot : il ne doit pas pouvoir
    // etre atteint sans la question. Il est sur la ligne suivante, donc
    // apres le `return` du refus.
    const i = APP.indexOf("const useDemo=async()=>{");
    const corps = APP.slice(i, APP.indexOf("seedeDemoBestaetigung(", i));
    expect(corps.indexOf("await persistAll(nd)")).toBeGreaterThan(corps.indexOf("))return;"));
  });
});

describe("A.2/LL1811 — ce qu'une semaine a VRAIMENT encaisse", () => {
  const MO = "2026-10-05";                 // un lundi
  const MO2 = "2026-10-12";                // le lundi suivant

  it("le bandeau appelle la regle, il ne refait plus la somme", () => {
    expect(APP).toContain("const rech=wochenEinnahmen({fin:normFin(fin),rechnreg:regBez,anrs,montag:revDate(week.monday)});");
    expect(APP).not.toContain("(normFin(fin).rechnungen||[]).filter(r=>r.anr&&anrs.has(clean(r.anr))");
  });

  it("LE DEFAUT : le registre importe entre enfin dans le total", () => {
    const rechnreg = { rows: [
      { nr: "26001", anr: "A-1", eingNetto: 2400, status: "bez.", datum: "2026-10-07" }] };
    // Avant, la somme ne lisait que `fin.rechnungen` : zero, et un solde en
    // perte pour une semaine payee.
    const ancien = (fin) => ((fin && fin.rechnungen) || []).reduce((s, r) => s + (+r.betrag || 0), 0);
    expect(ancien({ rechnungen: [] })).toBe(0);
    expect(wochenEinnahmen({ fin: { rechnungen: [] }, rechnreg, anrs: ["A-1"], montag: MO })).toBe(2400);
  });

  it("un storno n'est pas de l'argent", () => {
    const rechnreg = { rows: [
      { nr: "26011", anr: "A-1", eingNetto: 1800, status: "Storniert", datum: "2026-10-07" }] };
    expect(wochenEinnahmen({ fin: null, rechnreg, anrs: ["A-1"], montag: MO })).toBe(0);
  });

  it("et une saisie a la main qui porte un numero VIVANT du registre ne compte pas deux fois", () => {
    const rechnreg = { rows: [
      { nr: "26001", anr: "A-1", eingNetto: 2400, status: "bez.", datum: "2026-10-07" }] };
    const fin = { rechnungen: [{ nr: "26001", anr: "A-1", betrag: 2400, datum: "2026-10-07" }] };
    expect(wochenEinnahmen({ fin, rechnreg, anrs: ["A-1"], montag: MO })).toBe(2400);
    // une saisie SANS jumeau au registre, elle, s'ajoute :
    const fin2 = { rechnungen: [{ nr: "manuell-9", anr: "A-1", betrag: 500, datum: "2026-10-07" }] };
    expect(wochenEinnahmen({ fin: fin2, rechnreg, anrs: ["A-1"], montag: MO })).toBe(2900);
  });

  it("LE DEFAUT n°53 : la meme facture n'est plus comptee entiere dans deux semaines", () => {
    // Une Sammelrechnung du 05.10 au 16.10 couvre DEUX semaines.
    const rechnreg = { rows: [{ nr: "26030", anr: "A-1, A-2", sammel: true,
      von: "2026-10-05", bis: "2026-10-16", eingNetto: 5400, status: "bez." }] };
    const a = wochenEinnahmen({ fin: null, rechnreg, anrs: ["A-1"], montag: MO });
    const b = wochenEinnahmen({ fin: null, rechnreg, anrs: ["A-1"], montag: MO2 });
    expect(a).toBe(2700);
    expect(b).toBe(2700);
    // CE QUI COMPTE : la somme des semaines refait la facture, et pas le double.
    expect(a + b).toBe(5400);
    // L'ancienne regle, jouee : 10 800 pour une facture de 5 400.
    const ancien = 5400 + 5400;
    expect(ancien).not.toBe(5400);
    // et une semaine en dehors de la periode ne recoit rien :
    expect(wochenEinnahmen({ fin: null, rechnreg, anrs: ["A-1"], montag: "2026-11-02" })).toBe(0);
  });

  it("une ligne sans periode ne tombe que dans la semaine de sa prestation", () => {
    const rows = [{ nr: "1", anr: "A-1", eingNetto: 100, status: "bez.",
      leistungsdatum: "2026-10-08", datum: "2026-10-30" }];
    // c'est la date de PRESTATION qui compte, pas celle de la facture :
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows }, anrs: ["A-1"], montag: MO })).toBe(100);
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows }, anrs: ["A-1"], montag: MO2 })).toBe(0);
  });

  it("une A-Nummer etrangere ne tire rien du total", () => {
    const rows = [{ nr: "1", anr: "A-9", eingNetto: 100, status: "bez.", datum: "2026-10-07" }];
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows }, anrs: ["A-1"], montag: MO })).toBe(0);
    // mais une Sammelrechnung dont UNE des A-Nummern vise ce Kasten compte —
    // c'est la limite que le fichier declare, pas un oubli :
    const sammel = [{ nr: "2", anr: "A-9, A-1", eingNetto: 100, status: "bez.", datum: "2026-10-07" }];
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows: sammel }, anrs: ["A-1"], montag: MO })).toBe(100);
    expect(anrsDerZeile({ anr: "A-9, A-1" })).toEqual(["A-9", "A-1"]);
  });

  it("sans A-Nummer visee, le total est zero et non la caisse entiere", () => {
    const rows = [{ nr: "1", anr: "A-1", eingNetto: 100, status: "bez.", datum: "2026-10-07" }];
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows }, anrs: [], montag: MO })).toBe(0);
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows }, anrs: ["A-1"], montag: null })).toBe(0);
  });

  it("LA SEMAINE DE 167 HEURES — mars, et le dimanche du changement d'heure", () => {
    // Semaine du lundi 23.03.2026 : en Europe/Berlin le dimanche 29.03 a
    // 02:00 l'heure d'ete prend une heure. Une borne en 7*86400000 tomberait
    // le 30.03 a 01:00 et avalerait le lundi suivant.
    const dim = [{ nr: "1", anr: "A-1", eingNetto: 70, status: "bez.", datum: "2026-03-29" }];
    const lun = [{ nr: "2", anr: "A-1", eingNetto: 70, status: "bez.", datum: "2026-03-30" }];
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows: dim }, anrs: ["A-1"], montag: "2026-03-23" })).toBe(70);
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows: lun }, anrs: ["A-1"], montag: "2026-03-23" })).toBe(0);
    expect(wochenEinnahmen({ fin: null, rechnreg: { rows: lun }, anrs: ["A-1"], montag: "2026-03-30" })).toBe(70);
  });

  it("un jour nu est un jour LOCAL — sinon la facture change de semaine", () => {
    // `revDate("2026-10-05")` rend MINUIT UTC : a Berlin c'est 01:00 ou 02:00
    // le meme jour (rien ne se voit), a l'ouest de l'UTC c'est la VEILLE. Ce
    // fichier ne s'appuie donc pas sur lui — c'est le defaut n°44, qui vit
    // dans `lib/dates.js` et n'est pas de ce lot.
    const d = tagVon("2026-10-05");
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(9);
    expect(d.getDate(), "le jour nu a glisse d'un jour").toBe(5);
    expect(d.getHours()).toBe(0);
    // la mesure qui prouve la difference, sans dependre du fuseau du banc :
    const parRevDate = new Date("2026-10-05");
    const decalage = parRevDate.getDate() !== 5 || parRevDate.getHours() !== 0;
    if (decalage) expect(d.getTime()).not.toBe(parRevDate.getTime());
    else expect(d.getTime()).toBe(parRevDate.getTime());
    // un horodatage complet, lui, garde son instant (c'est `week.monday`) :
    const iso = new Date(2026, 9, 5, 0, 0, 0).toISOString();
    expect(tagVon(iso).getTime()).toBe(new Date(iso).getTime());
    expect(tagVon(null)).toBe(null);
    expect(tagVon("lundi")).toBe(null);
  });

  it("les deux outils de periode disent la verite sur les lundis", () => {
    expect(montagVon("2026-10-08").getDay()).toBe(1);
    expect(montagVon("2026-10-05").getTime()).toBe(montagVon("2026-10-11").getTime());
    expect(montageDerPeriode("2026-10-05", "2026-10-16")).toHaveLength(2);
    expect(montageDerPeriode("2026-10-05", "2026-10-05")).toHaveLength(1);
    expect(montageDerPeriode("2026-10-16", "2026-10-05")).toEqual([]);
    expect(montageDerPeriode(null, "2026-10-05")).toEqual([]);
    // mars : la periode qui enjambe le changement d'heure compte DEUX
    // semaines, pas trois (ce qu'une division par 7*86400000 ferait).
    expect(montageDerPeriode("2026-03-23", "2026-04-03")).toHaveLength(2);
  });
});
