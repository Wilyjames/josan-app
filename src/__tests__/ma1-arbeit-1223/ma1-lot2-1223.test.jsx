// MA-1 · 23.12.2026 — deuxième sha : cloche du conducteur, Zwilling jusqu'à la vraie fin, un Nachweis une fois, présence de Team, « Feierabend » sur
// Heute, « Ich kann doch kommen ». DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
const CI = vi.hoisted(() => ({ liste: [] }));
vi.mock("../../modules/antraege/hooks.js", async (orig) => ({ ...(await orig()), useSonstigeAntraege: () => ({ checkins: CI.liste }) }));
const { vorOrtZuFrueh } = await import("../../modules/maHeute/vorOrtAb.js");
const { letzteMitfahrerAntwort, mitfahrerZurueckId } = await import("../../modules/notifications/mitfahrerZurueck.js");
const { jeStueckEinmal } = await import("../../lib/smart/lageMitarbeiter.js");
const { absageOffen, dochGemeldet, DOCH_KOPF } = await import("../../modules/maHeute/tagesStand.js");
const { naechsteSchicht } = await import("../../modules/planspiel1215/host/plan1222/ville-terrain/eingabe.js");
const { default: FeierabendHeute } = await import("../../modules/ma-design/FeierabendHeute.jsx");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("la cloche du conducteur, réécrite par le serveur", () => {
  const id = mitfahrerZurueckId("f1", "b", "2026-12-23T09:00:00.000Z");
  it("dit qui ne vient pas, la date en allemand", () => {
    const [n] = letzteMitfahrerAntwort([{ id, titel: "Fahrgemeinschaft geändert", text: "Bruno Probe · Musterstadt Gbf am 2026-12-24" }]);
    expect(n).toMatchObject({ id, titel: "Bruno Probe fährt doch nicht mit", text: "Musterstadt Gbf am 24.12.2026" });
  });
  it("une phrase déjà juste reste ; les autres cloches ne changent pas", () => {
    const gut = { id, titel: "Bruno Probe fährt doch nicht mit", text: "Musterstadt Gbf am 24.12.2026 · krank" }, andere = { id: "x", titel: "Fahrgemeinschaft geändert", text: "A · B am 2026-12-24" };
    expect(letzteMitfahrerAntwort([gut, andere])).toEqual([gut, andere]);
    expect(letzteMitfahrerAntwort([{ id: "fg-empfang:f1:b", titel: "Mitfahrer bestätigt", text: "Bruno Probe · Musterstadt Gbf am 2026-12-24" }])[0].text).toBe("Bruno Probe · Musterstadt Gbf am 24.12.2026");
  });
});

describe("un Nachweis compte une fois", () => {
  const st = (name, gueltigBis, n = 0) => ({ stueck: { name, gueltigBis }, schichten: Array.from({ length: n }, () => ({})) });
  it("même nom et même date : une ligne, celle qui connaît les Schichten ; autre date, sans date, sans nom : gardés", () => {
    expect(jeStueckEinmal([st("SiPo-Schein", "2027-01-01"), st("SiPo-Schein", "2027-01-01", 3)])).toEqual([st("SiPo-Schein", "2027-01-01", 3)]);
    const l = [st("SiPo-Schein", "2027-01-01"), st("SiPo-Schein", "2027-02-01"), st("SiPo-Schein", null), st("SiPo-Schein", null), st("", "2027-01-01"), st("", "2027-01-01")];
    expect(jeStueckEinmal(l)).toEqual(l);
  });
});

