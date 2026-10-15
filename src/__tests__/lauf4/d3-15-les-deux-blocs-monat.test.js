// ============================================================
//  LAUF 4 · LOT D3 · LES DEUX BLOCS `monat` QUE MES PROPRES CORRECTIFS
//  RENDENT OBLIGATOIRES — ET QUI FONT JETER LE GÉNÉRATEUR DE K4.
//
//  CE QUE J'AI MESURÉ, et personne ne pouvait le voir avant moi.
//  `node scripts/v10/lauf4/kontrollen.mjs --pruefen` NE TERMINE PAS sur ma
//  branche : il JETTE — `TypeError: Cannot read properties of undefined
//  (reading 'eingabe')` à `kontrollen.mjs:1056`, au cas ⑥ « CLOSED MONTH
//  gruen », qui lit `f.monat.eingabe` dès que le registre marque le contrôle
//  VERT pour une porte.
//
//  LA CAUSE EST À MOI. Mesuré des deux côtés :
//   · avec le `gate-sweep.json` DU SOCLE, ZÉRO porte est dans ce cas ;
//   · avec le registre RÉGÉNÉRÉ sur ma branche, DEUX le sont — et les deux
//     sont les gardes de mois que D3 a posées les 14 et 15.10 :
//     `fuhrparkRepository.versicherungLoeschen` et
//     `unterkunftRepository.belegungAendern`.
//  Mes correctifs font passer leur CLOSED MONTH de `ohne/M2` à `gruen` ; le
//  générateur exige alors un bloc `monat` dans la fiche — que ces deux
//  fiches, écrites quand le contrôle était DISPENSÉ, n'ont pas.
//
//  CE QUE JE LIVRE, et c'est tout ce que je peux livrer : la SUBSTANCE
//  mesurée des deux blocs, en fragment —
//  `docs/AUTOPILOT/VT2609/LAUF-4/FAKTEN-K4/monat-blocks.d3.json`. La plume de
//  `kontrollen.mjs` est à K4 : je n'y écris pas. Chaque champ des deux blocs
//  est vérifié ici en JOUANT la porte contre un novembre fermé — le motif
//  n'est pas recopié de la source, il est CAPTURÉ à l'exécution.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
const { RACINE } = await import("../../../scripts/v10/lauf4/geste-schema.mjs");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

const FUHR = lies("src/modules/fuhrpark/repository.js");
const UK = lies("src/modules/unterkunft/repository.js");
const FRAGMENT = JSON.parse(lies("docs/AUTOPILOT/VT2609/LAUF-4/FAKTEN-K4/monat-blocks.d3.json"));
/* 15.10.2026 · les clefs qui commencent par « _ » sont la PROSE du fragment, pas
 *  une fiche : `_pourquoi` dans mes autres fragments, `_entete` et `_source` dans
 *  le relevé de M4. Ce banc juge les FICHES ; il saute la prose au lieu de
 *  l'interdire — sans quoi un fragment ne pourrait plus dire sur quel arbre il a
 *  été mesuré, et c'est précisément ce qui manquait quand sa citation a dérivé. */
const BLOCS = Object.fromEntries(Object.entries(FRAGMENT).filter(([k]) => !k.startsWith("_")));

const NOVEMBRE = "2026-11";
const fermeNovembre = () => S.sSet(ABSCHLUSS_KEY, {
  [NOVEMBRE]: { monat: NOVEMBRE, status: "geschlossen", akteur: "Petra Sommer",
    am: "2026-12-03T09:00:00.000Z" },
});

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① les deux fiches existent et c'est bien le bloc `monat` qui manque", () => {
  it("elles sont dans FAKTEN, sans `monat`", async () => {
    const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");
    for (const porte of Object.keys(BLOCS)) {
      expect(FAKTEN[porte], `${porte} devrait avoir une fiche`).toBeTruthy();
      // Quand K4 aura repris le bloc, cette clause tombera : c'est le signal.
      expect(FAKTEN[porte].monat, `${porte} ne devrait pas encore porter monat`).toBeUndefined();
    }
  });

  it("et les deux gardes de mois sont bien là, posées par D3", () => {
    expect(FUHR).toContain('await monatsWache(alt.von || alt.datum, "Versicherung löschen")');
    expect(UK).toContain("await monatSperrePruefen(neuM, was)");
    expect(UK).toContain("await monatSperrePruefen(altM, was)");
  });
});

