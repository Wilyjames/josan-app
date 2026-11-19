// ============================================================
//  BANK · KRAFTSTOFF — DER STAND-FILTER DES REITERS « Ausgabe · Rückgabe »
//  (DELTA K1-BAU-AR2 zum ROT #43 6542285729, K4-PRÜFER-52).
//
//   ③ Ein Stand-Filter trifft beide Spalten. Mit den Demodaten KW 44 (Seed
//     des Kraftstoff-Moduls + der Tankbeleg aus dem LN-Seed) sagt jede der
//     drei Stellungen auf BEIDEN Seiten nur Wahres : ein Paar, dessen Beleg
//     zurück ist, steht links UND rechts unter derselben Stellung ; nie steht
//     links « Beleg zurück » und rechts « kein Beleg zurückgekommen ».
//   ④ Solange ein Stand oder eine Baustelle gewählt ist, behauptet der
//     Leertext keine Wochen-Tatsache.
//   ⑤ `offen`/`status` der Ausgabe : je Garde von `belegFehlt` gemessen —
//     keine `transaktion`, `fehlendesGeld`, `rueckzahlungStatus` « offen »
//     sind NICHT zurück ; Belegverlust und Rückzahlung « erledigt » schließen.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, seedeDemoKraftstoff } from "../repository.js";
import * as AR from "../ausgabeRueckgabe.js";
import { ausgabeRueckgabe } from "../../gemeinsam/ordnung.js";

const JETZT = new Date("2026-10-31T10:00:00Z");
const KW44 = { jahr: 2026, kw: 44 };
const vor = (h) => new Date(JETZT.getTime() - h * 3600000).toISOString();

// Der zweite Tankbeleg kommt in der Demo aus dem LN-Seed
// (`seedTankbelegDemoEinmal`, ln/managementRepository.js) : dieselbe Form.
const A7 = { id: "kfa-demo-ln7", maId: "arvid-brachfeld", name: "Arvid Brachfeld", schichtId: null, schichtInfo: null, besonderheit: true,
  zielAdresse: "Kaiserslautern Hbf", hinRueck: true, umwege: [], kmEinfach: 44.2, kmBerechnet: 88.4, betragVorschlag: 26.5, betragFreigegeben: 27,
  status: "beleg_erhalten", createdAt: vor(20),
  transaktion: { id: "kft-demo-ln7", anfrageId: "kfa-demo-ln7", betrag: 27, gesendetAm: vor(19) },
  beleg: { id: "kfb-demo-ln7", transaktionId: "kft-demo-ln7", belegBetrag: 26.9, betragGesendet: 27, status: "eingereicht", createdAt: vor(18) } };

let L;
const zelle = (status) => {
  const r = ausgabeRueckgabe(L, { kw: KW44, status });
  const ids = (t) => t.gruppen.flatMap((g) => g.eintraege);
  return { a: ids(r.ausgabe), r: ids(r.rueckgabe), na: r.ausgabe.anzahl, nr: r.rueckgabe.anzahl };
};

beforeAll(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  seedeDemoKraftstoff([], JETZT);
  const lt = await kraftstoffRepository.leitstand();
  L = AR.kraftstoffAusgabeRueckgabe([...lt.anfragen, A7]);
});

describe("③ Stand-Filter : alle drei Stellungen × beide Spalten, Demodaten KW 44", () => {
  it("Alle : 7 Ausgaben, 6 Rückgaben (wie im Urteil gemessen)", () => {
    const z = zelle("");
    expect([z.na, z.nr]).toEqual([7, 6]);
  });

  it("jede Stellung zeigt auf beiden Seiten dieselben Paare (Tabelle)", () => {
    const tab = Object.fromEntries(["offen", "zurueck", "erledigt"].map((s) => { const z = zelle(s); return [s, [z.na, z.nr]]; }));
    // offen : die eine Ausgabe ohne Beleg — rechts ehrlich nichts ;
    // zurück · zu prüfen : zwei Belege zurück, links ihre Ausgaben, rechts die Belege ;
    // erledigt : vier geprüfte Belege, links ihre Ausgaben, rechts die Belege.
    expect(tab).toEqual({ offen: [1, 0], zurueck: [2, 2], erledigt: [4, 4] });
  });

  for (const s of ["offen", "zurueck", "erledigt"]) {
    it(`« ${s} » : ein Paar mit Beleg zurück steht links GENAU DANN, wenn sein Beleg rechts steht`, () => {
      const z = zelle(s);
      const links = new Set(z.a.filter((e) => String(e.marke.text).startsWith("Beleg zurück")).map((e) => e.anfrage.id));
      const rechts = new Set(z.r.filter((e) => e.typ === "beleg").map((e) => e.anfrage.id));
      expect([...links].sort()).toEqual([...rechts].sort());
      // die Marke der Zeile widerspricht ihrem Stand nie
      for (const e of z.a) if (e.status === "offen") expect(e.marke.text, e.id).not.toMatch(/zurück/i);
      for (const e of z.a) if (e.status !== "offen") expect(e.marke.text, e.id).not.toMatch(/fehlt|offen/i);
    });
  }

  it("Leitstand und Leiste benutzen denselben Wortschatz wie die Zeilen", () => {
    const werte = AR.KRAFTSTOFF_AR_STAND.optionen.map((o) => o.wert);
    expect(werte).toEqual(["offen", "zurueck", "erledigt"]);
    for (const e of [...L.ausgabe, ...L.rueckgabe]) expect(werte, e.id).toContain(e.status);
    const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"), "utf8");
    expect(q).toContain("status={KRAFTSTOFF_AR_STAND}");
  });
});