describe("la Schicht d'aujourd'hui jusqu'à sa fin", () => {
  const S = (datum, h, dauer) => { const d = new Date(`${datum}T00:00:00`); d.setHours(h); return { maId: "a", datum, startMs: d.getTime(), endeMs: d.getTime() + dauer * 36e5 }; };
  const k = { isoDay: (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, abwesendAm: () => false };
  const f = (eins, jetzt) => naechsteSchicht({ eins, person: { maId: "a" }, q: { antraege: [] }, k, jetzt }).datum;
  it("13:15 pour 07:00–15:00 : encore aujourd'hui ; 15:01 : demain ; la nuit après minuit : celle d'hier", () => {
    const tag = [S("2026-12-23", 7, 8), S("2026-12-24", 7, 8)];
    expect(f(tag, new Date(2026, 11, 23, 13, 15))).toBe("2026-12-23"); expect(f(tag, new Date(2026, 11, 23, 15, 1))).toBe("2026-12-24");
    expect(f([S("2026-12-23", 22, 8), S("2026-12-24", 22, 8)], new Date(2026, 11, 24, 4, 30))).toBe("2026-12-23");
  });
  it("le téléphone suit la même règle", () => { expect(lies("../../modules/maHeute/components/DeinStand.jsx")).toMatch(/!schichtZuEnde\(x, \{ monday: x\.monday \}, zeit\)/); });
});

describe("Team ouvert en premier lit la présence", () => {
  it("Team et Anträge passent par useAnwesen, plus par la seule copie de Plan ou Heute", () => {
    for (const p of ["maTeamB1/useTeamMaChats.js", "antraege/components/MaSonstigeAntraege.jsx"]) { const t = lies("../../modules/" + p); expect(t).toContain("useAnwesen("); expect(t).not.toContain("anwesenGemerkt("); }
  });
});

describe("« Ich kann doch kommen »", () => {
  const p = { maId: "a", baustelle: "Baustelle Nord", tagText: "24.12.26" }, am = (h) => `2026-12-23T${h}:00.000Z`;
  const ab = { id: "1", from: "ma", maId: "a", text: "✋ ABSAGE · Baustelle Nord · Donnerstag 24.12.26: krank", ts: am("08:00") }, doch = { id: "2", from: "ma", maId: "a", text: `${DOCH_KOPF}Baustelle Nord · Donnerstag 24.12.26: Ich kann doch kommen.`, ts: am("09:00") };
  it("règle l'Absage ; une Absage d'après la rouvre ; une autre personne ou un autre jour ne compte pas", () => {
    expect(absageOffen({ ...p, msgs: [ab] })).toBe(ab); expect(absageOffen({ ...p, msgs: [ab, doch] })).toBeNull();
    const neu = { ...ab, id: "3", ts: am("10:00") }; expect(absageOffen({ ...p, msgs: [ab, doch, neu] })).toBe(neu);
    expect(absageOffen({ ...p, msgs: [ab, { ...doch, maId: "b" }] })).toBe(ab); expect(dochGemeldet({ ...p, tagText: "25.12.26", msgs: [doch] })).toBeNull();
  });
});

describe("« Feierabend » sur Heute", () => {
  const schicht = { id: "KW52_0_2_1", weekTag: "KW52", block: 0, tag: 2, ref: "KW52:0:2:a", von: "07:00" }, me = { id: "a", name: "Anna Probe" };
  const h = (mehr = {}, checkins = []) => { CI.liste = checkins; return renderToStaticMarkup(<FeierabendHeute me={me} schicht={schicht} phase="laeuft" mutiereAnwesen={() => {}} wochen={[{ tag: "KW52" }]} {...mehr} />); };
  const ci = [{ zuweisungRef: "KW52:0:2:a", am: "2026-12-23T06:00:00.000Z" }];
  it("offert après « Vor Ort » (Plan ou Heute), encore après la fin ; jamais avant le début, sans « Vor Ort », en lecture seule", () => {
    expect(h({}, ci)).toContain("heute.feierabend"); expect(h({ phase: "nach", anwesen: { [schicht.id]: { st: "vorort", ts: "2026-12-23T06:00:00.000Z", name: "Anna Probe" } } })).toContain('data-anker="heute.feierabend"');
    for (const x of [h(), h({ phase: "vor" }, ci), h({ nurLesen: true }, ci), h({ mutiereAnwesen: null }, ci)]) expect(x).toBe("");
  });
  it("dit une fois : plus de bouton, l'heure reste après la fin", () => {
    const anwesen = { [schicht.id]: { st: "feierabend", ts: "2026-12-23T14:05:00.000Z", name: "Anna Probe" } };
    expect(h({ anwesen }, ci)).toBe(""); expect(h({ anwesen, phase: "nach" }, ci)).toMatch(/heute\.feierabend\.ok.*Feierabend \d\d:05/);
  });
});

describe("« Vor Ort » à partir de 3 heures avant le début", () => {
  const start = "2026-12-23T21:00:00.000Z";   // 22:00 à Berlin
  it("plus tôt : l'heure de début ; à 19:00, pendant la nuit et sans heure lisible : offert", () => {
    expect(vorOrtZuFrueh(start, new Date("2026-12-23T17:59:59Z"))).toEqual({ beginn: "22:00", ab: "19:00", text: "Beginn 22:00 · „Vor Ort“ ab 19:00" });
    for (const j of ["2026-12-23T18:00:00Z", "2026-12-23T21:30:00Z", "2026-12-24T03:00:00Z"]) expect(vorOrtZuFrueh(start, new Date(j))).toBeNull();
    for (const s of [null, "", "x"]) expect(vorOrtZuFrueh(s, new Date("2026-12-23T08:00:00Z"))).toBeNull();
  });
  it("les quatre endroits passent par la même règle", () => {
    for (const p of ["ma-design/MaHeute.jsx", "maTeamB1/useTeamMaChats.js", "antraege/components/MaSonstigeAntraege.jsx", "maDesign2/plan/Plan.jsx"]) expect(lies("../../modules/" + p)).toMatch(/[^{] vorOrtZuFrueh\(/);
  });
});

describe("« Feierabend » quand l'équipe a noté la présence (MA-RECETTE D19)", () => {
  it("la carte dit l'heure notée et la confirme avec le même bouton ; « Vor Ort » d'abord, « Feierabend » ensuite", () => {
    const t = lies("../../modules/ma-design/FeierabendHeute.jsx");
    expect(t).toMatch(/if \(vomTeam\) \{ const b = await bestaetigen\(\{ ref: schicht\.ref, am: stand\.ts \}\); if \(!b \|\| !b\.ok\) \{[^\n]*return; \} \} await praesenz\(/); expect(t).toContain("eigen.ref === fragen && !eigen.vorOrt");
    expect(lies("../../modules/antraege/checkinStatus.js")).toMatch(/rpc\("ma_status_nachmelden", \{ p_ref: ref, p_status: "vor_ort", p_am: am \}\)/);
  });
});
