// n°108 — Projekte & Nachträge : la logique pure, éprouvée.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  projektIst, budgetStand, budgetHinweis, nachtragKandidaten, gehoertZuProjekt,
  preisVon, naechsteNachtragNr, unbekannteNummern, fnCode, mitIstKorrektur,
  baustellenRegister, baustellenVorschlaegeFuerProjekt,
} from "../logic.js";
import { projekteRepository } from "../repository.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const woche = (status = "", pnr = "P-1") => ({ tag: "10.08-16.08.26", monday: MONTAG, blocks: [{
  addr: "", rechnr: "", titles: ["Hbf Speyer", "", "", "", "", "", ""],
  days: [{ uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-1", status, pnr, ...tagFelder },
    ...Array(6).fill(leerTag)],
  pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "Lili", abgerechnet: "", auto: "" },
    ...Array(6).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] }],
  mat: [{ tag: 0, name: "ATWS", menge: 6, status: "", standort: "" }],
}] });

const projekt = { id: "pj1", titel: "Maßnahme Speyer", kunde: "DB InfraGO", pnr: "P-1",
  anrs: ["A-9"], zeitraum: { von: "2026-08-01", bis: "2026-08-31" },
  budget: { gesamt: 1000 }, preise: { 100: 60 }, sollStunden: { 100: 5 },
  sollMaterial: [{ name: "ATWS", menge: 4 }] };

describe("l'appartenance et les prix", () => {
  it("par Projekt-Nr d'abord, sinon par A-Nummer — jamais par Kunde seul", () => {
    expect(gehoertZuProjekt(projekt, { pnr: "p-1", anr: "" })).toBe(true);
    expect(gehoertZuProjekt(projekt, { pnr: "", anr: "A-9" })).toBe(true);
    expect(gehoertZuProjekt(projekt, { pnr: "", anr: "A-2", kunde: "DB InfraGO" })).toBe(false);
  });
  it("le prix : projet d'abord, catalogue du Kunde sinon, 0 en dernier", () => {
    expect(preisVon(projekt, { 100: 50 }, "100")).toBe(60);
    expect(preisVon({ preise: {} }, { 100: 50 }, "100")).toBe(50);
    expect(preisVon({}, {}, "100")).toBe(0);
    expect(fnCode("100 SI")).toBe("100");
  });
});

describe("le IST et le budget", () => {
  it("7,5 h × 60 € = 450 € consommés, classés KW/Monat/Jahr, matériel compté", () => {
    const ist = projektIst({ weeks: [woche()], projekt, katalogKunde: {} });
    expect(ist.stunden["100"]).toBe(7.5);
    expect(ist.verbraucht).toBe(450);
    expect(ist.perioden.kw[0].key).toBe("10.08-16.08.26");
    expect(ist.perioden.monat[0].key).toBe("2026-08");
    expect(ist.perioden.jahr[0].key).toBe("2026");
    expect(ist.perioden.kw[0].baustellen[0].titel).toBe("Hbf Speyer");
    expect(ist.material.ATWS).toBe(6);
    const b = budgetStand(projekt, ist);
    expect(b.rest).toBe(550);
    expect(b.stufe).toBe("ok");
  });
  it("un Storniert ne consomme rien", () => {
    const ist = projektIst({ weeks: [woche("Storniert")], projekt, katalogKunde: {} });
    expect(ist.verbraucht).toBe(0);
    expect(ist.schichten).toBe(0);
  });
});

