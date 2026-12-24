// ============================================================
//  VERNETZUNG V6.verw.1b (17.12.2026) — Audit-Mappe et Nachfassen QM (wirkung/verwAudit.js), sous vernetzung:wirkung_verw_1217 :
//   ① 8 gestes (8 pas de la dissection) et 5 déclencheurs, seulement sous la clé ; plafonds dits en allemand ; aucun nom
//   ② les déclencheurs sur des Mappen et des demandes inventées : lacune « fehlt » (jamais « nicht gemessen »), correction
//      erledigt quand le maillon passe à « vorhanden », Wirksamkeit (un fait = un dossier avec nk.wirksamkeit), Mappe à
//      retirer (période passée, rien depuis), Tankanfrage « Überfällig » (une fois par palier et par regard)
//   ③ le passage complet au niveau 4 du domaine : tout reste « nach Ja » au plus (plafonds 3) ; Ja → les portes ;
//      Rückgängig retire la mesure et restaure la Mappe ; une cloche Nachfassen part après le Ja
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ nk: [], mappen: [], anfragen: [], regards: {}, aufrufe: [] }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => {
  const echt = await orig();
  const tor = (name, rend) => async (a) => { R.aufrufe.push([name, a]); return rend ? rend(a) : { art: name }; };
  return { ...echt, nichtkonformitaetenRepository: { liste: async () => R.nk,
    erfassen: tor("erfassen", (a) => ({ nichtkonformitaet: { id: "NK-NEU", herkunft: { art: a.herkunft, ref: a.herkunftRef } } })),
    massnahmeHinzufuegen: tor("massnahmeHinzufuegen", (a) => ({ nichtkonformitaet: { id: a.id }, massnahme: { id: `${a.id}-M01` } })),
    massnahmeZurueckziehen: tor("massnahmeZurueckziehen"), korrekturMelden: tor("korrekturMelden"),
    schliessen: tor("schliessen"), wiedereroeffnen: tor("wiedereroeffnen"), bewerten: tor("bewerten") } };
});
vi.mock("../../../data/repositories/auditMappe.js", () => {
  const tor = (name) => async (a) => { R.aufrufe.push([name, a]); return { art: name }; };
  return { auditMappeRepository: { liste: async () => R.mappen, zurueckziehen: tor("zurueckziehen"), wiederherstellen: tor("wiederherstellen") } };
});
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: R.anfragen }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({
  nachfassenRepository: { regardJe: async () => R.regards, nachfassen: async (a) => { R.aufrufe.push(["nachfassen", a]); return { meldung: { refId: a.refId }, nachgefasstAm: "x" }; } },
  nachfassGlockeLaeuten: async (r) => { R.aufrufe.push(["glocke", r.meldung.refId]); return true; } }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));   // V6.verw.1c : vide ici
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren, rueckgaengigMachen, jaSagen } from "../ausfuehren.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERW_AUSLOESER } from "../wirkung/verw.js";
import { VERW_AUDIT_GESTEN, VERW_AUDIT_AUSLOESER } from "../wirkung/verwAudit.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const JETZT = new Date("2026-12-17T10:00:00Z");
const mappe = (id, x = {}) => ({ id, titel: "Audit Kunde Nord", version: 2, baustellen: [{ aNummer: "A-100", name: "Nord" }],
  hand: { "A-100": { unterweisung: { stand: "fehlt" }, psa: { stand: "vorhanden" } } }, gleis: {},
  auswahl: { zeitraum: { von: "2026-12-01", bis: "2026-12-31" } }, versionen: [{ version: 1, am: "2026-12-02T08:00:00Z" }], zurueckgezogen: null, ...x });
const auditNk = (id, glied, x = {}) => ({ id, titel: "Audit-Lücke", herkunft: { art: "audit", ref: `M1:A-100:${glied}` }, erfasstAm: "2026-12-03T08:00:00Z", massnahmen: [], ...x });
const finden = async (id, jetzt = JETZT) => VERW_AUDIT_AUSLOESER.find((a) => a.id === id).finden(new Map(), jetzt);