describe("② JOUÉ · fuhrpark — le motif est CAPTURÉ, pas recopié", () => {
  it("retirer une police dont la période est dans un mois clos : refus", async () => {
    await fermeNovembre();
    await S.sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "vt2609-kfz-01", kennzeichen: "KL-VT 2601" }],
      versicherungen: [{ id: "vt2609-vs-lauf4-1", fahrzeugId: "vt2609-kfz-01",
        gesellschaft: "LAUF 4 Probe", von: "2026-11-01", bis: "2026-11-30" }] });
    let message = null;
    try {
      await fuhrparkRepository.versicherungLoeschen({ id: "vt2609-vs-lauf4-1",
        grund: "LAUF 4, essai : Police saisie par erreur", rolle: "fuhrpark" });
    } catch (e) { message = e && e.message; }
    expect(message, "la porte doit refuser").toBeTruthy();
    const B = BLOCS["fuhrparkRepository.versicherungLoeschen"].monat;
    // Le motif du fragment, avec `{monat}` remplacé, DOIT être le message vécu.
    expect(message).toBe(B.motif.replace("{monat}", NOVEMBRE));
    // et la police est toujours là : un refus ne retire rien.
    const apres = await S.sGet(FUHRPARK_KEY, null);
    expect((apres.versicherungen || []).some((v) => v.id === "vt2609-vs-lauf4-1")).toBe(true);
  });

  it("et la source citée par le fragment est bien la ligne de la garde", () => {
    const B = BLOCS["fuhrparkRepository.versicherungLoeschen"].monat;
    const n = +String(B.quelle).split(":").pop();
    expect(FUHR.split("\n")[n - 1]).toContain('monatsWache(alt.von || alt.datum, "Versicherung löschen")');
  });
});

describe("③ JOUÉ · unterkunft — le bord déplacé vers un mois clos : refus", () => {
  it("le motif est CAPTURÉ, et il nomme le geste exact", async () => {
    await fermeNovembre();
    const haus = await unterkunftRepository.anlegen({ name: "D3 Monat Probe",
      adresse: "Rosenstraße 1", plaetze: 2, kostenMonat: 900, betten: ["B1", "B2"] }, "Rita Falk");
    const belegt = await unterkunftRepository.belegen(haus.id,
      { maId: "m09", name: "Mario Köhler", von: "2026-12-01", bett: "B1" }, "Rita Falk");
    const bId = ((belegt.belegungen || [])[0] || {}).id
      || (((await unterkunftRepository.liste()).find((u) => u.id === haus.id) || {}).belegungen || [])[0].id;
    let message = null;
    try {
      await unterkunftRepository.belegungAendern(haus.id, bId, { von: "2026-11-25" }, "Rita Falk");
    } catch (e) { message = e && e.message; }
    expect(message, "déplacer le début DANS novembre clos doit être refusé").toBeTruthy();
    const B = BLOCS["unterkunftRepository.belegungAendern"].monat;
    expect(message).toBe(B.motif.replace("{monat}", NOVEMBRE));
    expect(B.motif, "le geste est nommé dans le motif").toContain("Beginn ändern");
  });

  it("et la source citée est la ligne du verrou", () => {
    const B = BLOCS["unterkunftRepository.belegungAendern"].monat;
    const n = +String(B.quelle).split(":").pop();
    expect(UK.split("\n")[n - 1]).toContain("monatSperrePruefen(neuM, was)");
  });
});

describe("④ le fragment dit d'où il vient et ce qu'il n'est pas", () => {
  it("il porte les deux portes, et seulement le bloc `monat` de chacune", () => {
    expect(Object.keys(BLOCS).sort()).toEqual(
      ["fuhrparkRepository.versicherungLoeschen", "unterkunftRepository.belegungAendern"]);
    for (const porte of Object.keys(BLOCS)) {
      expect(Object.keys(BLOCS[porte])).toEqual(["monat", "beleg"]);
      for (const champ of ["eingabe", "motif", "quelle"])
        expect(BLOCS[porte].monat[champ], `${porte}.${champ}`).toBeTruthy();
    }
  });

  it("et il nomme la cause : ce sont MES correctifs qui l'ont rendu obligatoire", () => {
    for (const porte of Object.keys(BLOCS))
      expect(BLOCS[porte].beleg).toContain("kontrollen.mjs:1056");
  });
});
