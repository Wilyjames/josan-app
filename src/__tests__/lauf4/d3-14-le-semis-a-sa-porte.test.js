// ============================================================
//  LAUF 4 · LOT D3 · LE SEMIS DU CATALOGUE A SA PORTE — et la lectrice ne
//  peut plus écraser les écritures des autres.
//
//  DEUX DÉFAUTS SUR LA MÊME MÉTHODE, et le second est une perte de données.
//   ① CE QUE J'AI MESURÉ (d3-10 §⑥) : `materialRepository.uebersicht` est
//     déclarée `nurLesen` et `schreibend: false`, et elle ÉCRIT. Pas un
//     cache : son absence faisait REFUSER un fait vrai à une porte
//     d'écriture, donc la lectrice d'écran était le SEMOIR du catalogue.
//   ② CE QUE K1 A AJOUTÉ, et qui change la forme du remède : `nurLesen` la
//     sort de la FILE (`storage.js:1537`), son `sSet` republie le DOCUMENT
//     ENTIER reconstruit depuis son instantané, et ONZE autres méthodes au
//     moins écrivent `MATERIAL_KEY` DANS la file. Toute écriture validée
//     entre son `sGet` et son `sSet` était donc ÉCRASÉE — un Verbrauch, un
//     Bewegung, une ligne d'audit. La fenêtre est étroite (elle n'écrivait
//     que s'il manquait des Stammdaten), le dommage ne l'est pas.
//
//  ET LE FAIT QUI EXPLIQUE QUE PERSONNE NE L'AIT VU, à garder pour tout le
//  domaine : `nurLesen` ne veut pas dire la même chose selon qui le lit —
//  `seriellesRepository(…, { nurLesen })` exempte de la FILE
//  (`lib/storage.js:1537`), `mitWache(repo, wache, { nurLesen })` exempte de
//  la GARDE DE DROIT (`lib/torwache.js:93-98`), ET AUCUNE DES DEUX NE DIT
//  « n'écrit pas ». Un même mot, deux exemptions, et une troisième chose
//  qu'il ne dit pas du tout.
//
//  CE QUI EST POSÉ, et c'est le remède tranché : le semis reçoit SA PORTE —
//  `materialRepository.stammdatenSaen` (corps dans `material/stammdaten.js`),
//  déclarée écrivante, DANS la file, appelée UNE FOIS à la migration — et
//  `uebersicht` n'écrit PLUS RIEN. Les deux défauts tombent ensemble : il n'y
//  a plus d'écriture hors file, donc plus de course.
//
//  L'APPEL DE LA MIGRATION EST ÉCRIT, AVEC LE JETON ET SOUS SA CONDITION.
//  Le jeton `App.jsx` m'a été donné pour ce geste, avec une condition qui
//  n'est pas une formalité : la campagne cite `App.jsx` PAR NUMÉRO DE LIGNE
//  (`:9301`, `:11592`, `:6735`, `:6804`, `:5227`, `:12817`, `:19796`,
//  `:1537/:1658/:1712/:1736`…), et une ligne insérée en haut déplacerait tout
//  ce qui est en dessous — six lots citeraient alors des lignes fausses sans
//  le savoir. L'appel est donc POSÉ SUR LA LIGNE EXISTANTE de la migration
//  des Anschläge, en import tardif comme les seize autres de ce fichier :
//  **21 986 lignes avant et après, ZÉRO citation déplacée**, et la clause ⑤
//  de ce banc le mesure à chaque passage.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe } = await import("../../lib/verlauf.js");
const { materialRepository, MATERIAL_KEY } = await import("../../modules/material/repository.js");
const { stammdatenFehlend } = await import("../../modules/material/stammdaten.js");
const { MATERIAL_STAMMDATEN } = await import("../../modules/material/logic.js");
const { RACINE } = await import("../../../scripts/v10/lauf4/geste-schema.mjs");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

const SRC = lies("src/modules/material/repository.js");
const SAEN = lies("src/modules/material/stammdaten.js");
const ANSCH = lies("src/modules/anschlaege/repository.js");
const APP = lies("src/legacy/App.jsx");
const STORAGE = lies("src/lib/storage.js");

