// =============================================================================
// Z1 / AUTO-LN lot 2 (14.12.2026) — Mehrleistung gemeldet → Nachtrag erfasst (sans montant), sans clic ; branchement
// « Versand nachholen » dans l'edge ln-mail (texte). DONNÉES FICTIVES seulement.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { mehrleistungPlanen, mehrleistungLauf, mlProjekt, ART_ML } from "../mehrleistung.js";
import { mehrleistungenDesProjekts, nachtragAusMehrleistung } from "../../../projekte/nachtragTerrain.js";

const P1 = { id: "p1", titel: "Projekt Alpha", nr: "P-100", pnr: "P-100" };
const P2 = { id: "p2", titel: "Projekt Beta", nr: "P-200", pnr: "P-200" };
const ml = (id, x = {}) => ({ id, status: "gemeldet", projektId: "p1", menge: 3, einheit: "m", beschreibung: "Mehr Schotter", tag: "2026-12-10", ...x });

function registerFake() {
  const zeilen = [];
  return {
    zeilen,
    heute: async () => ({ einspruch_offen: [], faellig: zeilen.filter((z) => z.stand === "vorgemerkt") }),
    vormerken: async (n) => {
      let z = zeilen.find((x) => x.art === n.art && x.schluessel === n.schluessel);
      if (z) return { ...z, neu: false };
      z = { id: zeilen.length + 1, art: n.art, schluessel: n.schluessel, daten: n.daten, stand: "vorgemerkt", faellig: true };
      zeilen.push(z);
      return { ...z, neu: true };
    },
    ausgefuehrt: async (id, e) => { const z = zeilen.find((x) => x.id === id); if (!z || z.stand !== "vorgemerkt") return { ok: false }; z.stand = "ausgefuehrt"; z.ergebnis = e; return { ok: true }; },
    entfallen: async (id) => { const z = zeilen.find((x) => x.id === id); if (!z || z.stand !== "vorgemerkt") return { ok: false }; z.stand = "entfallen"; return { ok: true }; },
  };
}

describe("lot 2 · Mehrleistung → Nachtrag (pur)", () => {
  it("projet unique seulement : projektId, sinon la règle du projet ; 0 ou 2 projets → rien ; projet archivé → rien", () => {
    expect(mlProjekt(ml("a"), [P1, P2], mehrleistungenDesProjekts)).toBe(P1);
    expect(mlProjekt(ml("b", { projektId: "" , pnr: "P-200" }), [P1, P2], mehrleistungenDesProjekts)).toBe(P2);
    expect(mlProjekt(ml("c", { projektId: "", pnr: "P-999" }), [P1, P2], mehrleistungenDesProjekts)).toBe(null);
    expect(mlProjekt(ml("d"), [{ ...P1, archiviert: true }], mehrleistungenDesProjekts)).toBe(null);
  });
  it("seules les Mehrleistungen « gemeldet » ; une ligne vorgemerkt dont la Mehrleistung est reprise → entfallen", () => {
    const r = mehrleistungPlanen({ mehrleistungen: [ml("a"), ml("b", { status: "uebernommen" })], projekte: [P1],
      offen: [{ id: 9, art: ART_ML, stand: "vorgemerkt", daten: { mehrleistung: "b" } }], desProjekts: mehrleistungenDesProjekts });
    expect(r.neu.map((n) => n.schluessel)).toEqual(["ml:a"]);
    expect(r.neu[0].titel).toContain("Projekt Alpha");
    expect(r.entfallen).toEqual([{ id: 9, grund: expect.stringMatching(/übernommen/) }]);
  });
  it("le Nachtrag repris n'a JAMAIS de montant et porte le clientRequestId de la Mehrleistung (rejeu = même Nachtrag)", () => {
    const n = nachtragAusMehrleistung(ml("a"), "p1");
    expect(n.betrag).toBe(0);
    expect(n.clientRequestId).toBe("ml:a");
  });
});

describe("lot 2 · un passage", () => {
  it("vormerkt, exécute par la porte du bouton, le dit au registre ; deux passages = un seul Nachtrag", async () => {
    const reg = registerFake();
    const gesten = [];
    const erfassen = async (m, p) => { gesten.push([m.id, p.id]); return { id: "n-" + m.id, nr: "N-001" }; };
    const a = await mehrleistungLauf({ mehrleistungen: [ml("a")], projekte: [P1], desProjekts: mehrleistungenDesProjekts, register: reg, erfassen });
    expect(a).toEqual({ vorgemerkt: 1, ausgefuehrt: 1, entfallen: 0, fehler: 0 });
    const b = await mehrleistungLauf({ mehrleistungen: [ml("a")], projekte: [P1], desProjekts: mehrleistungenDesProjekts, register: reg, erfassen });
    expect(b).toEqual({ vorgemerkt: 0, ausgefuehrt: 0, entfallen: 0, fehler: 0 });
    expect(gesten).toEqual([["a", "p1"]]);
    expect(reg.zeilen[0]).toMatchObject({ stand: "ausgefuehrt", ergebnis: { nachtrag: "n-a", nr: "N-001" } });
  });
  it("une porte qui refuse (droit, garde) : compté, la ligne reste vorgemerkt pour le passage suivant ; sans porte : rien", async () => {
    const reg = registerFake();
    const r = await mehrleistungLauf({ mehrleistungen: [ml("a")], projekte: [P1], desProjekts: mehrleistungenDesProjekts, register: reg,
      erfassen: async () => { throw new Error("Keine Berechtigung"); } });
    expect(r).toMatchObject({ vorgemerkt: 1, ausgefuehrt: 0, fehler: 1 });
    expect(reg.zeilen[0].stand).toBe("vorgemerkt");
    expect(await mehrleistungLauf({ mehrleistungen: [ml("a")], projekte: [P1], register: reg })).toEqual({ vorgemerkt: 0, ausgefuehrt: 0, entfallen: 0, fehler: 0 });
  });
});

describe("lot 2 · edge ln-mail (texte) : nachholen sous les deux clés seulement, AUS = la cloche d'hier", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/ln-mail/index.ts"), "utf8");
  it("la clé est lue des deux noms, et seulement elle décide ; la cloche « Versand nachholen? » reste la voie par défaut", () => {
    expect(src).toContain('const lnAp = sw["autopilot:ln_1214"] === "an" && sw["zwilling:autopilot_1214"] === "an";');
    expect(src).toContain("const ap = lnAp ? await nachholenAutopilot(");
    expect(src).toMatch(/p_titel: "LN-Versand nachholen\?"/);
  });
  it("l'envoi automatique ne part qu'échu (après l'Einspruch), par le geste de « Jetzt senden », et se dit au registre", () => {
    const f = src.slice(src.indexOf("async function nachholenAutopilot"));
    expect(f.indexOf('if (!v.faellig) return { autopilot: "einspruch"')).toBeGreaterThan(0);
    expect(f.indexOf('if (!v.faellig)')).toBeLessThan(f.indexOf("await versenden("));
    expect(f).toContain('p_art: "nachgeholt"');
    expect(f).toContain('art: "manuell"');
    expect(f).toContain('"ln_autopilot_ausgefuehrt"');
    expect(src).toContain('"ln_autopilot_entfallen_schluessel", { p_art: "versand_nachholen"');
  });
});
