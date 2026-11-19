// ============================================================
//  T45.2 (HF3.c) — Tank-Anfrage : le refus d'un jour porte son motif, sous
//  `kraftstoff:tag_absage_grund_1119` (AUS par défaut). Par la vraie porte
//  `annehmen` (MEM/DEMO). Données inventées.
//   ① AUS : rien ne change — aucun champ neuf écrit, même si l'appel en porte
//      un ; la cloche du Mitarbeiter est celle d'aujourd'hui ;
//   ② AN : un jour non accordé sans motif → refusé, rien n'est écrit ;
//   ③ AN : motif sur un jour accordé, étranger, en double, vide, trop long,
//      pas un texte → refusé ;
//   ④ AN : jours refusés avec motif → écrits, et le Mitarbeiter lit chaque
//      jour refusé avec son motif (cloche) ;
//   ⑤ AN : tout accordé → aucun champ ; Anfrage d'un seul jour → aucun champ ;
//   ⑥ la lecture côté Mitarbeiter (fahrtenAbgesagtDer / absageText) ;
//   ⑦ les écrans montent tout derrière la clé (MeineAnfragen, TankMa, Leitstand).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
const gesendet = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { gesendet.push(n); return n; },
    sendeAlle: async (l) => { gesendet.push(...l); return l; } },
}));
const { kraftstoffRepository: K } = await import("../repository.js");
const T = await import("../tagAbsage.js");
const anMa = () => gesendet.filter((n) => n.an === "ma:ma-7" && n.typ === "kraftstoff_anfrage_angenommen").map((n) => n.text).join(" | ");

const MA = { maId: "ma-7", name: "MA-7" };
const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const FAHRTEN = [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 1 }, { schichtId: sid(1), datumIso: "2026-11-10", wege: 2 }, { schichtId: sid(2), datumIso: "2026-11-11", wege: 1 }];
const MGR = { notiz: "geprüft", bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };
const NUR_MO = [{ schichtId: sid(0), wege: 1 }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); gesendet.length = 0;
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});
afterEach(() => T.tagAbsageSetzen(null));
const ein = (extra = {}) => K.einreichen({ ...MA, zielAdresse: "Speyer Hbf", schichtId: sid(0), betragVorschlag: 18, fahrten: FAHRTEN, betragJeFahrt: 4.5, ...extra });
const lies = async (id) => (await K.uebersicht(MA.maId)).anfragen.find((x) => x.id === id);

describe("T45.2 ① AUS : la porte et la cloche d'aujourd'hui", () => {
  it("la clé est AUS par défaut et porte son nom", () => {
    expect(T.TAG_ABSAGE_SCHALTER).toBe("kraftstoff:tag_absage_grund_1119");
    expect(T.tagAbsageAn()).toBe(false);
  });
  it("accord partiel sans motif : passe ; un fahrtenAbgesagt passé est ignoré ; la cloche ne dit rien de neuf", async () => {
    const a = await ein();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, fahrtenFreigegeben: NUR_MO, fahrtenAbgesagt: [{ schichtId: sid(1), grund: "x" }], ...MGR });
    const z = await lies(a.id);
    expect(z.status).toBe("angenommen");
    expect("fahrtenAbgesagt" in z).toBe(false);
    expect(anMa()).toMatch(/Freigegeben für: Mo 09\.11\. · 1 Fahrt\./);
    expect(anMa()).not.toMatch(/Abgesagt/);
  });
});

describe("T45.2 ② ③ AN : la porte juge les motifs", () => {
  beforeEach(() => T.tagAbsageSetzen(true));
  it("② jour non accordé sans motif → refus, rien n'est écrit", async () => {
    const a = await ein();
    await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, fahrtenFreigegeben: NUR_MO, ...MGR })).rejects.toThrow("Abgesagter Tag ohne Grund.");
    await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, fahrtenFreigegeben: NUR_MO, fahrtenAbgesagt: [{ schichtId: sid(1), grund: "Baustelle ruht" }], ...MGR }))
      .rejects.toThrow("Abgesagter Tag ohne Grund.");   // Mi manque
    const z = await lies(a.id);
    expect(z.status).toBe("eingereicht");
    expect(gesendet.filter((n) => n.typ === "kraftstoff_anfrage_angenommen")).toEqual([]);
  });
  const FAELLE = [
    ["un jour accordé", [{ schichtId: sid(0), grund: "x" }], /freigegebener Tag kann nicht abgesagt/],
    ["un jour étranger", [{ schichtId: sid(5), grund: "x" }], /gehört nicht zu dieser Anfrage/],
    ["un jour en double", [{ schichtId: sid(1), grund: "a" }, { schichtId: sid(1), grund: "b" }], /jeder Tag nur einmal/],
    ["un motif blanc", [{ schichtId: sid(1), grund: "   " }, { schichtId: sid(2), grund: "x" }], /ohne Grund/],
    ["un motif trop long", [{ schichtId: sid(1), grund: "x".repeat(301) }, { schichtId: sid(2), grund: "x" }], /zu lang/],
    ["un motif qui n'est pas un texte", [{ schichtId: sid(1), grund: 5 }, { schichtId: sid(2), grund: "x" }], /ohne Grund/],
    ["une liste qui n'est pas une liste", { [sid(1)]: "x" }, /ungültige Angabe/],
  ];
  for (const [was, abgesagt, msg] of FAELLE) {
    it(`③ ${was} → refus`, async () => {
      const a = await ein();
      await expect(K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, fahrtenFreigegeben: NUR_MO, fahrtenAbgesagt: abgesagt, ...MGR })).rejects.toThrow(msg);
      expect((await lies(a.id)).status).toBe("eingereicht");
    });
  }
});

