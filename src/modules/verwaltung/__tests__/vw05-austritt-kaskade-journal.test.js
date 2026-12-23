// ============================================================
//  VW-05 · part 3 (train 42, couloir C9) — LA CASCADE DU RETRAIT À MOITIÉ,
//  ET PERSONNE NE LE SAIT.  (source : l4c-d3 @19d69730c2, banc d3-12)
//
//  CE QUI N'EST PAS LE DÉFAUT, et qu'on ne touche pas : le best-effort.
//  La maison le dit dix fois (« un voisin injoignable ne fait pas échouer le
//  retrait ») et toutes les branches font pareil : c'est une DÉCISION. Un
//  retrait qui meurt parce que le Fuhrpark est injoignable serait la faute
//  inverse, et bien pire.
//
//  LE DÉFAUT. Rendre `0` pour « je n'ai pas pu regarder » est indistinguable
//  de « il n'y avait rien » — et c'est la porte elle-même qui l'écrit au
//  dessus de sa sortie dégénérée : le rendu « rien à faire » doit nommer sa
//  branche, « sinon il mentirait par omission ». Un `console.warn` meurt avec
//  l'onglet : après un retrait, RIEN, nulle part, ne disait qu'une branche
//  n'avait pas été faite. Ni l'écran, ni le disque, ni le prochain démarrage.
//
//  ET LA MAISON AVAIT DÉJÀ ÉCRIT LE REMÈDE POUR CETTE CASCADE, NOMMÉMENT :
//  `lib/kaskade-journal.js` s'ouvre sur « JAMAIS À MOITIÉ » et nomme les deux
//  grandes cascades — le retrait d'un homme (celle-ci) et la suppression d'un
//  chantier. La seconde l'utilise ; celle-ci ne l'importait même pas.
//
//  LE RAPPORT N'EST PAS TOUCHÉ : ses dix chiffres sont un contrat cloué à
//  l'égalité stricte par la clause ⑩ de `agenten-szenario-s33-austritt-
//  kaskade.test.js`. Le fait « telle branche n'a pas été faite » s'écrit donc
//  dans l'INTENTION, qui survit à l'onglet.
//
//  ADAPTÉ AU GEL 39 (la source a une base plus ancienne) : la cascade a DIX
//  branches ici, pas neuf — `glocken` (notifications) s'est ajoutée — et le
//  rapport porte donc dix chiffres. Et un retrait qui ne désigne PERSONNE
//  n'écrit aucune intention : la clause ⑩ joue la porte avec `null`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository, verwaltungKaskadenWiederaufnehmen, VERWALTUNG_KEY } from "../repository.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { unterkunftRepository } from "../../unterkunft/repository.js";
import { KASKADE_JOURNAL_KEY, offeneZweige, kaskadeLaeuftHier } from "../../../lib/kaskade-journal.js";

const VERW = readFileSync("src/modules/verwaltung/repository.js", "utf8");
const JOURNAL = readFileSync("src/lib/kaskade-journal.js", "utf8");
const BAU = readFileSync("src/lib/baustelleCascade.js", "utf8");
const LEISTE = readFileSync("src/components/OfflineLeiste.jsx", "utf8");

const MA = "vw05-m-austritt-01";
const ZWEIGE = ["dokumente", "nachweise", "freigaben", "antraege", "sonstige",
  "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "glocken"];
const BERICHT = ["antraege", "archiviert", "betten", "fahrgemeinschaften",
  "fahrzeuge", "freigaben", "glocken", "material", "nachweise", "sonstige"];

const journalListe = async () => (await sGet(KASKADE_JOURNAL_KEY, [])) || [];
const eintrag = async () => (await journalListe()).find((e) => e && e.id === `mitarbeiter_entfernt:${MA}`) || null;
const entfernen = (id = MA) => verwaltungRepository.mitarbeiterEntfernt(id, "Proprietaire", "Austritt-Probe", "Austritt");
const casse = () => {
  const vrai = unterkunftRepository.mitarbeiterEntfernt;
  unterkunftRepository.mitarbeiterEntfernt = async () => { throw new Error("Unterkunft injoignable (banc)"); };
  return () => { unterkunftRepository.mitarbeiterEntfernt = vrai; };
};
const reprisen = async () => ((await verlaufListe("verwaltung")) || [])
  .filter((l) => l && l.aktion === "kaskade_wiederaufgenommen");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
  // La borne « cette page vient de rejouer » (`zuletztHier`, kaskade-journal.js:374)
  // vit DANS le module, pas dans le magasin : sans cela, le second cas du
  // fichier hériterait du sommeil du premier. La maison a son geste pour
  // l'oublier — `kaskadeLaeuftHier(id, true)` efface la marque (l.388).
  kaskadeLaeuftHier(`mitarbeiter_entfernt:${MA}`, true);
  kaskadeLaeuftHier(`mitarbeiter_entfernt:${MA}`, false);
});

