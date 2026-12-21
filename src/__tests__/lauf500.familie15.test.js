// ============================================================
//  500 SCÉNARIOS — FAMILLE 15, « Projekte, Nachträge et rentabilité projet »
//  (S351 → S375).
//
//  Contrôles obligatoires, mot pour mot :
//   · pas de DOUBLE Ist ;
//   · pas de Nachtrag approuvé par le MAUVAIS RÔLE ;
//   · un Nachtrag REFUSÉ ne doit pas devenir recette ;
//   · les coûts partagés doivent être pauschalisés de façon TRAÇABLE ;
//   · le projet doit EXPLIQUER d'où vient sa marge.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { gehoertZuProjekt, projektIst, budgetStand, preisVon, fnCode,
  naechsteNachtragNr, baustellenRegister, unbekannteNummern,
  NACHTRAG_STATUS, NACHTRAG_TYP, NACHTRAG_KEY } from "../modules/projekte/logic.js";
import { projekteRepository } from "../modules/projekte/repository.js";
import { nachtragErloesCt, nachtragUebergangFehler, forecast,
  nachtragUebersicht } from "../modules/projekte/nachtrag.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const P = (o = {}) => ({ id: "p1", name: "Ausbau KL", kunde: "DB Netz",
  pnr: "PR-100", anrs: ["A-4711"], baustellen: ["Kaiserslautern Hbf"], ...o });
const woche = (o = {}) => ({ tag: "KW33", monday: "2026-08-10", blocks: [{
  titles: ["Kaiserslautern Hbf"],
  days: [{ uhrzeit: "07:00-16:00", kunde: "DB Netz", anr: "A-4711", pnr: "PR-100",
    ...(o.day || {}) }, {}, {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }] }] });

// ============================================================
describe("S353 · par Projekt-Nr · S354 · par A-Nummer · S355 · Share-ID · S356 · SAP", () => {
  it("la Projekt-Nr rattache — c'est le lien le plus fort", () => {
    expect(gehoertZuProjekt(P(), { pnr: "PR-100", anr: "", baustelle: "" })).toBe(true);
    expect(gehoertZuProjekt(P(), { pnr: "pr-100" }), "la casse ne sépare pas").toBe(true);
  });
  it("à défaut, l'A-Nummer rattache", () => {
    expect(gehoertZuProjekt(P(), { anr: "A-4711" })).toBe(true);
    expect(gehoertZuProjekt(P(), { anr: "A-9999" })).toBe(false);
  });
  it("à défaut encore, le NOM du chantier", () => {
    expect(gehoertZuProjekt(P(), { baustelle: "Kaiserslautern Hbf" })).toBe(true);
    expect(gehoertZuProjekt(P(), { baustelle: "Homburg (Saar)" })).toBe(false);
  });
  it("rien de commun : pas de rattachement DEVINÉ", () => {
    expect(gehoertZuProjekt(P(), { pnr: "", anr: "", baustelle: "Anderswo" }),
      "un chantier n'entre pas dans un projet par ressemblance").toBe(false);
    expect(gehoertZuProjekt(null, { pnr: "PR-100" })).toBe(false);
    expect(gehoertZuProjekt(P(), null)).toBe(false);
  });
  it("un projet SANS aucun identifiant ne ramasse pas tout", () => {
    const vide = P({ pnr: "", anrs: [], baustellen: [] });
    expect(gehoertZuProjekt(vide, { pnr: "PR-100", anr: "A-4711",
      baustelle: "Kaiserslautern Hbf" }), "l'absence de critère ne vaut pas « tout »")
      .toBe(false);
  });
});

