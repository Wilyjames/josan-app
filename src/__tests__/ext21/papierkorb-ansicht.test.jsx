// ============================================================
//  EXT-21 · 28.10.2026 — HOTFIX 3.5.2 · LA VUE « Papierkorb » (schlicht).
//
//  Inhaber 12:16Z : la liste (was, wer, wann, Grund) et « Wiederherstellen »
//  pour master/chefin, dans 3.5.2.
//  ① qui voit : master, chefin, verwaltung (miroir de la RLS) ; les autres
//    profils Dispo : rien n'est rendu.
//  ② la liste dit was / wer / wann / Grund ; le bouton seulement pour
//    master/chefin, jamais sur une ligne déjà restaurée.
//  ③ la porte : le bouton appelle papierkorb_wiederherstellen (RPC), jamais
//    une écriture de la table ; la vue est montée dans « Dokumente ».
//  ROUGE SANS LE FIX : le module n'existe pas.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const RUFE = [];
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (name, args) => { RUFE.push([name, args]); return { data: { ok: true, version: 9 }, error: null }; },
    from: () => { throw new Error("pas de lecture directe dans ce banc"); } },
}));
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import { darfPapierkorbLesen, darfPapierkorbWiederherstellen, papierkorbZeile, werText } from "../../modules/papierkorb/logic.js";
import { PAPIERKORB_QK, papierkorbWiederherstellen } from "../../modules/papierkorb/repository.js";
import { DROLE_ORDER } from "../../lib/roles.js";

const ZEILEN = [
  { id: "p1", domaene: "dokumente", eintrag_id: "dok-1", vorlage: "LNW-FWD", akte: "AKTE-2026-0007", entfernt_am: "2026-10-28T11:40:00Z",
    rolle: "administrator", grund: "Dublette", quelle: "dokumente_entfernen", wiederhergestellt_am: null },
  { id: "p2", domaene: "dokumente", eintrag_id: "dok-2", vorlage: "JOS-QM-CL-BAU-001", akte: null, entfernt_am: "2026-10-27T08:00:00Z",
    rolle: "service", grund: null, quelle: "dienst", wiederhergestellt_am: "2026-10-28T12:00:00Z" },
];

function zeige(drole) {
  const qc = new QueryClient();
  qc.setQueryData(PAPIERKORB_QK, ZEILEN);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(PapierkorbAnsicht, { drole, lesen: async () => ZEILEN })));
}

describe("① qui voit le Papierkorb", () => {
  for (const d of ["master", ...DROLE_ORDER]) {
    const soll = ["master", "chefin", "verwaltung"].includes(d);
    it(`${d} : ${soll ? "voit" : "rien"}`, () => {
      expect(darfPapierkorbLesen(d)).toBe(soll);
      const html = zeige(d);
      if (soll) expect(html).toContain('data-testid="papierkorb"');
      else expect(html).toBe("");
    });
  }
  it("le Mitarbeiter (sans profil Dispo) : rien", () => {
    expect(zeige("")).toBe("");
  });
});

describe("② la liste : was, wer, wann, Grund ; le bouton pour master/chefin", () => {
  it("chefin : les deux lignes, le bouton sur la ligne non restaurée seulement", () => {
    const html = zeige("chefin");
    for (const t of ["Was", "Wer", "Wann", "Grund", "LNW-FWD · AKTE-2026-0007", "Administrator", "Dublette", "System", "JOS-QM-CL-BAU-001", "28.10.2026"]) {
      expect(html, t).toContain(t);
    }
    expect(html.match(/data-testid="papierkorb-zeile"/g)).toHaveLength(2);
    expect(html.match(/data-testid="papierkorb-wiederherstellen"/g)).toHaveLength(1);
    expect(html).toContain('data-testid="papierkorb-zurueck"');
  });
  it("verwaltung : la liste, aucun bouton", () => {
    const html = zeige("verwaltung");
    expect(html.match(/data-testid="papierkorb-zeile"/g)).toHaveLength(2);
    expect(html).not.toContain('data-testid="papierkorb-wiederherstellen"');
  });
  it("restaurer : master et chefin seulement", () => {
    expect(["master", ...DROLE_ORDER].filter(darfPapierkorbWiederherstellen)).toEqual(["master", "chefin"]);
  });
  it("wer : les rôles du serveur en libellés de la maison", () => {
    expect(werText("geschaeftsfuehrung")).toBe("Geschäftsführung");
    expect(werText("verwaltung,teamleiter")).toBe("Verwaltung, Teamleiter");
    expect(papierkorbZeile(ZEILEN[0])).toMatchObject({ was: "LNW-FWD · AKTE-2026-0007", wer: "Administrator", grund: "Dublette", zurueck: null });
  });
});

describe("③ la porte, et où la vue est montée", () => {
  it("le dépôt ne fait que lire la table et appeler la RPC de restauration", () => {
    const src = readFileSync("src/modules/papierkorb/repository.js", "utf8");
    expect(src).toMatch(/rpc\("papierkorb_wiederherstellen", \{ p_id: id \}\)/);
    expect(src).not.toMatch(/\.(insert|update|upsert|delete)\(/);
  });
  it("papierkorbWiederherstellen : la RPC de la porte, avec l'id", async () => {
    expect(await papierkorbWiederherstellen("p1")).toMatchObject({ ok: true });
    expect(RUFE).toEqual([["papierkorb_wiederherstellen", { p_id: "p1" }]]);
  });
  it("VerwaltungBereich monte la vue sous « Dokumente »", () => {
    const src = readFileSync("src/modules/verwaltung/components/VerwaltungBereich.jsx", "utf8");
    const fall = (src.match(/case "dokumente":[\s\S]*?<\/div>;/) || [""])[0];
    expect(fall).toContain("<PapierkorbAnsicht drole={rolle} toast={toast} />");
  });
});
