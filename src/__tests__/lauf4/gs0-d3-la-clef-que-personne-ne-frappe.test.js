// ============================================================
//  LAUF 4 · GS-0 · D3 ② — LA GARDE DU GROUPE ① EST INATTEIGNABLE DEPUIS
//  L'ÉCRAN : LA CHAÎNE EST OUVERTE SUR DEUX PORTES D'`unterkunft`.
//
//  CE QUE LA PREUVE DIT. Quatre cellules restent FAIL après le rejeu sur deux
//  portes du groupe ① :
//    · `unterkunftVertragRepository.anlegen`   DOUBLE CLICK + IDEMPOTENCE
//    · `unterkunftZuordnungRepository.anlegen` DOUBLE CLICK + IDEMPOTENCE
//  et le motif porte la cause en clair — l'enregistrement écrit contient
//  `"clientRequestId":null` (BEWEIS-BANC-2026-11-30.jsonl:336 et
//  BEWEIS-BANC-2026-11-28.jsonl:474).
//
//  LA GARDE EXISTE. `gs1-rejeu-garde` l'a posée, et elle est juste :
//    repository.js:1428  const ruf = clean(daten && daten.clientRequestId) || null;
//    repository.js:1429  if (ruf) { … return schon; }          (Vertrag)
//    repository.js:1216  la même, mot pour mot                 (Zuordnung)
//  Sans `ruf`, elle ne s'exécute pas : c'est son contrat, et c'est voulu —
//  « deux envois délibérés restent deux envois », ils portent deux clefs.
//
//  MAIS AUCUN ÉCRAN NE FRAPPE LA CLEF, et c'est le défaut. Tracé appel par
//  appel, depuis les appelants réels :
//    · UnterkunftVertraege.jsx:48    anlegen(form, akteur)   — `form` = FORM_LEER + von
//    · UnterkunftVertraege.jsx:64    beenden(…)              — sans clef
//    · UnterkunftZuordnungen.jsx:54  anlegen(…)              — sans clef
//    · UnterkunftEntscheidung.jsx:421 anlegen(…)             — sans clef
//  Aucun de ces fichiers ne contient `clientRequestId`. La garde est donc
//  INATTEIGNABLE depuis l'app : un double clic sur « Vertrag anlegen » écrit
//  DEUX baux, et la règle 13 de la maison (« un contrat ne se supprime pas »)
//  interdit même d'effacer le double. Le commentaire de la porte le dit
//  lui-même, deux lignes au-dessus de la garde : « deux contrats actifs font
//  deux loyers possibles pour un même mois ».
//
//  LA DIFFÉRENCE AVEC LES AUTRES PORTES DU GROUPE ①, mesurée et non supposée :
//  `dokumentationRepository.senden` a la même garde ET son écran la nourrit
//  (`DokumentationBereich.jsx:209`, qui repose une clef neuve après l'envoi,
//  l.212) ; `unterkunftRepository.zahlungErfassen` est nourrie à
//  `UnterkunftHaeuser.jsx:366`. Là, la chaîne est FERMÉE. Ici elle est OUVERTE.
//  Ce banc ne généralise pas au-delà des deux portes qu'il joue : d'autres
//  portes du groupe ① sont redevenues vertes sans clef d'écran, donc « garde
//  sans clef » ne vaut PAS défaut partout — il faut jouer chaque porte, et
//  c'est ce que fait ce banc.
//
//  CE CORRECTIF NE REND PAS LES QUATRE CELLULES VERTES, ET C'EST JUSTE. Le
//  joueur du banc appelle les REPOSITORIES, jamais les composants (les `.jsx`
//  cités dans `banc/aufrufer.mjs` le sont en COMMENTAIRE, pour imiter l'écran) :
//  un correctif d'écran ne peut donc pas déplacer sa preuve. Et son geste
//  n'apporte aucune clef — or un appel SANS clef est, par le contrat écrit de la
//  maison, un acte DÉLIBÉRÉ. Les cellules DOUBLE CLICK et IDEMPOTENCE de ces
//  deux portes ne sont donc PAS satisfiables par une correction d'app : elles
//  demandent que l'adaptateur frappe la clef, comme l'écran le fait maintenant —
//  classe C du §2, `banc/aufrufer.mjs`, propriétaire K2.
//  **Le banc visait juste à travers une cellule mal posée** : le défaut qu'il
//  désignait était réel, et il est fermé ici ; le rouge, lui, reste chez K2.
//  Ce qu'il ne faut SURTOUT pas faire pour le verdir : rendre la porte
//  idempotente sur le CONTENU. La clause ③ ci-dessous est là pour l'empêcher.
//
//  CE QU'IL JOUE (MEM, démo, monde vide au départ) :
//   ① SANS clef, deux appels écrivent DEUX enregistrements — le défaut, reproduit ;
//   ② AVEC la même clef, deux appels n'en écrivent qu'UN — la garde est juste ;
//   ③ avec DEUX clefs différentes, deux enregistrements — deux actes délibérés
//      restent deux actes (clause ⑬ de `gs1-rejeu-garde`, non régressée) ;
//   ④ LA CHAÎNE DE L'ÉCRAN : les quatre appels passent la clef. ROUGE avant le
//      correctif de ce lot, vert après.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const U = await import("../../modules/unterkunft/repository.js");
const { unterkunftVertragRepository, unterkunftZuordnungRepository,
  UNTERKUNFT_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZUORDNUNG_KEY } = U;

