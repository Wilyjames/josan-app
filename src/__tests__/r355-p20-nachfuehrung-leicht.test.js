// ============================================================
//  R3.5.5 · K3-LUECKE · Audit P20 — LA NACHFÜHRUNG ÉCOUTE LÉGER.
//
//  `main.jsx` lance `registerNachfuehrerStarten` au démarrage. L'écouteur
//  lui-même ne coûte rien (`aufSchreiben` + la table des domaines, sans
//  import) ; les producteurs (`registerSaat`, `vorschlagLauf` : repository,
//  lecteur, registre, propositions, semaine, postfach LN) ne doivent venir
//  qu'au premier passage, quand une clé source est écrite dans ce tab.
//
//  ROUGE avant le fix : les deux producteurs sont importés statiquement,
//  donc chargés dès l'import de la Nachführung.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const geladen = vi.hoisted(() => ({ saat: 0, vorschlag: 0, saen: 0 }));
vi.mock("../modules/datencenter/registerSaat.js", () => {
  geladen.saat++;
  return { registerSaen: vi.fn(async () => { geladen.saen++; return { gelesenAm: "2026-10-28T22:30:00Z", dokumente: { neu: 0 }, zeiger: {}, fehler: [], vollstaendig: true }; }) };
});
vi.mock("../modules/datencenter/vorschlagLauf.js", () => {
  geladen.vorschlag++;
  return { vorschlaegeErzeugen: vi.fn(async () => ({ gesetzt: 0, schon: 0, abgelehnt: [] })) };
});

import { MEM, setDemo, sSet } from "../lib/storage.js";
import { registerNachfuehrerStarten, nachfuehrungsBericht } from "../modules/datencenter/registerNachfuehrung.js";

const QUELLE = readFileSync(fileURLToPath(new URL("../modules/datencenter/registerNachfuehrung.js", import.meta.url)), "utf8");

let stop = null;
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
afterEach(() => { if (stop) stop(); stop = null; });

describe("P20 · l'écouteur de la Nachführung ne tire pas les producteurs au démarrage", () => {
  it("aucun import statique de registerSaat ni de vorschlagLauf", () => {
    expect(QUELLE).not.toMatch(/^import[^\n]*["']\.\/registerSaat\.js["']/m);
    expect(QUELLE).not.toMatch(/^import[^\n]*["']\.\/vorschlagLauf\.js["']/m);
  });

  it("démarré sans écriture : aucun producteur chargé", async () => {
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await new Promise((r) => setTimeout(r, 50));
    expect(geladen.saat, "registerSaat chargé sans écriture").toBe(0);
    expect(geladen.vorschlag, "vorschlagLauf chargé sans écriture").toBe(0);
  });

  it("une écriture de state:fuelreq lance toujours UN semis, le producteur vient alors", async () => {
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await sSet("state:fuelreq", []);
    await vi.waitFor(() => expect(geladen.saen).toBe(1), { timeout: 4000, interval: 20 });
    expect(geladen.saat).toBe(1);
    await vi.waitFor(() => expect(nachfuehrungsBericht("tankbelege")?.vollstaendig).toBe(true), { timeout: 4000, interval: 20 });
  });
});