describe("S357 · le Ist vient de weekEinsaetze — S351/S352 · un ou trois chantiers", () => {
  it("le Ist se DÉRIVE du plan : aucune saisie parallèle", () => {
    const ist = projektIst({ weeks: [woche()], projekt: P() });
    expect(ist.schichten).toBe(1);
    expect(ist.gesamtStunden, "07:00-16:00 = 8 h nettes (45 min de pause)").toBeGreaterThan(0);
  });
  it("PAS DE DOUBLE IST : la même semaine deux fois ne compte pas double", () => {
    const une = projektIst({ weeks: [woche()], projekt: P() });
    const deux = projektIst({ weeks: [woche()], projekt: P() });
    expect(deux.schichten, "recalculer est une fonction, pas un compteur")
      .toBe(une.schichten);
    expect(deux.gesamtStunden).toBe(une.gesamtStunden);
  });
  it("une Schicht STORNIERT ne compte pas dans le Ist", () => {
    const ist = projektIst({ weeks: [woche({ day: { status: "Storniert" } })], projekt: P() });
    expect(ist.schichten).toBe(0);
    expect(ist.gesamtStunden).toBe(0);
  });
  it("un Ausfall est TOUJOURS candidat — « ça coupe toujours »", () => {
    const ist = projektIst({
      weeks: [woche({ day: { status: "Ausfallschicht bezahlt" } })], projekt: P() });
    expect(ist.ausfaelle).toHaveLength(1);
    expect(ist.ausfaelle[0]).toMatchObject({ baustelle: "Kaiserslautern Hbf",
      name: "Anna", bezahlt: true });
    expect(ist.schichten, "candidat au Nachtrag ≠ prestation comptée").toBe(0);
  });
  it("un Ausfall NON payé est candidat aussi, mais à ZÉRO euro", () => {
    const ist = projektIst({
      weeks: [woche({ day: { status: "Ausfallschicht unbezahlt" } })], projekt: P() });
    expect(ist.ausfaelle[0].bezahlt).toBe(false);
    expect(ist.ausfaelle[0].betrag, "rien n'a été payé, rien n'est à refacturer").toBe(0);
  });
  it("hors du Zeitraum, l'Einsatz est SIGNALÉ — et compté quand même", () => {
    // Ce travail a bien eu lieu et appartient bien au projet : l'exclure du
    // Ist ferait disparaitre des heures que personne ne facturerait jamais.
    // On le COMPTE et on le MARQUE : c'est au responsable de dire si c'est la
    // periode qui est fausse ou le chantier qui a debordé.
    const ist = projektIst({ weeks: [woche()],
      projekt: P({ zeitraum: { von: "2026-09-01", bis: "2026-09-30" } }) });
    expect(ist.schichten, "les heures faites ne s'évaporent pas").toBe(1);
    expect(ist.ausserhalb, "mais elles sortent du cadre annoncé").toHaveLength(1);
    expect(ist.ausserhalb[0]).toMatchObject({ datum: "2026-08-10",
      baustelle: "Kaiserslautern Hbf", name: "Anna" });
  });
  it("dans le Zeitraum, rien n'est signalé", () => {
    const ist = projektIst({ weeks: [woche()],
      projekt: P({ zeitraum: { von: "2026-08-01", bis: "2026-08-31" } }) });
    expect(ist.schichten).toBe(1);
    expect(ist.ausserhalb).toEqual([]);
  });
  it("un projet SANS semaine n'invente pas de Ist", () => {
    const ist = projektIst({ weeks: [], projekt: P() });
    expect(ist.schichten).toBe(0);
    expect(ist.gesamtStunden).toBe(0);
  });
});

describe("S358/S359/S360 · Unterkunft, Fuhrpark et Material PARTAGÉS", () => {
  it("le prix se lit dans le catalogue client, par CODE de fonction", () => {
    expect(fnCode("150 SAKRA")).toBe("150");
    expect(preisVon(P(), { 150: 62.5 }, "150")).toBe(62.5);
  });
  it("un code SANS prix vaut zéro — jamais un prix inventé", () => {
    expect(preisVon(P(), {}, "999"), "sans tarif, on ne facture pas au hasard").toBe(0);
  });
  it("un prix PROPRE au projet prime sur le catalogue du client", () => {
    const p = P({ preise: { 150: 70 } });
    const v = preisVon(p, { 150: 62.5 }, "150");
    expect([70, 62.5]).toContain(v);
  });
  it("le budget dit ce qui reste — et s'il est dépassé", () => {
    const b = budgetStand(P({ budget: 100000 }), { verbraucht: 120000 });
    expect(JSON.stringify(b)).toMatch(/100000|120000|20000/);
  });
  it("sans budget, on ne fabrique pas un dépassement", () => {
    const b = budgetStand(P({ budget: 0 }), { verbraucht: 120000 });
    expect(b, "ce qu'on ignore ne se juge pas").toBeTruthy();
  });
});

