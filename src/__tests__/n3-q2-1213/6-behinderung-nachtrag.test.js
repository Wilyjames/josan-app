// ============================================================
//  N3 « reste Q2 », contre-audit 6.T7 (13.12.2026) — BAUTAGEBUCH : BEHINDERUNG → NACHTRAG-KANDIDAT (clé n3:q2_reste_1213).
//  Le manque (AUS, le comportement d'hier) : une Behinderung saisie au Bautagebuch est comptée (Assistent) et sonne chez
//  l'Einsatzleitung, mais elle ne devient JAMAIS un candidat de Nachtrag du projet — même passée en entrée, rien ne sort.
//  La correction (AN) :
//   ① chaque Behinderung d'une Baustelle du projet (gehoertZuProjekt) → un candidat « behinderung », ref `bh:<id>` ;
//      Menge 1 « Ereignis » et Betrag 0 sans heures ; heures saisies → Menge en h, Betrag = h × prix de la fonction ;
//   ② une autre Baustelle, une entrée archivée, une Behinderung sans id : rien ;
//   ③ un Nachtrag de même ref (erfasst, pruefung…) retire le candidat ; abgelehnt le rend ; storniert le rend sous G24 ;
//   ④ la lecture (bautagebuchFuerKandidaten) : 400 jours de Berlin, au mieux ([] sur refus) ; rien n'est jamais écrit.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { nachtragKandidaten, behinderungNachtragAn, NACHTRAG_TYP, NACHTRAG_G24_SCHALTER } from "../../modules/projekte/logic.js";
import { bautagebuchFuerKandidaten, BH_TAGE } from "../../modules/projekte/behinderungKandidaten.js";

const CLE = "n3:q2_reste_1213";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); });

const PROJEKT = { id: "p1", titel: "Gleisbau Nord (erfunden)", kunde: "Kunde A (erfunden)", pnr: "PN-77", baustellen: ["Bf Musterstadt (erfunden)"], sollStunden: {},
  preise: { "300": 52 } };
const IST = { stunden: {}, material: {}, ausserhalb: [], ausfaelle: [], gesamtStunden: 0 };
const BTB = [
  { id: "e1", baustelle: "Bf Musterstadt (erfunden)", tag: "2026-12-08", behinderungen: [
    { id: "b1", art: "sperrpause_verkuerzt", text: "Sperrpause 90 min später" },
    { id: "b2", art: "zug_verspaetet", text: "", stunden: "2,5", funktion: "300" },
  ] },
  { id: "e2", baustelle: "BF MUSTERSTADT (erfunden)", tag: "2026-12-09", behinderungen: [{ id: "b3", art: "material_fehlt", text: "Schwellen fehlen", stunden: 3 }] },
  { id: "e3", baustelle: "Andere Baustelle (erfunden)", tag: "2026-12-09", behinderungen: [{ id: "b4", art: "wetter", text: "Sturm" }] },
  { id: "e4", baustelle: "Bf Musterstadt (erfunden)", tag: "2026-12-01", archiviert_am: "2026-12-02T10:00:00Z", behinderungen: [{ id: "b5", art: "wetter", text: "" }] },
  { id: "e5", baustelle: "Bf Musterstadt (erfunden)", tag: "2026-12-10", behinderungen: [{ id: "", art: "wetter" }, null] },
];
const bh = (l) => l.filter((k) => k.typ === "behinderung");
const nt = (ref, status) => ({ id: `n-${ref}-${status}`, projektId: "p1", ref, status, betreff: "x" });

