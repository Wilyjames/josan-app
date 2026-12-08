// ============================================================
//  08.12.2026 · M3 · « le circuit des Unterkunft ne lit pas l'Einsatztabelle » — CÔTÉ NAVIGATEUR.
//  Clé `unterkunft:plan_kreis_1208` (AUS). Fonctions pures + le dépôt des décisions en démo (MEM).
//  Chaque défaut est joué DEUX fois sur le même monde : clé AUS (= la base, à l'octet) → le défaut se
//  mesure (rouge) ; clé AN → il tombe (vert). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { unterkunftEntscheidungRepository } from "../repository.js";
import { bedarfMelden, bedarfDossierVomPlan, bedarfTageImKasten, bedarfAufenthalte, bedarfRest } from "../planBedarf.js";
import { freigabeGlocken } from "../planFreigabe.js";
import { bedarfGlocken, planEintraegeAb } from "../glocken.js";
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";
import { PLAN_KREIS_SCHALTER, planKreisAn, bedarfGlockenKreis, bedarfFolgeDossiers, planEintraegeKreis } from "../planKreis.js";

const AN = () => schalterLeserSetzen(() => ({ [PLAN_KREIS_SCHALTER]: "an" }));
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); schalterLeserSetzen(null); });
afterEach(() => schalterLeserSetzen(null));

// Un Kasten : « Tobi Test » sur « BS-Nord » du lundi au vendredi (deux semaines de suite)
const kasten = ({ tage = [0, 1, 2, 3, 4], name = "Tobi Test", maId = "m10", titel = "BS-Nord", addr = "" } = {}) => ({
  titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? titel : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map(() => ({ uhrzeit: "07:00-16:00" })),
  addr,
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: name, maId } : {})) }],
});
const W1 = "2026-11-02", W2 = "2026-11-09";
const dossier = (monday, block = kasten(), tag = monday) => bedarfDossierVomPlan({ maId: "m10", name: "Tobi Test",
  baustelle: "BS-Nord", tag, akteur: "Einsatzleitung", ...bedarfTageImKasten({ block, monday, name: "Tobi Test", baustelle: "BS-Nord" }) });

describe("clé", () => {
  it("AUS par défaut ; AN seulement sur « an »", () => {
    expect(PLAN_KREIS_SCHALTER).toBe("unterkunft:plan_kreis_1208");
    expect(planKreisAn()).toBe(false);
    schalterLeserSetzen(() => ({ [PLAN_KREIS_SCHALTER]: "ein" })); expect(planKreisAn()).toBe(false);
    AN(); expect(planKreisAn()).toBe(true);
  });
});