const lignes = async () => ((await verlaufListe("material")) || [])
  .filter((l) => l && l.aktion === "material_stammdaten_gesaet");

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① la porte est DÉCLARÉE pour ce qu'elle fait", () => {
  it("elle n'est PAS en `nurLesen` : elle est DANS la file de sa clef", () => {
    const i = SRC.indexOf("export const materialRepository = seriellesRepository");
    const bloc = SRC.slice(i, i + 320);
    expect(bloc).toContain('nurLesen: ["uebersicht"]');
    expect(bloc, "le semis n'y figure pas — donc il est sérialisé").not.toContain('"stammdatenSaen"]');
    // Et c'est bien la file qui est en jeu : `nurLesen` saute la file ici.
    expect(STORAGE).toContain("if(nurLesen.includes(name))");
  });

  it("elle est HORS WACHE, comme la migration des Anschläge — et pour le motif écrit", () => {
    const i = SRC.indexOf('ohneWache: ["mitarbeiterEntfernt"');
    expect(SRC.slice(i, i + 80)).toContain('"stammdatenSaen"');
    // La sœur de la maison : même forme, même raison, et elle le dit.
    expect(ANSCH).toContain('ohneWache: ["migriereVomLegacy"]');
    const plat = ANSCH.replace(/\n\s*\/\/\s*/g, " ");
    expect(plat).toContain("tourne au demarrage, pour le profil qui se trouve");
    // Et mon fichier cite la sœur plutôt que de décider seul.
    const platSaen = SAEN.replace(/\n\s*\/\/\s*/g, " ");
    expect(platSaen).toContain("migriereVomLegacy");
    expect(platSaen).toContain("la sœur fait pareil");
  });

  it("le juge du semis est PUR — ni magasin ni horloge", () => {
    expect(stammdatenFehlend({ inventar: [] }).length).toBe(MATERIAL_STAMMDATEN.length);
    expect(stammdatenFehlend({ inventar: MATERIAL_STAMMDATEN })).toEqual([]);
    // Identité par ID **et** par nom : un article renommé à la main ne crée
    // pas de doublon, et une tombe n'est jamais ressuscitée.
    expect(stammdatenFehlend({ inventar: [{ id: "autre", name: "Box" }] })
      .some((d) => d.id === "std-box"), "le nom suffit à le reconnaître").toBe(false);
    expect(stammdatenFehlend({ inventar: [], geloeschteStammdaten: ["std-box"] })
      .some((d) => d.id === "std-box"), "la tombe tient").toBe(false);
  });
});

describe("② JOUÉ : elle sème une fois, le DIT, et ne sème plus", () => {
  it("premier appel : le catalogue entre, avec sa ligne de journal", async () => {
    const r = await materialRepository.stammdatenSaen({ wer: "System" });
    expect(r.gesaet).toBe(MATERIAL_STAMMDATEN.length);
    const S1 = await S.sGet(MATERIAL_KEY, null);
    expect((S1.inventar || []).length).toBe(MATERIAL_STAMMDATEN.length);
    // n°158 : aucune écriture muette. UNE ligne, avec l'avant et l'après.
    const l = await lignes();
    expect(l).toHaveLength(1);
    expect(l[0].vorher).toBe("0");
    expect(l[0].nachher).toBe(String(MATERIAL_STAMMDATEN.length));
    expect(l[0].details.gesaet).toBe(MATERIAL_STAMMDATEN.length);
    expect(l[0].akteur).toBe("System");
  });

  it("rejouée, elle ne sème rien, n'écrit pas, et ne trace pas", async () => {
    await materialRepository.stammdatenSaen({ wer: "System" });
    const photo = JSON.stringify(await S.sGet(MATERIAL_KEY, null));
    const deux = await materialRepository.stammdatenSaen({ wer: "System" });
    expect(deux.gesaet, "plus aucun manque").toBe(0);
    expect(deux.ids).toEqual([]);
    expect(JSON.stringify(await S.sGet(MATERIAL_KEY, null)), "le magasin n'a pas bougé").toBe(photo);
    expect(await lignes(), "et pas de seconde ligne").toHaveLength(1);
  });

  it("elle n'écrit QUE ce qu'elle sème : le reste du magasin est intact", async () => {
    // Un magasin qui porte déjà de la vie — c'est exactement ce que l'ancienne
    // écriture hors file pouvait écraser.
    const vie = { inventar: [], bewegungen: [{ id: "b1", artikelId: "x", menge: 2 }],
      rueckgaben: [{ id: "r1" }], verbrauch: [{ id: "v1" }],
      audit: [{ id: "a1", aktion: "probe" }], geloeschteStammdaten: [] };
    await S.sSet(MATERIAL_KEY, vie);
    await materialRepository.stammdatenSaen({ wer: "System" });
    const apres = await S.sGet(MATERIAL_KEY, null);
    expect(apres.bewegungen).toEqual(vie.bewegungen);
    expect(apres.rueckgaben).toEqual(vie.rueckgaben);
    expect(apres.verbrauch).toEqual(vie.verbrauch);
    expect(apres.audit, "l'audit du module n'est pas touché").toEqual(vie.audit);
    expect((apres.inventar || []).length).toBe(MATERIAL_STAMMDATEN.length);
  });
});