describe("les candidats Nachtrag — la machine détecte", () => {
  it("heures au-delà du Soll : 7,5 h faites, 5 h vereinbart → 2,5 h × 60 €", () => {
    const ist = projektIst({ weeks: [woche()], projekt, katalogKunde: {} });
    const k = nachtragKandidaten({ projekt, ist, katalogKunde: {}, vorhandene: [] });
    const st = k.find((x) => x.ref === "st:100");
    expect(st.menge).toBe(2.5);
    expect(st.betrag).toBe(150);
  });
  it("matériel au-delà du prévu : 6 planifiés, 4 vereinbart", () => {
    const ist = projektIst({ weeks: [woche()], projekt, katalogKunde: {} });
    const k = nachtragKandidaten({ projekt, ist, katalogKunde: {}, vorhandene: [] });
    expect(k.some((x) => x.ref === "mat:atws" && x.menge === 2)).toBe(true);
  });
  it("« quand il y a le Ausfallschicht ça coupe toujours » — bezahlt = candidat chiffré", () => {
    const ist = projektIst({ weeks: [woche("Ausfallschicht bezahlt")], projekt, katalogKunde: {} });
    expect(ist.ausfaelle).toHaveLength(1);
    const k = nachtragKandidaten({ projekt, ist, katalogKunde: {}, vorhandene: [] });
    const af = k.find((x) => x.typ === "ausfall");
    expect(af.betrag).toBe(450);
  });
  it("hors Zeitraum → candidat ; un candidat déjà erfasst ne se repropose pas", () => {
    const eng = { ...projekt, zeitraum: { von: "2026-09-01", bis: "2026-09-30" } };
    const ist = projektIst({ weeks: [woche()], projekt: eng, katalogKunde: {} });
    let k = nachtragKandidaten({ projekt: eng, ist, katalogKunde: {}, vorhandene: [] });
    const zt = k.find((x) => x.typ === "zeitraum");
    expect(zt).toBeTruthy();
    k = nachtragKandidaten({ projekt: eng, ist, katalogKunde: {},
      vorhandene: [{ projektId: "pj1", ref: zt.ref, status: "erfasst" }] });
    expect(k.some((x) => x.ref === zt.ref)).toBe(false);
  });
  // n°116 (13.08) : le budget alerte TOUJOURS — mais plus comme candidat
  // Nachtrag. « Le budget se remplit » se pilote ; ça ne se facture pas.
  it("le budget alerte à 80 % — hors de la liste des candidats", () => {
    const klein = { ...projekt, budget: { gesamt: 500 }, sollStunden: { 100: 99 } };
    const ist = projektIst({ weeks: [woche()], projekt: klein, katalogKunde: {} });
    const k = nachtragKandidaten({ projekt: klein, ist, katalogKunde: {}, vorhandene: [] });
    expect(k.some((x) => x.typ === "budget"), "plus de bouton « Als Nachtrag erfassen »").toBe(false);
    const h = budgetHinweis({ projekt: klein, ist });
    expect(h, "mais l'information ne se perd pas").toBeTruthy();
    expect(h.stufe).toBe("warnung");
  });
});

describe("n°109 — le Ist se corrige à la main, l'unité voyage avec le matériel", () => {
  it("la correction REMPLACE le plan pour ce code — budget et candidats suivent", () => {
    const planIst = projektIst({ weeks: [woche()], projekt, katalogKunde: {} });
    expect(planIst.stunden["100"]).toBe(7.5);
    const eff = mitIstKorrektur(planIst, { ...projekt, istKorrektur: { 100: 10 } }, {});
    expect(eff.stunden["100"]).toBe(10);
    expect(eff.verbraucht).toBe(600);       // 10 h × 60 €
    expect(eff.korrigiert).toBe(true);
    const k = nachtragKandidaten({ projekt: { ...projekt, istKorrektur: { 100: 10 } },
      ist: eff, katalogKunde: {}, vorhandene: [] });
    expect(k.find((x) => x.ref === "st:100").menge).toBe(5); // 10 réels − 5 vereinbart
    // champ vidé (undefined) = retour à l'automatique
    const zurueck = mitIstKorrektur(planIst, { ...projekt, istKorrektur: { 100: undefined } }, {});
    expect(zurueck.stunden["100"]).toBe(7.5);
    expect(zurueck.korrigiert).toBe(false);
  });

  it("l'unité du matériel fait l'aller-retour pack/unpack — et le vieux format lit vide", async () => {
    const { packWeek, unpackWeek } = await import("../../../lib/woche.js");
    const w = woche();
    w.blocks[0].mat[0].einheit = "Meter";
    const rund = unpackWeek(packWeek(w));
    expect(rund.blocks[0].mat[0].einheit).toBe("Meter");
    expect(rund.blocks[0].mat[0].menge).toBe(6);
    const alt = packWeek(w);
    alt.blocks[0].m = alt.blocks[0].m.map((a) => a.slice(0, 5)); // format d'avant n°109
    expect(unpackWeek(alt).blocks[0].mat[0].einheit).toBe("");
  });
});

