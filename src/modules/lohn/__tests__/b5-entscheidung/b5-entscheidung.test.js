// ============================================================
//  13.11.2026 · B5 — le Lohnmanager décide (clé lohn:urlaub_kuerzung_entscheidung).
//  ① logique pure : proposition, décision, contrôle, reprise ;
//  ② portes : clé AUS refuse, sans droit refuse, mois clos refuse, avec droit écrit ;
//  ③ écran : AUS = l'encart d'aujourd'hui ; AN = la proposition au seul profil qui
//     décide, rien aux autres ; la décision se lit (qui, quand, motif).
//  Données inventées (MA-B5). Aucun réseau (magasin en mémoire).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const MAG = new Map();
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (MAG.has(k) ? structuredClone(MAG.get(k)) : d),
  sSet: async (k, v) => { MAG.set(k, structuredClone(v)); return true; },
  sSeriell: async (_k, fn) => fn(),
}));
const SPUR = [];
vi.mock("../../../../lib/verlauf.js", async (orig) => ({ ...(await orig()),
  logEreignis: async (e) => { SPUR.push(e); },
  zugriffVerweigert: async (e) => { SPUR.push({ aktion: "zugriff_verweigert", ...e }); },
}));
const ZU = new Set();
vi.mock("../../../abschluss/repository.js", () => ({ abschlussRepository: { istGeschlossen: async (m) => ZU.has(m) } }));

import { kuerzungEintragen, kuerzungZuruecknehmen, kuerzungFehler, kuerzungTage, kuerzungEntscheidung, urlaubKuerzungEntscheidungSetzen, darfKuerzungEntscheiden, URLAUB_KUERZUNG_KEY } from "../../urlaubKuerzung.js";
import { urlaubKuerzungRepository } from "../../urlaubKuerzungRepository.js";

const MA = { id: "b5", name: "MA-B5", vertrag: "vollzeit_168", urlaubTage: 24 };
const ANTRAEGE = [{ id: "u1", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-B5", von: "2026-03-02", bis: "2026-03-27" }];
const VORSCHLAG = { tage: 20, kuerzung: 1.84 };
beforeEach(() => { MAG.clear(); SPUR.length = 0; ZU.clear(); });
afterEach(() => urlaubKuerzungEntscheidungSetzen(null));

describe("① logique pure", () => {
  it("une décision « anwenden » retire ses jours ; « nicht » n'en retire aucun ; sans décision : 0", () => {
    expect(kuerzungTage({}, "b5", 2026)).toBe(0);
    const s = kuerzungEintragen({}, { maId: "b5", name: "MA-B5", jahr: 2026, monat: "2026-10", vorschlag: VORSCHLAG, entscheidung: "anwenden", tage: 1.5, grund: "geprüft", von: "lohn" });
    expect(kuerzungTage(s, "b5", 2026)).toBe(1.5);
    expect(kuerzungEntscheidung(s, "b5", 2026)).toMatchObject({ entscheidung: "anwenden", tage: 1.5, grund: "geprüft", von: "lohn", status: "gilt", vorschlag: { tage: 20, kuerzung: 1.84 } });
    const n = kuerzungEintragen({}, { maId: "b5", name: "MA-B5", jahr: 2026, monat: "2026-10", vorschlag: VORSCHLAG, entscheidung: "nicht", grund: "Vereinbarung", von: "lohn" });
    expect(kuerzungTage(n, "b5", 2026)).toBe(0);
  });
  it("contrôles : motif obligatoire, demi-jours, pas plus que le droit, pas de seconde décision en vigueur", () => {
    expect(kuerzungFehler({ entscheidung: "anwenden", tage: 1, grund: "" })).toBe("Grund ist Pflicht");
    expect(kuerzungFehler({ entscheidung: "anwenden", tage: 1.3, grund: "x" })).toBe("Tage: in halben Tagen");
    expect(kuerzungFehler({ entscheidung: "anwenden", tage: 30, grund: "x", anspruch: 24 })).toBe("Tage: höchstens der Urlaubsanspruch");
    expect(kuerzungFehler({ entscheidung: "anwenden", tage: 0, grund: "x" })).toBe("Tage: eine Zahl größer 0");
    expect(kuerzungFehler({ entscheidung: "nicht", grund: "x" })).toBe(null);
    const s = kuerzungEintragen({}, { maId: "b5", jahr: 2026, entscheidung: "nicht", grund: "x" });
    expect(() => kuerzungEintragen(s, { maId: "b5", jahr: 2026, entscheidung: "anwenden", tage: 1, grund: "y" })).toThrow(/zuerst zurücknehmen/);
  });
  it("la reprise garde la trace ; une nouvelle décision ensuite garde l'ancienne dans `verlauf`", () => {
    let s = kuerzungEintragen({}, { maId: "b5", jahr: 2026, entscheidung: "anwenden", tage: 2, grund: "a", von: "lohn" });
    s = kuerzungZuruecknehmen(s, { maId: "b5", jahr: 2026, grund: "Irrtum", von: "lohn" });
    expect(kuerzungTage(s, "b5", 2026)).toBe(0);
    expect(s["b5|2026"]).toMatchObject({ status: "zurueckgenommen", zurueck: { grund: "Irrtum", von: "lohn" } });
    s = kuerzungEintragen(s, { maId: "b5", jahr: 2026, entscheidung: "nicht", grund: "b", von: "lohn" });
    expect(s["b5|2026"].verlauf).toHaveLength(1);
    expect(() => kuerzungZuruecknehmen({}, { maId: "b5", jahr: 2026, grund: "x" })).toThrow(/Keine Entscheidung/);
  });
});

describe("② portes", () => {
  const A = { maId: "b5", name: "MA-B5", jahr: 2026, monat: "2026-10", vorschlag: VORSCHLAG, entscheidung: "anwenden", tage: 2, grund: "geprüft", anspruch: 24 };
  it("clé AUS (défaut) : refus, rien d'écrit", async () => {
    await expect(urlaubKuerzungRepository.entscheiden({ ...A, drole: "lohn" })).rejects.toThrow(/ausgeschaltet/);
    expect(MAG.has(URLAUB_KUERZUNG_KEY)).toBe(false);
  });
  it("clé AN, profil sans le droit (chefin, einsatzleiter) : refus tracé, rien d'écrit", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    for (const r of ["chefin", "einsatzleiter", "mitarbeiter"]) {
      expect(darfKuerzungEntscheiden(r), r).toBe(false);
      await expect(urlaubKuerzungRepository.entscheiden({ ...A, drole: r })).rejects.toThrow(/Nur das Lohnbüro/);
    }
    expect(MAG.has(URLAUB_KUERZUNG_KEY)).toBe(false);
    expect(SPUR.filter((e) => e.aktion === "zugriff_verweigert")).toHaveLength(3);
  });
  it("clé AN, mois clos : refus ; mois ouvert : écrit, tracé, puis repris", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    ZU.add("2026-10");
    await expect(urlaubKuerzungRepository.entscheiden({ ...A, drole: "lohn" })).rejects.toThrow(/geschlossen/);
    ZU.clear();
    const e = await urlaubKuerzungRepository.entscheiden({ ...A, drole: "lohn", akteur: "Lohnbüro" });
    expect(e).toMatchObject({ entscheidung: "anwenden", tage: 2, von: "Lohnbüro", status: "gilt" });
    expect(SPUR.find((x) => x.aktion === "urlaubkuerzung_entschieden")).toBeTruthy();
    ZU.add("2026-10");
    await expect(urlaubKuerzungRepository.zuruecknehmen({ maId: "b5", jahr: 2026, monat: "2026-10", grund: "x", drole: "lohn" })).rejects.toThrow(/geschlossen/);
    ZU.clear();
    await urlaubKuerzungRepository.zuruecknehmen({ maId: "b5", jahr: 2026, monat: "2026-10", grund: "Irrtum", drole: "lohn" });
    expect(kuerzungTage(MAG.get(URLAUB_KUERZUNG_KEY), "b5", 2026)).toBe(0);
    expect(SPUR.find((x) => x.aktion === "urlaubkuerzung_zurueckgenommen")).toBeTruthy();
  });
});

