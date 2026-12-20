// ============================================================
//  M3 fix-gros2 (08.12.2026) · BLOQUANT 1 — LES AUSHÄNGE DU BAUSTELLEN-POSTFACH
//  SUIVENT LA ZIELGRUPPE ET LE CHANTIER. Fuite entre profils : corrigée SANS
//  interrupteur. Avant : `alleAnschlaege(…).filter(istGueltig).slice(0, 5)` — un
//  profil Dispo lisait au dossier un Aushang « nur Mitarbeiter », et celui d'un
//  autre chantier. Rouge sur b27562e58a (le dossier montrait les trois). Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BaustellenPostfach from "../../modules/dateien/components/BaustellenPostfach.jsx";
import { ANSCHLAEGE_QK } from "../../modules/anschlaege/repository.js";
import { anschlaegeFuerBaustelle, leserTokens } from "../../modules/anschlaege/logic.js";

const WOCHE = { tag: "03.08-09.08.26", monday: "2026-08-02T22:00:00.000Z",
  blocks: [{ addr: "Gleis 4", titles: Array(7).fill("Nordbogen"), days: [{ uhrzeit: "07:00-15:00", anr: "A-100" }], pers: [], mat: [] }] };
const KEY = `${WOCHE.tag}|0`;
const STORE = { items: [
  { id: "a-alle", titel: "Hausweit Sommerfest", text: "für alle", zielgruppe: "alle", ts: "2026-08-03T08:00:00Z" },
  { id: "a-ma", titel: "Nur Mitarbeiter Lohnhinweis", text: "MA", zielgruppe: ["mitarbeiter"], ts: "2026-08-03T09:00:00Z" },
  { id: "a-dispo", titel: "Disposition Rundschreiben", text: "Dispo", zielgruppe: ["dispo"], ts: "2026-08-03T10:00:00Z" },
  { id: "a-fremd", titel: "Anderer Bau Absperrung", text: "x", zielgruppe: "alle", baustelle: "Südring", ts: "2026-08-03T11:00:00Z" },
  { id: "a-hier", titel: "Nordbogen Zufahrt", text: "y", zielgruppe: "alle", baustelleKey: KEY, ts: "2026-08-03T12:00:00Z" },
] };

describe("B1 · Aushänge im Postfach : Zielgruppe ∩ Leser, und nur dieser Chantier", () => {
  it("la règle pure : Zielgruppe du lecteur Dispo, chantier par clé ou par titre, sans chantier = maison", () => {
    const ids = anschlaegeFuerBaustelle(STORE, leserTokens({ istDispo: true, drole: "einsatzleiter" }),
      { key: KEY, title: "Nordbogen" }, new Date("2026-08-04T10:00:00Z")).map((a) => a.id);
    expect(ids).toEqual(["a-hier", "a-dispo", "a-alle"]);
    const mitTitel = anschlaegeFuerBaustelle(STORE, ["dispo"], { key: "x|9", title: "Südring" }, new Date("2026-08-04T10:00:00Z")).map((a) => a.id);
    expect(mitTitel).toEqual(["a-fremd", "a-dispo", "a-alle"]);
  });
  it("le dossier rendu ne montre ni l'Aushang « Mitarbeiter » ni celui d'un autre chantier", () => {
    const c = new QueryClient(); c.setQueryData(ANSCHLAEGE_QK, STORE);
    const html = renderToStaticMarkup(h(QueryClientProvider, { client: c },
      h(BaustellenPostfach, { data: { weeks: [WOCHE], stammdaten: {} }, lnState: {}, drole: "einsatzleiter", toast: () => {} })));
    expect(html).toContain("Nordbogen Zufahrt");
    expect(html).toContain("Disposition Rundschreiben");
    expect(html).toContain("Hausweit Sommerfest");
    expect(html).not.toContain("Nur Mitarbeiter Lohnhinweis");
    expect(html).not.toContain("Anderer Bau Absperrung");
  });
});
