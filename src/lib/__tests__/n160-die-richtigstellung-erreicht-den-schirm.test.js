// ============================================================
//  15.08 · DÉFAUT n°160 — UNE RECTIFICATION QUI NE QUITTE PAS LE JOURNAL.
//
//  TEST 6, clause 5, jouée en production : l'entrée 9b84c3f9
//  (« Erfolgreich → Ausfallschicht unbezahlt », T6-BAU-AUSFALL, lundi 10.08)
//  a été rectifiée — « die Schicht war NICHT ausgefallen » — et le Wochenplan
//  a continué d'afficher **AUSFALL · UNBEZAHLT**. Recherche sur l'intégralité
//  du texte rendu de l'écran : **0 occurrence** de richtiggestellt /
//  korrigiert / Richtigstellung. La rectification était impeccable dans son
//  registre et muette là où la valeur démentie continuait d'agir — avec sa
//  conséquence de paie.
//
//  CAUSE, famille (iii) — un déclencheur qui manque : l'entrée corrigée porte
//  DÉJÀ ses coordonnées d'écran (`ref = {weekTag, bi, tag, baustelle,
//  datum}`), et rien n'allait les chercher.
//
//  CE QUE LE CORRECTIF NE FAIT PAS, et c'est délibéré : il ne touche pas à la
//  donnée métier. Un commentaire de journal qui changerait une paie en
//  silence serait pire que le mal. On SIGNALE — motif, auteur, avant → après.
//
//  I6 : aucune chaîne inventée. La marque reprend « Korrektur einer früheren
//  Eintragung », déjà traduite dans les six langues par le Verlauf lui-même.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../storage.js";
import { logEreignis, verlaufListe, richtigstellungenZu, setVerlaufAkteur } from "../verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfried R.", rolle: "master" });
});

