// ============================================================
//  UNTERKUNFT — cahier §9 (Bloc 3.1)
//
//  « …le repérage de ce qui coûte pour rien : logements vides, sous-occupés,
//    devenus inutiles après un changement de planning, contrats qui expirent. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  belegungAm, auslastungAm, maUnterkunftAm, kostenJeKopf,
  verschwendung, doppelBelegungen, unterkunftFehler,
  monateVon, zahlungsStand, aktivAb, tagVorher, unterkunftFuerBaustelle,
} from "../logic.js";
import { unterkunftRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const WOHNUNG = {
  id: "u1", name: "WG Speyer", adresse: "Hauptstr. 1, 67346 Speyer",
  baustelle: "Speyer Bf", entfernungKm: 3, plaetze: 4, kostenMonat: 1200,
  vertragsEnde: "", belegungen: [
    { id: "b1", maId: "m1", name: "Anna", von: "2026-08-01", bis: "" },
    { id: "b2", maId: "m2", name: "Bernd", von: "2026-08-01", bis: "2026-08-10" },
  ],
};

describe("occupation, capacité, coût par tête", () => {
  it("qui dort là, à quelle date — bornes incluses, période ouverte comprise", () => {
    expect(belegungAm(WOHNUNG, "2026-08-05")).toHaveLength(2);
    expect(belegungAm(WOHNUNG, "2026-08-10"), "le dernier jour compte").toHaveLength(2);
    expect(belegungAm(WOHNUNG, "2026-08-11"), "Bernd est parti").toHaveLength(1);
    expect(belegungAm(WOHNUNG, "2026-07-31"), "avant l'entrée : personne").toHaveLength(0);
  });

  it("taux d'occupation et coût par tête", () => {
    expect(auslastungAm(WOHNUNG, "2026-08-05"), "2 sur 4").toBe(0.5);
    expect(kostenJeKopf(WOHNUNG, "2026-08-05"), "1200 € / 2").toBe(600);
    expect(kostenJeKopf(WOHNUNG, "2026-08-11"), "seul : tout le loyer").toBe(1200);
    expect(auslastungAm({ ...WOHNUNG, plaetze: 0 }, "2026-08-05"), "sans capacité : pas de taux inventé").toBeNull();
  });

  it("la 🏠 du plan : où dort ce Mitarbeiter ce jour-là", () => {
    const t = maUnterkunftAm([WOHNUNG], "m1", "2026-08-05");
    expect(t.unterkunft.name).toBe("WG Speyer");
    expect(maUnterkunftAm([WOHNUNG], "Bernd", "2026-08-05"), "par nom aussi").toBeTruthy();
    expect(maUnterkunftAm([WOHNUNG], "m2", "2026-08-11"), "parti : plus de 🏠").toBeNull();
  });
});

describe("le repérage — ce qui coûte pour rien", () => {
  it("① un logement VIDE qui coûte est dénoncé", () => {
    const leer = { ...WOHNUNG, id: "u2", name: "Leerstand", belegungen: [] };
    const f = verschwendung([leer], { datum: "2026-08-05" });
    expect(f.some((x) => x.typ === "leer" && x.kostenMonat === 1200)).toBe(true);
  });

  it("② sous-occupé : moins de la moitié des places — avec le coût par tête", () => {
    const halb = { ...WOHNUNG, plaetze: 8 }; // 2/8
    const f = verschwendung([halb], { datum: "2026-08-05" });
    const u = f.find((x) => x.typ === "unterbelegt");
    expect(u.belegt).toBe(2);
    expect(u.kostenJeKopf).toBe(600);
  });

  it("③ le chantier a disparu du plan : le logement est devenu inutile", () => {
    const f = verschwendung([WOHNUNG], { datum: "2026-08-05", baustellenAktiv: ["Mannheim Hbf"] });
    expect(f.some((x) => x.typ === "unnoetig")).toBe(true);
    const ok = verschwendung([WOHNUNG], { datum: "2026-08-05", baustellenAktiv: ["Speyer Bf"] });
    expect(ok.some((x) => x.typ === "unnoetig"), "chantier actif : rien à dire").toBe(false);
  });

  it("④ contrat qui expire : prévenu AVANT l'échéance ; périmé : dénoncé", () => {
    const bald = { ...WOHNUNG, vertragsEnde: "2026-09-01" };
    const f = verschwendung([bald], { datum: "2026-08-05" });
    const w = f.find((x) => x.typ === "vertrag_endet");
    expect(w.tage).toBe(27);
    const vorbei = { ...WOHNUNG, vertragsEnde: "2026-07-01" };
    expect(verschwendung([vorbei], { datum: "2026-08-05" })
      .some((x) => x.typ === "vertrag_abgelaufen")).toBe(true);
  });

  it("un Mitarbeiter dans DEUX logements le même jour : signalé, jamais absorbé", () => {
    const zweite = { ...WOHNUNG, id: "u3", name: "Pension B",
      belegungen: [{ id: "b9", maId: "m1", name: "Anna", von: "2026-08-01", bis: "" }] };
    const d = doppelBelegungen([WOHNUNG, zweite], "2026-08-05");
    expect(d).toHaveLength(1);
    expect(d[0].orte.sort()).toEqual(["Pension B", "WG Speyer"]);
  });
});

describe("le suivi des paiements — Wortlaut 45", () => {
  const HAUS = { id: "u1", name: "WG Speyer", kostenMonat: 1200, vertragsBeginn: "2026-06-15",
    belegungen: [], zahlungen: [
      { id: "z1", monat: "2026-06", betrag: 1200 },
      { id: "z2", monat: "2026-07", betrag: 600 },
    ] };
  it("les mois de vie : du début du contrat jusqu'au mois courant (ou au terme)", () => {
    expect(monateVon(HAUS, "2026-08")).toEqual(["2026-06", "2026-07", "2026-08"]);
    expect(monateVon({ ...HAUS, vertragsEnde: "2026-07-31" }, "2026-08"),
      "le terme du contrat arrête la chaîne").toEqual(["2026-06", "2026-07"]);
  });

  it("sans vertragsBeginn : la vie commence à la première occupation", () => {
    const u = { id: "x", kostenMonat: 900, belegungen: [{ von: "2026-07-10", bis: "" }], zahlungen: [] };
    expect(aktivAb(u)).toBe("2026-07");
    expect(aktivAb({ id: "y", belegungen: [], zahlungen: [] }), "rien : pas de vie inventée").toBeNull();
  });

  it("attendu contre payé : bezahlt · teilweise · offen — et la somme des arriérés", () => {
    const s = zahlungsStand(HAUS, "2026-08");
    expect(s.zeilen.map((z) => z.status)).toEqual(["bezahlt", "teilweise", "offen"]);
    expect(s.summeOffen, "600 (juillet) + 1200 (août)").toBe(1800);
  });

  it("sans kostenMonat, rien n'est « attendu » — zéro chiffre inventé", () => {
    expect(zahlungsStand({ id: "x", zahlungen: [] }, "2026-08")).toEqual({ zeilen: [], summeOffen: 0 });
  });

  it("tagVorher et la suggestion de logement du chantier", () => {
    expect(tagVorher("2026-08-01"), "veille à cheval sur le mois").toBe("2026-07-31");
    const u = { id: "u9", name: "P B", baustelle: "Speyer Bf", plaetze: 2, belegungen: [] };
    expect(unterkunftFuerBaustelle([u], "speyer bf", "2026-08-05").id).toBe("u9");
    expect(unterkunftFuerBaustelle([u], "Mannheim", "2026-08-05")).toBeNull();
  });
});

describe("le repository — chaque acte tracé (cahier §1)", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

  it("anlegen → belegen → freigeben → loeschen : le Verlauf raconte tout", async () => {
    const u = await unterkunftRepository.anlegen({ name: "WG Test", plaetze: 3, kostenMonat: 900 }, "Dispo");
    const b = await unterkunftRepository.belegen(u.id, { maId: "m1", name: "Anna", von: "2026-08-01" }, "Dispo");
    await unterkunftRepository.freigeben(u.id, b.id, "2026-08-20", "Dispo");
    await unterkunftRepository.loeschen(u.id, "Dispo", "Baustelle beendet");
    const v = await verlaufListe("unterkunft");
    expect(v.map((x) => x.aktion)).toEqual(["geloescht", "freigegeben", "belegt", "angelegt"]);
    expect(v[1].vorher, "ancien → nouveau statut sur la clôture").toBe("offen");
    expect(v[1].nachher).toBe("2026-08-20");
    expect(v[0].grund, "la suppression porte son motif").toBe("Baustelle beendet");
    expect(await unterkunftRepository.liste()).toEqual([]);
  });

  it("la COLONNE de l'Einsatztabelle : setzen par jour, l'ancien logement s'ajuste (45bis)", async () => {
    const a = await unterkunftRepository.anlegen({ name: "WG A" }, "Dispo");
    const b = await unterkunftRepository.anlegen({ name: "Pension B" }, "Dispo");
    // Anna vit en WG A depuis le 01.08, période ouverte.
    await unterkunftRepository.belegen(a.id, { maId: "m1", name: "Anna", von: "2026-08-01" }, "Dispo");
    // Le planificateur la met en Pension B pour le 10.08 (depuis la colonne).
    await unterkunftRepository.tagSetzen({ maId: "m1", name: "Anna", datum: "2026-08-10", unterkunftId: b.id }, "Einsatzplanung");
    const liste = await unterkunftRepository.liste();
    const wgA = liste.find((x) => x.id === a.id), penB = liste.find((x) => x.id === b.id);
    expect(wgA.belegungen[0].bis, "① la période ouverte de WG A se ferme la veille — déménagée").toBe("2026-08-09");
    expect(penB.belegungen[0], "② la journée existe en Pension B").toMatchObject({ von: "2026-08-10", bis: "2026-08-10" });
    // Retirer la journée : la colonne revient à « — ».
    await unterkunftRepository.tagSetzen({ maId: "m1", name: "Anna", datum: "2026-08-10", unterkunftId: null }, "Einsatzplanung");
    const danach = await unterkunftRepository.liste();
    expect(danach.find((x) => x.id === b.id).belegungen, "③ la journée est partie").toHaveLength(0);
  });

  it("périodes RÉGLABLES : von/bis se modifient après coup — tracé ancien → nouveau", async () => {
    const u = await unterkunftRepository.anlegen({ name: "WG C" }, "Dispo");
    const b = await unterkunftRepository.belegen(u.id, { name: "Fremdmonteur Karl", von: "2026-08-01" }, "Dispo");
    await unterkunftRepository.belegungAendern(u.id, b.id, { von: "2026-08-03", bis: "2026-08-20" }, "Verwaltung");
    const nb = (await unterkunftRepository.liste())[0].belegungen[0];
    expect([nb.von, nb.bis]).toEqual(["2026-08-03", "2026-08-20"]);
    const v = await verlaufListe("unterkunft");
    expect(v[0].aktion).toBe("belegung_geaendert");
    expect(v[0].vorher).toBe("2026-08-01→offen");
    expect(v[0].nachher).toBe("2026-08-03→2026-08-20");
    await expect(unterkunftRepository.belegungAendern(u.id, b.id, { bis: "2026-08-01" }, "V"))
      .rejects.toThrow(/vor dem Beginn/);
  });

  it("les paiements s'enregistrent, se tracent, se refusent sans montant", async () => {
    const u = await unterkunftRepository.anlegen({ name: "WG D", kostenMonat: 900, vertragsBeginn: "2026-08-01" }, "Dispo");
    await unterkunftRepository.zahlungErfassen(u.id, { monat: "2026-08", betrag: 900, bezahltAm: "2026-08-03" }, "Verwaltung");
    const stand = zahlungsStand((await unterkunftRepository.liste())[0], "2026-08");
    expect(stand.zeilen[0].status).toBe("bezahlt");
    expect(stand.summeOffen).toBe(0);
    await expect(unterkunftRepository.zahlungErfassen(u.id, { monat: "2026-09" }, "V"))
      .rejects.toThrow(/Betrag/);
    const v = await verlaufListe("unterkunft");
    expect(v[0].aktion).toBe("zahlung_erfasst");
  });

  it("les garde-fous refusent l'insaisissable", async () => {
    await expect(unterkunftRepository.anlegen({ name: "" }, "X")).rejects.toThrow(/Name/);
    await expect(unterkunftRepository.anlegen({ name: "A", plaetze: -2 }, "X")).rejects.toThrow(/Plätze/);
    expect(unterkunftFehler({ name: "A", kostenMonat: -1 })).toMatch(/negativ/);
    const u = await unterkunftRepository.anlegen({ name: "B" }, "X");
    await expect(unterkunftRepository.belegen(u.id, { maId: "m1" }, "X")).rejects.toThrow(/von/);
  });
});

