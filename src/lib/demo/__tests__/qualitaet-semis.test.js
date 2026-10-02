// ============================================================
//  LE SEMIS DE LA QUALITÉ, SOUS BANC (clauses 345 et 346, 02.10.2026).
//
//  CE QU'IL TIENT :
//   ① le semis pose un dossier PAR ÉTAT — sans cela, cinq écrans du registre
//      resteraient sans exemple dans la démonstration ;
//   ② il passe par les PORTES : les états posés sont ceux que le module
//      DÉRIVE, jamais une forme écrite à la main ;
//   ③ REJOUÉ, IL NE DOUBLE RIEN. C'est le point que la fenêtre 1 demande
//      nommément, et c'est celui qui coûte le plus cher quand il manque : une
//      démonstration rejouée deux fois montrerait dix écarts pour cinq faits ;
//   ④ il ne nomme que les personnes et les chantiers de la démonstration, et
//      aucune date n'est écrite en dur ;
//   ⑤ sans personnes ni chantiers, il ne sème RIEN plutôt que d'inventer.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REGISTER, NK_KEY, nkStatus } from "../../audit/nichtkonformitaeten.js";
import { QM_FREIGABEN_KEY } from "../../../modules/projekte/qmFreigabe.js";
import { seede } from "../qualitaet.demodata.js";

/** Trois personnes et deux semaines, à la forme de `demoData()`. Aucun nom
 *  réel : ce sont les inventions de la démonstration. */
const MA = [{ id: "p-1", name: "Gerda Muster" }, { id: "p-2", name: "Theo Muster" },
  { id: "p-3", name: "Mila Muster" }];
