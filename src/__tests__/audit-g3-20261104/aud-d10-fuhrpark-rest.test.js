// ============================================================
//  AUD-D10-303 / 304 / 305 / 307 / 309 — Business-Audit 04.11.2026, lot g3.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { panneStatusInfo, fuhrparkNichtGesendet, fuhrparkStempel, NICHT_GESENDET_PROTOKOLL } from "../../modules/fuhrpark/logic.js";
import { effizienzDatenJeFahrzeug, effizienzAnzeige, EFFIZIENZ_LUECKEN } from "../../modules/fuhrpark/effizienz.js";

const lies = (p) => readFileSync(join(__dirname, "../../modules/fuhrpark", p), "utf8");

describe("AUD-D10-305 · une panne saisie par le Fuhrpark ne vient pas « vom Mitarbeiter »", () => {
  it("sans meldungMaId ni meldungVon : « vom Fuhrpark erfasst »", () => {
    expect(panneStatusInfo("gemeldet", { meldungVon: null, meldungMaId: null }).label).toBe("vom Fuhrpark erfasst");
    expect(panneStatusInfo("gemeldet", { meldungVon: "m06", meldungMaId: "m06" }).label).toBe("vom Mitarbeiter gemeldet");
    expect(panneStatusInfo("geschaetzt", {}).label).toBe("Kosten geschätzt");
    expect(lies("components/FuhrparkBereich.jsx")).toContain("panneStatusInfo(e.panneStatus, e)");
  });
});

describe("AUD-D10-304 · un véhicule créé à l'instant n'est pas « unwirtschaftlich »", () => {
  const F = { id: "fz-neu", kennzeichen: "AUDIT-G3", typ: "auto", verbrauch: 7.5, createdAt: "2026-11-04T01:40:00Z" };
  it("créé le 04.11, audit le 04.11 : 1 jour observé → « Noch keine Bewertung », 0 point", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: [F], monat: "2026-11", heute: "2026-11-04" });
    expect(d["fz-neu"].periodeTage).toBe(1);
    const e = effizienzAnzeige(F, d["fz-neu"]);
    expect(e.stufe).toBe("neu");
    expect(e.wort).toBe("Noch keine Bewertung");
    expect(e.summe).toBe(0);
  });
  it("un véhicule ancien : la période s'arrête à aujourd'hui (4 jours, pas 30)", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: [{ ...F, createdAt: "2026-01-01" }], monat: "2026-11", heute: "2026-11-04" });
    expect(d["fz-neu"].periodeTage).toBe(4);
  });
  it("sans `heute` : la lecture d'hier (le mois entier)", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: [{ ...F, createdAt: null }], monat: "2026-11" });
    expect(d["fz-neu"].periodeTage).toBe(30);
  });
  it("« nicht gemessen » ne dit plus « Verbrauch » à côté d'un Verbrauch saisi", () => {
    expect(EFFIZIENZ_LUECKEN.liter).toBe("getankte Liter");
  });
  it("l'écran passe le jour de Berlin", () => {
    expect(lies("components/FuhrparkBereich.jsx")).toMatch(/monat: effizienzMonat, heute: heuteIso\(\)/);
  });
});

describe("AUD-D10-303 · une écriture restée dans la file se dit « nicht gesendet »", () => {
  it("entrée nouvelle ou horodatage bougé : vrai ; rien en file : faux", () => {
    const K = "state:fuhrpark";
    expect(fuhrparkNichtGesendet([], K, null)).toBe(false);
    expect(fuhrparkNichtGesendet([{ key: K, ts: 2, grund: "netz" }], K, null)).toBe(true);
    expect(fuhrparkNichtGesendet([{ key: K, ts: 2 }], K, fuhrparkStempel([{ key: K, ts: 1 }], K))).toBe(true);
    expect(fuhrparkNichtGesendet([{ key: K, ts: 1 }], K, fuhrparkStempel([{ key: K, ts: 1 }], K))).toBe(false);
  });
  it("le volet du protocole prend l'instantané, puis dit « nicht gesendet » au lieu de « ✓ »", () => {
    const s = lies("components/FahrzeugProtokollSheet.jsx");
    expect(s).toMatch(/const vorher = .*fuhrparkStempel\(ausstehendeSchreibungen\(\), FUHRPARK_KEY\)/);
    expect(s).toMatch(/if \(wartet\) toast && toast\(fz4Toast\("⚠", tt\(NICHT_GESENDET_PROTOKOLL\)\), "warn"\)/);   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
    expect(s).toContain('{tt("nicht gesendet")}');
    expect(NICHT_GESENDET_PROTOKOLL).toMatch(/^Nicht gesendet/);
  });
});

describe("AUD-D10-309 · le protocole reprend le conducteur affecté", () => {
  it("pré-rempli depuis la Zuordnung en cours, et un nom inconnu est signalé", () => {
    const s = lies("components/FahrzeugProtokollSheet.jsx");
    expect(s).toMatch(/laufendePeriodeDesFahrers\(fp\.zuordnungen, fahrzeug, heuteIso\(\)\)/);
    expect(s).toContain('useState(maVorgabe?.name || zugeordnet?.name || (austritt && austritt.mitarbeiterName) || "")');   // A4 23.12 : le nom de qui est parti sans rendre la voiture
    expect(s).toContain("Nicht in der Mitarbeiterliste");
  });
});

describe("AUD-D10-307 · l'écriture n'attend que la relecture du Fuhrpark", () => {
  it("mesure : avant = la plus lente des trois relectures ; après = celle du Fuhrpark seule", async () => {
    vi.resetModules();
    const DAUER = { fuhrpark: 400, kraftstoff: 2500, statistik: 1200 };   // ordre de grandeur mesuré à l'écran
    const t0 = { now: 0 };
    const fertig = [];
    vi.doMock("../../data/queryClient.js", () => ({ queryClient: { invalidateQueries: ({ queryKey }) =>
      new Promise((res) => setTimeout(() => { fertig.push(queryKey[0]); res(); }, DAUER[queryKey[0]])) } }));
    vi.useFakeTimers();
    vi.doMock("react", async (orig) => ({ ...(await orig()), useMemo: (f) => f() }));
    vi.doMock("@tanstack/react-query", () => ({ useQuery: () => ({ data: undefined, isLoading: false, isSuccess: true, isError: false, refetch: () => {} }) }));
    const { useFuhrpark } = await import("../../modules/fuhrpark/hooks.js");
    const fp = useFuhrpark();
    let zurueck = null;
    fp.refresh().then(() => { zurueck = Date.now(); });
    const start = Date.now(); t0.now = start;
    await vi.advanceTimersByTimeAsync(400);
    expect(zurueck, "le geste rend la main après la relecture du Fuhrpark").not.toBe(null);
    expect(zurueck - start).toBe(400);
    expect(fertig).toEqual(["fuhrpark"]);
    await vi.advanceTimersByTimeAsync(2500);
    expect(fertig.sort(), "Kraftstoff et Statistik se relisent quand même").toEqual(["fuhrpark", "kraftstoff", "statistik"]);
    vi.doUnmock("react");
    vi.useRealTimers();
    vi.doUnmock("../../data/queryClient.js");
    vi.doUnmock("@tanstack/react-query");
  });
});