describe("D1 · le dossier ne couvrait qu'une semaine", () => {
  const zweiKlicks = async () => {
    const r1 = await bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: dossier(W1) });
    const r2 = await bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: dossier(W2) });
    const alle = (await unterkunftEntscheidungRepository.liste()).map((e) => `${e.von}..${e.bis}`).sort();
    return { r1: r1.status, r2: r2.status, alle };
  };
  const zweiteWocheBeimManager = (x) => x.alle.includes("2026-11-09..2026-11-13");

  it("ROUGE (clé AUS = la base) : le clic de la semaine 2 répond « läuft », la semaine 2 n'arrive jamais", async () => {
    const x = await zweiKlicks();
    expect(x).toEqual({ r1: "angelegt", r2: "laeuft", alle: ["2026-11-02..2026-11-06"] });
    expect(zweiteWocheBeimManager(x)).toBe(false);
  });

  it("VERT (clé AN) : la semaine 2 part au manager ; le même clic rejoué « läuft »", async () => {
    AN();
    const x = await zweiKlicks();
    expect(x).toEqual({ r1: "angelegt", r2: "angelegt", alle: ["2026-11-02..2026-11-06", "2026-11-09..2026-11-13"] });
    expect(zweiteWocheBeimManager(x)).toBe(true);
    const r3 = await bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: dossier(W2) });
    expect(r3.status).toBe("laeuft");
    expect((await unterkunftEntscheidungRepository.liste())).toHaveLength(2);
  });

  it("séjour CONTINU (7 jours sur 7) : seul le reste non couvert part — rien n'est étiré, rien ne se recouvre", async () => {
    AN();
    const sieben = kasten({ tage: [0, 1, 2, 3, 4, 5, 6] });
    await bedarfMelden({ repo: unterkunftEntscheidungRepository, dossier: dossier(W1) });            // lun–ven
    const weeks = [{ monday: W1, blocks: [sieben] }, { monday: W2, blocks: [sieben] }];
    const [a] = bedarfAufenthalte({ weeks, name: "Tobi Test", baustelle: "BS-Nord" });
    expect([a.von, a.bis, a.nachtSchicht]).toEqual(["2026-11-02", "2026-11-15", false]);
    const alle = await unterkunftEntscheidungRepository.liste();
    expect(bedarfRest(alle, { maId: "m10", name: "Tobi Test" }, "BS-Nord", a)).toEqual({ von: "2026-11-07", bis: "2026-11-15" });
    expect(bedarfRest(alle, { maId: "m10", name: "Tobi Test" }, "BS-Nord", { von: "2026-11-03", bis: "2026-11-05" })).toBeNull();
    // un dossier plus loin coupe le reste avant lui
    const mitSpaeter = [...alle, { baustelle: "BS-Nord", mitarbeiterId: "m10", mitarbeiterName: "Tobi Test", wahl: "unterkunft", von: "2026-11-12", bis: "2026-11-20" }];
    expect(bedarfRest(mitSpaeter, { maId: "m10", name: "Tobi Test" }, "BS-Nord", a)).toEqual({ von: "2026-11-07", bis: "2026-11-11" });
  });

  it("VEILLEUR : la case cochée vaut pour le chantier — les séjours planifiés ensuite partent, sauf repris ou déjà logés", () => {
    const weeks = [{ monday: W1, blocks: [kasten()] }, { monday: W2, blocks: [kasten()] }];
    const marken = [{ baustelle: "BS-Nord", mitarbeiterId: "m10", mitarbeiterName: "Tobi Test" }];
    const erster = { id: "e1", baustelle: "BS-Nord", mitarbeiterId: "m10", mitarbeiterName: "Tobi Test", wahl: "unterkunft", von: W1, bis: "2026-11-06", schritt: "bedarf_bestaetigt" };
    const neu = bedarfFolgeDossiers({ weeks, marken, dossiers: [erster], heute: "2026-11-01" });
    expect(neu.map((d) => [d.von, d.bis, d.mitarbeiterId, d.wahl, d.entschiedenVon])).toEqual([["2026-11-09", "2026-11-13", "m10", "unterkunft", "Einsatzplanung"]]);
    // ce qu'une personne a repris ne revient pas
    expect(bedarfFolgeDossiers({ weeks, marken, dossiers: [erster, { ...erster, id: "e2", von: W2, bis: "2026-11-13", zurueckgenommen: true }], heute: "2026-11-01" })).toEqual([]);
    // logé chaque jour de la semaine 2 : rien à chercher
    const uk = [{ id: "u1", belegungen: [{ name: "tobi  test", von: W2, bis: "2026-11-13" }] }];
    expect(bedarfFolgeDossiers({ weeks, marken, dossiers: [erster], unterkuenfte: uk, heute: "2026-11-01" })).toEqual([]);
    // sans case cochée : rien ; le passé : rien
    expect(bedarfFolgeDossiers({ weeks, marken: [], dossiers: [erster], heute: "2026-11-01" })).toEqual([]);
    expect(bedarfFolgeDossiers({ weeks, marken, dossiers: [erster], heute: "2026-11-14" })).toEqual([]);
  });
});

describe("revue (7) · une Belegung qui ne porte que maId", () => {
  it("trouve l'homme par l'identifiant de la cellule (abgerechnet → abMaId, sinon maId) ; un autre identifiant non", () => {
    const LEUTE = [{ id: "m2", name: "Bert Fern", start: "Musterplatz 1, 10178 Berlin" }];
    const weeks = [{ monday: W1, blocks: [kasten({ titel: "BS-Belegt", name: "Bert Fern", maId: "m2" })] }];
    const lauf = (uk) => bedarfGlockenKreis({ weeks, mitarbeiter: LEUTE, buch: { "BS-Belegt": "Ring 9, 50667 Köln" }, unterkuenfte: uk, regeln: { bedarfAbStufe: "fern" }, heute: "2026-11-01" }).lot.length;
    expect(planEintraegeKreis(weeks, LEUTE, "2026-11-01").eintraege["BS-Belegt"][0].maId).toBe("m2");
    expect(lauf([{ id: "u1", belegungen: [{ maId: "m2", von: W1, bis: "2026-11-30" }] }])).toBe(0);
    expect(lauf([{ id: "u1", belegungen: [{ maId: "m9", von: W1, bis: "2026-11-30" }] }])).toBe(2);
  });
});

