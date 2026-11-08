// ============================================================
//  LAUF 4 · banc · la purge du 26.11 relit sa cloche chez M15 (05.11.2026).
//  Course 8 (df7cf23c7) : `verwaltungRepository.dokumentEndgueltigLoeschen`
//  FAIL, « glocke (3 ligne(s) au cloche, aucune ne porte dokument_geloescht) ».
//  Instruit : la porte sonne bien DEUX cloches `dokument_geloescht`
//  (ma:<porteur> et dispo:verwaltung, repository.js, fin de la purge) et la
//  fiche les lit juste (konto p-vt2609-m15, typ dokument_geloescht). Le rouge
//  venait du LECTEUR : zielVon ignorait `mitarbeiterId` et la cloche ignorait
//  le `konto`, donc la cloche de M15 se cherchait chez un autre homme (les
//  3 lignes vues). Corrigé par aa0f6e5f3 ; mesuré rouge avec l'ancien lecteur,
//  vert avec le lecteur de b8dc0eba8. Ce banc épingle CE geste.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zielVon } from "../../../scripts/v10/lauf4/banc/leser.mjs";

const ID = "2026-11-26|verwaltung|passage|verwaltungRepository.dokumentEndgueltigLoeschen#kontrolle";
const drehbuch = () => JSON.parse(readFileSync(new URL(
  "../../../docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26.kontrolle.json", import.meta.url), "utf8"));

describe("banc · purge du 26.11 · la cloche du porteur", () => {
  it("la fiche lit deux cloches dokument_geloescht : M15 par son compte, et la Verwaltung", () => {
    const g = drehbuch().gesten.find((x) => x.id === ID);
    expect(g, "le geste existe au Drehbuch du 26.11").toBeTruthy();
    expect(g.eingabe.mitarbeiterId).toBe("m15");
    const glocken = g.lesen.filter((l) => l.schirm === "glocke");
    expect(glocken).toEqual([
      expect.objectContaining({ profil: "mitarbeiter", konto: "p-vt2609-m15", wert: "dokument_geloescht" }),
      expect.objectContaining({ profil: "verwaltung", wert: "dokument_geloescht" }),
    ]);
  });

  it("le lecteur vise M15 (eingabe.mitarbeiterId), pas l'acteur", () => {
    const g = drehbuch().gesten.find((x) => x.id === ID);
    const l = g.lesen.find((x) => x.profil === "mitarbeiter" && x.schirm === "glocke");
    expect(zielVon(l, { geste: g, tag: g.tag }).maId).toBe("m15");
  });

  it("la porte sonne bien dokument_geloescht au porteur ET à la Verwaltung", () => {
    const src = readFileSync(new URL("../../../src/modules/verwaltung/repository.js", import.meta.url), "utf8");
    const a = src.indexOf("async dokumentEndgueltigLoeschen(");
    const corps = src.slice(a, src.indexOf("queryClient.invalidateQueries", a));
    expect(corps).toMatch(/an: "ma:" \+ alt\.mitarbeiterId, typ: "dokument_geloescht"/);
    expect(corps).toMatch(/an: "dispo:verwaltung", typ: "dokument_geloescht"/);
  });
});