function server() {
  const db = new Map(); let n = 0;
  const schritt = (id, von, nach, extra = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status: nach }, extra); return { ...a }; };
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    lesen: vi.fn(async (a = {}) => [...db.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x }))),
    ja: async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig"),
    nein: async ({ p_id }) => schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], "abgelehnt"),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig"),
    tick: () => { for (const a of db.values()) if (a.status === "einspruch_frist") a.status = "faellig"; } };
}
beforeEach(() => { Object.assign(R, { nk: [], mappen: [], anfragen: [], regards: {}, aufrufe: [] }); _bancLaufLeeren(); _bancGestenLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.1b · ① gestes et plafonds", () => {
  it("clé AUS : rien chargé, aucune source lue", async () => {
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]);
    R.mappen = [mappe("M1")];
    expect(await wirkungLaden()).toEqual([]);
    expect(gesteVon("audit.korrekturZuweisen")).toBeNull();
    expect((await vernetzungLauf(server())).gelesen).toBe(0); expect(R.aufrufe).toEqual([]);
  });
  it("8 gestes sur les 2 Abläufe, 5 déclencheurs ; plafonds de la dissection", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_AUDIT_GESTEN.length).toBe(8);
    expect(new Set(VERW_AUDIT_GESTEN.map((g) => g.ablauf))).toEqual(new Set(["D4.audit.auditMappeVorbereiten", "D4.audit.qmNachfassen"]));
    expect(ausloeserAlle().filter((a) => VERW_AUDIT_AUSLOESER.some((b) => b.id === a.id)).length).toBe(5);
    const d = (id) => gesteDeckel(gesteVon(id), {});
    expect(["audit.mappeAnlegen", "audit.mappeUmfang", "audit.mappeBefund", "audit.korrekturZuweisen", "audit.korrekturErledigt", "audit.wirksamkeit", "audit.mappeZurueckziehen", "qm.nachfassen"].map(d))
      .toEqual([1, 1, 1, 3, 4, 2, 3, 4]);   // 24.12 : Rückgängig gebaut, 3 → 4
    expect(gesteGrenzeText(gesteVon("audit.mappeAnlegen"))).toBe("Kein Auditdatum im System: höchstens Stufe 1");
    expect(gesteGrenzeText(gesteVon("audit.wirksamkeit"))).toBe("Der Nachweis der Wirksamkeit bleibt beim QM: höchstens Stufe 2");
  });
  it("aucun brouillon ne porte un nom", async () => {
    karte(ALLE); await wirkungLaden();
    expect(gesteVon("audit.korrekturZuweisen").entwurf({ mappe: "M1", aNummer: "A-100", glied: "psa", frist: "2026-12-22", verantwortlich: "Bauleitung" }))
      .toEqual({ mappe: "M1", aNummer: "A-100", glied: "psa", frist: "2026-12-22" });
  });
});

describe("V6.verw.1b · ② les déclencheurs", () => {
  it("lacune « fehlt » sans correction → Korrektur zuweisen (Frist +5 Tage) ; « nicht gemessen » jamais ; Mappe retirée ignorée", async () => {
    R.mappen = [mappe("M1"), mappe("M2", { zurueckgezogen: { am: "x", grund: "y" } })]; R.nk = [];
    expect(await finden("audit.korrekturZuweisen")).toEqual([{ schluessel: "audit.korrekturZuweisen:M1:A-100:unterweisung", ctx: { mappe: "M1", aNummer: "A-100", glied: "unterweisung", frist: "2026-12-22" } }]);
    R.nk = [auditNk("NK1", "unterweisung", { massnahmen: [{ id: "NK1-M01" }] })];
    expect(await finden("audit.korrekturZuweisen")).toEqual([]);   // déjà une mesure vivante
  });
  it("correction offen + maillon « vorhanden » → erledigt melden", async () => {
    R.mappen = [mappe("M1")];
    R.nk = [auditNk("NK2", "psa", { bewertung: { schwere: "gering" }, ursache: { warum: ["a"] }, massnahmen: [{ id: "NK2-M01", frist: "2026-12-30" }] }), auditNk("NK3", "unterweisung", { massnahmen: [{ id: "NK3-M01" }] })];
    const f = await finden("audit.korrekturErledigt");
    expect(f).toEqual([{ schluessel: "audit.korrekturErledigt:NK2:NK2-M01", ctx: { nk: "NK2", massnahme: "NK2-M01" } }]);   // NK3 : maillon encore « fehlt »
  });
  it("Wirksamkeit d'une correction d'audit : audit.wirksamkeit, et nk.wirksamkeit se tait (un fait = un dossier)", async () => {
    const n = auditNk("NK4", "psa", { bewertung: { schwere: "gering" }, ursache: { warum: ["a"] }, massnahmen: [{ id: "NK4-M01", gemeldetAm: "2026-12-10T08:00:00Z" }] });
    R.nk = [n];
    expect(await finden("audit.wirksamkeit")).toEqual([{ schluessel: "audit.wirksamkeit:NK4", ctx: { nk: "NK4" } }]);
    const nkW = VERW_AUSLOESER.find((a) => a.id === "nk.wirksamkeit");
    expect(await nkW.finden(new Map([["nk", Promise.resolve([n])]]), JETZT)).toEqual([]);
  });
  it("Mappe à retirer : période passée et rien depuis ; une Mappe travaillée après la période reste", async () => {
    R.mappen = [mappe("ALT", { auswahl: { zeitraum: { bis: "2026-11-30" } }, versionen: [{ am: "2026-11-20T08:00:00Z" }] }),
      mappe("FERTIG", { auswahl: { zeitraum: { bis: "2026-11-30" } }, versionen: [{ am: "2026-12-05T08:00:00Z" }] }), mappe("LAUFEND")];
    expect(await finden("audit.mappeZurueckziehen")).toEqual([{ schluessel: "audit.mappeZurueckziehen:ALT:2026-11-30", ctx: { mappe: "ALT", bis: "2026-11-30" } }]);
  });
  it("Tankanfrage « Überfällig » : une fois par palier et par regard ; une demande qui attend le Mitarbeiter ne compte pas", async () => {
    R.anfragen = [{ id: 7, status: "offen", createdAt: "2026-12-01T08:00:00Z" }, { id: 8, status: "offen", createdAt: "2026-12-16T08:00:00Z" }];
    const f = await finden("qm.nachfassen");
    expect(f.map((x) => x.ctx.refId)).toEqual(["7"]);
    expect(f[0].schluessel).toBe("qm.nachfassen:tankanfrage:7:96:");
    R.regards = { 7: "2026-12-16T09:00:00Z" };
    expect(await finden("qm.nachfassen")).toEqual([]);   // regardée hier : le compte repart
  });
});

