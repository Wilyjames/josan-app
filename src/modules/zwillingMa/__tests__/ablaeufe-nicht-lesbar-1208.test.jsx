// M3 · 08.12.2026 — vue MA « Abläufe » : un compte MA qui lit state:koordination ou state:ketten reçoit NULL (pas
// 42501 : vérifié en staging). sGet en ferait une liste vide (« Nichts offen »). Le jumeau doit dire « nicht lesbar ».
// Ce banc NE BOUCHONNE PAS quellen.js : il passe par netzLesen (la queryFn réelle) et par le rendu de MeinStand,
// qui appelle le vrai useZwillingQuellen (cache TanStack rempli avec ce que netzLesen a rendu). Données fictives.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { netzLesen, NETZ_QUELLEN, NETZ_NICHT_LESBAR, ausQuery } from "../quellen.js";
import { MeinStand } from "../ZwillingMaAnsicht.jsx";
import { MA_ERWEITERT_SCHALTER } from "../schalter.js";

const vorherWindow = globalThis.window;
afterEach(() => { schalterLeserSetzen(null); if (vorherWindow === undefined) delete globalThis.window; else globalThis.window = vorherWindow; });

describe("netzLesen (la queryFn réelle)", () => {
  it("côté MA, la valeur NULL du serveur → { fehler } (jamais une liste vide), meine n'est pas appelé", async () => {
    const meine = vi.fn(async () => ({ schritte: [] }));
    for (const fehlt of NETZ_QUELLEN) {
      const lesen = async (k) => (k === fehlt ? null : []);
      expect(await netzLesen({ kontoId: "k-ma", heute: "2026-12-08", lesen, meine })).toEqual({ fehler: NETZ_NICHT_LESBAR });
    }
    expect(meine).not.toHaveBeenCalled();
  });
  it("côté MA, avec le vrai sGet (magasin sans ces clés) : « nicht lesbar »", async () => {
    const meine = vi.fn(async () => ({ schritte: [] }));
    expect(await netzLesen({ kontoId: "k-ma", heute: "2026-12-08", meine })).toEqual({ fehler: NETZ_NICHT_LESBAR });
    expect(meine).not.toHaveBeenCalled();
  });
  it("côté MA, les deux clés lisibles : la lecture d'hier (meine)", async () => {
    const meine = vi.fn(async () => ({ schritte: [{ nr: 1 }] }));
    const r = await netzLesen({ kontoId: "k-ma", heute: "2026-12-08", lesen: async () => [], meine });
    expect(r).toEqual({ schritte: [{ nr: 1 }] });
    expect(meine).toHaveBeenCalledWith({ kontoId: "k-ma", heute: "2026-12-08" });
  });
  it("au bureau (Leitung) : une clé absente est vraiment vide — lecture d'hier", async () => {
    const meine = vi.fn(async () => ({ schritte: [] }));
    expect(await netzLesen({ kontoId: "k-ma", heute: "2026-12-08", buero: true, lesen: async () => null, meine })).toEqual({ schritte: [] });
  });
  it("ausQuery lit { fehler } comme ok:false", () => {
    expect(ausQuery({ isSuccess: true, status: "success", data: { fehler: NETZ_NICHT_LESBAR } })).toEqual({ ok: false, grund: NETZ_NICHT_LESBAR });
  });
});

describe("rendu MeinStand avec le vrai useZwillingQuellen", () => {
  const rendern = (netzDaten) => {
    globalThis.window = { ...(vorherWindow || {}), storage: { kontoId: () => "k-ma" } };   // le compte connecté (kontoAktuell)
    schalterLeserSetzen(() => ({ [MA_ERWEITERT_SCHALTER]: "an" }));
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["zwilling-ma", "netz", "k-ma", "ma"], netzDaten);
    return renderToStaticMarkup(<QueryClientProvider client={qc}><MeinStand daten={{ weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "MA Eins" }] } }} meId="ma-1" name="MA Eins" /></QueryClientProvider>);
  };
  const abschnitt = (h) => { const i = h.indexOf('data-bereich="netz"'); if (i < 0) return ""; const e = h.indexOf("</section>", i); return h.slice(i, e < 0 ? undefined : e); };
  it("clés NULL côté MA : « Abläufe » dit « nicht lesbar », pas « Nichts offen »", async () => {
    const d = await netzLesen({ kontoId: "k-ma", heute: "2026-12-08", lesen: async () => null, meine: async () => ({ schritte: [] }) });
    const h = rendern(d);
    const a = abschnitt(h);
    expect(a).toContain("Abläufe");
    expect(a).toContain('data-lesbar="nein"');
    expect(a).toContain("nicht lesbar");
    expect(a).toContain("state:koordination");
    expect(a).not.toContain("Nichts offen");
  });
  it("clés lisibles et rien à faire : « Abläufe » lisible (pas « nicht lesbar »)", async () => {
    const d = await netzLesen({ kontoId: "k-ma", heute: "2026-12-08", lesen: async () => [], meine: async () => ({ schritte: [] }) });
    const a = abschnitt(rendern(d));
    expect(a).toContain("Abläufe");
    expect(a).not.toContain("nicht lesbar");
    expect(a).toContain("Nichts offen");
  });
});