const HAUS = "gs0-haus-1";
const vertrag = (o = {}) => ({ unterkunftId: HAUS, von: "2026-12-01", bis: "2026-12-31", betrag: 700, ...o });
const zuordnung = (o = {}) => ({ unterkunftId: HAUS, baustelle: "GS0-B01", von: "2026-12-01", bis: "2026-12-31", geplant: 1, anteilProzent: 100, ...o });

const lireV = async () => ((await S.sGet(UNTERKUNFT_VERTRAG_KEY, {})).vertraege || []);
const lireZ = async () => ((await S.sGet(UNTERKUNFT_ZUORDNUNG_KEY, {})).zuordnungen || []);

/** Le monde minimal que les deux portes réclament : UNE maison. On ne sème que
 *  ce que la porte jugée exige (même règle que les bancs du LAUF 4). */
async function monde() {
  await S.sSet(UNTERKUNFT_KEY, { unterkuenfte: [{ id: HAUS, name: "GS-0 Haus", adresse: "", betten: ["b1", "b2"], aktiv: true }] });
}
beforeEach(async () => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; await monde(); });

describe("LAUF 4 · GS-0 · D3 ② la clef que personne ne frappe", () => {
  it("① Vertrag.anlegen SANS clef : deux appels, DEUX baux — le défaut, reproduit", async () => {
    await unterkunftVertragRepository.anlegen(vertrag(), "GS-0");
    await unterkunftVertragRepository.anlegen(vertrag(), "GS-0");
    expect((await lireV()).length).toBe(2);              // deux loyers pour le même mois
  });

  it("② Vertrag.anlegen AVEC la même clef : deux appels, UN bail — la garde est juste", async () => {
    await unterkunftVertragRepository.anlegen(vertrag({ clientRequestId: "gs0-ruf-1" }), "GS-0");
    await unterkunftVertragRepository.anlegen(vertrag({ clientRequestId: "gs0-ruf-1" }), "GS-0");
    expect((await lireV()).length).toBe(1);
  });

  it("③ deux clefs différentes restent deux actes (clause ⑬ de gs1, non régressée)", async () => {
    await unterkunftVertragRepository.anlegen(vertrag({ clientRequestId: "gs0-ruf-a" }), "GS-0");
    await unterkunftVertragRepository.anlegen(vertrag({ clientRequestId: "gs0-ruf-b" }), "GS-0");
    expect((await lireV()).length).toBe(2);
  });

  it("① bis — Zuordnung.anlegen sans clef : deux appels, DEUX affectations ; avec clef, une", async () => {
    await unterkunftZuordnungRepository.anlegen(zuordnung(), "GS-0");
    expect((await lireZ()).length).toBe(1);
    // une seconde affectation à 100 % serait refusée par Q24 (somme des parts) :
    // on joue donc le doublon sur une clef, là où Q24 ne masque pas la mesure.
    for (const k of Object.keys(S.MEM)) delete S.MEM[k];
    await monde();
    await unterkunftZuordnungRepository.anlegen(zuordnung({ clientRequestId: "gs0-z-1" }), "GS-0");
    await unterkunftZuordnungRepository.anlegen(zuordnung({ clientRequestId: "gs0-z-1" }), "GS-0");
    expect((await lireZ()).length).toBe(1);
  });

  it("④ LA CHAÎNE DE L'ÉCRAN : chaque appel réel fait parvenir une clef à sa porte", () => {
    // LA FORME DE LA CLEF N'EST PAS LA MÊME PARTOUT, et la clause doit le savoir :
    // les deux `anlegen` prennent un OBJET (`{ …, clientRequestId }`), tandis que
    // `unterkunftVertragRepository.beenden` (repository.js:1515) la prend en
    // CINQUIÈME ARGUMENT POSITIONNEL — son appel ne contient donc jamais le mot
    // `clientRequestId`, et le chercher là serait une clause fausse. Chaque site
    // porte donc le motif qui prouve QUE la clef arrive.
    const SITES = [
      ["src/modules/unterkunft/components/UnterkunftVertraege.jsx", "unterkunftVertragRepository.anlegen", /clientRequestId:\s*neuRuf\(\)/],
      ["src/modules/unterkunft/components/UnterkunftVertraege.jsx", "unterkunftVertragRepository.beenden", /,\s*endeRuf\(v\.id\)\s*\)/],
      ["src/modules/unterkunft/components/UnterkunftZuordnungen.jsx", "unterkunftZuordnungRepository.anlegen", /clientRequestId:\s*neuRuf\(\)/],
      ["src/modules/unterkunft/components/UnterkunftEntscheidung.jsx", "unterkunftZuordnungRepository.anlegen", /clientRequestId:\s*entRuf\(k\)/],
    ];
    const ouvert = [];
    for (const [f, porte, motif] of SITES) {
      const src = readFileSync(f, "utf8");
      const i = src.indexOf(porte + "(");
      if (i < 0) { ouvert.push(`${f.split("/").pop()} n'appelle plus ${porte}`); continue; }
      if (!motif.test(src.slice(i, i + 400))) ouvert.push(`${f.split("/").pop()} -> ${porte}`);
    }
    expect(ouvert).toEqual([]);
  });

  it("⑤ la clef est REPOSÉE après le succès : un second acte délibéré en reçoit une neuve", () => {
    // Sans la remise à null, l'écran garderait UNE clef pour toute sa vie et le
    // DEUXIÈME bail volontaire serait avalé comme un doublon : la garde
    // deviendrait une perte de données. C'est l'autre moitié de l'idiome.
    const v = readFileSync("src/modules/unterkunft/components/UnterkunftVertraege.jsx", "utf8");
    expect(v).toMatch(/neuRufRef\.current = null/);
    expect(v).toMatch(/delete endeRufRef\.current\[v\.id\]/);
    const z = readFileSync("src/modules/unterkunft/components/UnterkunftZuordnungen.jsx", "utf8");
    expect(z).toMatch(/neuRufRef\.current = null/);
    const e = readFileSync("src/modules/unterkunft/components/UnterkunftEntscheidung.jsx", "utf8");
    expect(e).toMatch(/delete entRufRef\.current\[k\]/);
  });
});