describe("V6.verw.1b · ③ le passage complet (niveau 3 du domaine)", () => {
  it("tout attend le Ja, puis les portes ; Rückgängig retire la mesure et restaure la Mappe", async () => {
    karte(ALLE); autopilot(3); await wirkungLaden();
    R.mappen = [mappe("M1"), mappe("ALT", { auswahl: { zeitraum: { bis: "2026-11-30" } }, versionen: [{ am: "2026-11-20T08:00:00Z" }] })];
    R.anfragen = [{ id: 7, status: "offen", createdAt: "2026-12-01T08:00:00Z" }];
    const S = server();
    const r = await vernetzungLauf(S);
    expect(r.ergebnisse).toEqual({ wartet_ja: 4 });   // 2 lacunes (M1, ALT) + retrait ALT + relance 7
    expect(R.aufrufe).toEqual([]);
    S.tick(); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 0 });
    const von = (g, f = () => true) => [...S.db.values()].find((x) => x.geste === g && f(x));
    const k = von("audit.korrekturZuweisen", (x) => x.entwurf.mappe === "M1");
    expect(await jaSagen(k, {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.aufrufe.map((x) => x[0])).toEqual(["erfassen", "massnahmeHinzufuegen"]);
    expect(R.aufrufe[1][1]).toMatchObject({ id: "NK-NEU", art: "korrektur", verantwortlich: "Bauleitung der Baustelle A-100", frist: "2026-12-22" });
    expect(await rueckgaengigMachen(von("audit.korrekturZuweisen", (x) => x.entwurf.mappe === "M1"), {}, S)).toMatchObject({ lief: true });
    expect(R.aufrufe.at(-1)).toEqual(["massnahmeZurueckziehen", { id: "NK-NEU", massnahmeId: "NK-NEU-M01", grund: "Rückgängig: vom Zwilling zugewiesene Korrektur zurückgezogen" }]);
    expect(await jaSagen(von("audit.mappeZurueckziehen"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.aufrufe.at(-1)[0]).toBe("zurueckziehen");
    expect(await rueckgaengigMachen(von("audit.mappeZurueckziehen"), {}, S)).toMatchObject({ lief: true });
    expect(R.aufrufe.at(-1)).toEqual(["wiederherstellen", { id: "ALT" }]);
    expect(await jaSagen(von("qm.nachfassen"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.aufrufe.slice(-2)).toEqual([["nachfassen", { art: "tankanfrage", refId: "7", werkstunden: expect.any(Number) }], ["glocke", "7"]]);
  });
});
