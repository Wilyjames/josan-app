// ============================================================
//  HOTFIX 30.11.2026 · B6bis-2 ④ — L'ENVOI INDIVIDUEL SOUS mae:client AUS (App.jsx:13024) ÉCRIT AUSSI « <tag>#<maId> ».
//  Couche B6BIS (docs/einsatzsteuerung/B6BIS-APP-PATCH.md), posée par la coordination (jeton App.jsx) : l.74
//  (import de waMaIdEinzeln dans l'import existant de planSenden.js) et l.13024 (la branche AUS de `gesendet`).
//  Le banc lit la VRAIE ligne 13024 d'App.jsx, en tire la fonction `gesendet` et la joue avec la vraie
//  waMaIdEinzeln (planSenden.js) : la carte écrite porte la clé par nom ET la clé « # » des cases parties ;
//  sans maId sur la case, la carte d'hier, octet pour octet ; puis la case réécrite reste visible (zellUrteil δ).
//  ROUGE tant que la couche n'est pas posée (App.jsx de la branche), VERT une fois posée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { waMaIdEinzeln, weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";

const APP = fs.readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8").split("\n");
const KW46 = { tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z", tage: [1, 3, 5] };
const ENVOI = "2026-11-03T16:00:00.000Z";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche(name, maId) {
  return { tag: KW46.tag, monday: KW46.monday, blocks: [{
    addr: "Probeweg 1", rechnr: "", titles: Array(7).fill("Baustelle Nord"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s46-0-${d}`, uhrzeit: KW46.tage.includes(d) ? "07:00-15:00" : "", kunde: KW46.tage.includes(d) ? "Kunde X" : "" })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => (KW46.tage.includes(d) ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "", ...(maId ? { maId } : {}) } : leer())) }],
    mat: [],
  }] };
}
/** La fonction `gesendet` de la VRAIE ligne 13024, jouée dans sa portée (WhatsAppExport) : rend la carte écrite. */
function gesendetSpielen({ week, cur, stammdaten, waState = {} }) {
  const z = APP[13023];
  const i = z.indexOf("const gesendet=()=>{");
  expect(i, "App.jsx:13024 porte `const gesendet`").toBeGreaterThanOrEqual(0);
  const quelle = z.slice(i, z.indexOf("};   //", i) + 2);
  let geschrieben = null;
  const eins = weekEinsaetze(week).filter(geplanteSchicht);
  const f = new Function("darfConf", "darfSchreiben", "drole", "data", "mae", "waGesendet", "toast", "tt", "waState", "setWaState", "curKey", "week", "eins", "cur", "waMaIdEinzeln",
    `${quelle} return gesendet();`);
  f(true, () => true, "einsatzleiter", { stammdaten }, false, () => { throw new Error("branche mae:client : pas ici"); }, () => {}, (x) => x,
    waState, (v) => { geschrieben = v; return true; }, wKey(week.tag, cur), week, eins, cur, waMaIdEinzeln);
  return geschrieben;
}

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(ENVOI)); });
afterAll(() => { vi.useRealTimers(); });

describe("④ App.jsx (couche B6BIS posée) : l'envoi individuel sous AUS", () => {
  it("l.74 : waMaIdEinzeln est importé de planSenden.js, dans l'import existant", () => {
    expect(APP[73]).toMatch(/import \{[^}]*\bwaGesendet, waMaIdEinzeln, waPersonGesendet,[^}]*\} from "\.\.\/modules\/einsatzsteuerung\/planSenden\.js"/);
  });
  it("l.13024 : la carte écrite porte la clé par nom ET « <tag>#<maId> » → { am, s: [sid des jours partis] }", () => {
    const wa = gesendetSpielen({ week: woche("Probe Ein", "pk-1"), cur: "Probe Ein", stammdaten: { mitarbeiter: [{ id: "pk-1", name: "Probe Eins" }] }, waState: { "02.11-08.11.26_probe ein": "2026-10-30T10:00:00.000Z" } });
    expect(wa).toEqual({
      "02.11-08.11.26_probe ein": "2026-10-30T10:00:00.000Z",
      [`${KW46.tag}_probe ein`]: ENVOI,
      [`${KW46.tag}#pk-1`]: { am: ENVOI, s: KW46.tage.map((d) => `s46-0-${d}`) },
    });
  });
  it("case sans maId : la carte d'hier, octet pour octet (la clé par nom seule)", () => {
    const wa = gesendetSpielen({ week: woche("Probe Ein", null), cur: "Probe Ein", stammdaten: { mitarbeiter: [{ id: "pk-1", name: "Probe Ein" }] } });
    expect(JSON.stringify(wa)).toBe(JSON.stringify({ [`${KW46.tag}_probe ein`]: ENVOI }));
  });
  it("la case réécrite ensuite sous la graphie de la fiche (même maId) reste visible au Mitarbeiter (zellUrteil δ)", () => {
    const wa = gesendetSpielen({ week: woche("Probe Ein", "pk-1"), cur: "Probe Ein", stammdaten: { mitarbeiter: [{ id: "pk-1", name: "Probe Eins" }] } });
    vi.setSystemTime(new Date("2026-11-04T11:00:00.000Z"));
    try {
      const w = woche("Probe Eins", "pk-1");
      w.blocks[0].days = w.blocks[0].days.map((D, d) => (KW46.tage.includes(d) ? { ...D, stand: { am: "2026-11-04T08:00:00.000Z" } } : D));
      const sicht = weltFuerMa({ weeks: [w] }, "Probe Eins", wa).weeks[0];
      expect(weekEinsaetze(sicht).filter((e) => e.maId === "pk-1").map((e) => e.tag).sort()).toEqual(KW46.tage);
      const ohne = weltFuerMa({ weeks: [w] }, "Probe Eins", { [`${KW46.tag}_probe ein`]: ENVOI }).weeks[0];
      expect(weekEinsaetze(ohne).filter((e) => e.maId === "pk-1"), "témoin : la clé par nom seule (l'écriture d'avant) — vidée").toEqual([]);
    } finally { vi.setSystemTime(new Date(ENVOI)); }
  });
});
