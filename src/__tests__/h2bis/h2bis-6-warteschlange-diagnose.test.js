// ============================================================
//  H2-bis · point 6 — PAGE DIAGNOSE « Warteschlange & Papierkorb ».
//  Pour le compte connecté : les clés de ausstand:schreiben, papierkorb,
//  fremd, ueberschrieben et spur-offen, avec ts, motif et taille — SANS
//  AUCUNE valeur —, un export vers un fichier, et le rejeu par
//  ausstandWiederherstellen → ausstandSenden. Hors d'App.jsx.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { warteschlangeBild, warteschlangeExport, warteschlangeRejeu } from "../../modules/diagnose/warteschlange.js";

const ICH = "u-ich-0001", ANDERE = "u-andere-0002", GEHEIM = "GEHEIMER-WERT";
const j = (o) => JSON.stringify(o);
function disque() {
  const m = new Map(Object.entries({
    "ausstand:schreiben": j({
      "state:mein": { json: j({ x: GEHEIM }), ts: 11, grund: "kollision", konto: ICH, geparkt: { ursache: "schleife" } },
      "state:netz": { json: j({ y: GEHEIM }), ts: 12 },
      "state:fremd_in_file": { json: j({ z: GEHEIM }), ts: 13, grund: "netz", konto: ANDERE },
    }),
    "ausstand:papierkorb": j({ "state:weg": [{ json: j({ w: GEHEIM }), ts: 21, grund: "kollision", konto: ICH, verworfenGrund: "doppelt", verworfenAm: 22 },
      { json: j({ w: GEHEIM + "2" }), ts: 23, grund: "verweigert", konto: ANDERE, verworfenGrund: "x", verworfenAm: 24 }] }),
    "ausstand:fremd": j({ [ICH]: { "state:f1": { json: j({ f: GEHEIM }), ts: 31, grund: "netz", konto: ICH } },
      [ANDERE]: { "state:f2": { json: j({ f: GEHEIM }), ts: 32, konto: ANDERE } } }),
    "ausstand:ueberschrieben": j({ "state:u": [{ json: j({ u: GEHEIM }), seite: "server", pfade: ["a.b"], am: 41 }] }),
    "ausstand:spur-offen": j([{ id: "s1", aktion: "ausstand_automatisch_zusammengefuehrt", key: "state:s", eintrag: { grund: "netz", konto: ICH, ts: 51 }, details: { u: GEHEIM } },
      { id: "s2", aktion: "x", key: "state:s2", eintrag: { konto: ANDERE, ts: 52 }, details: {} }]),
  }));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null) };
}
afterEach(() => { vi.restoreAllMocks(); });

