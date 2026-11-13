// T27 suite (M2, 12.11 13:00Z) : timeline.js, gesendetAnsicht.js et MaSearch lisent LA table statusWort.
// kommRubriken garde « offen » (une rubrique regroupe plusieurs statuts) ; gesendetAnsicht garde
// « In Bearbeitung » pour l'étape 1 (décision du 08.11 : Gesendet → In Bearbeitung → Ergebnis).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ANTRAG_TIMELINE_WORT } from "../../antraege/timeline.js";
import { schritt } from "../../chat/gesendetAnsicht.js";
import { STATUS_WORT_ANTRAG } from "../statusWort.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("T27 · les trois tables concurrentes passent par statusWort", () => {
  it("① timeline : mêmes 9 clés, mêmes mots, venus de la table", () => {
    expect(ANTRAG_TIMELINE_WORT).toEqual({
      beantragt: "Eingereicht", kollege: "Wartet auf Kollegen", pruefung: "In Prüfung",
      rueckfrage: "Rückfrage", genehmigt: "Genehmigt", abgelehnt: "Abgelehnt",
      abgezogen: "Umgesetzt", umgesetzt: "Im Plan getauscht", entfallen: "Entfallen",
    });
    for (const k of Object.keys(ANTRAG_TIMELINE_WORT)) expect(ANTRAG_TIMELINE_WORT[k]).toBe(STATUS_WORT_ANTRAG[k]);
    expect(lies("../../antraege/timeline.js")).toContain('import { STATUS_WORT_ANTRAG } from "../gemeinsam/statusWort.js";');
  });

  it("② gesendetAnsicht : les mots ne bougent pas, « In Bearbeitung » reste l'étape 1", () => {
    expect(schritt("pruefung")).toEqual({ st: 1, res: null, mitte: "In Bearbeitung" });
    expect(schritt("in_pruefung").mitte).toBe("In Bearbeitung");
    expect(schritt("kollege").mitte).toBe("Wartet auf Kollegen");
    expect(schritt("genehmigt").res).toBe("Genehmigt");
    expect(schritt("storniert").res).toBe("Storniert");
    expect(lies("../../chat/gesendetAnsicht.js")).not.toContain("ANTRAG_TIMELINE_WORT.");
  });

  it("③ MaSearch : plus de table privée, le statut se lit par statusWort", () => {
    const src = lies("../../../components/MaSearch.jsx");
    expect(src).not.toContain("ANTRAG_STATUS_TEXT");
    expect(src).toContain('import { statusWort } from "../modules/gemeinsam/statusWort.js";');
    expect(src).toContain("statusText = a.status ? statusWort(a.status) : a.status;");
  });

  it("④ kommRubriken garde « offen »", () => {
    expect(lies("../../dispoteam/komm/kommRubriken.js")).toMatch(/offen/);
  });
});
