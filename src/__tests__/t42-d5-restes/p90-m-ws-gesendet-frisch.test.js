// ============================================================
//  LAUF 4 · P3 P90 (train 42) · m-ws — « L'HEURE D'ENVOI S'ÉCRIT SUR LA VALEUR
//  FRAÎCHE ». CE BANC A ÉTÉ REFAIT LE 14.11 APRÈS MESURE. VOICI POURQUOI.
//
//  CE QUE DISAIT L'AUDIT (mae tour 4, PREUVE-T5.md:45, ORDRES-LOT-18) :
//    « m-ws : gesendet() repart du waState du rendu ; une écriture concurrente
//      serait écrasée. »
//
//  CE QUE LA MESURE A MONTRÉ. Le geste `gesendet` (App.jsx) a DEUX voies :
//    — sous `mae:client` EIN, il appelle `waGesendet` (planSenden.js), qui
//      écrit déjà PAR FONCTION : `setWaState((p) => ({ ...(p||{}), ...e }))`.
//      Le point est donc DÉJÀ TENU là où il compte ;
//    — hors `mae:client` (AUS), il garde `setWaState({...waState,[curKey]:…})`,
//      la forme du 38.
//  Ma première rédaction corrigeait la SECONDE. C'était une faute : AUS doit
//  rendre le comportement d'avant mot pour mot, et le témoin du lot C
//  (lot-c-app-1111/p077-1-wa-gesendet-nur-mit-recht) épingle précisément cette
//  forme-là. Le témoin avait raison ; la ligne a été retirée du dépôt M4.
//
//  CE QUE CE BANC ÉPINGLE DONC MAINTENANT : que le point est tenu sous EIN —
//  par le comportement, pas par la forme — et que la voie AUS n'a pas bougé.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { waGesendet } from "../../modules/einsatzsteuerung/planSenden.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const PS = readFileSync(new URL("../../modules/einsatzsteuerung/planSenden.js", import.meta.url), "utf8");

const SD = { mitarbeiter: [{ id: "ma-1", name: "Marek Wolf", telefon: "+49 170 0000000" }] };
const WEEK = {
  tag: "2026-W47", monday: "2026-11-16",
  blocks: [{ baustelle: "Baustelle A", personen: [{ name: "Marek Wolf", maId: "ma-1" }],
             tage: [{ von: "07:00", bis: "16:00" }, {}, {}, {}, {}, {}, {}] }],
};
const EINS = [{ id: "2026-W47_0_0_0", name: "Marek Wolf", maId: "ma-1", bi: 0, tag: 0, pi: 0,
                baustelle: "Baustelle A", von: "07:00", bis: "16:00" }];

describe("P90 · m-ws — sous EIN, une écriture concurrente n'est pas écrasée", () => {
  it("① LE COMPORTEMENT : une heure posée entre le rendu et l'écriture SURVIT", async () => {
    //  La carte du RENDU ne connaît qu'une cellule. Entre-temps (temps réel,
    //  second onglet), une AUTRE cellule reçoit son heure dans le magasin.
    const auRendu = { "2026-W46_marek wolf": "2026-11-09T08:00:00.000Z" };
    let magasin = { ...auRendu, "2026-W45_ali": "2026-11-02T08:00:00.000Z" };   // ← l'écriture d'à côté
    const ok = await waGesendet({
      week: WEEK, eins: EINS, name: "Marek Wolf", stammdaten: SD,
      waState: auRendu,                                   // la copie périmée
      setWaState: async (v) => { magasin = typeof v === "function" ? v(magasin) : v; return true; },
      setWaOhne: async (fn) => { fn({}); return true; },
    });
    expect(ok).toBe(true);
    expect(magasin["2026-W45_ali"], "l'heure d'à côté n'a pas été effacée")
      .toBe("2026-11-02T08:00:00.000Z");
    expect(magasin["2026-W46_marek wolf"], "ni l'ancienne")
      .toBe("2026-11-09T08:00:00.000Z");
    expect(Object.keys(magasin).some((k) => k.startsWith("2026-W47")), "et la neuve est posée").toBe(true);
  });

  it("② LA FORME : waGesendet écrit par fonction, pas par carte capturée", () => {
    const i = PS.indexOf("export async function waGesendet(");
    const corps = PS.slice(i, PS.indexOf("\n}", i));
    expect(corps).toMatch(/setWaState\(\(p\) => \(\{ \.\.\.\(p \|\| \{\}\), \.\.\.e \}\)\)/);
    expect(corps, "jamais la copie du rendu").not.toMatch(/setWaState\(\{\s*\.\.\.waState/);
  });

  it("③ `setWaState` résout la fonction sur la valeur fraîche (BUGS-947 L01)", () => {
    const i = APP.indexOf("const setWaState=(v)=>{");
    expect(i, "l'enveloppeur existe").toBeGreaterThan(-1);
    expect(APP.slice(i, i + 260), "une fonction part vers frischRejouer, qui la résout")
      .toMatch(/typeof v==="function"[^;]*frischRejouer\("state:wa"/);
  });

  it("④ LA VOIE AUS N'A PAS BOUGÉ : la forme du 38, mot pour mot", () => {
    const i = APP.indexOf("const gesendet=()=>{");
    const ligne = APP.slice(i, APP.indexOf("\n", i));
    expect(ligne, "sous mae:client, c'est waGesendet").toMatch(/if\(mae\)\{waGesendet\(/);
    expect(ligne, "hors mae:client, la carte du 38 — et le témoin du lot C la lit")
      // M13, 04.12 : M9 B6bis-2 (30.11) — sous AUS, l'envoi individuel écrit AUSSI « <tag>#<maId> » avec la MÊME date
      // (waMaIdEinzeln) ; forme exacte figée, comme plan-als-bild (0664011bf9). La copie du rendu reste celle du 38.
      .toContain("{const t=new Date().toISOString();return setWaState({...waState,[curKey]:t,...waMaIdEinzeln(week,eins,cur,data.stammdaten,curKey,t)});}");
  });
});