describe("① le manque (AUS) et la correction (AN)", () => {
  it("AUS (clé absente / « aus ») : aucune Behinderung ne devient candidat — la liste d'hier, à l'identique", () => {
    for (const k of [{}, { [CLE]: "aus" }]) {
      karte(k);
      expect(behinderungNachtragAn()).toBe(false);
      const ohne = nachtragKandidaten({ projekt: PROJEKT, ist: IST });
      expect(nachtragKandidaten({ projekt: PROJEKT, ist: IST, bautagebuch: BTB })).toEqual(ohne);
      expect(bh(ohne)).toEqual([]);
    }
  });
  it("AN : un candidat par Behinderung des Baustellen du projet ; Ereignis sans heures, h × prix avec", () => {
    karte({ [CLE]: "an" });
    const l = bh(nachtragKandidaten({ projekt: PROJEKT, ist: IST, bautagebuch: BTB }));
    expect(l.map((k) => k.ref).sort()).toEqual(["bh:b1", "bh:b2", "bh:b3"]);
    const b1 = l.find((k) => k.ref === "bh:b1");
    expect(b1).toEqual({ ref: "bh:b1", typ: "behinderung", typLabel: "Behinderung (Bautagebuch)",
      betreff: "08.12.2026 · Bf Musterstadt (erfunden) — Behinderung: Sperrpause verkürzt (Sperrpause 90 min später)", menge: 1, einheit: "Ereignis", betrag: 0, detail: "2026-12-08" });
    expect(l.find((k) => k.ref === "bh:b2")).toMatchObject({ menge: 2.5, einheit: "h", betrag: 130, betreff: "08.12.2026 · Bf Musterstadt (erfunden) — Behinderung: Zug verspätet" });
    expect(l.find((k) => k.ref === "bh:b3")).toMatchObject({ menge: 3, einheit: "h", betrag: 0 });   // heures sans fonction : pas de prix deviné
    expect(NACHTRAG_TYP.behinderung).toBe("Behinderung (Bautagebuch)");
  });
});

describe("② ce qui ne devient pas candidat", () => {
  it("autre Baustelle, entrée archivée, Behinderung sans id, projet sans Baustelle rattachée, pas d'entrée", () => {
    karte({ [CLE]: "an" });
    const refs = bh(nachtragKandidaten({ projekt: PROJEKT, ist: IST, bautagebuch: BTB })).map((k) => k.ref);
    expect(refs).not.toContain("bh:b4");
    expect(refs).not.toContain("bh:b5");
    expect(refs).toHaveLength(3);
    expect(bh(nachtragKandidaten({ projekt: { ...PROJEKT, baustellen: [] }, ist: IST, bautagebuch: BTB }))).toEqual([]);
    expect(bh(nachtragKandidaten({ projekt: PROJEKT, ist: IST }))).toEqual([]);
    expect(bh(nachtragKandidaten({ projekt: PROJEKT, ist: IST, bautagebuch: "kaputt" }))).toEqual([]);
  });
});

describe("③ le Nachtrag existant fait foi", () => {
  it("erfasst / pruefung / genehmigt retirent le candidat ; abgelehnt le rend ; storniert le rend sous G24 seulement", () => {
    karte({ [CLE]: "an" });
    const refs = (vorhandene) => bh(nachtragKandidaten({ projekt: PROJEKT, ist: IST, bautagebuch: BTB, vorhandene })).map((k) => k.ref).sort();
    for (const s of ["erfasst", "pruefung", "eingereicht", "genehmigt", "abgerechnet"]) expect(refs([nt("bh:b1", s)])).toEqual(["bh:b2", "bh:b3"]);
    expect(refs([nt("bh:b1", "abgelehnt")])).toEqual(["bh:b1", "bh:b2", "bh:b3"]);
    expect(refs([nt("bh:b1", "storniert")])).toEqual(["bh:b2", "bh:b3"]);
    karte({ [CLE]: "an", [NACHTRAG_G24_SCHALTER]: "an" });
    expect(refs([nt("bh:b1", "storniert")])).toEqual(["bh:b1", "bh:b2", "bh:b3"]);
    expect(refs([{ ...nt("bh:b1", "erfasst"), projektId: "p2" }])).toEqual(["bh:b1", "bh:b2", "bh:b3"]);   // le Nachtrag d'un autre projet ne bloque pas
  });
});

describe("④ la lecture", () => {
  it("400 jours de Berlin jusqu'à aujourd'hui ; un refus ou une réponse étrange → []", async () => {
    const liste = vi.fn(async () => BTB);
    expect(await bautagebuchFuerKandidaten({ jetzt: new Date("2026-12-13T23:30:00Z"), liste })).toEqual(BTB);
    expect(liste).toHaveBeenCalledWith("2025-11-09", "2026-12-14");   // 23:30 UTC = le 14 à Berlin
    expect(BH_TAGE).toBe(400);
    expect(await bautagebuchFuerKandidaten({ liste: async () => { throw Object.assign(new Error("Keine Berechtigung"), { code: "42501" }); } })).toEqual([]);
    expect(await bautagebuchFuerKandidaten({ liste: async () => null })).toEqual([]);
  });
});
