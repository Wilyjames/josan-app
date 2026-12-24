// ============================================================
//  VERNETZUNG V6.verw.1c (17.12.2026) — Arbeitsunfall (wirkung/verwUnfall.js), sous vernetzung:wirkung_verw_1217 :
//   ① 4 gestes (4 pas de la dissection), 3 déclencheurs, seulement sous la clé ; plafonds dits en allemand
//   ② données de santé : aucun brouillon ne porte un nom, un Hergang, un Körperteil, ni le mot AU
//   ③ les déclencheurs : lien Krankmeldung (une seule déclaration récente, non liée), BG-Frist à J+3 (AU, sans décision BG),
//      NK d'un accident traité (AU ou BG erstattet, sans dossier) ; un refus de lecture → aucun fait
//   ④ le passage complet au niveau 4 : tout attend le Ja ; Ja → bearbeiten puis la suite du module ; Ja → erfassen
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ eigene: [], buch: [], nk: [], aufrufe: [], verboten: false }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => {
  const echt = await orig();
  return { ...echt, nichtkonformitaetenRepository: { liste: async () => R.nk,
    erfassen: async (a) => { R.aufrufe.push(["erfassen", a]); return { nichtkonformitaet: { id: "NK-U1" } }; } } };
});
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: {
  eigene: async () => R.eigene,
  verbandbuch: async () => { if (R.verboten) throw Object.assign(new Error("Keine Berechtigung"), { code: "42501" }); return R.buch; },
  bearbeiten: async (id, bg, am) => { R.aufrufe.push(["bearbeiten", id, bg, am]); return { ...R.buch.find((z) => z.id === id), bearbeitet_am: "2026-12-17T10:00:00Z" }; } } }));
vi.mock("../../../modules/arbeitsunfall/nkAuto.js", async (orig) => {
  const echt = await orig();
  return { ...echt, nkNachBearbeitung: async (z) => { R.aufrufe.push(["nkNachBearbeitung", z.id]); return null; } };
});
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: [] }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}) }, nachfassGlockeLaeuten: async () => false }));
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren, jaSagen } from "../ausfuehren.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERW_UNFALL_GESTEN, VERW_UNFALL_AUSLOESER } from "../wirkung/verwUnfall.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const JETZT = new Date("2026-12-17T10:00:00Z");
const unfall = (id, x = {}) => ({ id, ma_id: "MA-9", ma_name: "Erika Beispiel", unfall_am: "2026-12-10T07:30:00Z", baustelle: "Baustelle Süd", hergang: "Gestolpert", koerperteil: "Knie",
  arbeitsunfaehig: true, bg_anzeige: null, bearbeitet_am: null, krank_antrag_id: null, archiviert_am: null, ...x });
const finden = async (id, jetzt = JETZT) => VERW_UNFALL_AUSLOESER.find((a) => a.id === id).finden(new Map(), jetzt);
const VERBOTEN = /Erika|Beispiel|Gestolpert|Knie|arbeitsunfähig|\bAU\b|MA-9/i;   // le mot « Arbeitsunfall » du titre est celui du module (nkAuto.js)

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
beforeEach(() => { Object.assign(R, { eigene: [], buch: [], nk: [], aufrufe: [], verboten: false }); _bancLaufLeeren(); _bancGestenLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.1c · ① gestes et plafonds", () => {
  it("clé AUS : rien chargé, aucune déclaration lue", async () => {
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]); R.buch = [unfall("U1")];
    expect(await wirkungLaden()).toEqual([]);
    expect(gesteVon("unfall.verbandbuch")).toBeNull();
    expect((await vernetzungLauf(server())).gelesen).toBe(0); expect(R.aufrufe).toEqual([]);
  });
  it("4 gestes sur 2 Abläufe, 3 déclencheurs ; plafonds", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_UNFALL_GESTEN.length).toBe(4);
    expect(new Set(VERW_UNFALL_GESTEN.map((g) => g.ablauf))).toEqual(new Set(["D4.arbeitsunfall.melden", "D4.arbeitsunfall.verbandbuch"]));
    expect(ausloeserAlle().filter((a) => a.id.startsWith("unfall.")).length).toBe(3);
    const d = (id, c = {}) => gesteDeckel(gesteVon(id), c);
    expect([d("unfall.melden"), d("unfall.krankVerknuepfen"), d("unfall.verbandbuch"), d("unfall.verbandbuch", { bearbeitet: true }), d("unfall.nkErfassen")]).toEqual([1, 2, 3, 2, 4]);   // 24.12 : Rückgängig gebaut, 3 → 4
    expect(gesteGrenzeText(gesteVon("unfall.melden"))).toBe("Die Unfallmeldung ist eine persönliche, gesetzliche Erklärung: höchstens Stufe 1");
  });
});

