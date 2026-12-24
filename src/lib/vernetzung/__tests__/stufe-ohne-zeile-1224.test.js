// ============================================================
//  24.12.2026 (LOTS-RESTES ; vu par K7) — « STUFE ZU HOCH FÜR DIESEN SCHRITT » À CHAQUE OUVERTURE.
//  projekte, notation et lohn n'ont pas de niveau de Bereich au serveur : un Ablauf sans réglage propre y vaut 1. L'app comptait le standard 4 et
//  demandait un ordre toujours refusé. Le serveur du banc juge comme vernetzung_stufe : la ligne de l'Ablauf, sinon le Bereich, sinon 1. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VERNETZUNG_SCHALTER, stufeFuer } from "../stufe.js";
import { vernetzungLeserKarteSetzen, vernetzungRpcSetzen, ablaufStufenSetzen, AUSFUEHRER_SCHALTER, KETTE_SCHALTER, REAL_STANDARD_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, vernetzungLauf, laufQuellen, anfrageQuellen, automatikStufe, OHNE_BEREICH, ABGELEHNT_MS, wirkungSchalter, ausloeserRegistrieren, _bancLaufLeeren } from "../lauf.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";

const LOS = "projekte.ablauf.nachtragBeantragen", VERW = "D4.audit.nkAbschlussTl";
let zeilen, bereich, faelle;
const wirksam = (a) => zeilen[a] ?? (OHNE_BEREICH.includes(ABLAUF_DOMAENE[a]) ? 1 : bereich);
const server = () => { const l = [];
  return { l, bekannt: vi.fn(async ({ p_schluessel }) => l.filter((x) => p_schluessel.includes(x.schluessel))),
    anlegen: vi.fn(async (p) => { if (wirksam(p.p_ablauf) < p.p_stufe) return { fehler: true, code: "22023" };
      const z = { id: p.p_schluessel, schluessel: p.p_schluessel, stufe: p.p_stufe, status: "wartet_ja", entwurf: p.p_entwurf, neu: true }; l.push(z); return z; }) }; };
const lesenLassen = () => ablaufStufenSetzen(Object.fromEntries(Object.entries(zeilen).map(([k, stufe]) => [k, { stufe, quelle: "eigen" }])));
beforeEach(() => { zeilen = {}; bereich = 4; faelle = ["a", "b", "c"]; _bancLaufLeeren(); _bancGestenLeeren();
  const f = (k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, KETTE_SCHALTER, REAL_STANDARD_SCHALTER, wirkungSchalter("projekte"), wirkungSchalter("verw")].includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
  for (const [id, ablauf, domaene] of [["los", LOS, "projekte"], ["nk", VERW, "verw"]]) {
    gesteRegistrieren({ id, ablauf, text: "Probe", entwurf: (c) => ({ id: c.id }), ausfuehren: async () => ({}), stufeMax: 3 });
    ausloeserRegistrieren({ id, domaene, ablauf, geste: id, finden: async () => faelle.map((x) => ({ schluessel: `${id}:${x}`, ctx: { id: x } })) }); } });
afterEach(() => { vi.useRealTimers(); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); vernetzungRpcSetzen(null); ablaufStufenSetzen(null); });
const gefragt = (S) => S.anlegen.mock.calls.map((c) => c[0].p_schluessel);

describe("un Ablauf sans réglage ne demande que ce que le serveur accorde", () => {
  it("les domaines sans Bereich sont ceux du serveur (autopilot_bereich)", () => {
    const sql = fs.readFileSync("supabase/migrations/20261214120200_autopilot_autonomie.sql", "utf8"); const fn = /function public\.autopilot_bereich[\s\S]*?\$\$;/.exec(sql)[0];
    const mit = [...fn.matchAll(/when '(\w+)' then/g)].map((m) => m[1]);
    expect(mit).toHaveLength(8); expect([...new Set(Object.values(ABLAUF_DOMAENE))].filter((d) => !mit.includes(d)).sort()).toEqual([...OHNE_BEREICH].sort());
  });
  it("projekte sans ligne : aucune demande, aucun refus ; un domaine avec Bereich garde le standard", async () => {
    lesenLassen(); const S = server(), r = await vernetzungLauf(S);
    expect(gefragt(S)).toEqual(["nk:a", "nk:b", "nk:c"]); expect(r.ergebnisse).toEqual({ signal: 3, wartet_ja: 3 });
  });
  it("projekte réglé à 3 (la production) : les ordres naissent, chacun attend un Ja", async () => {
    zeilen = { [LOS]: 3 }; lesenLassen(); const S = server(); await vernetzungLauf(S); expect(S.l.filter((x) => x.id.startsWith("los:")).map((x) => x.stufe)).toEqual([3, 3, 3]);
  });
  it("réglages pas encore lus : lus au début du passage, l'ordre réglé naît tout de suite", async () => {
    zeilen = { [LOS]: 3 }; ablaufStufenSetzen(null); const rpc = vi.fn(async () => ({ stufen: { [LOS]: { stufe: 3, quelle: "eigen" } } })); vernetzungRpcSetzen(rpc);
    const S = server(); await vernetzungLauf(S); expect(rpc).toHaveBeenCalledTimes(1); expect(S.l).toHaveLength(6); await vernetzungLauf(S); expect(rpc).toHaveBeenCalledTimes(1);
  });
  it("la chaîne ne relève pas : le serveur ne connaît pas le déclencheur", () => {
    const q = { ...anfrageQuellen(), ablauf: { [VERW]: 4 } }; expect(stufeFuer({ ablauf: LOS, ausgeloestVon: VERW }, q)).toMatchObject({ wirksam: 1, quelle: "standard" });
  });
  it("hors d'une demande d'ordre, rien ne change (laufQuellen, automatikStufe)", () => {
    lesenLassen(); expect(laufQuellen()).not.toHaveProperty("nurEigen"); expect(automatikStufe({ ablauf: LOS })).toBe(4);
  });
});
describe("refusé quand même (Bereich arrêté, réglage changé sur un autre poste)", () => {
  it("une seule demande par geste, pas une par fait ; une heure plus tard une seule encore ; accordé : tout part", async () => {
    vi.useFakeTimers({ now: Date.parse("2026-12-24T05:00:00Z"), toFake: ["Date"] }); zeilen = { [LOS]: 3 }; lesenLassen(); zeilen = { [LOS]: 0 };
    const S = server(), los = () => gefragt(S).filter((x) => x.startsWith("los:")).length;
    const r = await vernetzungLauf(S); expect(los()).toBe(1); expect(r.ergebnisse["nicht:server"]).toBe(3); expect(gefragt(S)).toContain("nk:c");
    await vernetzungLauf(S); expect(los()).toBe(1);
    vi.setSystemTime(Date.now() + ABGELEHNT_MS); await vernetzungLauf(S); expect(los()).toBe(2);
    zeilen = { [LOS]: 3 }; vi.setSystemTime(Date.now() + ABGELEHNT_MS); await vernetzungLauf(S); expect(S.l.filter((x) => x.id.startsWith("los:"))).toHaveLength(3);
  });
});