/** Le cas réel du 15.08, rejoué : une Schicht passée en Ausfall, puis démentie. */
const BEZUG = { weekTag: "10.08-16.08.26", bi: 1, tag: 0 };
async function schichtUndRichtigstellung() {
  const orig = await logEreignis({ domaene: "planung", aktion: "schicht_status_geaendert",
    vorher: "Erfolgreich", nachher: "Ausfallschicht unbezahlt",
    ref: { ...BEZUG, baustelle: "T6-BAU-AUSFALL", datum: "2026-08-10" } });
  const rect = await logEreignis({ domaene: "planung", aktion: "eintrag_richtiggestellt",
    grund: "die Schicht war NICHT ausgefallen",
    ref: { korrigiert: orig.id }, details: { art: "korrektur", korrigiert: orig.id } });
  return { orig, rect };
}

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la jointure, seule, par la surface exportée.
// ------------------------------------------------------------
describe("n°160 · UNIT — retrouver ce qui a été démenti sur un objet d'écran", () => {
  it("① la rectification est rendue AU jour qu'elle vise, avec motif, auteur et avant → après", async () => {
    await schichtUndRichtigstellung();
    const log = await verlaufListe();
    const t = richtigstellungenZu(log, BEZUG);
    expect(t, "la marque ne trouverait rien").toHaveLength(1);
    expect(t[0].grund).toBe("die Schicht war NICHT ausgefallen");
    expect(t[0].akteur).toBe("Wilfried R.")   // AUD-E1 (05.11) : la personne par son nom, jamais son adresse;
    expect(t[0].vorher).toBe("Erfolgreich");
    expect(t[0].nachher).toBe("Ausfallschicht unbezahlt");
    expect(t[0].korrigierteAktion).toBe("schicht_status_geaendert");
  });

  it("② elle ne déborde pas sur le voisin — autre jour, autre Kasten, autre semaine", async () => {
    await schichtUndRichtigstellung();
    const log = await verlaufListe();
    expect(richtigstellungenZu(log, { ...BEZUG, tag: 1 }), "fuite sur le jour voisin").toEqual([]);
    expect(richtigstellungenZu(log, { ...BEZUG, bi: 2 }), "fuite sur le Kasten voisin").toEqual([]);
    expect(richtigstellungenZu(log, { ...BEZUG, weekTag: "17.08-23.08.26" }),
      "fuite sur la semaine voisine").toEqual([]);
  });

  it("③ une entrée NON rectifiée ne porte aucune marque (le cas de tous les jours)", async () => {
    await logEreignis({ domaene: "planung", aktion: "schicht_status_geaendert",
      vorher: "Erfolgreich", nachher: "Storniert", ref: { ...BEZUG, tag: 3 } });
    expect(richtigstellungenZu(await verlaufListe(), { ...BEZUG, tag: 3 })).toEqual([]);
  });

  it("④ une rectification ORPHELINE (entrée disparue) ne fabrique pas de marque", async () => {
    await logEreignis({ domaene: "planung", aktion: "eintrag_richtiggestellt",
      grund: "sans cible", ref: { korrigiert: "id-qui-n-existe-pas" } });
    expect(richtigstellungenZu(await verlaufListe(), BEZUG)).toEqual([]);
  });

  it("⑤ plusieurs rectifications du même jour : toutes rendues, la plus récente d'abord", async () => {
    const { orig } = await schichtUndRichtigstellung();
    await logEreignis({ domaene: "planung", aktion: "eintrag_richtiggestellt",
      grund: "zweite Richtigstellung", ref: { korrigiert: orig.id } });
    const t = richtigstellungenZu(await verlaufListe(), BEZUG);
    expect(t).toHaveLength(2);
    expect(t[0].grund).toBe("zweite Richtigstellung");
  });

  it("⑥ sans bezug, aucune marque — on ne signale pas « partout »", async () => {
    await schichtUndRichtigstellung();
    expect(richtigstellungenZu(await verlaufListe(), {})).toEqual([]);
    expect(richtigstellungenZu(null, BEZUG)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le vrai composant, le vrai écran, les vrais mots.
// ------------------------------------------------------------
const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const MARKE = NETT("../../components/RichtigstellungMarke.jsx");
const APP = NETT("../../legacy/App.jsx");

describe("n°160 · KETTE — du journal jusqu'au jour affiché", () => {
  it("⑦ module → composant : la marque lit la jointure et le journal RÉELS", () => {
    expect(MARKE).toMatch(/import\s*\{[^}]*\bverlaufListe\b[^}]*\brichtigstellungenZu\b[^}]*\}\s*from\s*"\.\.\/lib\/verlauf\.js"/);
    expect(MARKE).toMatch(/richtigstellungenZu\(log,/);
    // rien à afficher = rien affiché : une marque vide serait un faux signal
    // r363.8 ARCHIV-LAZY (R66 B1) : seule exception, une archive NON LUE (verlauf:kv=aus, porte tombée) se dit « ✎ ? ».
    expect(MARKE).toMatch(/if\s*\(!treffer\.length(\s*&&\s*!treffer\.archivFehlt)?\)\s*return null/);
  });

  it("⑦bis UNE lecture pour tous les jours — pas une requête par panneau", () => {
    // `sGet` ne cache rien en mode équipe : quinze panneaux = quinze requêtes
    // si chacun lit pour soi. La promesse est partagée…
    expect(MARKE).toMatch(/function logHolen\(\)/);
    expect(MARKE).toMatch(/LOG_CACHE\s*=\s*(?:verlaufListe\(\)|verlaufFuerMarke\(verlaufListe\))/);   // r3638 TEMPO : dieselbe EINE geteilte Lesung, ohne die Tabelle zu blättern (lib/verlaufMarke.js, Bank r3638-tempo-marke)
    expect(MARKE, "le composant lit encore le journal pour lui seul")
      .not.toMatch(/useEffect[\s\S]{0,200}verlaufListe\(\)/);
    // …et jetée dès qu'une écriture passe, sinon la marque daterait.
    // 26.10.2026 · PERF WP3 : jetée à la première écriture DU JOURNAL (et non plus de n'importe
    // quelle clé — présence, sentinelles et cloche écrivent sans cesse au repos).
    expect(MARKE).toMatch(/aufSchreiben\(\(key\)\s*=>\s*\{\s*if\s*\(journalSchluessel\(key\)\)\s*LOG_CACHE\s*=\s*null;?\s*\}\)/);
  });

  it("⑧ composant → écran — 15.11 : ordre du propriétaire, la marque « corrigé » est RETIRÉE du Wochenplan", () => {
    // 15.11.2026 (propriétaire : « Retire ») : chaque marque lisait le Verlauf au clic sur le Wochenplan
    // (13 verlauf_seite en série, ≈ 3,5 s mesurés en prod 08:41Z). Le plan n'importe plus le composant
    // et ne le monte plus, ni sur la carte compacte ni dans l'en-tête du jour. Le composant reste (⑦, ⑨, ⑪).
    expect(APP).not.toMatch(/import RichtigstellungMarke from/);
    expect(APP).not.toMatch(/<RichtigstellungMarke /);
  });

  it("⑨ le motif voyage : la marque montre grund, auteur et l'écart démenti", () => {
    expect(MARKE).toMatch(/r\.grund/);
    expect(MARKE).toMatch(/r\.akteur/);
    expect(MARKE).toMatch(/r\.vorher/);
    expect(MARKE).toMatch(/r\.nachher/);
  });

  
  it("⑪ la donnée métier n'est PAS touchée — la marque ne fait que dire", () => {
    expect(MARKE, "le composant écrit quelque part").not.toMatch(/sSet\(|updateWeek\(|setData\(/);
    expect(MARKE).not.toMatch(/logEreignis\(/);
  });
});
