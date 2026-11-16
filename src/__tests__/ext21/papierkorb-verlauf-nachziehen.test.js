// RETEST-355 R5 (29.10.2026, Staging 96462dfc0) : la restauration marchait,
// mais le Verlauf ne montrait que la suppression — la porte écrit sa ligne dans
// event_log, le Verlauf de ce poste lit encore le KV. Le client pose la même
// ligne au journal qu'il lit, sauf en mode « tables » (le serveur l'a écrite).
import { describe, it, expect, vi, beforeEach } from "vitest";
const LOG = [];
let MODUS = "kv";
vi.mock("../../lib/verlaufTabelle.js", () => ({ verlaufModus: () => MODUS, verlaufNurEinfuegen: () => false }));   // K4-KOLL-EVENTLOG : la doublure suit la porte (insert seul : banc k4-eventlog-nur-insert ⑩)
vi.mock("../../lib/verlauf.js", () => ({ logEreignis: async (e) => { LOG.push(e); return e; } }));
import { papierkorbVerlaufNachziehen, PAPIERKORB_VERLAUF_DOMAENE } from "../../modules/papierkorb/repository.js";

const ROH = { id: "pk-1", domaene: "plan", eintrag_id: "k41", grund: "RETEST" };

describe("Papierkorb : « wiederhergestellt » se lit dans le Verlauf", () => {
  beforeEach(() => { LOG.length = 0; });
  it("en mode kv : une ligne, aktion papierkorb_wiederhergestellt, domaine de la porte", async () => {
    MODUS = "kv";
    await papierkorbVerlaufNachziehen(ROH, "RETEST 3.5.5 · 02.11-08.11.26");
    expect(LOG).toHaveLength(1);
    expect(LOG[0]).toMatchObject({ aktion: "papierkorb_wiederhergestellt", domaene: "plan", ref: "pk-1",
      nachher: "wiederhergestellt: RETEST 3.5.5 · 02.11-08.11.26", grund: "RETEST" });
  });
  it("en mode dual aussi (le Verlauf lit encore le KV)", async () => {
    MODUS = "dual";
    await papierkorbVerlaufNachziehen(ROH, "x");
    expect(LOG).toHaveLength(1);
  });
  it("en mode tables : rien — le serveur a déjà écrit la ligne, pas de doublon", async () => {
    MODUS = "tables";
    await papierkorbVerlaufNachziehen(ROH, "x");
    expect(LOG).toHaveLength(0);
  });
  it("le domaine suit la porte (migration 20261030340000)", () => {
    expect(["plan", "ln", "antraege", "sonstige_antraege", "dokumente"].map(PAPIERKORB_VERLAUF_DOMAENE))
      .toEqual(["plan", "ln", "antraege", "antraege", "verwaltung"]);
  });
  it("l'écran l'appelle après une restauration réussie", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/modules/papierkorb/components/PapierkorbAnsicht.jsx", "utf8");
    expect(src).toMatch(/if \(r && r\.ok\) \{[\s\S]{0,200}papierkorbVerlaufNachziehen\(/);
  });
});