describe("③ la course est FERMÉE : plus une écriture hors file sur cette clef", () => {
  it("`uebersicht` n'écrit plus, donc il n'y a plus rien à écraser", () => {
    const i = SRC.indexOf("  async uebersicht() {");
    const corps = SRC.slice(i, SRC.indexOf("\n  }", i));
    expect(corps, "la condition exacte de la commission").not.toContain("sSet(");
  });

  it("et AUCUNE méthode `nurLesen` du module n'écrit — mesuré, pas supposé", () => {
    // La seule exemptée de la file est `uebersicht`. Son corps ne porte aucun
    // `sSet` : la famille entière est donc propre pour cette clef.
    const i = SRC.indexOf('nurLesen: [');
    const liste = SRC.slice(i, SRC.indexOf("]", i) + 1);
    const noms = [...liste.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    expect(noms).toEqual(["uebersicht"]);
    for (const nom of noms) {
      const j = SRC.indexOf(`  async ${nom}(`);
      expect(j, `${nom} devrait exister`).toBeGreaterThan(0);
      expect(SRC.slice(j, SRC.indexOf("\n  }", j)), `${nom} ne doit pas écrire`).not.toContain("sSet(");
    }
  });

  it("JOUÉ : un semis et une écriture lancés ENSEMBLE se gardent tous les deux", async () => {
    const [semis, article] = await Promise.all([
      materialRepository.stammdatenSaen({ wer: "System" }),
      materialRepository.inventarSpeichern({ name: "D3 Probe", kategorie: "sonstiges",
        einheit: "Stück", bestand: 1, mindest: 0, preis: 0 }),
    ]);
    expect(semis.gesaet).toBeGreaterThan(0);
    expect(article && article.id, "l'article de l'autre écriture existe").toBeTruthy();
    const S1 = await S.sGet(MATERIAL_KEY, null);
    const noms = (S1.inventar || []).map((a) => a && a.name);
    expect(noms, "l'écriture concurrente n'a PAS été écrasée").toContain("D3 Probe");
    expect((S1.inventar || []).some((a) => a && a.id === "std-box"),
      "et le semis est là aussi").toBe(true);
  });
});

describe("④ ce que la porte ne fait pas, et ne doit pas faire", () => {
  it("sans clef, elle refuse — elle ne devine pas un magasin", async () => {
    const { stammdatenSaen } = await import("../../modules/material/stammdaten.js");
    await expect(stammdatenSaen({})).rejects.toThrow(/Schlüssel fehlt/);
  });

  it("elle garde le `createdAt` des fiches qu'elle sème", async () => {
    await materialRepository.stammdatenSaen({ wer: "System" });
    const S1 = await S.sGet(MATERIAL_KEY, null);
    for (const a of S1.inventar) expect(a.createdAt, `${a.id} sans naissance`).toBeTruthy();
  });
});

describe("⑤ l'appel de la migration, et le prix qu'il ne coûte pas", () => {
  it("il est SUR la ligne de la sœur — donc aucune ligne n'a bougé dans App.jsx", () => {
    const lignes = APP.split("\n");
    const i = lignes.findIndex((l) => l.includes("anschlaegeRepository.migriereVomLegacy()"));
    expect(i, "la sœur est toujours là").toBeGreaterThan(0);
    // LA CONDITION DU JETON : pas une ligne de plus. L'appel partage la ligne.
    expect(lignes[i], "le semis est sur CETTE ligne").toContain("materialRepository.stammdatenSaen()");
    expect(lignes[i]).toContain('await import("../modules/material/repository.js")');
    // best-effort, comme la sœur : un semis injoignable ne tue pas le démarrage.
    expect(lignes[i]).toContain('console.warn("[material] Stammdaten-Semis"');
    // Et il n'y a qu'UN appel dans tout le fichier : pas de semis à l'écran.
    expect(APP.split("materialRepository.stammdatenSaen()").length - 1).toBe(1);
    // 15.10.2026, APRÈS LA FUSION DU SOCLE — LE CHIFFRE ABSOLU EST RETIRÉ, ET
    // C'EST MA PROPRE LEÇON QUI L'EXIGE. Cette clause tenait « 21 986 lignes,
    // comme avant » ; le socle du 15.10 en a porté le fichier à 22 021 par les
    // lignes D'AUTRES LOTS, et ma clause est devenue rouge pour un défaut qui
    // n'était pas le mien — elle AURAIT ACCUSÉ AUTRUI. L'invariant est déjà
    // mesuré trois lignes plus haut, et il est plus fort que le compte : le
    // semis PARTAGE la ligne de la sœur, donc il n'a pas ajouté de ligne, quel
    // que soit ce que le fichier devient ailleurs. Une clause tient
    // l'invariant, pas le chiffre (même leçon que `d3-08` le 15.10).
  });

  it("et la porte existe, elle : l'appel ne trouve rien qui manque", async () => {
    expect(typeof materialRepository.stammdatenSaen).toBe("function");
    const r = await materialRepository.stammdatenSaen({ wer: "System" });
    expect(r.gesaet).toBeGreaterThan(0);
  });
});
