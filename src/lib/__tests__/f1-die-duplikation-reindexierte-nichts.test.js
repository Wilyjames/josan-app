// ============================================================
//  F1 · 28.09.2026 — LA DUPLICATION NE RÉINDEXAIT RIEN.
//
//  MESURE D'ORIGINE, `docs/UPDATES-13/ECART-updates-9-13.md` (« La clé
//  d'identification et ce qui arrive si un bloc bouge ») :
//
//      Le chemin de SUPPRESSION reindexe correctement.
//      `src/lib/baustelleCascade.js:731` a `735` reecrit `state:ln`,
//      `state:rechnungzuordnung`, `state:baustellenfotos`,
//      `state:dateien_status` et `state:elkontrolle` par `remapMap(alt, plan)`.
//
//      Le chemin de DUPLICATION ne reindexe rien. `src/legacy/App.jsx:5020` :
//          w.blocks.splice(bi+1,0,cp);
//      Cette insertion decale d'un rang tous les blocs d'indice superieur a
//      `bi`. Aucun appel de remap ne l'accompagne.
//
//  Décision 16 du concept : « Réindexer à la duplication — oui, avec banc. »
//  Le voici. Il joue LE GESTE nommé par le concept : un LN posé sur le Kasten
//  B02, duplication de B01, le LN est toujours sur le même Kasten.
//
//  DEUX ÉTAGES.
//    UNITÉ  — le décalage clé par clé, y compris les valeurs qui nomment
//             elles-mêmes le Kasten, et les magasins que la fonction ne
//             connaît pas (rendus intacts).
//    CHAÎNE — les six magasins d'un monde complet, après le geste réel.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER,
} from "../baustelleCascade.js";

const TAG = "14.09-20.09.26";
const ANDERE = "21.09-27.09.26";

/** Le monde AVANT le geste : trois Kästen, B00, B01, B02. Chacun porte ce que
 *  la cascade de suppression réindexe déjà. */
const weltVorher = () => ({
  "state:ln": {
    [`${TAG}|0|0`]: { status: "eingereicht", nr: "LN-B00" },
    [`${TAG}|2|1`]: { status: "akzeptiert", nr: "LN-B02" },
    [`${ANDERE}|2|1`]: { status: "entwurf", nr: "LN-AUTRE-SEMAINE" },
  },
  "state:rechnungzuordnung": {
    [`${TAG}|2`]: { nr: "RK-2026-7", zugeordnetVon: "Dispo", baustelleKey: `${TAG}|2` },
  },
  "state:baustellenfotos": {
    [`${TAG}|2|1`]: [{ id: "f1", fileId: "d-1", name: "Gleis.jpg" }],
  },
  "state:dateien_status": { [`${TAG}|2|1`]: { geprueft: true } },
  "state:elkontrolle": { [`${TAG}|2|1`]: { entscheidung: "ok" } },
  "state:conf2": {
    [`${TAG}_kowalski`]: { schichten: { "b2:t1:p0": { st: "bestaetigt" }, "b0:t0:p0": { st: "offen" } } },
    [`${ANDERE}_kowalski`]: { schichten: { "b2:t1:p0": { st: "bestaetigt" } } },
  },
  "state:durchfuehrung": {
    [`${TAG}_kowalski`]: { schichten: { "b2:t1:p0": { st: "nicht_durchgefuehrt", grund: "Krank" } } },
  },
});

describe("UNITÉ · le décalage, clé par clé", () => {
  it("① ce qui est APRÈS le Kasten dupliqué avance d'un rang", () => {
    const neu = nachDuplikationReindexieren(
      { weekTag: TAG, speicher: { "state:ln": weltVorher()["state:ln"] } }, 1);
    expect(Object.keys(neu["state:ln"]).sort()).toEqual(
      [`${TAG}|0|0`, `${TAG}|3|1`, `${ANDERE}|2|1`].sort());
    expect(neu["state:ln"][`${TAG}|3|1`].nr).toBe("LN-B02");
  });

  it("② ce qui est AVANT ou SUR le Kasten dupliqué ne bouge pas", () => {
    const neu = nachDuplikationReindexieren(
      { weekTag: TAG, speicher: { "state:ln": weltVorher()["state:ln"] } }, 2);
    expect(neu["state:ln"][`${TAG}|2|1`].nr, "B02 est le Kasten dupliqué lui-même").toBe("LN-B02");
    expect(neu["state:ln"][`${TAG}|0|0`].nr).toBe("LN-B00");
  });

  it("③ une AUTRE semaine n'est jamais touchée", () => {
    const neu = nachDuplikationReindexieren(
      { weekTag: TAG, speicher: { "state:ln": weltVorher()["state:ln"] } }, 0);
    expect(neu["state:ln"][`${ANDERE}|2|1`].nr).toBe("LN-AUTRE-SEMAINE");
  });

  it("④ une valeur qui NOMME le Kasten est décalée elle aussi", () => {
    const neu = nachDuplikationReindexieren(
      { weekTag: TAG, speicher: { "state:rechnungzuordnung": weltVorher()["state:rechnungzuordnung"] } }, 1);
    expect(neu["state:rechnungzuordnung"][`${TAG}|3`]).toEqual({
      nr: "RK-2026-7", zugeordnetVon: "Dispo", baustelleKey: `${TAG}|3` });
  });

  it("⑤ les confirmations et la Durchführung suivent `b<bi>:t<d>:p<pi>`", () => {
    const w = weltVorher();
    const neu = nachDuplikationReindexieren(
      { weekTag: TAG, speicher: { "state:conf2": w["state:conf2"], "state:durchfuehrung": w["state:durchfuehrung"] } }, 1);
    expect(Object.keys(neu["state:conf2"][`${TAG}_kowalski`].schichten).sort())
      .toEqual(["b0:t0:p0", "b3:t1:p0"]);
    expect(neu["state:durchfuehrung"][`${TAG}_kowalski`].schichten["b3:t1:p0"].grund,
      "sans cela, une paie serait coupée au mauvais homme").toBe("Krank");
    // Une autre semaine garde ses clés intactes.
    expect(neu["state:conf2"][`${ANDERE}_kowalski`].schichten["b2:t1:p0"].st).toBe("bestaetigt");
  });

  it("⑥ un magasin inconnu est rendu INTACT — on ne juge pas ce qu'on ne connaît pas", () => {
    const fremd = { "state:irgendwas": { [`${TAG}|2|1`]: { x: 1 } } };
    expect(nachDuplikationReindexieren({ weekTag: TAG, speicher: fremd }, 0)).toEqual(fremd);
  });

  it("⑦ sans semaine ni index valide, rien n'est réécrit", () => {
    const w = { "state:ln": weltVorher()["state:ln"] };
    expect(nachDuplikationReindexieren({ weekTag: "", speicher: w }, 0)).toEqual(w);
    expect(nachDuplikationReindexieren({ weekTag: TAG, speicher: w }, -1)).toEqual(w);
    expect(nachDuplikationReindexieren({ weekTag: TAG, speicher: w }, "x")).toEqual(w);
    expect(nachDuplikationReindexieren(null, 0)).toEqual({});
  });

  it("⑧ la fonction est PURE : l'entrée n'est pas modifiée", () => {
    const w = weltVorher();
    const kopie = JSON.parse(JSON.stringify(w));
    nachDuplikationReindexieren({ weekTag: TAG, speicher: w }, 0);
    expect(w).toEqual(kopie);
  });
});