describe("③ écran", () => {
  const male = async (props) => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const AbwesenheitHinweise = (await import("../../components/AbwesenheitHinweise.jsx")).default;
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
      createElement(AbwesenheitHinweise, { antraege: ANTRAEGE, sd: { mitarbeiter: [MA] }, monat: "2026-10", heute: "2026-10-30", ...props })));
  };
  it("AUS : l'encart d'aujourd'hui, pour tout profil (la ligne « anteilig gekürzt »)", async () => {
    for (const drole of [null, "lohn", "chefin"]) {
      const html = await male({ drole });
      expect(html).toContain('data-anker="lohn-urlaub-kuerzung-unbezahlt"');
      expect(html).not.toContain("lohn-urlaub-kuerzung-vorschlag");
    }
  });
  it("AN, profil Lohn : une PROPOSITION avec ses deux gestes, plus de « gekürzt » comme un fait", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    const html = await male({ drole: "lohn", kuerzungStore: {} });
    expect(html).toContain('data-anker="lohn-urlaub-kuerzung-vorschlag"');
    expect(html).toContain('data-anker="lohn-urlaub-kuerzung-anwenden"');
    expect(html).toContain('data-anker="lohn-urlaub-kuerzung-nicht"');
    expect(html).not.toContain("anteilig gekürzt");
  });
  it("AN, autres profils : rien de B5 (ni proposition, ni chiffre)", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    for (const drole of ["chefin", "einsatzleiter", "qualitaetsmanagement", null]) {
      const html = await male({ drole, kuerzungStore: {} });
      expect(html, String(drole)).not.toContain("lohn-urlaub-kuerzung");
      expect(html, String(drole)).not.toContain("Urlaubsanspruch");
    }
  });
  it("AN, décidé : la ligne dit quoi, qui, quand, le motif, et offre la reprise", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    const store = kuerzungEintragen({}, { maId: "b5", name: "MA-B5", jahr: 2026, monat: "2026-10", vorschlag: VORSCHLAG, entscheidung: "anwenden", tage: 1.5, grund: "geprüft", von: "Lohnbüro", am: "2026-10-30T10:00:00.000Z" });
    const html = await male({ drole: "lohn", kuerzungStore: store });
    expect(html).toContain('data-anker="lohn-urlaub-kuerzung-entschieden"');
    expect(html).toContain("−1,5");
    expect(html).toContain("Lohnbüro");
    expect(html).toContain("30.10.2026");
    expect(html).toContain('data-anker="lohn-urlaub-kuerzung-zuruecknehmen"');
  });
});