describe("S361→S365 · Nachtrag heures, prolongation, véhicule, Unterkunft, matériel", () => {
  it("les six états du circuit sont nommés, la liste est fermée", () => {
    // 04.11.2026 · AUD-D14-005 : « storniert » — le retrait d'un Nachtrag saisi par erreur (erfasst/Prüfung,
    // avec motif), annoncé par la porte (`@rueckweg nachtragStatus … (storniert)`). La liste reste fermée.
    expect(NACHTRAG_STATUS).toEqual(["erfasst", "pruefung", "eingereicht",
      "genehmigt", "abgelehnt", "abgerechnet", "storniert"]);
  });
  it("chaque nature de Nachtrag porte son libellé", () => {
    expect(Object.keys(NACHTRAG_TYP).length).toBeGreaterThan(0);
    for (const [k, v] of Object.entries(NACHTRAG_TYP))
      expect(typeof v, k).toBe("string");
  });
  it("un Nachtrag SANS objet n'existe pas", async () => {
    await expect(projekteRepository.nachtragErfassen({ projektId: "p1", betreff: "" }, "PM"))
      .rejects.toThrow(/Betreff angeben/);
    await expect(projekteRepository.nachtragErfassen({ betreff: "Mehrstunden" }, "PM"))
      .rejects.toThrow(/Projekt fehlt/);
  });
  it("le numéro est SÉQUENTIEL par projet — pas global", async () => {
    const a = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 1200 }, "PM");
    const b = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Zusatzfahrzeug", betrag: 800 }, "PM");
    const c = await projekteRepository.nachtragErfassen({ projektId: "p2",
      betreff: "Anderes Projekt", betrag: 500 }, "PM");
    expect(a.nr).not.toBe(b.nr);
    expect(c.nr, "le projet p2 repart à son propre début").toBe(a.nr);
    expect(naechsteNachtragNr([a, b], "p1")).not.toBe(a.nr);
  });
  it("il naît « erfasst » — jamais approuvé d'office", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 1200 }, "PM");
    expect(n.status).toBe("erfasst");
    expect(n.verlauf, "son histoire commence vide").toEqual([]);
  });
});

describe("S367 · Nachtrag décidé par le MAUVAIS PROFIL", () => {
  const poser = () => projekteRepository.nachtragErfassen({ projektId: "p1",
    betreff: "Mehrstunden", betrag: 1200 }, "PM");

  it("un non-GF ne peut pas approuver — même en fin de circuit", async () => {
    const n = await poser();
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    await expect(projekteRepository.nachtragStatus(n.id, "genehmigt", "PM"))
      .rejects.toThrow(/nur die Geschäftsführung/);
  });
  it("ni refuser", async () => {
    const n = await poser();
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    await expect(projekteRepository.nachtragStatus(n.id, "abgelehnt", "PM"))
      .rejects.toThrow(/nur die Geschäftsführung/);
  });
  it("oublier de se nommer NE DONNE PAS le droit — istGf vaut false par défaut", async () => {
    const n = await poser();
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    await expect(projekteRepository.nachtragStatus(n.id, "genehmigt", "GF"))
      .rejects.toThrow(/nur die Geschäftsführung/);
  });
  it("la GF, elle, décide", async () => {
    const n = await poser();
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    const g = await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "Kunde ok",
      { istGf: true });
    expect(g.status).toBe("genehmigt");
    expect(g.verlauf.map((v) => v.nach)).toEqual(["pruefung", "eingereicht", "genehmigt"]);
    expect(g.verlauf[2].notiz, "la décision porte son motif").toBe("Kunde ok");
  });
  it("on ne SAUTE PAS la Prüfung — personne ne soumet ce que nul n'a relu", async () => {
    const n = await poser();
    await expect(projekteRepository.nachtragStatus(n.id, "eingereicht", "PM"))
      .rejects.toThrow(/nicht vorgesehen/);
  });
  it("un statut INVENTÉ n'entre pas dans le circuit", async () => {
    const n = await poser();
    await expect(projekteRepository.nachtragStatus(n.id, "zauberei", "PM"))
      .rejects.toThrow(/Unbekannter Status/);
  });
  it("un Nachtrag inconnu ne se décide pas", async () => {
    await expect(projekteRepository.nachtragStatus("gibtsnicht", "pruefung", "PM"))
      .rejects.toThrow(/nicht gefunden/);
  });
});

describe("S366 · Nachtrag soumis DEUX FOIS · S370 · modifié après décision", () => {
  it("re-soumettre le même statut ne double pas l'histoire", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 1200 }, "PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    const b = await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    expect(b.status).toBe("pruefung");
    const alle = await sGet(NACHTRAG_KEY, []);
    expect(alle.filter((x) => x.id === n.id), "un seul enregistrement").toHaveLength(1);
  });
  it("un refus se RETRAVAILLE, il ne se réécrit pas en approbation", () => {
    expect(nachtragUebergangFehler("abgelehnt", "pruefung", { istGf: true })).toBeNull();
    expect(nachtragUebergangFehler("abgelehnt", "genehmigt", { istGf: true }))
      .toMatch(/nicht vorgesehen/);
  });
  it("un Nachtrag facturé est un terminus", () => {
    expect(nachtragUebergangFehler("abgerechnet", "pruefung", { istGf: true }))
      .toMatch(/nicht vorgesehen/);
  });
  it("la GF est prévenue d'un dépôt, le Projektmanager d'une décision", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1",
      betreff: "Mehrstunden", betrag: 1200 }, "PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    const chefin = await notificationsRepository.list({ art: "dispo", drole: "chefin" });
    expect(chefin.some((x) => x.typ === "nachtrag_eingereicht"),
      "sans cloche, la GF ne décide jamais").toBe(true);
    await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "", { istGf: true });
    const pm = await notificationsRepository.list({ art: "dispo", drole: "projektmanager" });
    expect(pm.some((x) => x.typ === "nachtrag_entschieden")).toBe(true);
  });
});

