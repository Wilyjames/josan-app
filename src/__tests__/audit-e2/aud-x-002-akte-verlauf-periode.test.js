// ============================================================
//  AUDIT 05.11.2026 · LOT E2 · AUD-X-002 (part Akte) / AUD-D18-003 (Aufgaben).
//  ① La Audit-Probe et le Nachweis-Paket de l'Akte lisaient `verlaufListe()`
//    SANS période (le journal entier, ≤ 5 000 lignes puis coupé) pour n'en
//    garder que la période de l'Akte. Mesure : la lecture part avec la
//    période de l'Akte (lectures sans période 1 → 0) ; sans période lisible,
//    lecture entière comme avant.
//  ② « Offene Aufgaben » du volet Verbunden disait toujours « Ohne Profil » :
//    l'Akte ne recevait pas le profil. Elle le reçoit de PhaseCSchirme.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const aufrufe = [];
vi.mock("../../lib/verlauf.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, verlaufListe: async (domaene = null, spanne = null) => { aufrufe.push({ domaene, spanne }); return []; } };
});
const { akteVerlaufAbfrage } = await import("../../modules/projekte/akteVerlaufAbfrage.js");
const SRC = readFileSync(new URL("../../modules/projekte/components/AkteAnsicht.jsx", import.meta.url), "utf8");
const PHC = readFileSync(new URL("../../modules/phasec/PhaseCSchirme.jsx", import.meta.url), "utf8");

beforeEach(() => { aufrufe.length = 0; });

describe("AUD-X-002 · l'Akte lit le journal de SA période", () => {
  it("l'écran passe par akteVerlaufAbfrage, plus par verlaufListe() nu", () => {
    expect(SRC).toMatch(/const VERLAUF_ABFRAGE = akteVerlaufAbfrage\(bund\);/);
    expect(SRC).not.toMatch(/queryFn: \(\) => verlaufListe\(\)/);
  });
  it("une Akte datée : la lecture porte la période, sous une clé qui la nomme", async () => {
    const bund = { zeitraum: { von: new Date(2026, 8, 21), bis: new Date(2026, 9, 4) } };
    const a = akteVerlaufAbfrage(bund);
    expect(a.queryKey).toEqual(["eventlog", "spanne", "2026-09-21", "2026-10-04"]);
    await a.queryFn();
    expect(aufrufe).toEqual([{ domaene: null, spanne: { von: "2026-09-21", bis: "2026-10-04" } }]);
  });
  it("sans période lisible : la lecture entière d'avant, sous la clé d'avant", async () => {
    for (const bund of [null, {}, { zeitraum: { von: null, bis: null } }, { zeitraum: { von: "2026-10-04", bis: "2026-09-21" } }]) {
      aufrufe.length = 0;
      const a = akteVerlaufAbfrage(bund);
      expect(a.queryKey).toEqual(["eventlog"]);
      await a.queryFn();
      expect(aufrufe).toEqual([{ domaene: null, spanne: null }]);
    }
  });
});

describe("AUD-D18-003 · « Offene Aufgaben » se lit pour le profil de l'Akte", () => {
  it("PhaseCSchirme passe le profil, l'Akte le donne au volet", () => {
    expect(PHC).toMatch(/<AkteAnsicht data=\{data\} baustelleKey=\{ziel\.baustelleKey\} onSchliessen=\{zu\} drole=\{drole\} \/>/);
    expect(SRC).toMatch(/verbundenWelt, \{ profil: clean\(drole\) \}\)/);
  });
  it("avec un profil, le groupe n'est plus « ohne Profil »", async () => {
    const { verbundenFuer } = await import("../../lib/smart/verbunden.js");
    const ohne = verbundenFuer({ art: "baustelle", name: "AUDIT-E2 B" }, { jetzt: "2026-11-05", weeks: [] });
    const mit = verbundenFuer({ art: "baustelle", name: "AUDIT-E2 B" }, { jetzt: "2026-11-05", weeks: [] }, { profil: "qm" });
    const g = (e) => e.gruppen.find((x) => x.titel === "Offene Aufgaben" || x.name === "Offene Aufgaben");
    expect(JSON.stringify(g(ohne))).toMatch(/ohne_profil|Ohne Profil/);
    expect(JSON.stringify(g(mit))).not.toMatch(/ohne_profil|Ohne Profil/);
  });
});