describe("T45.2 ④ ⑤ AN : écrit, et lu par le Mitarbeiter", () => {
  beforeEach(() => T.tagAbsageSetzen(true));
  it("④ deux jours refusés, chacun son motif : écrits dans l'ordre des jours, nettoyés ; la cloche les dit", async () => {
    const a = await ein();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 4.5, fahrtenFreigegeben: NUR_MO,
      fahrtenAbgesagt: [{ schichtId: sid(2), grund: " Fahrgemeinschaft mit Kollegen " }, { schichtId: sid(1), grund: "Baustelle ruht" }], ...MGR });
    const z = await lies(a.id);
    expect(z.status).toBe("angenommen");
    expect(z.fahrtenAbgesagt).toEqual([{ schichtId: sid(1), grund: "Baustelle ruht" }, { schichtId: sid(2), grund: "Fahrgemeinschaft mit Kollegen" }]);
    expect(anMa()).toContain("Freigegeben für: Mo 09.11. · 1 Fahrt. Abgesagt: Di 10.11. — Grund: Baustelle ruht; Mi 11.11. — Grund: Fahrgemeinschaft mit Kollegen.");
  });
  it("⑤ tout accordé : aucun champ, cloche d'aujourd'hui", async () => {
    const a = await ein();
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 18, ...MGR });
    const z = await lies(a.id);
    expect("fahrtenAbgesagt" in z).toBe(false);
    expect(anMa()).not.toMatch(/Abgesagt/);
  });
  it("⑤ Anfrage d'un seul jour (ancienne forme) : rien de neuf", async () => {
    const a = await K.einreichen({ ...MA, zielAdresse: "Speyer Hbf", schichtId: sid(0), betragVorschlag: 5 });
    await K.annehmen({ anfrageId: a.id, betragFreigegeben: 5, ...MGR });
    expect("fahrtenAbgesagt" in (await lies(a.id))).toBe(false);
  });
});

describe("T45.2 ⑥ la lecture du Mitarbeiter", () => {
  const A = { status: "angenommen", fahrten: FAHRTEN, fahrtenFreigegeben: NUR_MO, fahrtenAbgesagt: [{ schichtId: sid(1), grund: "Baustelle ruht" }, { schichtId: sid(9), grund: "fremd" }] };
  it("seulement les jours de l'Anfrage, seulement une fois accordée", () => {
    expect(T.absageText(T.fahrtenAbgesagtDer(A))).toBe("Di 10.11. — Grund: Baustelle ruht");
    expect(T.fahrtenAbgesagtDer({ ...A, status: "eingereicht" })).toEqual([]);
    expect(T.absageText([])).toBeNull();
  });
});

describe("T45.2 ⑦ les écrans : tout est derrière la clé", () => {
  const lese = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  it("Leitstand : le champ motif et l'envoi sont gardés", () => {
    const s = lese("../components/LeitstandAnfragen.jsx");
    expect(s).toContain("{tagAbsageAn() && <TagAbsageGruende anfrage={a} wahl={fahrtWahl} gruende={absageGrund} onChange={setAbsageGrund} />}");
    expect(s).toContain("fahrtenAbgesagt: tagAbsageAn() && a.fahrten && a.fahrten.length ?");
  });
  it("Mitarbeiter : MeineAnfragen et TankMa ne montrent les jours refusés que clé AN", () => {
    expect(lese("../components/MeineAnfragen.jsx")).toContain("{tagAbsageAn() && fahrtenAbgesagtDer(a).length > 0 && <div className=\"kf-abl\" data-testid=\"kf-tag-absage\">");
    expect(lese("../../maB3/TankMa.jsx")).toContain("{tagAbsageAn() && fahrtenAbgesagtDer(a).length > 0 && <i className=\"mx-r\" data-testid=\"mx-tk-absage\">");
  });
});
