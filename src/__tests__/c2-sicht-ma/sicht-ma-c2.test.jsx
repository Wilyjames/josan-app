// C2-SICHT-MA (compte 2, lot interne I26) — les AJOUTS c2 que l'app Mitarbeiter atteint (inventaire
// scripts/c2-sicht-ma/pruefen.mjs, branche reprise/c2-sicht-ma-1219 : 9 fichiers c2 MA-erreichbar, depuis
// ma-design/MaHeute.jsx → V2TerrainMa.jsx) : MaOptionen (F15), ArbeitsstandMarke / arbeitsstand.js (C2-AUDIT-RESTE),
// maxAlter.js (QuellenBand). Monde piégé : l'hôte passe un `q` qui porte collègues, motif « Krankheit », villes, montants.
// Clés AN (le pire cas). Tout est VERT : aucune fuite dans les ajouts c2 — ce banc le fige.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_MA_OPTIONEN } from "../../modules/v2/ansicht/maoptionen/schalter.js";
import { maOptionen, maOptionenDazu, MaOptionenKarte } from "../../modules/v2/ansicht/maoptionen/MaOptionen.jsx";
import { V2_AUDIT_04_05, arbeitsstandVon } from "../../modules/v2/ansicht/arbeitsstand.js";
import { ArbeitsstandMarke } from "../../modules/v2/ansicht/ArbeitsstandMarke.jsx";
import { maxAlterFuer } from "../../modules/v2/anschluss/maxAlter.js";

afterEach(() => schalterLeserSetzen(null));
const FALLE = ["Bruno", "Fremd", "Krank", "Dresden", "Köln", "1234", "18.75", "m2", "Anna Selbst"];
const Q = {
  onTab: () => {}, onChat: () => {}, data: { weeks: [] },
  mappe: { kollegen: [{ id: "m2", name: "Bruno Fremd", grund: "Krankheit", wohnort: "Dresden" }], ich: { id: "m1", name: "Anna Selbst", wohnort: "Köln" } },
  antraege: [{ id: "a2", mitarbeiterId: "m2", typ: "krankmeldung", grund: "Krankheit" }], lohn: { betrag: 1234.56, stundenlohn: 18.75 },
};
const ohneFalle = (s) => { for (const w of FALLE) expect(s).not.toContain(w); };

describe("C2-SICHT-MA · ajouts c2 atteints par l'app Mitarbeiter", () => {
  it("MaOptionen : deux gestes, textes fixes ; rien du q (collègues, motif, ville, montant) n'est rendu", () => {
    schalterLeserSetzen(() => ({ [V2_MA_OPTIONEN]: "an" }));
    const o = maOptionen(Q);
    expect(o.map((x) => x.id)).toEqual(["verhinderung", "rueckfrage"]);
    const html = r(maOptionenDazu({ q: Q, name: "Anna Selbst", meId: "m1" }));
    expect(html).toContain("Verhinderung melden");
    ohneFalle(html);
    ohneFalle(r(<MaOptionenKarte optionen={o} />));
  });

  it("MaOptionen : vue empruntée (nurLesen) → rien", () => {
    schalterLeserSetzen(() => ({ [V2_MA_OPTIONEN]: "an" }));
    expect(maOptionenDazu({ q: Q, nurLesen: true })).toBe(null);
    expect(maOptionenDazu({ q: { ...Q, nurLesen: true } })).toBe(null);
  });

  it("ArbeitsstandMarke / arbeitsstandVon : un mot d'état, jamais une donnée de personne", () => {
    schalterLeserSetzen(() => ({ [V2_AUDIT_04_05]: "an" }));
    for (const s of ["real", "kopie", "entscheidung", "auto"]) {
      const a = arbeitsstandVon(s, { echt: true });
      expect(a && a.text).toMatch(/^Arbeitsstand: /);
      ohneFalle(JSON.stringify(a));
    }
    ohneFalle(r(<ArbeitsstandMarke stand="real" />));
  });

  it("maxAlter : des minutes par source, aucune personne", () => {
    const t = maxAlterFuer({ an: () => true });
    for (const [k, v] of Object.entries(t)) { expect(Number.isInteger(v)).toBe(true); expect(k).not.toMatch(/^m\d|mitarbeiter:/); }
    ohneFalle(JSON.stringify(t));
  });
});