describe("④ der Leertext behauptet unter einem Filter keine Wochen-Tatsache", () => {
  it("ohne Filter die Wochen-Sätze, mit Stand oder Baustelle « passt zu dieser Auswahl »", () => {
    expect(typeof AR.kraftstoffArWorte).toBe("function");
    const ohne = AR.kraftstoffArWorte({});
    expect(ohne.leerRueckgabe).toBe("In dieser Woche ist kein Beleg zurückgekommen.");
    expect(ohne.leerAusgabe).toBe("In dieser Woche ist nichts ausgegeben.");
    for (const f of [{ status: "offen" }, { status: "zurueck" }, { status: "erledigt" }, { baustelle: "mannheim rbf" }]) {
      const w = AR.kraftstoffArWorte(f);
      expect(w.leerRueckgabe, JSON.stringify(f)).not.toMatch(/Woche/);
      expect(w.leerAusgabe, JSON.stringify(f)).not.toMatch(/Woche/);
    }
    const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"), "utf8");
    expect(q).toContain("worteVon={kraftstoffArWorte}");   // HOTFIX bureau ③ : la vue du module passe SON filtre actif aux mots
  });
});

describe("⑤ offen/status der Ausgabe je Garde von belegFehlt", () => {
  const tx = { gesendetAm: "2026-10-27T09:00:00Z" };
  const basis = { status: "ausgezahlt", name: "MA-X", betragFreigegeben: 20, schichtInfo: { baustelle: "Mannheim Rbf", datum: "2026-10-27" }, createdAt: "2026-10-27T08:00:00Z" };
  const FAELLE = [
    ["angenommen, Geld noch nicht raus (keine transaktion)", { status: "angenommen", beleg: null }, true, "offen"],
    ["fehlendesGeld", { transaktion: tx, beleg: null, fehlendesGeld: true }, true, "offen"],
    ["rueckzahlungStatus offen (Geld verlangt, nicht zurück)", { transaktion: tx, beleg: null, rueckzahlungStatus: "offen" }, true, "offen"],
    ["rueckzahlungStatus erledigt", { transaktion: tx, beleg: null, rueckzahlungStatus: "erledigt" }, false, "erledigt"],
    // Q13c (04.11.2026, décision du propriétaire) : « chaque virement doit avoir son Tankbeleg » —
    // un Belegverlust arrête la relance, il ne solde plus la paire (avant : false, "erledigt").
    ["belegVerlust erfasst", { transaktion: tx, beleg: null, belegVerlust: true }, true, "offen"],
    ["Beleg fehlt (rote Mahnung)", { transaktion: tx, beleg: { status: "fehlt" } }, true, "offen"],
    ["Beleg eingereicht", { transaktion: tx, beleg: { status: "eingereicht", createdAt: "2026-10-28T10:00:00Z" } }, false, "zurueck"],
    ["Beleg geprüft", { transaktion: tx, beleg: { status: "geprueft", createdAt: "2026-10-28T10:00:00Z" } }, false, "erledigt"],
  ];
  for (const [name, extra, offen, status] of FAELLE) {
    it(name, () => {
      const [e] = AR.kraftstoffAusgabeRueckgabe([{ id: "x", ...basis, ...extra }]).ausgabe;
      expect([e.offen, e.status]).toEqual([offen, status]);
    });
  }
  it("eine offene Ausgabe zählt im Chip « noch nicht zurück »", () => {
    const l = AR.kraftstoffAusgabeRueckgabe(FAELLE.map(([, extra], i) => ({ id: String(i), ...basis, ...extra })));
    expect(ausgabeRueckgabe(l, { kw: KW44 }).ausgabe.offen).toBe(5);   // Q13c (04.11.2026) : + le Belegverlust (avant : 4)
  });
});
