// « Duplizieren » glisse une copie entre deux Kästen : le décompte du second (rangé sous son sid) n'était plus trouvé par la paie,
// et supprimer la copie effaçait ce décompte (cascade sur `ort.bi`).
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { weltNeu, weltZu, schalterSetzen, kasten, woche, planSetzen, ort, lohnMinuten, schirm, abrechnen, TAG } from "./_welt1224.js";
import { sGet } from "../../../lib/storage.js";
import { duplikatNeuZuordnen } from "../../../lib/duplikatNeuZuordnen.js";
import { duplikationSchreiben } from "../../../lib/duplikationSchreiben.js";
import { blockMitNeuenSids } from "../../../lib/schichtId.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { doppelwert } from "../abrechnung.js";

const KEY = "zeitbefund:abrechnung_folgt_schicht_1224", AN = { [KEY]: "an" };
const A = { name: "Ada Erfunden", maId: "ma-a" }, B = { name: "Bo Erfunden", maId: "ma-b" };
const vorher = () => woche(kasten([A], undefined, "sid-a"), kasten([B], undefined, "sid-b"));
const leer = (b) => { const k = blockMitNeuenSids(structuredClone(b)); for (const p of k.pers) for (const c of p.perDay) { c.gemeldet = ""; c.maId = ""; } return k; };
const mitKopie = (w, kopie = leer(w.blocks[0])) => ({ ...w, blocks: [w.blocks[0], kopie, ...w.blocks.slice(1)] });
/** Le geste : les magasins à position suivent (les vraies fonctions), la semaine porte la copie. */
async function duplizieren(w, kopie) {
  const n = mitKopie(w, kopie);
  const r = await duplikatNeuZuordnen({ weekTag: TAG, wi: 0, stelle: 1, sGet, schreiben: duplikationSchreiben });
  await planSetzen(n); return { n, r };
}
const min = async (w, p) => (await lohnMinuten(w)).filter((z) => z[1] === p.maId).map((z) => z[2]);
const zb = () => sGet("state:zeitbefunde", {});
beforeEach(() => weltNeu()); afterEach(weltZu);

describe(KEY, () => {
  it("le décompte reste payé après la duplication du Kasten d'avant", async () => {
    const w = vorher(); await planSetzen(w); await abrechnen(B, ort(1), 600, "sid-b");
    expect(await min(w, B)).toEqual([600]);
    const { n } = await duplizieren(w);
    expect(doppelwert((await schirm(n)).find((z) => z.person.name === B.name)).massgeblich.minuten).toBe(600);
    expect(await min(n, B)).toEqual([450]);                    // AUS : comme aujourd'hui
    schalterSetzen(AN);
    expect(await min(n, B)).toEqual([600]); expect(await min(n, A)).toEqual([450]);
  });
  it("la duplication n'écrit rien dans state:zeitbefunde, avec ou sans décompte, clé éteinte ou allumée", async () => {
    for (const an of [{}, AN]) for (const mitAbr of [false, true]) {
      weltNeu(an); const w = vorher(); await planSetzen(w); if (mitAbr) await abrechnen(B, ort(1), 600, "sid-b");
      const alt = JSON.stringify(await zb()); const { r } = await duplizieren(w);
      expect(Object.keys(r.neu)).not.toContain("state:zeitbefunde"); expect(JSON.stringify(await zb())).toBe(alt);
    }
  });
  it("AN : supprimer la copie rend l'état d'avant ; AUS (aujourd'hui) : le décompte du Kasten poussé part avec elle", async () => {
    for (const [an, bleibt] of [[{}, false], [AN, true]]) {
      weltNeu(an); const w = vorher(); await planSetzen(w); await abrechnen(B, ort(1), 600, "sid-b"); const alt = await zb();
      const { n } = await duplizieren(w);
      const plan = baustellenLoeschplan([n], { weekTag: TAG, bi: 1, bis: [1] });
      await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "master", grund: "Rücknahme" }); await planSetzen(w);
      expect(await min(w, B)).toEqual([bleibt ? 600 : 450]);
      if (bleibt) expect(await zb()).toEqual(alt); else expect(Object.keys(await zb())).toEqual([]);
    }
  });
  it("AN : supprimer le Kasten d'origine retire son décompte, pas celui d'un autre", async () => {
    weltNeu(AN); const w = vorher(); await planSetzen(w); await abrechnen(A, ort(0), 500, "sid-a"); await abrechnen(B, ort(1), 600, "sid-b");
    const { n } = await duplizieren(w);
    await baustelleSidecarsLoeschen(baustellenLoeschplan([n], { weekTag: TAG, bi: 0, bis: [0] }), { wer: "Bank", drole: "master", grund: "weg" });
    const Z = Object.values(await zb()); expect(Z.map((z) => [z.sid, z.ort.bi])).toEqual([["sid-b", 1]]);
  });
  it("AN : la même personne dans la copie ne reçoit pas le décompte de l'autre Schicht", async () => {
    const w = vorher(); await planSetzen(w); await abrechnen(B, ort(1), 600, "sid-b"); schalterSetzen(AN);
    const { n } = await duplizieren(w, kasten([B], undefined, "sid-kopie"));
    expect(await min(n, B)).toEqual([450, 600]);
  });
  it("AN : une entrée dont le sid n'est plus au plan est encore trouvée par la case, comme aujourd'hui", async () => {
    const w = vorher(); await planSetzen(w); await abrechnen(B, ort(1), 600, "sid-b");
    const neu = woche(kasten([A], undefined, "sid-a"), kasten([B], undefined, "sid-neu"));
    expect(await min(neu, B)).toEqual([600]); schalterSetzen(AN); expect(await min(woche(...neu.blocks), B)).toEqual([600]);
  });
});
