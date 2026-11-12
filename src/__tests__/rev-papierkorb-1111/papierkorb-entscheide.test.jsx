// ============================================================
//  11.11.2026 · REVUE papierkorb — TRANCHÉ selon la recommandation (délégation
//  de le propriétaire du 10.11), la voie qui change le moins ce que voit et peut faire
//  chaque profil :
//   PK-9  le bouton « Wiederherstellen » reste lié à sonder.vollzugriff ET
//         schreiben.dateien pour TOUTES les domaines (même si la porte serveur
//         n'exige que sonder.vollzugriff hors « dokumente ») : une GF à qui le
//         propriétaire a retiré schreiben.dateien ne reçoit pas de bouton neuf.
//         Alternative écartée : un bouton par ligne selon la domaine (élargit
//         l'écran de ce profil).
//   PK-11 pas de « tout restaurer » pour les Kästen d'une Baustelle : chaque
//         ligne se restaure par un clic, l'écran DIT combien attendent encore
//         (ganz.js « weitere »). Alternative écartée : restauration en bloc
//         (restaure ce que la personne n'a pas choisi, plus dur à défaire).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { darfPapierkorbLesen, darfPapierkorbWiederherstellen } from "../../modules/papierkorb/logic.js";
import { papierkorbGanzZurueck } from "../../modules/papierkorb/ganz.js";
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import { PAPIERKORB_QK } from "../../modules/papierkorb/repository.js";

const ZEILEN = [
  { id: "pk-1", domaene: "projekte", eintrag_id: "pr-1", titel: "Projekt A", entfernt_am: "2026-11-10T09:00:00Z", rolle: "geschaeftsfuehrung", quelle: "eintraege_entfernen", wiederhergestellt_am: null },
  { id: "pk-2", domaene: "dokumente", eintrag_id: "d-1", vorlage: "V", akte: "A", entfernt_am: "2026-11-10T08:00:00Z", rolle: "verwaltung", quelle: "loeschgeste", wiederhergestellt_am: null },
];
const zeige = (drole) => {
  const qc = new QueryClient(); qc.setQueryData(PAPIERKORB_QK, ZEILEN);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(PapierkorbAnsicht, { drole })));
};
const tabelle = (ohneDateienFuerGf) => [
  { rolle: "administrator", permission: "sonder.vollzugriff" }, { rolle: "administrator", permission: "schreiben.dateien" },
  { rolle: "geschaeftsfuehrung", permission: "sonder.vollzugriff" },
  ...(ohneDateienFuerGf ? [] : [{ rolle: "geschaeftsfuehrung", permission: "schreiben.dateien" }]),
  { rolle: "verwaltung", permission: "schreiben.dateien" },
];
afterEach(() => setRechteZeilen([]));

describe("PK-9 tranché : le bouton reste lié aux deux droits", () => {
  it("GF avec les deux droits : lit, bouton sur chaque ligne", () => {
    setRechteZeilen(tabelle(false));
    expect(darfPapierkorbWiederherstellen("chefin")).toBe(true);
    expect(zeige("chefin").match(/data-testid="papierkorb-wiederherstellen"/g)).toHaveLength(2);
  });
  it("GF sans schreiben.dateien : lit encore (vollzugriff), mais AUCUN bouton — ni sur « projekte » ni sur « dokumente »", () => {
    setRechteZeilen(tabelle(true));
    expect(darfPapierkorbLesen("chefin")).toBe(true);
    expect(darfPapierkorbWiederherstellen("chefin")).toBe(false);
    const html = zeige("chefin");
    expect(html.match(/data-testid="papierkorb-zeile"/g)).toHaveLength(2);
    expect(html).not.toContain('data-testid="papierkorb-wiederherstellen"');
  });
  it("Verwaltung : jamais de bouton (rien d'élargi)", () => {
    setRechteZeilen(tabelle(false));
    expect(darfPapierkorbWiederherstellen("verwaltung")).toBe(false);
  });
});

describe("PK-11 tranché : pas de restauration en bloc des Kästen", () => {
  it("un Kasten restauré : ses voisins de la même suppression sont COMPTÉS, pas restaurés", async () => {
    const t = "2026-11-10T10:00:00.000Z";
    const kaesten = [1, 2, 3].map((i) => ({ id: "k" + i, domaene: "plan", teil: "kasten", eintrag_id: "b-" + i, entfernt_am: t, quelle: "zeile_geloescht", wiederhergestellt_am: null }));
    const rufe = [];
    const g = await papierkorbGanzZurueck({ roh: kaesten[0], zeilen: kaesten, wiederherstellen: async (id) => { rufe.push(id); return { ok: true }; } });
    expect(rufe).toEqual([]);
    expect(g.weitere).toBe(2);
    expect(g.satz).toBe("2 weitere Einträge wurden im selben Vorgang gelöscht und liegen noch im Papierkorb.");
  });
  it("l'écran n'offre aucun bouton « alle » / « Baustelle wiederherstellen »", () => {
    setRechteZeilen(tabelle(false));
    expect(zeige("master")).not.toMatch(/alle wiederherstellen|Baustelle wiederherstellen|papierkorb-alle/i);
  });
});
