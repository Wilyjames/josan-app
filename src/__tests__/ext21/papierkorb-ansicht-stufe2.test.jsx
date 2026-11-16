// ============================================================
//  EXT-21 · 28.10.2026 — 3.5.4 · LA VUE « Papierkorb », STUFE 2.
//  Inhaber 14:5xZ (#20 6472256730, point 1) : « Ansicht zeigt Domäne ».
//  ① chaque ligne dit sa domaine (libellé de la maison) et son teil ;
//  ② une entrée hors dokumente se nomme (titel/name, nummer ou id) ;
//  ③ le bouton « Wiederherstellen » vaut pour toutes les domaines (master/chefin).
//  ROUGE SANS LE FIX : ni colonne Domäne ni libellés.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: { ok: true }, error: null }) } }));
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import { DOMAENE_LABEL, papierkorbZeile } from "../../modules/papierkorb/logic.js";
import { PAPIERKORB_QK } from "../../modules/papierkorb/repository.js";

const Z = (o) => ({ entfernt_am: "2026-10-28T15:00:00Z", rolle: "administrator", grund: "Dublette", quelle: "eintraege_entfernen", wiederhergestellt_am: null, teil: null, ...o });
const ZEILEN = [
  Z({ id: "s1", domaene: "antraege", eintrag_id: "a-17", titel: "Urlaub KW45" }),
  Z({ id: "s2", domaene: "sonstige_antraege", teil: "checkins", eintrag_id: "c-3", name: "Check-in Baustelle 4" }),
  Z({ id: "s3", domaene: "akten", eintrag_id: "AKTE-2026-0042", nummer: "AKTE-2026-0042" }),
  Z({ id: "s4", domaene: "dokumente", eintrag_id: "dok-1", vorlage: "LNW-FWD", akte: "AKTE-2026-0007", quelle: "loeschgeste" }),
];
function zeige(drole) {
  const qc = new QueryClient();
  qc.setQueryData(PAPIERKORB_QK, ZEILEN);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(PapierkorbAnsicht, { drole, lesen: async () => ZEILEN })));
}

describe("① la domaine de chaque ligne", () => {
  // 28.10.2026 (EXT-21, 3.5.5) : la contrainte du serveur admet « plan »
  // (20261030340000) ; la liste attendue suit le serveur, elle n'est pas affaiblie.
  it("les domaines du serveur ont un libellé", () => {
    expect(Object.keys(DOMAENE_LABEL).sort()).toEqual(["akten", "antraege", "dokumente", "dokumentregister", "dokumentregister_zeiger",
      "lnanfragen", "ln", "sonstige_antraege", "zeitbefunde", "plan",
      // AUD-D14-006 (04.11.2026) : migration 20261104070000 — la contrainte
      // papierkorb_domaene admet 'projekte' et 'nachtraege' (Listen-Wache).
      "projekte", "nachtraege"].sort());
  });
  it("chefin : colonne Domäne, libellés et teil", () => {
    const html = zeige("chefin");
    expect(html).toContain("<th>Domäne</th>");
    expect(html.match(/data-testid="papierkorb-domaene"/g)).toHaveLength(4);
    for (const t of ["Anträge", "Sonstige Anträge", "checkins", "Akten", "Ausgangsdokumente"]) expect(html, t).toContain(t);
  });
});

describe("② une entrée hors dokumente se nomme", () => {
  it("titel · id, name · id, nummer", () => {
    expect(papierkorbZeile(ZEILEN[0])).toMatchObject({ was: "Urlaub KW45 · a-17", domaene: "Anträge" });
    expect(papierkorbZeile(ZEILEN[1])).toMatchObject({ was: "Check-in Baustelle 4 · c-3", teil: "checkins" });
    expect(papierkorbZeile(ZEILEN[2])).toMatchObject({ was: "AKTE-2026-0042", domaene: "Akten" });
    expect(papierkorbZeile(ZEILEN[3])).toMatchObject({ was: "LNW-FWD · AKTE-2026-0007", domaene: "Ausgangsdokumente" });
  });
});

describe("③ Wiederherstellen pour toutes les domaines", () => {
  it("master : quatre boutons ; verwaltung : aucun", () => {
    expect(zeige("master").match(/data-testid="papierkorb-wiederherstellen"/g)).toHaveLength(4);
    expect(zeige("verwaltung")).not.toContain('data-testid="papierkorb-wiederherstellen"');
  });
});