describe("CHAÎNE · le geste du concept, sur les six magasins", () => {
  it("⑨ un LN posé sur B02, duplication de B01 : le LN reste sur le MÊME Kasten", () => {
    const vorher = weltVorher();
    // Le geste d'App.jsx l.5020 : `w.blocks.splice(bi+1, 0, cp)` avec bi = 1.
    // B02 devient B03 ; tout ce qui le désignait doit le suivre.
    const nachher = nachDuplikationReindexieren({ weekTag: TAG, speicher: vorher }, 1);

    for (const key of DUPLIKATION_PIPE_SPEICHER) {
      expect(nachher[key][`${TAG}|2|1`], `${key} : la place LIBÉRÉE ne porte plus rien`).toBeUndefined();
    }
    expect(nachher["state:ln"][`${TAG}|3|1`].nr).toBe("LN-B02");
    expect(nachher["state:baustellenfotos"][`${TAG}|3|1`][0].name).toBe("Gleis.jpg");
    expect(nachher["state:dateien_status"][`${TAG}|3|1`].geprueft).toBe(true);
    expect(nachher["state:elkontrolle"][`${TAG}|3|1`].entscheidung).toBe("ok");
    expect(nachher["state:rechnungzuordnung"][`${TAG}|3`].nr).toBe("RK-2026-7");
    for (const key of DUPLIKATION_SCHICHT_SPEICHER) {
      expect(nachher[key][`${TAG}_kowalski`].schichten["b2:t1:p0"],
        `${key} : la place LIBÉRÉE ne porte plus rien`).toBeUndefined();
    }
  });

  it("⑩ le Kasten NEUF ne reçoit rien — une copie n'a ni LN, ni photo, ni facture", () => {
    const nachher = nachDuplikationReindexieren({ weekTag: TAG, speicher: weltVorher() }, 1);
    // La copie est insérée en 2 : aucun enregistrement ne doit l'y attendre.
    for (const key of DUPLIKATION_PIPE_SPEICHER) {
      expect(Object.keys(nachher[key]).some((k) => k.startsWith(`${TAG}|2`)),
        `${key} : rien ne se pose sur la copie`).toBe(false);
    }
  });

  it("⑪ rien ne se perd : autant d'enregistrements après qu'avant", () => {
    const vorher = weltVorher();
    const nachher = nachDuplikationReindexieren({ weekTag: TAG, speicher: vorher }, 1);
    for (const key of [...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER]) {
      expect(Object.keys(nachher[key]).length, `${key}`).toBe(Object.keys(vorher[key]).length);
    }
    const zaehleSchichten = (m) => Object.values(m).reduce((n, v) => n + Object.keys(v.schichten || {}).length, 0);
    for (const key of DUPLIKATION_SCHICHT_SPEICHER) {
      expect(zaehleSchichten(nachher[key]), `${key} · schichten`).toBe(zaehleSchichten(vorher[key]));
    }
  });

  it("⑫ deux duplications de suite se composent sans se marcher dessus", () => {
    const einmal = nachDuplikationReindexieren({ weekTag: TAG, speicher: weltVorher() }, 1);
    const zweimal = nachDuplikationReindexieren({ weekTag: TAG, speicher: einmal }, 1);
    expect(zweimal["state:ln"][`${TAG}|4|1`].nr).toBe("LN-B02");
    expect(zweimal["state:ln"][`${TAG}|0|0`].nr).toBe("LN-B00");
  });
});
