// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.5 (OFFEN-Liste : « Chat/conf2 nur textlich in
//  der Bank ») · la chaîne ② de duplizieren-hotfix-3541, EXÉCUTÉE pour les
//  fils de chat et les Bestätigungen : les VRAIES portes
//  `chatRepository.bloeckeVerschieben` et `bestaetigungRepository.
//  bloeckeVerschieben` (magasin en mémoire), contre la semaine que la VRAIE
//  fusion (`planZusammenfuehren`) écrit. Chaque fil, chaque vert reste à son
//  Kasten. Rouge sans le fix de planMerge.js (la copie partait à la fin).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { slug } from "../../lib/format.js";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { blockMitNeuenSids, weekEinsaetze, schnappschuss } from "../../lib/woche.js";
import { ausDerZeile } from "../../lib/schichtSpuren.js";
import { chatRepository, CHAT_KONV_KEY } from "../../modules/chat/repository.js";
import { bestaetigungRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { wochenStatus, sKey } from "../../modules/bestaetigung/logic.js";

const TAG = "2026-11-23";
const MA = "Test Person Kette";
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" });
const kasten = (t, n) => ({ addr: "", rechnr: "", titles: Array(7).fill(t), mat: [],
  days: Array(7).fill(null).map((_, d) => ({ ...leer(), uhrzeit: "07:00-15:00", kunde: "Muster AG", anr: "A-1", sid: `s-${n}-${d}` })),
  pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "Sakra", gemeldet: MA, abgerechnet: "", auto: "", maId: "", abMaId: "" })) }] });
const woche = (namen) => ({ tag: TAG, monday: "2026-11-23T00:00:00.000Z", blocks: namen.map((t, n) => kasten(t, n)) });
const kopie = (x) => JSON.parse(JSON.stringify(x));
const dup = (w, bi) => { const m = kopie(w); m.blocks.splice(bi + 1, 0, blockMitNeuenSids(ausDerZeile(kopie(w.blocks[bi])))); return m; };

const B = woche(["Alpha", "Beta", "Gamma", "Delta"]);
const BI = 1;
const ergebnis = () => planZusammenfuehren(B, dup(B, BI), kopie(B)).ergebnis;

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("EXT-26 · 3.5.5 · chat et Bestätigungen, la chaîne exécutée", () => {
  it("chat : les fils de Gamma et Delta (et Alpha) pendent encore à leur Kasten dans la semaine écrite", async () => {
    const s = slug(TAG);
    const faeden = { [`b_${s}_b0`]: "Alpha", [`b_${s}_b2`]: "Gamma", [`b_${s}_b3_t1`]: "Delta" };
    await sSet("state:chatindex", Object.keys(faeden));
    for (const [id, wer] of Object.entries(faeden)) await sSet(CHAT_KONV_KEY(id), { wer });
    await chatRepository.bloeckeVerschieben(TAG, BI + 1);
    const W = ergebnis();
    const wo = {};
    for (const id of await sGet("state:chatindex", [])) {
      const k = await sGet(CHAT_KONV_KEY(id), null);
      wo[k.wer] = W.blocks[Number(id.match(/_b(\d+)/)[1])].titles[0];
    }
    expect(wo).toEqual({ Alpha: "Alpha", Gamma: "Gamma", Delta: "Delta" });
  });

  it("Bestätigungen : le vert posé sur Gamma reste sur Gamma ; la copie de Beta n'est pas verte", async () => {
    const e = weekEinsaetze(B).find((x) => x.block === 2 && x.tag === 2);
    await bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: sKey(e), status: "bestaetigt", snap: schnappschuss(e, B.monday), quelle: "app" });
    await bestaetigungRepository.bloeckeVerschieben(TAG, BI + 1);
    const W = ergebnis();
    const st = wochenStatus(W, {}, await sGet(CONF2_KEY, {}));
    const verts = weekEinsaetze(W).filter((x) => (st.get(x.id) || {}).st === "bestaetigt");
    expect(verts.map((x) => `${W.blocks[x.block].titles[0]}:t${x.tag}`)).toEqual(["Gamma:t2"]);
  });
});
