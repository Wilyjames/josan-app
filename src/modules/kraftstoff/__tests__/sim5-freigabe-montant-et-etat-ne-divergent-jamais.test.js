// ============================================================
//  SIM5 — O6 · KRAFTSTOFF, REGLE ② de le propriétaire (§0 bis, 22.10 23 h 45)
//  « si on actualise la somme freigegeben ca doit egalemnt se freigeben
//    automatiquement.. »
//  Lecture de la consigne (CONSIGNES-SIM5.md l.318) : « quand le montant
//  FREIGEGEBEN est actualise, la Freigabe se pose AUTOMATIQUEMENT dans le
//  meme geste — MONTANT ET ETAT NE DIVERGENT JAMAIS, pas de seconde
//  validation ».
// ------------------------------------------------------------
//  IL N'Y A AUCUN DEFAUT DE CODE, ET JE L'AI MESURE TROIS FOIS — dont deux
//  fois a moitie, ce qui m'a fait annoncer un defaut qui n'existait pas.
//  L'audit complet, cette fois sur TOUT le depot :
//   · `annehmen` (repository.js:1209) ecrit l'etat ET le montant dans LE
//     MEME objet — il n'y a pas de seconde validation a oublier ;
//   · `freigabeKorrigieren` (repository.js:1605) est gardee dur par
//     `if (a.status !== "angenommen") throw` : elle ne tourne que sur une
//     demande DEJA accordee et la laisse `angenommen`. Le montant bouge donc
//     A L'INTERIEUR de l'etat accorde ;
//   · toute autre occurrence de `betragFreigegeben` dans src/ est une
//     LECTURE (`!= null ? … :`) — les trois d'App.jsx comprises — ou une
//     graine de demo. Le seul autre `status: "angenommen"` du depot
//     (lib/zwilling/variante.js:123) parle des variantes de faisabilite d'un
//     Auftrag, pas d'une Tankanfrage.
//
//  CE QUI MANQUAIT N'ETAIT PAS LE GARDE : C'ETAIT SON GARDIEN.
//  Le garde de l'ABSENCE (repository.js:1171) existe parce qu'un montant
//  manquant devenait, dit son propre commentaire, « une Freigabe de 0,00 €,
//  transaction a 0 €, Tankbeleg "fehlt" et ses Mahnungen 3/7/14 pour un
//  plein jamais paye, et une cloche "freigegeben: 0,00 €" au Mitarbeiter ».
//  Aucune clause de COMPORTEMENT ne le gardait. Le seul banc qui s'en
//  approche (agenten-r15-nullfreigabe.test.js:59) epingle le TEXTE SOURCE du
//  fichier — ce qui tient la ligne mais ne prouve rien de ce qui se passe.
//  Un garde que personne ne garde se retire en silence.
//
//  Ce banc est donc VERT A SA NAISSANCE, et je le dis plutot que de
//  fabriquer un rouge : la preuve qu'il mord est faite par SONDE, en
//  retirant le garde. C'est la seule forme honnete de « rouge d'abord »
//  devant un code qui n'a pas le defaut qu'on cherchait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository as K } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const MA = { id: "sim5-f2-ma", name: "SIM5-F2-MA" };
const R = { bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };
const NOTIZ = "Beleg liegt vor, Betrag geprueft";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const eingereicht = (betragVorschlag = 60) => K.einreichen({
  maId: MA.id, maName: MA.name, name: MA.name, schichtId: null,
  besonderheit: true, besonderheitGrund: "Materialabholung", betragVorschlag,
  startAdresse: "Hauptstr. 12, 67059 Ludwigshafen",
  zielAdresse: "Industriestr. 40, 68169 Mannheim",
});

const lire = async (id) => {
  const lt = await K.leitstand();
  return (lt.anfragen || []).find((x) => x.id === id) || null;
};
const magasin = () => MEM["state:fuelreq"] || {};
const refus = async (betragFreigegeben) => {
  const a = await eingereicht();
  let fehler = null;
  try { await K.annehmen({ anfrageId: a.id, betragFreigegeben, notiz: NOTIZ, ...R }); }
  catch (e) { fehler = e.message; }
  return { a, fehler };
};

