// ============================================================
//  11.11.2026 · REVUE PROJEKTE — L6b (câblage demandé après
//  a/corr-lib-sous-dossiers-1111 @bea05cc586). `qualifikationenFuerProbe`
//  retrouve un titre rangé sous l'identifiant de la personne — à condition
//  que l'hôte le donne : l'équipe de l'Akte (`bund.team`) ne portait que des
//  noms. Clic RÉEL sur « Probe » (rendu superficiel) ; on lit l'équipe que
//  l'Akte transmet. Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const gesehen = [];
vi.mock("../../../lib/audit/quellen.js", async (orig) => {
  const echt = await orig();
  return { ...echt, qualifikationenFuerProbe: (a) => { gesehen.push(a); return echt.qualifikationenFuerProbe(a); } };
});

import { QueryClientContext } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { postfachBaustellen } from "../../dateien/logic.js";
import AkteAnsicht from "../components/AkteAnsicht.jsx";
import { flach, alle } from "./rev-projekte-1111-flach.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); gesehen.length = 0; });
afterEach(() => { setDemo(false); });

describe("L6b — l'équipe de l'Audit-Probe porte l'identifiant de chaque personne", () => {
  it("« L6b-Muster » du plan → maId « ma-l6b » des Stammdaten", async () => {
    const b = emptyBlock();
    for (const d of [0, 1]) { b.titles[d] = "L6b-Strecke (erfunden)"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "L6b-Kunde", anr: "A-6601" }; }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 2 ? { gemeldet: "L6b-Muster", funktion: "150 SA" } : {})) }];
    b.mat = [];
    const weeks = [{ tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] }];
    const key = postfachBaustellen(weeks)[0].key;
    const data = { weeks, stammdaten: { mitarbeiter: [{ id: "ma-l6b", name: "L6b-Muster" }] } };
    queryClient.setQueryData(["qualis"], []);
    const baum = flach(AkteAnsicht, { data, baustelleKey: key, drole: "qm" }, { kontexte: new Map([[QueryClientContext, queryClient]]) });
    const [knopf] = alle(baum, (n) => n.type === "button" && n.props.onClick && /Probe/.test(JSON.stringify(n.props.children || "")) && n.props.disabled === false);
    expect(knopf, "le bouton de la probe").toBeTruthy();
    await knopf.props.onClick();
    const mitTeam = gesehen.filter((a) => Array.isArray(a.team) && a.team.length);
    expect(mitTeam.length, "la probe a lu l'équipe").toBeGreaterThan(0);
    const p = mitTeam[0].team.find((x) => x && x.name === "L6b-Muster");
    expect(p && p.maId).toBe("ma-l6b");
  });
});
