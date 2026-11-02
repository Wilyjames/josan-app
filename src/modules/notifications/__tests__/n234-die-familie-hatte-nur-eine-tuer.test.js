// n°234 — LA FAMILLE AVAIT UNE PORTE D ENTREE, PAS UN ETAT
//
// Mesure en production le 17.08.2026, P-TEST48-ZUSCHLAG (So 23.08.26),
// Mitarbeiter T14-MA-B, deux gestes de suite dans le meme Baustellenkasten :
//
//   1. geplant -> Ausfallschicht BEZAHLT
//      « Grund fuer diesen Status? » s ouvre, le motif est saisi, et la cloche
//      du Mitarbeiter porte a la seconde :
//        « P-TEST48-ZUSCHLAG — Ausfall · bezahlt. Dieser Einsatz findet nicht
//          statt. Grund: P-n234 A … »   (age affiche : « Jetzt »)
//
//   2. Ausfallschicht bezahlt -> Ausfallschicht UNBEZAHLT
//      AUCUN dialogue de motif. AUCUNE notification. Badge inchange (11).
//      Deux minutes plus tard sa cloche disait encore « bezahlt » — pendant
//      que son propre plan, sur le meme ecran, affichait AUSFALL · UNBEZAHLT.
//
// Des deux transitions, la seule qui lui COUTE quelque chose est la seule
// qu on ne lui dit pas.
//
// CAUSE, famille (iii) — un declencheur manquant. Le drapeau d App.jsx
//     wirdStorniert = !istStornoStatus(alt) && istStornoStatus(neu)
// est une arete d ENTREE : il ne s allume qu au franchissement de la frontiere.
// Le Wortlaut du 16.07 ne parle pas d une frontiere, il NOMME LES QUATRE ETATS
// un par un — « lorsqun schicht est storniert, ou ausfallschicht, ou
// ausfallschicht nicht bezaht ou ausfallschicht bezallt .il doit pouvoir
// recevoir la notification ». Ce qui compte n est pas d ou l on vient, mais ou
// l on ARRIVE.
//
// BALAYAGE DE FAMILLE. Le motif structurel — « une garde qui teste le
// franchissement au lieu de l etat » — n existait qu a ce seul endroit du
// depot (recherche `!ist*(alt) && *(neu)` et `const wird*=`). Mais la MEME
// erreur se lit par l autre bout : quand la Schicht RESSORT de la famille,
// l annonce « findet nicht statt » reste dans la cloche, intacte et fausse.
// Mesure aussi : le message du TEST 49 y dormait encore 40 minutes apres que
// le statut fut rendu a « geplant ». La doctrine de la maison est ecrite
// depuis le S-077 — « une consigne perimee ne se corrige pas en ajoutant un
// message : elle se retire » — elle n avait jamais ete appliquee a l annonce
// d annulation elle-meme. Les deux bouts sont dans ce banc.
//
// VALEURS ATTENDUES — elles ne viennent pas du code corrige :
//  * les quatre etats viennent du Wortlaut, mot pour mot ;
//  * « unbezahlt coute sa paie » vient de `statusWirkung` (lib/lohn.js), le
//    module de paie, pas d une supposition de ce banc ;
//  * le texte et le ciblage de l annonce viennent de ce que la cloche affichait
//    reellement en production.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  STORNO_STATUS,
  istStornoStatus,
  stornoMeldungFaellig,
  stornoAufgehoben,
  stornoNotifikationen,
  hinfaelligeStornoNotifs,
  veralteteSchichtNotifs,
  schichtZuweisungNotif,
} from "../ereignisse.js";
// Voisins REELS, non simules : le module de paie en amont, la cloche en aval.
import { statusWirkung } from "../../../lib/lohn.js";
import { wirdGeliefert, aktionenFuer, zaehleUngelesen } from "../logic.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

// Les quatre etats nommes par le Wortlaut du 16.07, dans son ordre.
const WORTLAUT_VIER = [
  "Storniert",
  "Ausfallschicht",
  "Ausfallschicht unbezahlt",
  "Ausfallschicht bezahlt",
];

