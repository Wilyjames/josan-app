// ============================================================
//  EXT-21 · 28.10.2026 — 3.5.5 · LA VUE « Papierkorb » : LE WOCHENPLAN.
//  ① la domaine « plan » se dit « Wochenplan », le teil (kasten / tag /
//    person) en mots de la maison, l'entrée par sa bezeichnung ;
//  ② le dépôt lit la colonne bezeichnung ;
//  ③ les refus du serveur pour le plan se disent en phrases.
//  ④ les trois dialogues de suppression du plan ne disent plus
//    « unwiderruflich » mais le Papierkorb (F5, Deutsch seulement).
//  ROUGE SANS LE FIX : ni libellé, ni colonne, ni phrases, ni wording.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: { ok: true }, error: null }) } }));
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import { papierkorbZeile, PAPIERKORB_GRUND as GRUND } from "../../modules/papierkorb/logic.js";
import { PAPIERKORB_QK } from "../../modules/papierkorb/repository.js";

const Z = (o) => ({ entfernt_am: "2026-10-28T19:00:00Z", rolle: "administrator", grund: null, quelle: "plan_schreiben",
  wiederhergestellt_am: null, domaene: "plan", ...o });
const ZEILEN = [
  Z({ id: "k1", teil: "kasten", eintrag_id: "sid-1", bezeichnung: "Baustelle Nord · 2026-W45" }),
  Z({ id: "k2", teil: "tag", eintrag_id: "sid-2", bezeichnung: "Baustelle Nord · 2026-W45 · Tag 3" }),
  Z({ id: "k3", teil: "person", eintrag_id: "sid-1", bezeichnung: "Baustelle Nord · 2026-W45 · Person X", quelle: "zeile_geloescht" }),
];

describe("① la domaine plan", () => {
  it("Wochenplan, Kasten / Schicht / Personenzeile, la bezeichnung", () => {
    expect(papierkorbZeile(ZEILEN[0])).toMatchObject({ domaene: "Wochenplan", teil: "Kasten", was: "Baustelle Nord · 2026-W45", art: "gelöscht" });
    expect(papierkorbZeile(ZEILEN[1])).toMatchObject({ teil: "Schicht", was: "Baustelle Nord · 2026-W45 · Tag 3" });
    expect(papierkorbZeile(ZEILEN[2])).toMatchObject({ teil: "Personenzeile", art: "Baustelle/Woche gelöscht" });
    const qc = new QueryClient();
    qc.setQueryData(PAPIERKORB_QK, ZEILEN);
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(PapierkorbAnsicht, { drole: "chefin", lesen: async () => ZEILEN })));
    expect(html.match(/data-testid="papierkorb-wiederherstellen"/g)).toHaveLength(3);
    expect(html).toContain("Wochenplan");
  });
});

describe("② le dépôt", () => {
  it("lit bezeichnung", () => {
    expect(readFileSync("src/modules/papierkorb/repository.js", "utf8")).toMatch(/SPALTEN = "[^"]*\bbezeichnung\b/);
  });
});

describe("③ les refus du serveur", () => {
  it("chaque code du plan a sa phrase", () => {
    for (const c of ["woche_fehlt", "monat_geschlossen", "sid_vorhanden", "schicht_fehlt", "tag_belegt", "kasten_geaendert", "struktur_geaendert", "kasten_zuerst"]) {
      expect(GRUND[c], c).toBeTruthy();
    }
  });
});

describe("④ les dialogues du plan", () => {
  const app = readFileSync("src/legacy/App.jsx", "utf8");
  const SATZ = "Gelöschtes liegt 30 Tage im Papierkorb und kann von Administrator/Geschäftsführung wiederhergestellt werden.";
  it("Zeile löschen, Baustelle löschen, Schicht löschen : le Papierkorb, plus « unwiderruflich »", () => {
    const a = app.indexOf("const delB=");
    const delB = app.slice(a, app.indexOf("Klassierte Dokumente werden nicht gelöscht", a));
    expect(delB.split(SATZ).length - 1, "Zeile und Baustelle").toBe(2);
    expect(delB).not.toContain("unwiderruflich");
    expect(delB).not.toContain("kann nur über ein Backup wiederhergestellt werden");
    const schicht = app.slice(app.indexOf("const delSchicht="), app.indexOf("const delSchicht=") + 3000);
    expect(schicht).toContain(SATZ);
    expect(schicht).not.toContain("unwiderruflich");
  });
});
