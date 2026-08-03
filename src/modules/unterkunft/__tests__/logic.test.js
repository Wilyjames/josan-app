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

  it("les garde-fous refusent l'insaisissable", async () => {
    await expect(unterkunftRepository.anlegen({ name: "" }, "X")).rejects.toThrow(/Name/);
    await expect(unterkunftRepository.anlegen({ name: "A", plaetze: -2 }, "X")).rejects.toThrow(/Plätze/);
    expect(unterkunftFehler({ name: "A", kostenMonat: -1 })).toMatch(/negativ/);
    const u = await unterkunftRepository.anlegen({ name: "B" }, "X");
    await expect(unterkunftRepository.belegen(u.id, { maId: "m1" }, "X")).rejects.toThrow(/von/);
  });
});
