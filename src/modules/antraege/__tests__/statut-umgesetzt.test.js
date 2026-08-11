// ============================================================
//  Test final 11.08 · DÉFAUT n°68
//  « Un échange déjà inscrit au plan se disait encore « beantragt ». »
//
//  La veille, le n°67 a donné son mot à `kollege`. Le même trou restait un
//  état plus loin — et plus laid, parce que `umgesetzt` est la FIN du circuit :
//  l'Einsatzleitung a validé ET écrit l'échange dans le plan.
//
//  Mesuré avant correction :
//      statusInfo("umgesetzt") → { label: "beantragt", farbe: "orange" }
//      ANTRAG_STATUS.includes("umgesetzt") → false
//
//  Les DEUX cartes qui l'affichent passent par `statusInfo` :
//  `MaSonstigeAntraege` (le Mitarbeiter) et `SonstigeAntraegeBereich` (la
//  Disposition). Toutes deux juraient qu'une chose FAITE restait à faire.
//
//  Et le garde-fou du n°67 s'exemptait de sa propre règle :
//      if (s !== "umgesetzt") expect(ANTRAG_STATUS).toContain(s);
//  Une exception non motivée dans un garde-fou, c'est le défaut suivant écrit
//  à l'avance et signé.
// ============================================================
import { describe, it, expect } from "vitest";
import { ANTRAG_STATUS, statusInfo } from "../logic.js";
import { ANTRAG_UEBERGANG, ANTRAG_TIMELINE_WORT } from "../timeline.js";

describe("n°68 · l'échange inscrit au plan porte SON nom", () => {
  it("① il figure au catalogue des statuts", () => {
    expect(ANTRAG_STATUS).toContain("umgesetzt");
  });

  it("② il ne se dit plus « beantragt » — c'était le mensonge", () => {
    expect(statusInfo("umgesetzt").label).not.toBe("beantragt");
    expect(statusInfo("umgesetzt").label).toBe("Im Plan getauscht");
  });

  it("③ sa couleur dit que c'est fini, pas que ça attend", () => {
    expect(statusInfo("umgesetzt").farbe, "orange = en attente").toBe("gruen");
    expect(statusInfo("umgesetzt").farbe).not.toBe(statusInfo("beantragt").farbe);
  });

  it("④ un seul état ne porte jamais deux noms selon l'écran", () => {
    // la carte (statusInfo) et la timeline (ANTRAG_TIMELINE_WORT) doivent
    // raconter la même chose — sinon on croit à deux étapes distinctes.
    expect(statusInfo("umgesetzt").label).toBe(ANTRAG_TIMELINE_WORT.umgesetzt);
  });

  it("⑤ les quatre fins de circuit se distinguent l'une de l'autre", () => {
    const fins = ["genehmigt", "abgelehnt", "abgezogen", "umgesetzt"]
      .map((s) => statusInfo(s).label);
    expect(new Set(fins).size, "deux fins qui portent le même mot ne se lisent pas").toBe(4);
  });

  it("⑥ un statut inconnu retombe toujours sur « beantragt » — le défaut ne doit pas se déplacer", () => {
    expect(statusInfo("quatsch").label).toBe("beantragt");
    expect(statusInfo(undefined).label).toBe("beantragt");
  });
});

describe("n°68 · le catalogue et la machine ne peuvent plus diverger", () => {
  it("chaque état de ANTRAG_UEBERGANG est au catalogue — sans exception", () => {
    for (const s of Object.keys(ANTRAG_UEBERGANG))
      expect(ANTRAG_STATUS, `${s} pilote la machine`).toContain(s);
  });

  it("chaque CIBLE de transition l'est aussi — le trou venait d'une cible", () => {
    // `umgesetzt` était d'abord apparu comme cible de `genehmigt`, pas comme clé.
    for (const [von, ziele] of Object.entries(ANTRAG_UEBERGANG))
      for (const z of ziele)
        expect(ANTRAG_STATUS, `${von} → ${z}`).toContain(z);
  });

  it("chaque état du catalogue a un mot à lui — aucun ne tombe dans le default", () => {
    const parDefaut = statusInfo("__inconnu__").label;
    for (const s of ANTRAG_STATUS) {
      if (s === "beantragt") continue;
      expect(statusInfo(s).label, `${s} emprunte le mot du default`).not.toBe(parDefaut);
    }
  });
});