describe("① les faits de la source : la maison a écrit le remède pour CETTE cascade", () => {
  it("le journal d'intentions nomme `mitarbeiterEntfernt` dans son propre en-tête", () => {
    expect(JOURNAL).toContain("verwaltung/repository.js#mitarbeiterEntfernt");
    expect(JOURNAL).toContain("JAMAIS À MOITIÉ");
    expect(JOURNAL).toContain("PERSONNE ne le sait");
  });

  it("la sœur nommée à côté, elle, l'utilise", () => {
    for (const geste of ["kaskadeId", "absichtSchreiben", "zweigErledigt", "absichtSchliessen"])
      expect(BAU, `baustelleCascade devrait appeler ${geste}`).toContain(geste);
  });

  it("et cette porte-ci l'utilise aussi, maintenant — les quatre gestes", () => {
    expect(VERW).toContain("kaskade-journal.js");
    for (const geste of ["austrittAbsicht", "austrittZweig", "austrittZweigFehlt", "austrittSchliessen"])
      expect(VERW, `la porte devrait poser ${geste}`).toContain(geste);
  });

  it("les DIX branches du rapport sont les dix branches déclarées au journal", () => {
    const i = VERW.indexOf("const AUSTRITT_ZWEIGE");
    expect(i, "la liste des branches devrait exister").toBeGreaterThan(0);
    const liste = VERW.slice(i, VERW.indexOf("];", i));
    for (const z of ZWEIGE) expect(liste, `la branche ${z} devrait être déclarée`).toContain(`"${z}"`);
    expect(liste.match(/"/g).length / 2, "dix branches, pas onze").toBe(ZWEIGE.length);
  });
});

describe("①b le rapport garde son contrat de dix chiffres", () => {
  it("dix champs, pas onze — la clause ⑩ du S33 le cloue à l'égalité stricte", async () => {
    const r = await entfernen();
    expect(Object.keys(r).sort()).toEqual(BERICHT);
    const vide = await verwaltungRepository.mitarbeiterEntfernt("", "Proprietaire", null, "Austritt");
    expect(Object.keys(vide).sort()).toEqual(BERICHT);
    const i = VERW.indexOf("async mitarbeiterEntfernt(mitarbeiterId");
    expect(i).toBeGreaterThan(0);
    expect(VERW.slice(i, i + 500), "la porte le dit au-dessus de sa sortie dégénérée").toContain("mentirait par omission");
  });

  it("et la porte DIT pourquoi elle ne l'a pas touché", () => {
    const plat = VERW.replace(/\n\s*\*\s*/g, " ").replace(/[ \t]+/g, " ");
    expect(plat).toContain("LE RAPPORT, LUI, N'EST PAS TOUCHÉ");
    expect(plat).toContain("elle se demande, elle ne se prend pas");
  });
});

describe("② JOUÉ : un retrait entier laisse une intention FERMÉE derrière lui", () => {
  it("avant, le journal est vide ; après, il porte l'intention du retrait", async () => {
    expect(await journalListe(), "rien avant").toEqual([]);
    const r = await entfernen();
    expect(typeof r.archiviert).toBe("number");
    const e = await eintrag();
    expect(e, "l'intention du retrait devrait exister").toBeTruthy();
    expect(e.art).toBe("mitarbeiter_entfernt");
    expect(e.ziele).toContain(MA);
    expect(e.grund).toBe("Austritt");
  });

  it("et elle est FERMÉE : les dix branches ont marqué leur achèvement", async () => {
    await entfernen();
    const e = await eintrag();
    expect(e.offen, "toutes les branches sont là, l'intention se ferme").toBe(false);
    expect(Object.keys(e.erledigt || {}).sort()).toEqual([...ZWEIGE].sort());
    expect(e.fehler || {}, "aucune branche tombée").toEqual({});
  });

  it("un retrait qui ne désigne PERSONNE n'écrit AUCUNE intention", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(null, "Proprietaire", null, "Austritt");
    expect(await journalListe(), "pas de cible, pas d'intention").toEqual([]);
  });
});

describe("③ JOUÉ : une branche qui tombe se VOIT, et le retrait ne meurt pas", () => {
  it("l'intention reste OUVERTE, la branche manque, et son motif est écrit", async () => {
    const remets = casse();
    try {
      const r = await entfernen();
      expect(r.betten, "la branche tombée rend 0, comme la maison le veut").toBe(0);
      const e = await eintrag();
      expect(e.offen, "mais l'intention reste OUVERTE").toBe(true);
      expect(Object.keys(e.erledigt || {}), "la branche n'a pas marqué").not.toContain("unterkunft");
      expect(e.fehler && e.fehler.unterkunft, "et son motif est écrit").toBeTruthy();
      expect(e.fehler.unterkunft.grund).toContain("injoignable");
      expect(offeneZweige(e)).toContain("unterkunft");
    } finally { remets(); }
  });
});

describe("③b JOUÉ : une LECTURE pas sûre est une branche NON FAITE, pas une branche vide", () => {
  // H3 : `h3SicherGelesen` (verwaltung/sichereLesung.js:27) ferme l'écriture
  // quand la lecture du magasin n'est pas sûre — et la porte rendait alors
  // `archiviert: 0` et `freigaben: 0`, c'est-à-dire le « 0 en silence » que ce
  // correctif nomme, par l'autre chemin.
  it("les deux branches qui lisent `state:verwaltung` écrivent `verwaltung_unlesbar`", async () => {
    try {
      leseFehlerMelden(VERWALTUNG_KEY, new Error("KV injoignable (banc)"));
      const r = await entfernen();
      expect(r.archiviert, "rien n'est réécrit sur une lecture pas sûre").toBe(0);
      expect(r.dokumenteNichtLesbar, "et la porte le DIT déjà au rapport").toBe(true);
      const e = await eintrag();
      expect(e.offen, "l'intention reste OUVERTE").toBe(true);
      for (const z of ["dokumente", "freigaben"]) {
        expect(Object.keys(e.erledigt || {}), `${z} n'a pas marqué`).not.toContain(z);
        expect(e.fehler && e.fehler[z], `${z} écrit son motif`).toBeTruthy();
        expect(e.fehler[z].grund).toContain("verwaltung_unlesbar");
      }
      expect(offeneZweige(e)).toEqual(expect.arrayContaining(["dokumente", "freigaben"]));
    } finally { _leseFehlerVergessen(); }
  });
});

describe("④ la moitié qui n'est pas à moi, nommée et mesurée", () => {
  it("la reprise ne s'arme que pour les chantiers — le retrait attend son appairage", () => {
    expect(LEISTE, "l'arme existante : relire les faits (23.12.2026)").toContain("loeschResteKlaeren");
    expect(LEISTE, "et rien pour le retrait : c'est la moitié à appairer")
      .not.toContain("verwaltungKaskadenWiederaufnehmen");
    expect(LEISTE, "et ce fichier n'a pas été touché").not.toContain("mitarbeiter_entfernt");
  });

  it("une intention ouverte sans reprise est INERTE, pas nuisible — mesuré", () => {
    expect(BAU, "les indices de l'écran ne lisent QUE les chantiers")
      .toContain("offeneKaskaden(KASKADE_ART_BAUSTELLE)");
    expect(JOURNAL).toContain("offeneKaskaden");
  });
});

describe("⑤ la reprise, et le piège des 46 rejeux", () => {
  it("elle rattrape la branche tombée, FERME l'intention, et le dit une fois", async () => {
    const remets = casse();
    await entfernen();
    remets();
    expect((await eintrag()).offen, "l'intention attend").toBe(true);
    const r = await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
    expect(r, "une intention reprise").toHaveLength(1);
    expect(r[0].wiederaufgenommen).toBe(true);
    expect(r[0].offen, "et refermée").toBe(false);
    expect((await eintrag()).offen).toBe(false);
    const lignes = await reprisen();
    expect(lignes, "UNE ligne de reprise, pas zéro, pas deux").toHaveLength(1);
    expect(lignes[0].nachher).toBe("vollstaendig");
    expect(lignes[0].details.nachgeholt).toContain("unterkunft");
  });

  it("et une fois fermée, une seconde reprise ne trouve plus rien", async () => {
    const remets = casse();
    await entfernen();
    remets();
    await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
    expect(await verwaltungKaskadenWiederaufnehmen({ wer: "System" }), "plus rien d'ouvert").toEqual([]);
    expect(await reprisen(), "et aucune seconde ligne").toHaveLength(1);
  });

  it("LE PIÈGE : un rejeu STÉRILE ne repart pas tout de suite — l'Abklingzeit mord", async () => {
    const remets = casse();
    try {
      await entfernen();
      const un = await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
      expect(un[0].wiederaufgenommen).toBe(true);
      expect(un[0].offen, "rien n'a avancé").toBe(true);
      const deux = await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
      expect(deux[0].abklingend, "elle dort, et elle le DIT").toBe(true);
      expect(deux[0].wiederaufgenommen, "elle n'a pas rejoué").toBe(false);
      expect(deux[0].offen, "et rien n'est fermé de force").toBe(true);
      expect(await reprisen(), "donc une seule ligne, pas deux").toHaveLength(1);
      remets();
      const trois = await verwaltungKaskadenWiederaufnehmen({ wer: "System",
        jetzt: Date.now() + 7 * 60 * 60 * 1000 });
      expect(trois[0].wiederaufgenommen, "sept heures plus tard, elle repart").toBe(true);
      expect(trois[0].offen, "et cette fois elle aboutit").toBe(false);
    } finally { remets(); }
  });

  it("la borne lit `wiederaufnahmen`, PAS `versuche` — et c'est ce qui la rend juste", async () => {
    const remets = casse();
    try {
      await entfernen();
      await entfernen();
      const avant = await eintrag();
      expect(avant.versuche, "deux essais humains").toBe(2);
      expect(+avant.wiederaufnahmen || 0, "et aucun rejeu automatique").toBe(0);
      await verwaltungKaskadenWiederaufnehmen({ wer: "System" });
      const apres = await eintrag();
      expect(apres.versuche, "le rejeu repasse par la porte, donc l'essai total monte").toBe(3);
      expect(+apres.wiederaufnahmen, "mais le compteur de la borne, lui, dit UN").toBe(1);
    } finally { remets(); }
  });
});