const woche = (monday, titres) => ({
  tag: "KW" + monday.slice(8), monday,
  blocks: [{ titles: titres, days: titres.map(() => ({})), pers: [{ perDay: {} }] }],
});
const LAGE = {
  ma: MA,
  w0: woche("2026-09-21", ["Musterstadt Hbf", "", "Alpha Nord", "", "", "", ""]),
  w1: woche("2026-09-28", ["Beta Süd", "", "Gamma West", "", "Delta Ost", "", ""]),
  w2: woche("2026-10-05", ["", "", "", "", "", "", ""]),
  data: null,
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Demo", drole: "master" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("le semis de la qualité — ce qu'il pose", () => {
  it("① un dossier par état, et les états viennent du MODULE", async () => {
    const phrase = await seede(LAGE);
    expect(phrase, "le semis ne dit pas ce qu'il a posé").toBeTruthy();
    const liste = await REGISTER.liste();
    expect(liste.length).toBeGreaterThanOrEqual(5);
    const staende = new Set(liste.map((n) => nkStatus(n)));
    for (const s of ["erfasst", "bewertet", "massnahmen", "korrektur_gemeldet", "geschlossen"])
      expect(staende.has(s), `aucun dossier dans l'état « ${s} »`).toBe(true);
  });

  it("② un écart est signalé par un MITARBEITER, et c'est lui qui le voit", async () => {
    await seede(LAGE);
    const liste = await REGISTER.liste();
    const sien = liste.filter((n) => n.herkunft && n.herkunft.art === "meldung");
    expect(sien.length).toBeGreaterThan(0);
    expect(MA.map((p) => p.name)).toContain(sien[0].erfasstVon);
    expect(nkStatus(sien[0]), "son signalement n'attend plus personne").toBe("erfasst");
  });

  it("④ aucune date en dur, aucun nom et aucun chantier hors de la démonstration", async () => {
    await seede(LAGE);
    const liste = await REGISTER.liste();
    const noms = new Set(MA.map((p) => p.name));
    const orte = new Set(["Musterstadt Hbf", "Alpha Nord", "Beta Süd", "Gamma West", "Delta Ost"]);
    for (const n of liste) {
      expect(noms.has(n.erfasstVon), `« ${n.erfasstVon} » n'est pas de la démonstration`).toBe(true);
      expect(orte.has(n.ziel.bezeichnung), `« ${n.ziel.bezeichnung} » n'est pas un chantier de la démonstration`).toBe(true);
      // Les jours posés sont ceux des semaines passées en `lage`.
      expect(String(n.erfasstAm).slice(0, 7)).toMatch(/^2026-(09|10)$/);
      for (const m of n.massnahmen || [])
        expect(["2026-09-23", "2026-09-28"], `échéance ${m.frist}`).toContain(m.frist);
    }
  });

  it("ACCORD AVEC LA FENÊTRE 4 : les deux dossiers de Kontrolle prennent les chantiers nommés, et seulement s'ils existent", async () => {
    // Le monde du banc ne porte NI « Kaiserslautern Hbf » NI « Mannheim Rbf » :
    // le semis retombe donc sur le rang, et ne nomme aucun chantier que ce
    // monde-là ne porte pas. C'est le témoin négatif de l'accord.
    await seede(LAGE);
    const liste = await REGISTER.liste();
    const orte = new Set(["Musterstadt Hbf", "Alpha Nord", "Beta Süd", "Gamma West", "Delta Ost"]);
    for (const n of liste.filter((x) => x.herkunft.art === "kontrolle"))
      expect(orte.has(n.ziel.bezeichnung), `« ${n.ziel.bezeichnung} » n'est pas de ce monde`).toBe(true);
  });

  it("et quand le monde PORTE ces chantiers, ce sont eux que les deux dossiers prennent", async () => {
    const avec = {
      ...LAGE,
      w0: woche("2026-09-21", ["Kaiserslautern Hbf", "", "Mannheim Rbf", "", "Alpha Nord", "", ""]),
    };
    await seede(avec);
    const kon = (await REGISTER.liste()).filter((n) => n.herkunft.art === "kontrolle");
    const parRef = Object.fromEntries(kon.map((n) => [n.herkunft.ref, n.ziel.bezeichnung]));
    expect(parRef["KON-DEMO-1"]).toBe("Kaiserslautern Hbf");
    expect(parRef["KON-DEMO-2"]).toBe("Mannheim Rbf");
  });

  it("la libération du modèle de la Kontrolle est posée, datée, et sans signature fabriquée", async () => {
    await seede(LAGE);
    const fg = await sGet(QM_FREIGABEN_KEY, null);
    expect(fg, "aucune QM-Freigabe").toBeTruthy();
    const brut = JSON.stringify(fg);
    expect(brut).toMatch(/Gerda Muster/);
    expect(brut, "une signature dessinée dans la démonstration").not.toMatch(/data:image|signatur[^e]/i);
  });
});

describe("③ rejoué, le semis ne double rien", () => {
  it("deux tours donnent exactement la même démonstration", async () => {
    const un = await seede(LAGE);
    const listeUn = await REGISTER.liste();
    const fgUn = JSON.stringify(await sGet(QM_FREIGABEN_KEY, null));

    const deux = await seede(LAGE);
    const listeDeux = await REGISTER.liste();
    const fgDeux = JSON.stringify(await sGet(QM_FREIGABEN_KEY, null));

    expect(listeDeux.length, "le second tour a doublé les écarts").toBe(listeUn.length);
    expect(listeDeux.map((n) => n.id)).toEqual(listeUn.map((n) => n.id));
    expect(fgDeux, "le second tour a réécrit la libération").toBe(fgUn);
    expect(deux, "le second tour prétend avoir posé quelque chose").toBe("");
    expect(un).toBeTruthy();
  });
});

describe("⑤ sans matière, il ne sème rien plutôt que d'inventer", () => {
  it("sans personne, sans chantier, ou sans rien du tout", async () => {
    expect(await seede(null)).toBe("");
    expect(await seede({ ma: [], w0: LAGE.w0 })).toBe("");
    expect(await seede({ ma: MA, w0: null, w1: null, w2: null })).toBe("");
    expect(await sGet(NK_KEY, null), "il a écrit sans matière").toBeFalsy();
  });
});
