// MA-TELEFON 24.12.2026 — l'après-midi du Mitarbeiter sans réseau : un geste encore dans la file du téléphone
// n'annonce ni « Gemeldet », ni « Bestätigt », ni « wird geprüft ».
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const lage = vi.hoisted(() => ({ wartend: [] }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => lage.wartend }));
vi.mock("../../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => ({ ok: true, text: "Übung" }) }));
vi.mock("../../fahrgemeinschaft/repository.js", async (orig) => ({ ...(await orig()),
  fahrgemeinschaftenRepository: { empfangBestaetigen: async () => {}, mitfahrtAbsagen: async () => {} },
  fgProblemRepository: { melden: async () => {} } }));
import { WARTET_TEXT, wartetInSchlange } from "../../../lib/ehrlicheRueckmeldung.js";
import { fgAbsagen, fgKommen, fgProblem } from "../plan/planGesten.js";

const f = { fg: { id: "fg1", baustelle: "Übung", datum: "2026-12-24" } };
const sag = async (g) => { const t = []; await g({ f, me: { id: "m1" }, name: "Übung", toast: (x) => t.push(x) }); return t; };
beforeEach(() => { lage.wartend = []; });

describe("Fahrgemeinschaft sans réseau", () => {
  it("avec réseau : les mots d'avant", async () => {
    expect(await sag(fgKommen)).toEqual(["✓ Bestätigt — gute Fahrt!"]);
    expect(await sag(fgAbsagen)).toEqual(["✓ Gemeldet — die Einsatzleitung organisiert neu"]);
    expect(await sag(fgProblem)).toEqual(["✓ Gemeldet"]);
  });
  it("sans réseau : l'écran dit que ça attend", async () => {
    lage.wartend = [{ key: "state:fahrgemeinschaften" }, { key: "state:fahrgemeinschaft_probleme" }];
    expect(wartetInSchlange("state:fahrgemeinschaften")).toBe(true);
    for (const g of [fgKommen, fgAbsagen, fgProblem]) expect(await sag(g)).toEqual([WARTET_TEXT]);
  });
});

describe("les autres écrans de l'après-midi", () => {
  const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
  it("Ist-Zeit, Team melden, Problem, Tank passent par la file", () => {
    const plan = lies("maDesign2/plan/Plan.jsx");
    expect(plan.match(/<WartetAufNetz schluessel="state:ist"/g)).toHaveLength(2);
    expect(plan).toMatch(/<WartetAufNetz schluessel="state:anwesen" id=\{k2\.id\}/);
    expect(lies("maDesign2/stunden/Stunden.jsx")).toMatch(/<WartetAufNetz schluessel="state:ist" id=\{r\.id\}/);
    expect(lies("ma/MaPlan.jsx")).toMatch(/wartetInSchlange\("state:msgs"\)\)return toast\(tt\(PROBLEM_WARTET\)/);
    expect(lies("maB3/TankNachtraeglich.jsx")).toMatch(/wortOderWartet\("Gesendet — der Kraftstoff-Manager prüft die Tankung\.", "state:fuelreq"\)/);
  });
});