// Le ciblage fin que le Kasten passe reellement (semaine + bloc + jour).
const ZIEL = { wi: 2, weekTag: "17.08-23.08.26", block: 2, tag: 6 };
const EINSAETZE = [{ id: "e-1", name: "T14-MA-B", baustelle: "P-TEST48-ZUSCHLAG", block: 2, tag: 6 }];
const MA_ID = (name) => (name === "T14-MA-B" ? "t14mab" : null);

// ────────────────────────────────────────────────────────────────────────────
// UNIT — la regle du module par sa surface exportee
// ────────────────────────────────────────────────────────────────────────────
describe("n234 · UNIT — arriver dans la famille, en sortir", () => {
  it("le Wortlaut nomme quatre etats, et le module les connait tous les quatre", () => {
    for (const st of WORTLAUT_VIER) expect(istStornoStatus(st)).toBe(true);
    expect([...STORNO_STATUS].sort()).toEqual([...WORTLAUT_VIER].sort());
  });

  it("TOUTE arrivee dans l un des quatre etats est due — d ou qu elle vienne", () => {
    for (const cible of WORTLAUT_VIER) {
      expect(stornoMeldungFaellig("geplant", cible)).toBe(true); // entree
      expect(stornoMeldungFaellig("", cible)).toBe(true); // statut vide = geplant
      expect(stornoMeldungFaellig("Erfolgreich", cible)).toBe(true);
      expect(stornoMeldungFaellig("Problem", cible)).toBe(true);
      for (const depart of WORTLAUT_VIER) {
        // le coeur du defaut : les transitions INTERNES a la famille
        expect(stornoMeldungFaellig(depart, cible)).toBe(depart !== cible);
      }
    }
  });

  it("le cas mesure : bezahlt -> unbezahlt est du, et l inverse aussi", () => {
    expect(stornoMeldungFaellig("Ausfallschicht bezahlt", "Ausfallschicht unbezahlt")).toBe(true);
    expect(stornoMeldungFaellig("Ausfallschicht unbezahlt", "Ausfallschicht bezahlt")).toBe(true);
  });

  it("un statut qui ne change pas n annonce rien — NO-REENTRY", () => {
    for (const st of WORTLAUT_VIER) expect(stornoMeldungFaellig(st, st)).toBe(false);
    expect(stornoMeldungFaellig("  Storniert ", "Storniert")).toBe(false);
    expect(stornoMeldungFaellig("", "geplant")).toBe(false);
    expect(stornoMeldungFaellig("geplant", "")).toBe(false);
  });

  it("hors famille, rien n est annonce", () => {
    expect(stornoMeldungFaellig("geplant", "Erfolgreich")).toBe(false);
    expect(stornoMeldungFaellig("geplant", "Problem")).toBe(false);
    expect(stornoMeldungFaellig("Erfolgreich", "Problem")).toBe(false);
  });

  it("sortir de la famille = la Schicht a de nouveau lieu", () => {
    for (const depart of WORTLAUT_VIER) {
      expect(stornoAufgehoben(depart, "geplant")).toBe(true);
      expect(stornoAufgehoben(depart, "")).toBe(true);
      expect(stornoAufgehoben(depart, "Erfolgreich")).toBe(true);
      for (const cible of WORTLAUT_VIER) expect(stornoAufgehoben(depart, cible)).toBe(false);
    }
    expect(stornoAufgehoben("geplant", "Storniert")).toBe(false);
    expect(stornoAufgehoben("geplant", "geplant")).toBe(false);
  });

  it("les deux regles ne peuvent jamais etre vraies ensemble", () => {
    const tous = [...WORTLAUT_VIER, "geplant", "", "Erfolgreich", "Problem"];
    for (const a of tous) for (const b of tous)
      expect(stornoMeldungFaellig(a, b) && stornoAufgehoben(a, b)).toBe(false);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// KETTE — amont : le module de PAIE prouve que la transition coute quelque chose
// ────────────────────────────────────────────────────────────────────────────
describe("n234 · KETTE amont — la paie dit ce que la transition change", () => {
  it("bezahlt -> unbezahlt retire la paie : lohn true -> false", () => {
    const bezahlt = statusWirkung("Ausfallschicht bezahlt");
    const unbezahlt = statusWirkung("Ausfallschicht unbezahlt");
    expect(bezahlt.lohn).toBe(true);
    expect(unbezahlt.lohn).toBe(false);
    // Le module de paie etablit le fait metier ; le module de notification
    // doit donc l annoncer. C est l enchainement, pas une coincidence.
    expect(stornoMeldungFaellig("Ausfallschicht bezahlt", "Ausfallschicht unbezahlt")).toBe(true);
  });

  it("le mot que la cloche emploie est celui du module de PAIE", () => {
    // Ce n est pas un detail de style : le texte lu par le Mitarbeiter est
    // l etiquette que la paie donne a son statut. Se tromper d etiquette,
    // c est lui annoncer une autre paie que la sienne.
    for (const st of WORTLAUT_VIER) {
      const attendu = statusWirkung(st).label;
      expect(attendu).toBeTruthy();
      const n = stornoNotifikationen(EINSAETZE, st, MA_ID, null, ZIEL, "")[0];
      expect(n.text).toContain(attendu);
      expect(stornoMeldungFaellig("geplant", st)).toBe(true);
    }
    // et les quatre etiquettes sont bien quatre mots distincts
    const mots = WORTLAUT_VIER.map((st) => statusWirkung(st).label);
    expect(new Set(mots).size).toBe(4);
  });

  it("un etat ou la Schicht A lieu n est jamais annonce comme annulation", () => {
    for (const st of ["Erfolgreich", "Problem"]) {
      expect(istStornoStatus(st)).toBe(false);
      expect(stornoMeldungFaellig("geplant", st)).toBe(false);
    }
  });
});

// ────────────────────────────────────────────────────────────────────────────
// KETTE — aval : ce que la CLOCHE du Mitarbeiter recoit vraiment
// ────────────────────────────────────────────────────────────────────────────
describe("n234 · KETTE aval — de la regle au message dans la cloche", () => {
  it("la transition interne produit un message QUI DIT LE NOUVEL ETAT", () => {
    const grund = "P-n234 B - interne Transition";
    const out = stornoNotifikationen(EINSAETZE, "Ausfallschicht unbezahlt", MA_ID, null, ZIEL, grund);
    expect(out).toHaveLength(1);
    const n = out[0];
    expect(n.an).toBe("ma:t14mab");
    expect(n.typ).toBe("baustelle_storniert");
    expect(n.text).toContain("P-TEST48-ZUSCHLAG");
    expect(n.text).toContain("unbezahlt"); // le nouvel etat, pas l ancien
    expect(n.text).not.toContain("· bezahlt");
    expect(n.text).toContain("Grund: " + grund);
    // livree a CET homme, et a lui seul
    expect(wirdGeliefert(n, { art: "ma", id: "t14mab" })).toBe(true);
    expect(wirdGeliefert(n, { art: "ma", id: "einanderer" })).toBe(false);
    // et elle porte un geste, sinon elle n est qu un texte
    expect(aktionenFuer({ ...n, created_at: new Date().toISOString() }).length).toBeGreaterThan(0);
  });

  it("le second message REMPLACE le premier : une Schicht, une annonce", () => {
    const a = stornoNotifikationen(EINSAETZE, "Ausfallschicht bezahlt", MA_ID, null, ZIEL, "A")[0];
    const b = stornoNotifikationen(EINSAETZE, "Ausfallschicht unbezahlt", MA_ID, null, ZIEL, "B")[0];
    expect(a.id).toBe("baustelle-storniert:t14mab:17.08-23.08.26:2:6");
    expect(b.id).toBe(a.id); // meme id -> `sende` remplace, il n empile pas
    // ce que la cloche compte ne double donc pas
    const cloche = [{ ...a, id: a.id }].map((x) => (x.id === b.id ? b : x));
    expect(cloche).toHaveLength(1);
    expect(zaehleUngelesen(cloche)).toBe(1);
    expect(cloche[0].text).toContain("unbezahlt");
  });

  it("une AUTRE Schicht garde la sienne", () => {
    const autre = { ...ZIEL, tag: 3 };
    const a = stornoNotifikationen(EINSAETZE, "Storniert", MA_ID, null, ZIEL, "")[0];
    const b = stornoNotifikationen([{ ...EINSAETZE[0], tag: 3 }], "Storniert", MA_ID, null, autre, "")[0];
    expect(a.id).not.toBe(b.id);
  });

  it("la Schicht rendue : l annonce contraire est RETIREE, et elle seule", () => {
    const annonce = stornoNotifikationen(EINSAETZE, "Ausfallschicht unbezahlt", MA_ID, null, ZIEL, "")[0];
    const boite = [
      { ...annonce, ziel: { ...annonce.ziel } },
      // meme homme, meme semaine, AUTRE jour : ne doit pas etre touchee
      { id: "autre-tag", typ: "baustelle_storniert", ziel: { ...ZIEL, tag: 3 } },
      // meme jour, autre type : c est la demande de confirmation, elle vit sa vie
      { id: "zuweisung", typ: "schicht_zuweisung", ziel: { ...ZIEL } },
    ];
    expect(hinfaelligeStornoNotifs(boite, ZIEL)).toEqual([annonce.id]);
    // et les deux purges ne se marchent pas dessus : chacune son type
    expect(veralteteSchichtNotifs(boite, ZIEL)).toEqual(["zuweisung"]);
  });

  it("sans le triplet semaine/bloc/jour on ne retire RIEN", () => {
    const boite = [{ id: "x", typ: "baustelle_storniert", ziel: { ...ZIEL } }];
    expect(hinfaelligeStornoNotifs(boite, { weekTag: "17.08-23.08.26", block: 2 })).toEqual([]);
    expect(hinfaelligeStornoNotifs(boite, {})).toEqual([]);
    expect(hinfaelligeStornoNotifs(boite, null)).toEqual([]);
  });

  it("la demande de confirmation d une Schicht rendue reste intacte", () => {
    const zuw = schichtZuweisungNotif("t14mab", "P-TEST48-ZUSCHLAG", ZIEL);
    expect(hinfaelligeStornoNotifs([{ ...zuw, id: "z1" }], ZIEL)).toEqual([]);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// KETTE — le declencheur : la regle est-elle APPELEE ?
// C est la troisieme famille de defauts de cette campagne : une regle juste
// que personne n appelle au moment ou le fait arrive. Le banc l exige ici,
// puisque le point d appel est le monolithe legacy.
// ────────────────────────────────────────────────────────────────────────────
describe("n234 · KETTE declencheur — le Kasten appelle bien la regle", () => {
  const src = readFileSync(join(RACINE, "legacy", "App.jsx"), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");

  it("setDay decide par le module, plus par une arete d entree", () => {
    expect(src).toContain("stornoMeldungFaellig(D&&D.status,v)");
    expect(src).toContain("stornoAufgehoben(D&&D.status,v)");
    expect(src).not.toMatch(/!istStornoStatus\([^)]*\)\s*&&\s*istStornoStatus/);
  });

  it("les deux suites sont cablees : annoncer, et retirer", () => {
    expect(src).toMatch(/if\(wirdStorniert\)\{[\s\S]{0,160}meldeStorno\(bi,d,v,grund\)/);
    expect(src).toMatch(/if\(stornoZurueckgenommen\)\{[\s\S]{0,200}zieheStornoMeldungZurueck\(bi,d\)/);
  });

  it("le motif est demande sur la meme regle que la notification", () => {
    // le dialogue promet « Der Grund kommt in den Verlauf und in die
    // Benachrichtigung » : il doit donc s ouvrir chaque fois qu une
    // notification part, sans quoi la promesse est a moitie tenue.
    expect(src).toMatch(/altStatus!==neuStatus&&\(wirdStorniert\|\|neuStatus==="Problem"\)/);
  });
});