describe("SIM5 O6 — regle ② : le montant libere et l'etat ne divergent jamais", () => {
  it("① un montant ABSENT est refuse — un montant qu'on n'a pas recu ne s'invente pas", async () => {
    const { fehler } = await refus(null);
    expect(fehler, "sans ce garde, rund2(null) vaut 0 et la Freigabe se pose a 0,00 €")
      .toMatch(/Freigegebener Betrag fehlt/);
  });

  it("② une chaine VIDE est refusee — un formulaire coupe n'accorde rien", async () => {
    expect((await refus("")).fehler).toMatch(/Freigegebener Betrag fehlt/);
    expect((await refus("   ")).fehler).toMatch(/Freigegebener Betrag fehlt/);
  });

  it("③ un non-nombre est refuse — « ca depend » n'est pas une somme", async () => {
    expect((await refus("spaeter")).fehler).toMatch(/Freigegebener Betrag fehlt/);
    expect((await refus(Number.NaN)).fehler).toMatch(/Freigegebener Betrag fehlt/);
  });

  it("④ mais le ZERO VOULU reste permis (n°108) — le garde ne deborde pas sur une decision", async () => {
    const a = await eingereicht();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 0, notiz: NOTIZ, ...R });
    const apres = await lire(a.id);
    expect(apres.status, "zero est une decision, pas une absence").toBe("angenommen");
    expect(apres.betragFreigegeben).toBe(0);
  });

  it("⑤ apres un refus, RIEN n'est ecrit : ni etat, ni montant", async () => {
    const { a } = await refus(null);
    const apres = await lire(a.id);
    expect(apres.status, "l'etat n'a pas bouge").toBe("eingereicht");
    expect(apres.betragFreigegeben, "et aucun montant n'a ete invente").toBe(null);
  });

  it("⑥ apres un refus, aucune transaction a 0 € et aucun Tankbeleg qui reclamera", async () => {
    await refus(null);
    const S = magasin();
    expect((S.transaktionen || []).length, "la transaction a 0 € etait le vrai degat")
      .toBe(0);
    expect((S.belege || []).length, "un Beleg « fehlt » aurait lance ses Mahnungen 3/7/14")
      .toBe(0);
  });

  it("⑦ apres un refus, aucune cloche ne dit au Mitarbeiter « freigegeben: 0,00 € »", async () => {
    await refus(null);
    const cloches = await notificationsRepository.list({ art: "ma", id: MA.id });
    const freigabe = (cloches || []).filter((n) =>
      /freigegeben|Freigabe/i.test((n.titel || "") + " " + (n.text || "")));
    expect(freigabe, "c'est SON argent : on ne lui annonce pas une somme qui n'existe pas")
      .toEqual([]);
  });

  it("⑧ le geste qui accorde pose l'etat ET le montant — un seul acte, pas deux", async () => {
    const a = await eingereicht();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 57.4, notiz: NOTIZ, ...R });
    const apres = await lire(a.id);
    expect(apres.status, "pas de seconde validation a oublier").toBe("angenommen");
    expect(apres.betragFreigegeben).toBe(57.4);
  });

  it("⑨ et la correction du montant laisse l'etat accorde — il bouge A L'INTERIEUR", async () => {
    const a = await eingereicht();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 57.4, notiz: NOTIZ, ...R });
    await K.freigabeKorrigieren({ anfrageId: a.id, betragNeu: 41.2,
      grund: "Beleg zeigt 41,20 €", bearbeiter: R.bearbeiter, rolle: R.rolle });
    const apres = await lire(a.id);
    expect(apres.betragFreigegeben, "le montant est actualise").toBe(41.2);
    expect(apres.status, "et la Freigabe tient dans le meme geste — jamais de divergence")
      .toBe("angenommen");
  });

  it("⑩ un montant NEGATIF est refuse — le second garde, que seul un texte source tenait", async () => {
    expect((await refus(-12.5)).fehler, "une Freigabe negative ne libere rien : elle reclame")
      .toMatch(/Freigegebener Betrag fehlt oder ist negativ/);
    const { a } = await refus(-12.5);
    expect((await lire(a.id)).status, "et elle n'accorde surtout pas l'etat").toBe("eingereicht");
  });

  it("⑫ et la CORRECTION non plus ne descend pas sous zero — le meme garde, l'autre porte", async () => {
    const a = await eingereicht();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 57.4, notiz: NOTIZ, ...R });
    let fehler = null;
    try {
      await K.freigabeKorrigieren({ anfrageId: a.id, betragNeu: -5, grund: "Tippfehler",
        bearbeiter: R.bearbeiter, rolle: R.rolle });
    } catch (e) { fehler = e.message; }
    expect(fehler, "repository.js:1583 — le second exemplaire du garde, garde lui aussi")
      .toMatch(/Freigegebener Betrag fehlt oder ist negativ/);
    const apres = await lire(a.id);
    expect(apres.betragFreigegeben, "et le montant accorde n'a pas bouge").toBe(57.4);
    expect(apres.status).toBe("angenommen");
  });

  it("⑪ le refus hors `angenommen` est garde ailleurs, et on ne le redit pas ici", async () => {
    // n470-der-verbuchte-betrag-nannte-seinen-ausweg-nicht.test.js l.62-91 tient
    // DEJA ce refus dans chaque etat atteint, avec sa sortie nommee. Deux
    // vocabulaires pour un meme objet finissent toujours par diverger
    // (logic.js:belegverlustErlaubt le dit de lui-meme) : on pointe, on ne
    // duplique pas. Ce qui est verifie ICI est seulement qu'il EXISTE.
    const a = await eingereicht();
    let fehler = null;
    try {
      await K.freigabeKorrigieren({ anfrageId: a.id, betragNeu: 10, grund: "x",
        bearbeiter: R.bearbeiter, rolle: R.rolle });
    } catch (e) { fehler = e.message; }
    expect(fehler, "une demande jamais accordee n'a pas de montant a corriger")
      .toMatch(/Nur eine angenommene Anfrage/);
  });
});