describe("H2-bis · 6 — Warteschlange & Papierkorb", () => {
  it("① les cinq dépôts, pour le compte connecté seulement, avec ts, motif et taille", () => {
    const b = warteschlangeBild(disque(), ICH);
    const keys = (q) => b.zeilen.filter((z) => z.quelle === q).map((z) => z.key).sort();
    expect(keys("ausstand:schreiben")).toEqual(["state:mein", "state:netz"]);
    expect(keys("ausstand:papierkorb")).toEqual(["state:weg"]);
    expect(keys("ausstand:fremd")).toEqual(["state:f1"]);
    expect(keys("ausstand:ueberschrieben")).toEqual(["state:u"]);
    expect(keys("ausstand:spur-offen")).toEqual(["state:s"]);
    const mein = b.zeilen.find((z) => z.key === "state:mein");
    expect(mein).toMatchObject({ ts: 11, grund: "kollision / schleife", groesse: j({ x: GEHEIM }).length });
    expect(b.zeilen.find((z) => z.key === "state:weg")).toMatchObject({ ts: 21, grund: "doppelt" });
  });

  it("② AUCUNE valeur, ni à l'écran ni dans l'export", () => {
    const b = warteschlangeBild(disque(), ICH);
    expect(JSON.stringify(b)).not.toContain(GEHEIM);
    const ex = warteschlangeExport(disque(), ICH, () => 1000);
    expect(ex.dateiname).toMatch(/^warteschlange-.*\.json$/);
    expect(ex.inhalt).not.toContain(GEHEIM);
    expect(JSON.parse(ex.inhalt).zeilen.length).toBe(b.zeilen.length);
  });

  it("③ le rejeu passe par ausstandWiederherstellen puis ausstandSenden", async () => {
    const ordre = [];
    const s = { ausstandWiederherstellen: vi.fn(async (k, a) => { ordre.push("wieder:" + k + ":" + a); return { ok: true }; }),
      ausstandSenden: vi.fn(async () => { ordre.push("senden"); return { gesendet: 1 }; }) };
    const r = await warteschlangeRejeu(s, "state:weg", "Diagnose");
    expect(ordre).toEqual(["wieder:state:weg:Diagnose", "senden"]);
    expect(r.ok).toBe(true);
    s.ausstandWiederherstellen = vi.fn(async () => ({ ok: false, fehler: "nein" }));
    s.ausstandSenden.mockClear();
    expect((await warteschlangeRejeu(s, "state:weg", "Diagnose")).ok).toBe(false);
    expect(s.ausstandSenden, "un rétablissement refusé n'envoie rien").not.toHaveBeenCalled();
  });

  it("④ la page vit hors d'App.jsx, et App.jsx ne la nomme pas", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).not.toContain("WarteschlangeTafel");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const view = readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
    expect(view).toContain("<WarteschlangeTafel");
  });

  it("⑤ la tafel se rend : les clés et les tailles, jamais la valeur", async () => {
    vi.stubGlobal("localStorage", { ...disque(), setItem() {}, removeItem() {} });
    const React = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: WarteschlangeTafel } = await import("../../modules/diagnose/components/WarteschlangeTafel.jsx");
    const html = renderToStaticMarkup(React.createElement(WarteschlangeTafel));
    expect(html).toContain("state:weg");
    expect(html).toContain("Wiederherstellen");
    expect(html).not.toContain(GEHEIM);
    vi.unstubAllGlobals();
  });

  it("⑥ relecture : « Wiederherstellen » seulement sur l'entrée que le rétablissement prend (la dernière de la clé, du compte connecté)", () => {
    const d = disque();
    const korb = { "state:k": [{ json: "1", ts: 1, konto: ICH, verworfenGrund: "a" }, { json: "2", ts: 2, konto: ICH, verworfenGrund: "b" }],
      "state:z": [{ json: "3", ts: 3, konto: ICH, verworfenGrund: "c" }, { json: "4", ts: 4, konto: ANDERE, verworfenGrund: "d" }] };
    const p = { getItem: (k) => (k === "ausstand:papierkorb" ? JSON.stringify(korb) : d.getItem(k)) };
    const z = warteschlangeBild(p, ICH).zeilen.filter((x) => x.quelle === "ausstand:papierkorb");
    expect(z.filter((x) => x.wiederherstellbar).map((x) => x.key + ":" + x.ts)).toEqual(["state:k:2"]);
  });

  it("⑦ relecture : un rejeu qui n'a rien envoyé est un REFUS nommé, jamais ok:true", async () => {
    const wartend = [{ key: "state:weg", geparkt: { ursache: "schleife" } }];
    const s = { ausstandWiederherstellen: async () => ({ ok: true }), ausstehendeSchreibungen: () => wartend,
      ausstandBestaetigen: vi.fn(() => false), ausstandSenden: vi.fn(async () => ({ gesendet: 0 })) };
    expect(await warteschlangeRejeu(s, "state:weg", "D"), "garée, la décision refusée").toEqual({ ok: false, fehler: "wartet auf Bestätigung" });
    expect(s.ausstandSenden).not.toHaveBeenCalled();
    s.ausstandBestaetigen = vi.fn(() => { wartend[0] = { key: "state:weg" }; return true; });
    const r = await warteschlangeRejeu(s, "state:weg", "D");
    expect(s.ausstandBestaetigen, "la garée passe par la décision").toHaveBeenCalledWith("state:weg");
    expect(r.ok, "toujours en file après l'envoi").toBe(false);
    expect(r.fehler).toBe("Änderungen noch nicht gesendet");
  });

  it("⑧ relecture : la marque geparkt est DITE sur la ligne du Papierkorb", () => {
    const korb = { "state:g": { json: "1", ts: 1, konto: ICH, verworfenGrund: "test", geparkt: { ursache: "schleife" } } };
    const p = { getItem: (k) => (k === "ausstand:papierkorb" ? JSON.stringify(korb) : null) };
    expect(warteschlangeBild(p, ICH).zeilen[0].grund).toBe("test / geparkt: schleife");
  });
});
