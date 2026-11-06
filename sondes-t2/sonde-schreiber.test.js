import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey } from "../adapter.js";
import { zeitbefundRepository } from "../repository.js";

const TAG = "02.11-08.11.26";
const MONTAG = "2026-11-02";
const MONTAG_D = new Date(2026, 10, 2).toISOString();
const ID_A = "ma-istmaid-a", ID_B = "ma-istmaid-b", ID_ERSATZ = "ma-istmaid-ersatz";

function woche() {
  const b = emptyBlock();
  b.titles[0] = "IST-MAID-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-IM-1" };
  const zelle = (d, z) => (d === 0 ? { funktion: "100 SI", auto: "", ...z }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  b.pers = [
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Anna Erfunden", maId: ID_A, abgerechnet: "" })) },
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Bert Erfunden", maId: ID_B,
      abgerechnet: "Carl Ersatz", abMaId: ID_ERSATZ })) },
    { perDay: Array(7).fill(null).map((_, d) => zelle(d, { gemeldet: "Dora Ohneid", abgerechnet: "" })) },
  ];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const W = woche();
const SID = W.blocks[0].days[0].sid;
const ort = (pi) => ({ weekTag: TAG, bi: 0, d: 0, pi });
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
const setzen = (pi, name, extra = {}) => zeitbefundRepository.istSetzen({
  sid: SID, tag: MONTAG, person: { name }, ort: ort(pi), von: "07:00", bis: "15:30", ...LOHN, ...extra });
const ist = () => sGet("state:ist", {});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: LOHN.akteur, drole: "lohn" }); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, W);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
const umb = async (pi, zelle) => {
  const w = JSON.parse(JSON.stringify(W));
  w.blocks[0].pers[pi].perDay[0] = { ...w.blocks[0].pers[pi].perDay[0], ...zelle };
  await sSet("plan:week:" + TAG, w);
};
const has = (o) => Object.prototype.hasOwnProperty.call(o, "maId");
describe("T2 sondes écrivain", () => {
  it("T1 A→B→A : suit la cellule à chaque réécriture", async () => {
    await setzen(0, "Anna Erfunden");
    await umb(0, { gemeldet: "Bert Erfunden", maId: ID_B });
    await setzen(0, "Bert Erfunden", { bis: "16:00", person: { name: "Bert", maId: ID_A } });
    expect((await ist())[eKey(TAG, 0, 0, 0)].maId).toBe(ID_B);
    await umb(0, { gemeldet: "Anna Erfunden", maId: ID_A });
    await setzen(0, "Anna Erfunden", { bis: "16:30" });
    expect((await ist())[eKey(TAG, 0, 0, 0)].maId).toBe(ID_A);
  });
  it("T2 substitution posée APRÈS la saisie (P1 du relecteur) : Bert → Carl/abMaId", async () => {
    await umb(0, { gemeldet: "Bert Erfunden", maId: ID_B, abgerechnet: "" });
    await setzen(0, "Bert Erfunden");
    await umb(0, { gemeldet: "Bert Erfunden", maId: ID_B, abgerechnet: "Carl Ersatz", abMaId: ID_ERSATZ });
    await setzen(0, "Carl Ersatz", { bis: "16:00" });
    expect((await ist())[eKey(TAG, 0, 0, 0)].maId).toBe(ID_ERSATZ);
  });
  it("T3 abgerechnet sans abMaId : ni maId de gemeldet, ni ancien", async () => {
    await setzen(0, "Anna Erfunden");
    await umb(0, { gemeldet: "Anna Erfunden", maId: ID_A, abgerechnet: "Zora Fremd", abMaId: "" });
    await setzen(0, "Zora Fremd", { bis: "16:00" });
    expect(has((await ist())[eKey(TAG, 0, 0, 0)])).toBe(false);
  });
  it("T4 homonymie : deux cellules « Anna Erfunden » d'ids différents → chacune le sien", async () => {
    await umb(2, { gemeldet: "Anna Erfunden", maId: "ma-istmaid-a2" });
    await setzen(0, "Anna Erfunden"); await setzen(2, "Anna Erfunden");
    const I = await ist();
    expect(I[eKey(TAG, 0, 0, 0)].maId).toBe(ID_A); expect(I[eKey(TAG, 0, 0, 2)].maId).toBe("ma-istmaid-a2");
  });
  it("T5 maId de cellule null / espaces → aucun lien", async () => {
    await umb(2, { gemeldet: "Dora Ohneid", maId: null });
    await setzen(2, "Dora Ohneid");
    expect(has((await ist())[eKey(TAG, 0, 0, 2)])).toBe(false);
    await umb(2, { gemeldet: "Dora Ohneid", maId: "　 " });
    await setzen(2, "Dora Ohneid", { bis: "16:00" });
    expect(has((await ist())[eKey(TAG, 0, 0, 2)])).toBe(false);
  });
  it("T6 semaine absente : nommé, sinon ancien, sinon rien", async () => {
    await setzen(0, "Anna Erfunden");
    for (const k of Object.keys(MEM)) if (k.includes("plan:week")) delete MEM[k];
    await setzen(0, "Anna Erfunden", { bis: "16:00", person: { name: "Anna", maId: "ma-genannt" } });
    expect((await ist())[eKey(TAG, 0, 0, 0)].maId).toBe("ma-genannt");
    await setzen(0, "Anna Erfunden", { bis: "16:30" });
    expect((await ist())[eKey(TAG, 0, 0, 0)].maId).toBe("ma-genannt");
    await setzen(2, "Dora Ohneid");
    expect(has((await ist())[eKey(TAG, 0, 0, 2)])).toBe(false);
  });
});