// ============================================================
//  Bloc 24 — le module gère TOUS les champs de la mission et détecte
//  aussi les Unterkünfte INUTILES (vides ET sans chantier actif).
// ============================================================
describe("Bloc 24 — champs complets et détection « nutzlos »", () => {
  it("kontakt, eigentümer, remarques et documents sont persistés", async () => {
    const u = await unterkunftRepository.anlegen({
      name: "Pension Adler", adresse: "Bahnhofstr. 2, 67346 Speyer",
      plaetze: 6, kostenMonat: 900,
      kontakt: "0176 555 001 / adler@mail.de", eigentuemer: "Fam. Adler",
      notiz: "Frühstück inklusive", dateien: ["f-vertrag-1"],
    }, "Verwaltung");
    expect(u.kontakt).toBe("0176 555 001 / adler@mail.de");
    expect(u.eigentuemer).toBe("Fam. Adler");
    expect(u.notiz).toBe("Frühstück inklusive");
    expect(u.dateien).toEqual(["f-vertrag-1"]);
  });

  it("nutzlos : vide ET sans chantier actif — distinct de « unnoetig » et de « leer »", () => {
    const leerOhne = { id: "u9", name: "Leer & ohne", plaetze: 4, kostenMonat: 800,
      baustelle: "", belegungen: [] };
    const leerInaktiv = { id: "u8", name: "Leer & inaktiv", plaetze: 4, kostenMonat: 700,
      baustelle: "Alte Baustelle", belegungen: [] };
    const belegtInaktiv = { id: "u7", name: "Belegt & inaktiv", plaetze: 4, kostenMonat: 700,
      baustelle: "Alte Baustelle",
      belegungen: [{ maId: "m1", name: "Lili", von: "2026-01-01", bis: "" }] };
    const funde = verschwendung([leerOhne, leerInaktiv, belegtInaktiv],
      { datum: new Date("2026-08-04"), baustellenAktiv: ["Speyer Bf"] });
    const typen = (id) => funde.filter((f) => f.unterkunftId === id).map((f) => f.typ);
    expect(typen("u9"), "① vide sans chantier → leer + nutzlos").toEqual(
      expect.arrayContaining(["leer", "nutzlos"]));
    expect(typen("u8"), "② vide + chantier inactif → aussi unnoetig").toEqual(
      expect.arrayContaining(["leer", "unnoetig", "nutzlos"]));
    expect(typen("u7"), "③ occupée : unnoetig oui, nutzlos NON").toContain("unnoetig");
    expect(typen("u7")).not.toContain("nutzlos");
  });
});