describe("V6.verw.1c · ② ③ les déclencheurs (sans donnée de santé)", () => {
  it("lien Krankmeldung : une seule déclaration des 3 derniers jours, non liée", async () => {
    R.eigene = [unfall("U2", { unfall_am: "2026-12-15T09:00:00Z" }), unfall("U0", { unfall_am: "2026-11-02T09:00:00Z" })];
    const f = await finden("unfall.krankVerknuepfen");
    expect(f).toEqual([{ schluessel: "unfall.krankVerknuepfen:U2", ctx: { id: "U2", tag: "2026-12-15" } }]);
    R.eigene = [unfall("U2", { unfall_am: "2026-12-15T09:00:00Z", krank_antrag_id: "K1" })];
    expect(await finden("unfall.krankVerknuepfen")).toEqual([]);
    R.eigene = [unfall("U2", { unfall_am: "2026-12-15T09:00:00Z" }), unfall("U3", { unfall_am: "2026-12-16T09:00:00Z" })];
    expect(await finden("unfall.krankVerknuepfen")).toEqual([]);   // deux déclarations : rien à deviner
  });
  it("BG-Frist : AU, sans décision BG, à J+3 ; la clé change quand la ligne est bearbeitet", async () => {
    R.buch = [unfall("U1"), unfall("U4", { unfall_am: "2026-12-16T09:00:00Z" }), unfall("U5", { bg_anzeige: "nicht_noetig" }), unfall("U6", { arbeitsunfaehig: false }), unfall("U7", { bearbeitet_am: "2026-12-11T08:00:00Z" })];
    expect(await finden("unfall.verbandbuch")).toEqual([
      { schluessel: "unfall.verbandbuch:U1:o", ctx: { id: "U1", frist: "2026-12-13", bearbeitet: false } },
      { schluessel: "unfall.verbandbuch:U7:b", ctx: { id: "U7", frist: "2026-12-13", bearbeitet: true } }]);
  });
  it("NK d'un accident traité (AU ou BG erstattet), une fois ; un refus de lecture → aucun fait", async () => {
    R.buch = [unfall("U7", { bearbeitet_am: "2026-12-11T08:00:00Z" }), unfall("U8", { bearbeitet_am: "x", arbeitsunfaehig: false, bg_anzeige: "erstattet" }), unfall("U9", { bearbeitet_am: "x", arbeitsunfaehig: false }), unfall("U1")];
    R.nk = [{ id: "NK-0", herkunft: { art: "ereignis", ref: "arbeitsunfall:U8" } }];
    expect(await finden("unfall.nkErfassen")).toEqual([{ schluessel: "unfall.nkErfassen:U7", ctx: { id: "U7" } }]);
    R.verboten = true;
    expect(await finden("unfall.nkErfassen")).toEqual([]); expect(await finden("unfall.verbandbuch")).toEqual([]);
  });
  it("aucun brouillon ne porte une donnée de santé ni un nom", async () => {
    karte(ALLE); await wirkungLaden();
    R.buch = [unfall("U1"), unfall("U7", { bearbeitet_am: "x" })]; R.eigene = [unfall("U2", { unfall_am: "2026-12-15T09:00:00Z" })];
    for (const a of VERW_UNFALL_AUSLOESER) for (const f of await a.finden(new Map(), JETZT)) {
      const e = gesteVon(a.geste).entwurf(f.ctx);
      expect(VERBOTEN.test(JSON.stringify(e)) || VERBOTEN.test(f.schluessel)).toBe(false);
    }
  });
});

describe("V6.verw.1c · ④ le passage complet (niveau 3 du domaine)", () => {
  it("tout attend le Ja ; Ja → bearbeiten puis la suite du module ; Ja → erfassen (Baustelle et jour seulement)", async () => {
    karte(ALLE); autopilot(3); await wirkungLaden();
    R.buch = [unfall("U1"), unfall("U7", { bearbeitet_am: "2026-12-11T08:00:00Z" })];
    const S = server();
    expect((await vernetzungLauf(S)).ergebnisse).toEqual({ wartet_ja: 2, vorschlag: 1 });   // U1 BG-Frist (3), U7 NK (3), U7 BG-Frist déjà bearbeitet (2)
    S.tick(); await faelligeAusfuehren({}, S); expect(R.aufrufe).toEqual([]);
    const von = (g, id) => [...S.db.values()].find((x) => x.geste === g && x.entwurf.id === id);
    expect(await jaSagen(von("unfall.verbandbuch", "U1"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.aufrufe).toEqual([["bearbeiten", "U1", null, null], ["nkNachBearbeitung", "U1"]]);
    expect(await jaSagen(von("unfall.nkErfassen", "U7"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    const satz = R.aufrufe.at(-1)[1];
    expect(satz).toMatchObject({ herkunft: "ereignis", herkunftRef: "arbeitsunfall:U7", ziel: { art: "baustelle", id: "Baustelle Süd" } });
    expect(VERBOTEN.test(JSON.stringify(satz))).toBe(false);
  });
});