describe("le Baustellen-Register — classement STRICT (n°111)", () => {
  it("groupe par Kunde, porte tous les numéros et compte Schichten + Wochen", () => {
    const w = woche();
    w.blocks[0].days[0].shareId = "SH-1"; w.blocks[0].days[0].sap = "SAP-9";
    const reg = baustellenRegister({ weeks: [w] });
    expect(reg).toHaveLength(1);
    expect(reg[0].kunde).toBe("DB InfraGO");
    const e = reg[0].eintraege[0];
    expect(e.baustelle).toBe("Hbf Speyer");
    expect(e.pnrs).toEqual(["P-1"]);
    expect(e.anrs).toEqual(["A-1"]);
    expect(e.shareIds).toEqual(["SH-1"]);
    expect(e.saps).toEqual(["SAP-9"]);
    expect(e.schichten).toBe(1);
    expect(e.wochen).toEqual(["10.08-16.08.26"]);
  });

  it("MÊME NOM, un jour avec Projekt-Nr et un sans → UNE seule ligne (le doublon vu en live)", () => {
    const w1 = woche();                                  // Hbf Speyer · P-1 · A-1
    const w2 = woche();
    w2.tag = "17.08-23.08.26";
    w2.blocks[0].days[0].pnr = "";                       // même nom, SANS pnr
    w2.blocks[0].days[0].anr = "A-2";
    const reg = baustellenRegister({ weeks: [w1, w2] });
    expect(reg[0].eintraege).toHaveLength(1);
    const e = reg[0].eintraege[0];
    expect(e.anrs).toEqual(["A-1", "A-2"]);
    expect(e.pnrs).toEqual(["P-1"]);
    expect(e.schichten).toBe(2);
    expect(e.wochen).toEqual(["10.08-16.08.26", "17.08-23.08.26"]);
  });

  it("NOMS différents mais MÊME A-Nummer → fusion ; la casse ne sépare jamais", () => {
    const w1 = woche();
    const w2 = woche();
    w2.tag = "17.08-23.08.26";
    w2.blocks[0].titles[0] = "HBF SPEYER Gleis 4";       // autre nom
    w2.blocks[0].days[0].anr = "a-1";                    // même A-Nr, autre casse
    w2.blocks[0].days[0].pnr = "";
    const reg = baustellenRegister({ weeks: [w1, w2] });
    expect(reg[0].eintraege).toHaveLength(1);
    expect(reg[0].eintraege[0].namen).toHaveLength(2);
  });

  it("fusion TRANSITIVE : A~B par le nom, B~C par l'A-Nummer → une seule ligne", () => {
    const w1 = woche();                                  // "Hbf Speyer" · A-1
    const w2 = woche(); w2.tag = "17.08-23.08.26";
    w2.blocks[0].days[0].anr = "A-99"; w2.blocks[0].days[0].pnr = ""; // "Hbf Speyer" · A-99
    const w3 = woche(); w3.tag = "24.08-30.08.26";
    w3.blocks[0].titles[0] = "Anderer Ort";
    w3.blocks[0].days[0].anr = "A-99"; w3.blocks[0].days[0].pnr = ""; // "Anderer Ort" · A-99
    const reg = baustellenRegister({ weeks: [w1, w2, w3] });
    expect(reg[0].eintraege).toHaveLength(1);
    expect(reg[0].eintraege[0].schichten).toBe(3);
  });

  it("des chantiers SANS lien restent des lignes séparées", () => {
    const w1 = woche();
    const w2 = woche(); w2.tag = "17.08-23.08.26";
    w2.blocks[0].titles[0] = "Ganz woanders";
    w2.blocks[0].days[0].anr = "A-777"; w2.blocks[0].days[0].pnr = "";
    const reg = baustellenRegister({ weeks: [w1, w2] });
    expect(reg[0].eintraege).toHaveLength(2);
  });

  it("un jour sans Kunde tombe dans « — ohne Kunde — », jamais perdu", () => {
    const w = woche();
    w.blocks[0].days[0].kunde = "";
    const reg = baustellenRegister({ weeks: [w] });
    expect(reg[0].kunde).toBe("— ohne Kunde —");
  });
});

describe("n°112 — le projet propose ses Baustellen, et accepte la main", () => {
  it("l'appartenance par NOM rattaché : un chantier SANS numéro entre dans le projet", () => {
    const p = { ...projekt, pnr: "", anrs: [], baustellen: ["Hbf Speyer"] };
    expect(gehoertZuProjekt(p, { pnr: "", anr: "", baustelle: "hbf speyer" })).toBe(true);
    expect(gehoertZuProjekt(p, { pnr: "", anr: "", baustelle: "Anderer Ort" })).toBe(false);
  });

  it("les Vorschläge : les chantiers du MÊME Kunde qui n'appartiennent pas encore", () => {
    const w1 = woche();                                   // Hbf Speyer · A-1 · P-1 (appartient)
    const w2 = woche(); w2.tag = "17.08-23.08.26";
    w2.blocks[0].titles[0] = "Gleisbau Nord";
    w2.blocks[0].days[0].anr = "A-500"; w2.blocks[0].days[0].pnr = "";
    const v = baustellenVorschlaegeFuerProjekt({ weeks: [w1, w2], projekt });
    expect(v).toHaveLength(1);
    expect(v[0].baustelle).toBe("Gleisbau Nord");
    // un AUTRE Kunde ne se propose jamais
    const w3 = woche(); w3.tag = "24.08-30.08.26";
    w3.blocks[0].titles[0] = "Fremder Ort"; w3.blocks[0].days[0].kunde = "Leonhard Weiss";
    w3.blocks[0].days[0].anr = "A-900"; w3.blocks[0].days[0].pnr = "";
    const v2 = baustellenVorschlaegeFuerProjekt({ weeks: [w1, w2, w3], projekt });
    expect(v2.some((x) => x.baustelle === "Fremder Ort")).toBe(false);
  });

  it("une Baustelle übernommen (nom au projet) cesse d'être proposée", () => {
    const w1 = woche();
    const w2 = woche(); w2.tag = "17.08-23.08.26";
    w2.blocks[0].titles[0] = "Gleisbau Nord";
    w2.blocks[0].days[0].anr = "A-500"; w2.blocks[0].days[0].pnr = "";
    const p = { ...projekt, baustellen: ["Gleisbau Nord"] };
    expect(baustellenVorschlaegeFuerProjekt({ weeks: [w1, w2], projekt: p })).toHaveLength(0);
    // et son Ist compte désormais dans le projet
    const ist = projektIst({ weeks: [w1, w2], projekt: p, katalogKunde: {} });
    expect(ist.schichten).toBe(2);
  });
});