describe("D2 + D3 · la cloche « Unterkunft-Bedarf offen » lit la Belegung et le Kasten", () => {
  const HEUTE = "2026-11-01";
  const LEUTE = [{ id: "m1", name: "Anna Fern", start: "Musterplatz 1, 10178 Berlin" }, { id: "m2", name: "Bert Fern", start: "Musterplatz 1, 10178 Berlin" }];
  const BUCH = { "BS-Kasten": "Baustellenweg ohne Ort", "BS-Belegt": "Ring 9, 50667 Köln" };
  const weeks = [{ monday: W1, blocks: [
    kasten({ titel: "BS-Kasten", name: "Anna Fern", maId: "m1", addr: "Hauptstraße 1, 69117 Heidelberg" }),
    kasten({ titel: "BS-Belegt", name: "Bert Fern", maId: "m2" }),
  ] }];
  const UK = [{ id: "u1", plaetze: 2, belegungen: [{ name: "Bert Fern", von: W1, bis: "2026-11-30" }] }];
  const basis = () => bedarfGlocken({ planEintraege: planEintraegeAb(weeks, LEUTE, HEUTE), baustellenAdr: (n) => baustellenAdresse(BUCH, n),
    zuordnungen: [], unterkuenfte: UK, regeln: { bedarfAbStufe: "fern" }, heute: HEUTE });
  const kreis = () => bedarfGlockenKreis({ weeks, mitarbeiter: LEUTE, buch: BUCH, zuordnungen: [], unterkuenfte: UK, regeln: { bedarfAbStufe: "fern" }, heute: HEUTE });
  const texte = (r) => r.lot.filter((n) => n.an === "dispo:unterkunft").map((n) => n.text);

  it("ROUGE (la base) : le logé sonne « ohne Unterkunft », le chantier du Kasten complet se tait", () => {
    expect(texte(basis())).toEqual(["BS-Belegt: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft"]);
  });

  it("VERT (sous la clé) : le logé s'éteint, le Kasten complet est lu — mêmes ids, mêmes lecteurs", () => {
    const r = kreis();
    expect(texte(r)).toEqual(["BS-Kasten: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft"]);
    expect(r.sollIds).toEqual(["uk-bedarf:unterkunft:bs-kasten", "uk-bedarf:einsatzleiter:bs-kasten"]);
    expect(r.lot.map((n) => [n.typ, n.prioritaet, n.titel, n.ziel.view])).toEqual(Array(2).fill(["unterkunft_bedarf_offen", "warnung", "Unterkunft-Bedarf offen", "unterkunft"]));
  });

  it("logé une partie de ses jours : il a encore besoin ; places vues = max(prévues, logés)", () => {
    const halb = [{ id: "u1", belegungen: [{ name: "Bert Fern", von: W1, bis: W1 }] }];
    expect(texte(bedarfGlockenKreis({ weeks, mitarbeiter: LEUTE, buch: BUCH, unterkuenfte: halb, regeln: { bedarfAbStufe: "fern" }, heute: HEUTE })))
      .toContain("BS-Belegt: 1 Person mit Bedarf, 0 Plätze vorgesehen — 1 ohne Unterkunft");
    const zuo = [{ id: "z1", unterkunftId: "u1", baustelle: "BS-Belegt", von: W1, bis: "", geplant: 1 }];
    const zwei = [{ monday: W1, blocks: [kasten({ titel: "BS-Belegt", name: "Bert Fern", maId: "m2" }), kasten({ titel: "BS-Belegt", name: "Anna Fern", maId: "m1" })] }];
    expect(texte(bedarfGlockenKreis({ weeks: zwei, mitarbeiter: LEUTE, buch: BUCH, zuordnungen: zuo, unterkuenfte: UK, regeln: { bedarfAbStufe: "fern" }, heute: HEUTE })))
      .toEqual(["BS-Belegt: 2 Personen mit Bedarf, 1 Plätze vorgesehen — 1 ohne Unterkunft"]);
  });

  it("sans Kasten ni Belegung, la forme de la base est rendue telle quelle", () => {
    const nackt = [{ monday: W1, blocks: [kasten({ titel: "BS-Belegt", name: "Bert Fern", maId: "m2" })] }];
    const a = bedarfGlocken({ planEintraege: planEintraegeAb(nackt, LEUTE, HEUTE), baustellenAdr: (n) => baustellenAdresse(BUCH, n), zuordnungen: [], unterkuenfte: [], regeln: {}, heute: HEUTE });
    const b = bedarfGlockenKreis({ weeks: nackt, mitarbeiter: LEUTE, buch: BUCH, zuordnungen: [], unterkuenfte: [], regeln: {}, heute: HEUTE });
    expect(b.lot).toEqual(a.lot);
    expect(b.sollIds).toEqual(a.sollIds);
    expect(planEintraegeKreis(nackt, LEUTE, HEUTE).eintraege["BS-Belegt"].map(({ name, start }) => ({ name, start }))).toEqual(planEintraegeAb(nackt, LEUTE, HEUTE)["BS-Belegt"]);
  });
});