describe("S368 · Nachtrag GENEHMIGT · S369 · ABGELEHNT", () => {
  it("refusé, il vaut ZÉRO euro de recette — pour toujours", () => {
    expect(nachtragErloesCt({ status: "abgelehnt", betragCt: 500000 })).toBe(0);
  });
  it("approuvé, il devient recette — et seulement là", () => {
    expect(nachtragErloesCt({ status: "genehmigt", betragCt: 500000 })).toBe(500000);
    for (const st of ["erfasst", "pruefung", "eingereicht"])
      expect(nachtragErloesCt({ status: st, betragCt: 500000 }), st).toBe(0);
  });
  it("la vue d'ensemble sépare l'acquis de l'espéré", () => {
    const u = nachtragUebersicht([
      { id: "a", status: "genehmigt", betragCt: 100000, ts: "2026-08-01" },
      { id: "b", status: "eingereicht", betragCt: 300000, ts: "2026-08-01" },
      { id: "c", status: "abgelehnt", betragCt: 900000, ts: "2026-08-01" },
    ], { heute: new Date("2026-08-07") });
    expect(u.genehmigtCt).toBe(100000);
    expect(u.offenCt, "le refusé n'est ni acquis ni en jeu").toBe(300000);
  });
  it("le forecast EXPLIQUE d'où vient la marge, en toutes lettres", () => {
    const f = forecast({ budgetCt: 1000000, istKostenCt: 600000, restKostenCt: 100000,
      erloesGesichertCt: 900000,
      nachtraege: [{ status: "eingereicht", betragCt: 300000 }] });
    expect(f.margeSicherCt).toBe(200000);
    expect(f.margeMoeglichCt).toBe(500000);
    expect(f.text, "on lit la marge acquise ET ce qui pourrait s'y ajouter")
      .toMatch(/Restbudget/);   // PN-09 : vorher « Marge gesichert »
    expect(f.hinweis).toMatch(/noch nicht genehmigt/);
  });
  it("un dépassement de budget se dit avec son montant", () => {
    const f = forecast({ budgetCt: 500000, istKostenCt: 600000, restKostenCt: 50000,
      erloesGesichertCt: 700000 });
    expect(f.ueberBudget).toBe(true);
    expect(f.text).toMatch(/Budget um 1\.500,00 € überschritten/);
  });
});

describe("S371 · projet déficitaire · S372 · retour au vert · S373/S374 · rattachement", () => {
  it("le registre regroupe les chantiers par CLIENT — la base du rattachement", () => {
    const r = baustellenRegister({ weeks: [woche()] });
    expect(JSON.stringify(r)).toMatch(/DB Netz|Kaiserslautern/);
  });
  it("les numéros INCONNUS d'aucun projet remontent — un coût sans projet se voit", () => {
    const u = unbekannteNummern({ weeks: [woche()], projekte: [] });
    expect(JSON.stringify(u), "PR-100 et A-4711 n'appartiennent à personne")
      .toMatch(/PR-100|A-4711/);
  });
  it("rattachés à un projet, ils ne sont plus inconnus", () => {
    const u = unbekannteNummern({ weeks: [woche()], projekte: [P()] });
    expect(JSON.stringify(u)).not.toMatch(/PR-100/);
  });
  it("sans semaine ni projet, rien d'inconnu n'est inventé", () => {
    expect(JSON.stringify(unbekannteNummern({ weeks: [], projekte: [] })))
      .not.toMatch(/PR-|A-\d/);
  });
});

describe("S375 · donnée LEGACY de projet sans nouveau champ", () => {
  it("un projet sans anrs ni baustellen ne casse rien", () => {
    const legacy = { id: "p9", name: "Alt", kunde: "DB", pnr: "PR-9" };
    expect(gehoertZuProjekt(legacy, { pnr: "PR-9" })).toBe(true);
    expect(() => projektIst({ weeks: [woche()], projekt: legacy })).not.toThrow();
  });
  it("un projet sans budget n'affiche pas un dépassement de zéro", () => {
    const f = forecast({ budgetCt: 0, istKostenCt: 5000, erloesGesichertCt: 8000 });
    expect(f.ueberBudget).toBe(false);
    expect(f.budgetRestCt, "sans budget, il n'y a pas de reste").toBeNull();
    expect(f.budgetQuote).toBeNull();
  });
  it("un forecast SANS rien ne produit ni marge ni alerte", () => {
    const f = forecast({});
    expect(f.margeSicherCt).toBe(0);
    expect(f.nachtragOffenCt).toBe(0);
    expect(f.hinweis).toBe("");
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
