// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D18-004 (S2). L'Akte s'ouvrait en 6,9 s
//  (mesure staging, profil qm, U310 Baustelle Muster A). Au montage, l'écran
//  lisait aussi les trois sources de la SEULE Audit-Probe : qualis,
//  durchfuehrung et `verlaufListe()` — le journal entier (jusqu'à 5 000
//  lignes, rpc verlauf_seite 1,0–2,1 s, ~378 Ko : AUD-X-002). Attendu : ces
//  lectures partent au clic (Audit-Probe, Nachweis-Paket), pas à l'ouverture.
//  Un banc sans navigateur ne mesure pas des secondes : il compte les
//  lectures du montage (9 → 6, + 1 pour le LN de AUD-D18-003) et vérifie que le clic les attend.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../modules/projekte/components/AkteAnsicht.jsx", import.meta.url), "utf8");
const abfragen = [...SRC.matchAll(/useQuery\(([^\n]*)/g)].map((m) => m[1]);

describe("AUD-D18-004 · l'Akte ne lit plus au montage ce que seule la probe lit", () => {
  it("qualis, durchfuehrung, eventlog : désactivées tant que la probe n'est pas demandée", () => {
    for (const k of ["QUALIS_ABFRAGE", "DURCH_ABFRAGE", "VERLAUF_ABFRAGE"]) {
      const a = abfragen.find((x) => x.includes(k));
      expect(a, `${k} n'est plus lue par un useQuery`).toBeTruthy();
      expect(a, `${k} se lit au montage`).toMatch(/enabled: probeBedarf/);
    }
  });
  it("les lectures du montage : 7 (6 + le LN de AUD-D18-003, une clé légère), plus les 3 de la probe", () => {
    // 04.11.2026 · AUD-D18-003 (lot C) : Unterkünfte et Lektionen du volet Verbunden se lisent AU CLIC
    // (`enabled: mehrQuellen`) — elles ne comptent pas au montage, qui reste à 7.
    const sofort = abfragen.filter((a) => !/enabled: (probeBedarf|mehrQuellen)/.test(a));
    expect(sofort.length).toBe(7);
  });
  it("la Audit-Probe et le Paket attendent leurs sources (probeDaten), jamais un « pas lu » fabriqué", () => {
    expect(SRC).toMatch(/const pd = await probeDaten\(\);\s*\n\s*setProbe\(auditProbe\(\{[^}]*quellen: probeQuellen\(pd\)/);
    expect(SRC).toMatch(/quellen: probeQuellen\(await probeDaten\(\)\)/);
    expect(SRC).toMatch(/qc\.ensureQueryData\(a\)\.catch\(\(\) => undefined\)/);
  });
});
