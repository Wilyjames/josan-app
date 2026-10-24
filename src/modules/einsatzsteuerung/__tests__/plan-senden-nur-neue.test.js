// ============================================================
//  24.10.2026 · ORDRE DE WILFRID — « si un mitarbeiter a déjà reçu le
//  planning, ça ne doit plus envoyer à ce mitarbeiter-là. Ça ne doit
//  envoyer qu'à ceux qui n'ont pas reçu. Et le chiffre entre parenthèses
//  doit dire cela. »
//
//  Ce banc mesure LA RÈGLE, pas l'écran : `planSendenLage` (le chiffre) et
//  le filtre `nurNeue` de `planAnAlleSenden` (l'envoi). « A reçu » se lit
//  dans `state:wa` par `wKey` — l'autorité de l'horloge des Bestätigungen,
//  celle que l'envoi in-app ET le lien wa.me posent tous deux (07.10).
//  La boîte de confirmation NOMME les destinataires : c'est par elle qu'on
//  observe QUI partirait, sans rien envoyer (elle répond non).
// ============================================================
import { describe, it, expect } from "vitest";
import { planSendenLage, planAnAlleSenden, schichtFreigegeben, weltFuerMa } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";

const WEEK = { tag: "26.10-01.11.26", monday: "2026-10-26", blocks: [] };
const EINS = [
  { name: "Anna Muster", block: 0, tag: 0 },
  { name: "Bernd Beispiel", block: 0, tag: 1 },
  { name: "Anna  Muster", block: 1, tag: 2 },     //  même femme, graphie divergente
  { name: "Ohne Fiche", block: 1, tag: 3 },        //  aucun dossier : pas de Mitteilung
];
const STAMM = { mitarbeiter: [
  { id: "ma-anna", name: "Anna Muster" },
  { id: "ma-bernd", name: "Bernd Beispiel" },
] };

describe("la Lage : le chiffre dit qui n'a pas encore reçu", () => {
  it("dédoublonne, écarte les sans-fiche, et lit « a reçu » dans state:wa", () => {
    const leer = planSendenLage({ week: WEEK, waState: {}, stammdaten: STAMM, eins: EINS });
    expect(leer.alle).toEqual(["Anna Muster", "Bernd Beispiel", "Ohne Fiche"]);
    expect(leer.mitFiche).toEqual(["Anna Muster", "Bernd Beispiel"]);
    expect(leer.offen).toEqual(["Anna Muster", "Bernd Beispiel"]);

    const anna = { [wKey(WEEK.tag, "Anna Muster")]: "2026-10-24T12:00:00.000Z" };
    expect(planSendenLage({ week: WEEK, waState: anna, stammdaten: STAMM, eins: EINS }).offen)
      .toEqual(["Bernd Beispiel"]);
  });

  it("tout le monde a reçu → offen est vide, et l'envoi nurNeue ne demande même pas", async () => {
    const alle = {
      [wKey(WEEK.tag, "Anna Muster")]: "x",
      [wKey(WEEK.tag, "Bernd Beispiel")]: "x",
    };
    expect(planSendenLage({ week: WEEK, waState: alle, stammdaten: STAMM, eins: EINS }).offen).toEqual([]);
    let gefragt = 0;
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM,
      wochen: [], eins: EINS, setMsgs: () => {}, setWaState: () => {}, toast: () => {},
      nurNeue: true, waState: alle, bestaetigen: () => { gefragt += 1; return true; } });
    expect(r).toBe(false);
    expect(gefragt).toBe(0);
  });
});

