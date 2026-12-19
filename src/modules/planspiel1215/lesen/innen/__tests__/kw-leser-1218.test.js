// ============================================================
//  PLANSPIEL-2 · 18.12 — LA SEMAINE DES SIX LECTEURS (finanzen, fuhrpark, kraftstoff, material, signale, zwilling), contrat ../_kw.js.
//  Pour chacun : sans kw = à l'octet ; KW actuelle = l'état d'aujourd'hui + woche ; KW passée = le daté de la KW ; KW future = le plan.
//  Données : les fixtures des bancs (_daten.js) + deux petites listes ici (noms inventés). HEUTE = 2026-12-18 (KW 51).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { DOMAENEN, HEUTE } from "../ansicht/__tests__/_daten.js";
import { lesenInnenFinanzen, KW_REGEL as R_FIN } from "../finanzen.js";
import { lesenInnenMaterial, KW_REGEL as R_MAT } from "../material.js";
import { KW_REGEL as R_FZ } from "../fuhrpark.js";
import { KW_REGEL as R_KS } from "../kraftstoff.js";
import { KW_REGEL as R_SIG } from "../signale.js";
import { KW_REGEL as R_ZW } from "../zwilling.js";
import { mitKw, kwFenster, tagVon } from "../_kw.js";
import { kwGrenzen, inKw, ueberlapptKw } from "../kw.js";
import { regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const rechnreg = () => ({ stand: "2026-12-15T10:00:00Z", rows: [
  { nr: "RE-1", datum: "2026-11-02", faellig: "2026-12-02", netto: 1000, brutto: 1190, eingB: 0, offen: 1190, kunde: "DB Netz AG" },
  { nr: "RE-2", datum: "2026-12-10", faellig: "2027-01-09", netto: 500, brutto: 595, eingB: 0, offen: 595, kunde: "DB Netz AG" },
  { nr: "RE-3", datum: "2026-12-09", faellig: "2027-01-08", netto: 200, brutto: 238, eingB: 238, offen: 0, kunde: "Stadt X" },
  { nr: "RE-7", datum: "2026-12-01", netto: 10, lohn: 4444.44, stundenlohn: 33.33, vorschuss: 222.22 },
] });
const uebersichtMat = () => ({
  inventar: [{ id: "art-1", name: "Warnbake", bestand: 3, mindest: 10 }],
  bewegungen: [
    { id: "b1", artikelId: "art-1", typ: "ausgabe", menge: 1, einheitNr: 7, empfaengerId: "ma-1", ts: "2026-12-09T06:00:00Z" },
    { id: "b2", artikelId: "art-1", typ: "verlust", menge: 1, ts: "2026-12-16T06:00:00Z" },
  ],
  nichtErhalten: [{ id: "n1", artikelId: "art-1", datum: "2026-12-10", menge: 4, gemeldetAm: "2026-12-10T07:00:00Z" }],
});
const LESER = {
  finanzen: [(o = {}) => lesenInnenFinanzen({ rechnreg: rechnreg(), signale: [{ code: "rechnung_fehlt" }] }, { profil: "chefin", heute: HEUTE, rechte: ["finanzen"], ...o }), R_FIN],
  fuhrpark: [DOMAENEN.fuhrpark, R_FZ],
  kraftstoff: [DOMAENEN.kraftstoff, R_KS],
  material: [(o = {}) => lesenInnenMaterial({ uebersicht: uebersichtMat(), mitarbeiter: [{ id: "ma-1", name: "Erika Muster" }] }, { profil: "material", heute: HEUTE, rechte: ["material"], ...o }), R_MAT],
  signale: [DOMAENEN.signale, R_SIG],
  zwilling: [DOMAENEN.zwilling, R_ZW],
};
const ids = (r) => r.objekte.map((o) => o.id);
const ohneWoche = (r) => { const { woche, ...rest } = r; void woche; return rest; };   // eslint-disable-line no-unused-vars

describe("la semaine des six lecteurs", () => {
  it("la fenêtre : absent → null ; actuelle, passée, future ; illisible → KW de heute ; jour de Berlin d'un horodatage", () => {
    expect(kwFenster(undefined, HEUTE)).toBeNull();
    expect(kwFenster(null, HEUTE)).toBeNull();
    expect(kwFenster("2026-W51", HEUTE).zeit).toBe("aktuell");
    expect(kwFenster("2026-W50", HEUTE)).toMatchObject({ zeit: "vergangen", vor: "2026-W49", nach: "2026-W51", heute: "2026-W51" });
    expect(kwFenster("2027-W01", HEUTE).zeit).toBe("kuenftig");
    expect(kwFenster("Quatsch", HEUTE).kw).toBe("2026-W51");
    expect(kwFenster("2026-W50", null).zeit).toBe("nicht gelesen");
    expect(tagVon("2026-12-13T23:30:00Z")).toBe("2026-12-14");   // dimanche soir UTC = lundi à Berlin : KW suivante
    expect(tagVon("15.12.26")).toBe("2026-12-15");
    expect(tagVon("nicht gelesen")).toBeNull();
  });

  for (const [name, [lies, regel]] of Object.entries(LESER)) {
    describe(name, () => {
      it("sans kw : à l'octet (même sortie, même référence, pas de woche)", () => {
        const a = lies();
        expect(a.woche).toBeUndefined();
        expect(JSON.stringify(lies({ kw: null }))).toBe(JSON.stringify(a));
        expect(JSON.stringify(lies({ kw: undefined }))).toBe(JSON.stringify(a));
        expect(mitKw(a, { heute: HEUTE }, regel)).toBe(a);
        expect(mitKw(a, null, regel)).toBe(a);
      });
      it("KW actuelle : l'état d'aujourd'hui, inchangé, plus woche", () => {
        const r = lies({ kw: "2026-W51" });
        expect(r.woche).toEqual({ kw: "2026-W51", vor: "2026-W50", nach: "2026-W52", heute: "2026-W51", zeit: "aktuell", datiert: "nicht gelesen", ohneDatum: "nicht gelesen" });
        expect(JSON.stringify(ohneWoche(r))).toBe(JSON.stringify(lies()));
        expect(r.stand.kw).toBe("2026-W51");
      });
      for (const [kw, zeit] of [["2026-W50", "vergangen"], ["2027-W01", "kuenftig"]]) {
        it(`KW ${zeit} (${kw}) : seulement le ${zeit === "vergangen" ? "daté" : "planifié"} de la KW ; le présent → « nicht gelesen »`, () => {
          const r = lies({ kw });
          const g = kwGrenzen(kw);
          expect(r.woche).toMatchObject({ kw, zeit });
          expect(r.stand.kw).toBe(kw);   // le curseur de la ville se lit dans stand.kw
          const zeitlos = regel.zeitlos || new Set();
          for (const o of r.objekte) {
            if (zeitlos.has(o.art)) continue;
            const d = zeit === "vergangen" ? regel.datum(o) : regel.plan(o);
            expect(typeof d === "string" ? inKw(d, g) : ueberlapptKw(d.von, d.bis, g), `${name} ${o.id}`).toBe(true);
          }
          expect(r.woche.datiert).toBe(r.objekte.filter((o) => !zeitlos.has(o.art)).length);
          const da = new Set(ids(r));
          for (const a of r.ablaeufe) { expect(a.objekte.every((x) => da.has(x))).toBe(true); for (const s of a.schritte) expect(s.offen).toBe("nicht gelesen"); }
          for (const s of r.signale) if (!regel.signaleAusObjekten) expect(s.anzahl).toBe("nicht gelesen");
          if (zeit === "kuenftig" && typeof regel.plan !== "function") expect(r.nichtGelesen.map((n) => n.id)).toContain("plan");
          expect(r.domaene).toBe(lies().domaene);
        });
      }
    });
  }

  it("Finanzen : passé = factures datées de la KW ; futur = échéance d'une facture encore due ; jamais de paie", () => {
    const [lies] = LESER.finanzen;
    expect(ids(lies({ kw: "2026-W50" }))).toEqual(["rechnung:RE-2", "rechnung:RE-3"]);
    expect(ids(lies({ kw: "2027-W01" }))).toEqual(["rechnung:RE-2"]);   // RE-3 est payée : rien de prévu
    expect(ids(lies({ kw: "2026-W53" }))).toEqual([]);
    for (const kw of [undefined, "2026-W49", "2026-W50", "2026-W51", "2027-W01"]) expect(JSON.stringify(lies({ kw }))).not.toMatch(/4444\.44|33\.33|222\.22|lohn|vorschuss/i);
  });
  it("Fuhrpark : passé = panne et Zuordnung/Versicherung en cours ; futur = TÜV dû et Zuordnung/Versicherung", () => {
    const [lies] = LESER.fuhrpark;
    const p = ids(lies({ kw: "2026-W50" }));
    expect(p).toEqual(expect.arrayContaining(["ereignis:e1", "zuordnung:z1", "versicherung:v1"]));
    expect(p).not.toContain("zuordnung:z0");
    expect(p.some((x) => x.startsWith("fahrzeug:"))).toBe(false);
    const f = ids(lies({ kw: "2027-W01" }));
    expect(f).toEqual(expect.arrayContaining(["fahrzeug:fz-2", "zuordnung:z1", "versicherung:v2"]));
    expect(f).not.toContain("versicherung:v1");
  });
  it("Kraftstoff : passé = Anfrage de la Schicht du 10.12. ; futur = Schicht du 22.12.", () => {
    const [lies] = LESER.kraftstoff;
    expect(ids(lies({ kw: "2026-W50" })).filter((x) => x.startsWith("anfrage:"))).toEqual(["anfrage:a4"]);
    expect(ids(lies({ kw: "2026-W52" }))).toEqual(["anfrage:a3"]);
  });
  it("Material : passé = mouvements datés ; aucun article ; futur = « plan: nicht gelesen »", () => {
    const [lies] = LESER.material;
    const p = lies({ kw: "2026-W50" });
    expect(p.objekte.some((o) => o.art === "artikel")).toBe(false);
    expect(p.objekte.length).toBeGreaterThan(0);
    const f = lies({ kw: "2027-W01" });
    expect(f.objekte).toEqual([]);
    expect(f.nichtGelesen.map((n) => n.id)).toContain("plan");
  });
  it("Signale : passé = Glocken de la KW (aucune ici) ; le catalogue reste, son état (an/aus, offen) → « nicht gelesen »", () => {
    const [lies] = LESER.signale;
    const r = lies({ kw: "2026-W50" });
    expect(r.objekte.filter((o) => o.art === "meldung")).toEqual([]);
    const t = r.objekte.filter((o) => o.art === "signaltyp");
    expect(t.length).toBe(lies().objekte.filter((o) => o.art === "signaltyp").length);
    expect(t.every((o) => o.zustand === "nicht gelesen" && o.werte.offen === "nicht gelesen")).toBe(true);
    expect(r.signale.every((s) => s.anzahl === 0)).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/Grippe|1\.234,56|Max Probe krank/);
  });
  it("Zwilling : non daté, le même relevé chaque KW ; live reste « nicht gelesen »", () => {
    const [lies] = LESER.zwilling;
    for (const kw of ["2026-W50", "2027-W01"]) {
      const r = lies({ kw });
      expect(ids(r)).toEqual(ids(lies()));
      expect(r.objekte.every((o) => o.werte.liveZustand === "nicht gelesen")).toBe(true);
    }
  });
  it("refus : jamais de woche, toujours verweigert", () => {
    expect(lesenInnenFinanzen({ rechnreg: rechnreg() }, { profil: "mitarbeiter", heute: HEUTE, rechte: ["ma"], kw: "2026-W50" })).toEqual({ domaene: "finanzen", verweigert: true });
  });
  it("garde : _kw.js pur, sans paie", () => {
    const f = "src/modules/planspiel1215/lesen/innen/_kw.js";
    const src = fs.readFileSync(f, "utf8");
    expect(regelLeserDirekt(f, src)).toEqual([]);
    expect(regelPaie(f, src)).toEqual([]);
  });
});