describe("le circuit du Nachtrag (repository)", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

  // §9.3 : le circuit passe par la PRÜFUNG — on ne soumet pas au client ce
  // que personne n'a relu — et seule la Geschäftsführung tranche.
  it("erfasst → pruefung → eingereicht → genehmigt → abgerechnet — et jamais de saut", async () => {
    const p = await projekteRepository.anlegen({ titel: "T", kunde: "DB", pnr: "P-9" }, "PM");
    const n = await projekteRepository.nachtragErfassen({ projektId: p.id, typ: "stunden",
      betreff: "2,5 h über Soll", menge: 2.5, einheit: "h", betrag: 150 }, "PM");
    expect(n.nr).toBe("N-001");
    await expect(projekteRepository.nachtragStatus(n.id, "abgerechnet", "PM"))
      .rejects.toThrow(/nicht vorgesehen/);
    // sauter la relecture n'est pas permis non plus
    await expect(projekteRepository.nachtragStatus(n.id, "eingereicht", "PM"))
      .rejects.toThrow(/nicht vorgesehen/);
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM");
    // un profil qui n'est pas la Geschäftsführung ne décide pas
    await expect(projekteRepository.nachtragStatus(n.id, "genehmigt", "PM"))
      .rejects.toThrow(/Geschäftsführung/);
    await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "", { istGf: true });
    // 30.10.2026 · QCM K21.17 — « abgerechnet » porte son numéro de facture.
    // Sans lui, le pas est refusé ; le saut interdit plus haut reste refusé
    // POUR CE QU'IL EST (« nicht vorgesehen »), pas pour un champ manquant.
    await expect(projekteRepository.nachtragStatus(n.id, "abgerechnet", "PM"))
      .rejects.toThrow(/Rechnungsnummer/);
    const fertig = await projekteRepository.nachtragStatus(n.id, "abgerechnet", "PM", "",
      { rechnungNr: "RE-2026-0001" });
    expect(fertig.status).toBe("abgerechnet");
    expect(fertig.rechnungNr).toBe("RE-2026-0001");
    // L'encaissement est un AUTRE fait, et il est facultatif : rien n'a été
    // encaissé ici, et le Nachtrag est pourtant complet.
    expect(fertig.zahlungen).toBeUndefined();
    expect(fertig.verlauf).toHaveLength(4);
  });

  // Le trou que ce branchement ferme : la table écrite en dur dans le
  // repository ne connaissait pas « pruefung » — tout Nachtrag qui y arrivait
  // n'en sortait plus jamais.
  it("un Nachtrag en Prüfung peut repartir — vers l'avant comme vers l'arrière", async () => {
    const p = await projekteRepository.anlegen({ titel: "T", kunde: "DB", pnr: "P-9" }, "PM");
    const n = await projekteRepository.nachtragErfassen({ projektId: p.id, typ: "frei",
      betreff: "X", betrag: 10 }, "PM");
    await projekteRepository.nachtragStatus(n.id, "pruefung", "PM");
    const zurueck = await projekteRepository.nachtragStatus(n.id, "erfasst", "PM");
    expect(zurueck.status).toBe("erfasst");
  });

  it("le catalogue par Kunde se règle et se lit", async () => {
    await projekteRepository.katalogSetzen("DB InfraGO", "100", 58, "PM");
    const kat = await projekteRepository.kataloge();
    expect(kat["DB InfraGO"]["100"]).toBe(58);
  });

  it("les numéros du plan SANS projet deviennent des Vorschläge", () => {
    const v = unbekannteNummern({ weeks: [woche("", "P-NEU")], projekte: [projekt] });
    expect(v).toHaveLength(1);
    expect(v[0].pnr).toBe("P-NEU");
  });

  it("la numérotation court par projet : N-001, N-002", async () => {
    expect(naechsteNachtragNr([{ projektId: "x" }, { projektId: "y" }], "x")).toBe("N-002");
  });
});
