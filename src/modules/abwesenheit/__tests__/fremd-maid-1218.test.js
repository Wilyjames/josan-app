// ============================================================
//  ROUGES 1218 — « abwesenheit maId », côté CLIENT : abwesenheitAenderungTor.aenderungBeantragen garde aussi par la
//  fiche (clé fix:abwesenheit_fremd_maid_1218, AUS par défaut), comme le retrait (w12c).
//   · homonyme, maId différent → fremd, rien d'écrit ; même maId → admis ; ligne sans maId → comme avant ;
//   · maId de session absent : la fiche unique du nom ; nom partagé → refus ;
//   · AUS (et toute valeur ≠ an) : verdicts et écriture à l'octet de la porte d'aujourd'hui ;
//   · câblage : MaUrlaubAenderung passe `maId` à la porte ; GesendetBlatt et MaAntragZurueckziehen le lui passent.
//  Monde démo (MEM), DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitAenderungTor, ABWESENHEIT_KEY } from "../repository.js";
import { AENDERUNG_MAID_SCHALTER } from "../aenderungMaId.js";

const HEUTE = "2027-02-01";
const Z = (id, x) => ({ id, typ: "urlaub", art: "Urlaub", name: "Probe Mann", von: "2027-03-01", bis: "2027-03-05", status: "genehmigt", ...x });
const ZEILEN = [Z("mit-a", { maId: "pm-a" }), Z("ohne", {})];
const SD = (n) => ({ mitarbeiter: n === 2 ? [{ id: "pm-a", name: "Probe Mann" }, { id: "pm-b", name: "Probe Mann" }] : [{ id: "pm-a", name: "Probe Mann" }] });
const bitte = (id, maId) => abwesenheitAenderungTor.aenderungBeantragen({ id, wer: "Probe Mann", art: "storno", grund: "Banc", heute: HEUTE, jetzt: "2027-02-01T08:00:00Z", schalter: true, maId });
const stand = async () => JSON.stringify(await sGet(ABWESENHEIT_KEY, []));
const kurz = (r) => ({ ok: r.ok, fremd: r.fremd, aus: r.aus, fehlt: r.fehlt });

async function welt(n = 2) {
  for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet(ABWESENHEIT_KEY, ZEILEN);
  await sSet("app:stammdaten", SD(n));
}
beforeEach(async () => { setDemo(true); schalter.an = { [AENDERUNG_MAID_SCHALTER]: true }; await welt(); });
afterEach(() => setDemo(false));

describe("fix:abwesenheit_fremd_maid_1218 · aenderungBeantragen", () => {
  it("AN : homonyme au maId différent → fremd, rien d'écrit ; même maId → admis", async () => {
    const vor = await stand();
    expect(kurz(await bitte("mit-a", "pm-b"))).toMatchObject({ ok: false, fremd: true });
    expect(await stand()).toBe(vor);
    const r = await bitte("mit-a", "pm-a");
    expect(r.ok).toBe(true);
    expect((await sGet(ABWESENHEIT_KEY, [])).find((a) => a.id === "mit-a").aenderung).toMatchObject({ art: "storno", status: "offen" });
  });
  it("AN : ligne sans maId → comme avant (le nom), avec ou sans maId de session", async () => {
    expect((await bitte("ohne", "pm-b")).ok).toBe(true);
    await welt(); expect((await bitte("ohne", null)).ok).toBe(true);
  });
  it("AN, maId de session absent : fiche unique du nom → admis ; nom partagé → refus", async () => {
    expect(kurz(await bitte("mit-a", null))).toMatchObject({ ok: false, fremd: true });
    await welt(1);
    expect((await bitte("mit-a", null)).ok).toBe(true);
  });
  it("AUS (absente) : chaque verdict et chaque écriture = la porte d'aujourd'hui", async () => {
    const lauf = async () => { const o = []; for (const [id, m] of [["mit-a", "pm-b"], ["mit-a", "pm-a"], ["mit-a", null], ["ohne", "pm-b"]]) { await welt(); o.push([kurz(await bitte(id, m)), await stand()]); } return o; };
    schalter.an = {};
    const aus = await lauf();
    for (const [r] of aus) expect(r.ok).toBe(true);   // la garde du nom seule : le défaut d'aujourd'hui
    // sans le paramètre maId (l'appel d'avant) : même verdict, même écriture
    const ohneParam = [];
    for (const id of ["mit-a", "mit-a", "mit-a", "ohne"]) { await welt(); const r = await abwesenheitAenderungTor.aenderungBeantragen({ id, wer: "Probe Mann", art: "storno", grund: "Banc", heute: HEUTE, jetzt: "2027-02-01T08:00:00Z", schalter: true }); ohneParam.push([kurz(r), await stand()]); }
    expect(aus).toEqual(ohneParam);
  });
  it("autre nom : refusé, AN comme AUS (la garde du nom reste)", async () => {
    const r = await abwesenheitAenderungTor.aenderungBeantragen({ id: "mit-a", wer: "Probe Frau", art: "storno", grund: "Banc", heute: HEUTE, schalter: true, maId: "pm-a" });
    expect(r).toMatchObject({ ok: false, fremd: true });
  });
  it("câblage : MaUrlaubAenderung passe maId ; GesendetBlatt et MaAntragZurueckziehen le lui passent ; fiche « Profil »", () => {
    const lies = (p) => fs.readFileSync(p, "utf8");
    expect(lies("src/modules/abwesenheit/components/MaUrlaubAenderung.jsx")).toMatch(/aenderungBeantragen\(\{[^}]*\bmaId\b[^}]*\}\)/);
    expect(lies("src/modules/maTeamB1/GesendetBlatt.jsx")).toMatch(/<MaUrlaubAenderung [^>]*maId=\{maId\}/);
    expect(lies("src/modules/abwesenheit/components/MaAntragZurueckziehen.jsx")).toMatch(/<MaUrlaubAenderung [^>]*maId=\{maId\}/);
    const fiche = lies("docs/schalter/fix-abwesenheit-fremd-maid-1218.md");
    expect(fiche).toMatch(/^\*\*Profil\*\* : /m);
    expect(fiche).toContain(AENDERUNG_MAID_SCHALTER);
  });
});