describe("D5 · « Unterkunft freigegeben » sans identifiant", () => {
  const E = (o = {}) => ({ id: "d1", wahl: "unterkunft", baustelle: "BS-Nord", mitarbeiterName: "Ohne Konto", von: "2026-11-02", bis: "2026-11-06", ...o });
  const LEUTE = [{ id: "m10", name: "Tobi Test" }];

  it("revérifié : la base n'émet PAS à ma:<Nom> — mais elle se tait : personne n'apprend que l'avis n'est pas parti (rouge)", () => {
    const r = freigabeGlocken({ entscheidungen: [E()], mitarbeiter: LEUTE });
    expect(r.lot).toEqual([]);
    expect(r.ohneKonto).toEqual(["d1"]);
    expect(r.lot.some((n) => n.an === "dispo:unterkunft")).toBe(false);
  });

  it("sous la clé (vert) : qui place est prévenu, sous le préfixe de la famille ; le MA ne reçoit qu'avec un identifiant", () => {
    AN();
    const r = freigabeGlocken({ entscheidungen: [E(), E({ id: "d2", mitarbeiterId: "m10", mitarbeiterName: "Tobi Test" })], mitarbeiter: LEUTE, heute: "2026-11-01" });
    expect(r.lot.map((n) => [n.an, n.id, n.typ])).toEqual([
      ["dispo:unterkunft", "uk-freigabe:ohne-id:d1", "unterkunft_freigegeben"],
      ["ma:m10", "uk-freigabe:d2", "unterkunft_freigegeben"],
    ]);
    expect(r.lot[0].titel).toBe("Unterkunft freigegeben — Mitarbeiter-ID fehlt");
    expect(r.lot[0].text).toContain("Ohne Konto · BS-Nord");
    expect(r.sollIds).toEqual(["uk-freigabe:ohne-id:d1", "uk-freigabe:d2"]);
    expect(r.ohneKonto).toEqual(["d1"]);
    expect(r.lot.some((n) => /^ma:[^m]/.test(n.an) || n.an === "ma:Ohne Konto")).toBe(false);
  });

  it("revue (2) : un dossier historique (bis, sinon von, avant aujourd'hui) ne sonne pas — rouge sans la borne, vert avec", () => {
    AN();
    const alt = E({ id: "d3", von: "2026-01-05", bis: "2026-01-09" });
    const offen = E({ id: "d4", von: "2099-01-05", bis: "" });
    const r = freigabeGlocken({ entscheidungen: [alt, E(), offen], mitarbeiter: LEUTE, heute: "2026-11-04" });
    expect(r.lot.map((n) => n.id)).toEqual(["uk-freigabe:ohne-id:d1", "uk-freigabe:ohne-id:d4"]);
    expect(r.ohneKonto).toEqual(["d3", "d1", "d4"]);
    expect(freigabeGlocken({ entscheidungen: [E()], mitarbeiter: LEUTE, heute: "2026-11-07" }).lot).toEqual([]);   // bis = 06.11 : passé
  });

  it("AUS à l'octet : sans clé, la sortie est celle de kreis:false", () => {
    const x = { entscheidungen: [E(), E({ id: "d2", mitarbeiterId: "m10" })], mitarbeiter: LEUTE };
    expect(freigabeGlocken(x)).toEqual(freigabeGlocken({ ...x, kreis: false }));
  });
});