describe("tout commence par Plan senden : la semaine à venir n'existe pas pour le Mitarbeiter", () => {
  //  24.10, quatrième ordre : « Comment se fait-il qu'un collaborateur peut
  //  déjà voir dans son application son plan de travail alors que
  //  l'Einsatzleiter n'a pas encore cliqué sur Plan senden ? » — la Schicht,
  //  la Bestätigung, la cloche : rien avant l'envoi. Une semaine COMMENCÉE
  //  reste visible (l'urgence du 14.10 ne se refait pas exprès).
  const HEUTE = "2026-10-24";
  const ZUKUNFT = { tag: "26.10-01.11.26", monday: "2026-10-26", blocks: [{
    titles: ["Lohr Am Main"], days: [{ sid: "s1" }],
    pers: [{ perDay: [{ gemeldet: "Anna Muster", maId: "ma-anna", funktion: "BE" }] },
      { perDay: [{ gemeldet: "Bernd Beispiel", maId: "ma-bernd" }] }],
  }] };
  const WELT = { stammdaten: STAMM, weeks: [ZUKUNFT] };

  it("la règle : future non envoyée = non ; envoyée = oui ; commencée = toujours oui", () => {
    expect(schichtFreigegeben({ tag: ZUKUNFT.tag, monday: ZUKUNFT.monday, name: "Anna Muster", waState: {}, heute: HEUTE })).toBe(false);
    expect(schichtFreigegeben({ tag: ZUKUNFT.tag, monday: ZUKUNFT.monday, name: "Anna Muster",
      waState: { [wKey(ZUKUNFT.tag, "Anna Muster")]: "x" }, heute: HEUTE })).toBe(true);
    expect(schichtFreigegeben({ tag: "19.10-25.10.26", monday: "2026-10-19", name: "Anna Muster", waState: {}, heute: HEUTE })).toBe(true);
  });

  it("le monde du Mitarbeiter : SES cases disparaissent, celles des autres restent", () => {
    const w = weltFuerMa(WELT, "Anna Muster", {}, HEUTE);
    expect(w.weeks[0].blocks[0].pers[0].perDay[0]).toEqual({});
    expect(w.weeks[0].blocks[0].pers[1].perDay[0].gemeldet).toBe("Bernd Beispiel");
    //  envoyé → tout revient, et le monde repasse TEL QUEL (même référence)
    const gesendet = { [wKey(ZUKUNFT.tag, "Anna Muster")]: "x" };
    expect(weltFuerMa(WELT, "Anna Muster", gesendet, HEUTE)).toBe(WELT);
  });

  it("une semaine commencée n'est jamais cachée, même sans envoi", () => {
    const laufend = { ...WELT, weeks: [{ ...ZUKUNFT, tag: "19.10-25.10.26", monday: "2026-10-19" }] };
    expect(weltFuerMa(laufend, "Anna Muster", {}, HEUTE)).toBe(laufend);
  });
});

describe("le rappel d'assistance : une modification APRÈS l'envoi remet l'homme au compteur", () => {
  //  24.10, troisième ordre : « un système qui lui rappelle qu'une
  //  modification qu'il a faite n'a pas encore été envoyée. » Le tampon de
  //  la Schicht (stand.am, Wortlaut 410) se compare à l'heure d'envoi.
  const WOCHE_MIT_STAND = { tag: WEEK.tag, monday: WEEK.monday, blocks: [{
    titles: ["B1"], days: [{ sid: "s1", stand: { am: "2026-10-24T14:00:00.000Z", von: "EL" } }],
    pers: [{ perDay: [{ gemeldet: "Anna Muster", maId: "ma-anna" }] }],
  }] };

  it("envoyé PUIS modifié → veraltet, et le clic ne nomme que lui", async () => {
    const vorher = { [wKey(WEEK.tag, "Anna Muster")]: "2026-10-24T12:00:00.000Z",
      [wKey(WEEK.tag, "Bernd Beispiel")]: "2026-10-24T12:00:00.000Z" };
    const lage = planSendenLage({ week: WOCHE_MIT_STAND, waState: vorher, stammdaten: STAMM, eins: EINS });
    expect(lage.offen).toEqual([]);
    expect(lage.veraltet).toEqual(["Anna Muster"]);
    expect(lage.zuSenden).toEqual(["Anna Muster"]);
    let genannt = null;
    await planAnAlleSenden({ week: WOCHE_MIT_STAND, wi: 0, hinweise: {}, stammdaten: STAMM,
      wochen: [], eins: EINS, setMsgs: () => {}, setWaState: () => {}, toast: () => {},
      nurNeue: true, waState: vorher, bestaetigen: (b) => { genannt = b.details; return false; } });
    expect(genannt).toBe("Anna Muster");
  });

  it("modifié PUIS envoyé → plus rien à rappeler", () => {
    const nachher = { [wKey(WEEK.tag, "Anna Muster")]: "2026-10-24T15:00:00.000Z",
      [wKey(WEEK.tag, "Bernd Beispiel")]: "2026-10-24T15:00:00.000Z" };
    const lage = planSendenLage({ week: WOCHE_MIT_STAND, waState: nachher, stammdaten: STAMM, eins: EINS });
    expect(lage.veraltet).toEqual([]);
    expect(lage.zuSenden).toEqual([]);
  });
});

describe("l'envoi nurNeue : la boîte ne nomme QUE ceux qui n'ont pas reçu", () => {
  it("qui a déjà reçu n'est plus dérangé", async () => {
    const anna = { [wKey(WEEK.tag, "Anna Muster")]: "2026-10-24T12:00:00.000Z" };
    let genannt = null;
    await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM,
      wochen: [], eins: EINS, setMsgs: () => {}, setWaState: () => {}, toast: () => {},
      nurNeue: true, waState: anna,
      bestaetigen: (b) => { genannt = b.details; return false; } });   //  non : rien ne part
    expect(genannt).toBe("Bernd Beispiel");
  });

  it("sans nurNeue, le geste d'hier ne change pas : tous les noms du plan", async () => {
    let genannt = null;
    await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM,
      wochen: [], eins: EINS, setMsgs: () => {}, setWaState: () => {}, toast: () => {},
      bestaetigen: (b) => { genannt = b.details; return false; } });
    expect(genannt).toBe("Anna Muster, Bernd Beispiel, Ohne Fiche");
  });
});
