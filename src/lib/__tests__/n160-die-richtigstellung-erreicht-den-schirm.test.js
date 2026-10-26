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
  setVerlaufAkteur({ name: "wilfried_r@yahoo.fr", rolle: "master" });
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
    expect(t[0].akteur).toBe("wilfried_r@yahoo.fr");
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
const I18N = readFileSync(new URL("../../i18n.auto.js", import.meta.url), "utf8");

describe("n°160 · KETTE — du journal jusqu'au jour affiché", () => {
  it("⑦ module → composant : la marque lit la jointure et le journal RÉELS", () => {
    expect(MARKE).toMatch(/import\s*\{[^}]*\bverlaufListe\b[^}]*\brichtigstellungenZu\b[^}]*\}\s*from\s*"\.\.\/lib\/verlauf\.js"/);
    expect(MARKE).toMatch(/richtigstellungenZu\(log,/);
    // rien à afficher = rien affiché : une marque vide serait un faux signal
    expect(MARKE).toMatch(/if\s*\(!treffer\.length\)\s*return null/);
  });

  it("⑦bis UNE lecture pour tous les jours — pas une requête par panneau", () => {
    // `sGet` ne cache rien en mode équipe : quinze panneaux = quinze requêtes
    // si chacun lit pour soi. La promesse est partagée…
    expect(MARKE).toMatch(/function logHolen\(\)/);
    expect(MARKE).toMatch(/LOG_CACHE\s*=\s*verlaufListe\(\)/);
    expect(MARKE, "le composant lit encore le journal pour lui seul")
      .not.toMatch(/useEffect[\s\S]{0,200}verlaufListe\(\)/);
    // …et jetée dès qu'une écriture passe, sinon la marque daterait.
    // 26.10.2026 · PERF WP3 : jetée à la première écriture DU JOURNAL (et non plus de n'importe
    // quelle clé — présence, sentinelles et cloche écrivent sans cesse au repos).
    expect(MARKE).toMatch(/aufSchreiben\(\(key\)\s*=>\s*\{\s*if\s*\(journalSchluessel\(key\)\)\s*LOG_CACHE\s*=\s*null;?\s*\}\)/);
  });

  it("⑧ composant → écran : la marque est posée AUX DEUX endroits qui montrent le statut", () => {
    expect(APP).toMatch(/import RichtigstellungMarke from "\.\.\/components\/RichtigstellungMarke\.jsx"/);
    // ① la carte compacte de la mosaïque — celle qui affiche « AUSFALL ·
    //    UNBEZAHLT » sans qu'on ait rien à déplier. C'est l'écran mesuré au
    //    TEST 6 ; une marque posée seulement dans le Kasten déplié aurait
    //    laissé la clause 5 sans réponse (piège : les panneaux k2-day
    //    n'existent pas tant que le Kasten est fermé).
    expect(APP).toMatch(/<RichtigstellungMarke bezug=\{\{weekTag:week\.tag,bi:c\.bi,tag:d\}\}\/>/);
    const iCard = APP.indexOf('bezug={{weekTag:week.tag,bi:c.bi,tag:d}}');
    expect(APP.slice(Math.max(0, iCard - 400), iCard)).toMatch(/wm-state/);
    // ② l'en-tête du jour, dans le Kasten ouvert
    expect(APP).toMatch(/<RichtigstellungMarke bezug=\{\{weekTag:week\.tag,bi,tag:d\}\}\/>/);
    const iTag = APP.indexOf("bezug={{weekTag:week.tag,bi,tag:d}}");
    // 07.10.2026 (Wortlaut 374 et 424) : le bouton « Tag duplizieren » s'est
    // glissé entre l'ouverture de l'en-tête et la marque. Ce qui est jugé ici
    // n'est pas une distance en caractères mais l'appartenance : la marque
    // vit dans l'en-tête du jour, donc l'en-tête ouvert le plus proche avant
    // elle est `k2-dayh`, et aucun autre bloc n'a été ouvert entre les deux.
    const iKopf = APP.lastIndexOf('className="k2-dayh"', iTag);
    expect(iKopf, "aucun en-tête k2-dayh avant la marque").toBeGreaterThan(-1);
    const entreDeux = APP.slice(iKopf, iTag);
    // 16.10.2026 : le bouton « ⟳ Zwilling » du jour s'est posé dans l'en-tête
    // (Wortlaut du 16.10, le Zwilling par Kasten et par jour) — la borne de
    // santé suit, l'appartenance reste le vrai juge.
    expect(entreDeux.length, "la marque s'est éloignée de l'en-tête du jour").toBeLessThan(1800);
    expect(entreDeux, "un autre bloc s'est ouvert entre l'en-tête et la marque")
      .not.toMatch(/<div className="k2-(?!dn)/);
  });

  it("⑨ le motif voyage : la marque montre grund, auteur et l'écart démenti", () => {
    expect(MARKE).toMatch(/r\.grund/);
    expect(MARKE).toMatch(/r\.akteur/);
    expect(MARKE).toMatch(/r\.vorher/);
    expect(MARKE).toMatch(/r\.nachher/);
  });

  it("⑩ I6 — aucun mot inventé : la marque reprend une phrase déjà traduite six fois", () => {
    expect(MARKE).toMatch(/tt\("Korrektur einer früheren Eintragung"\)/);
    const n = I18N.split('"Korrektur einer früheren Eintragung":').length - 1;
    expect(n, "la phrase reprise n'a pas ses 5 traductions").toBe(5);
  });

  it("⑪ la donnée métier n'est PAS touchée — la marque ne fait que dire", () => {
    expect(MARKE, "le composant écrit quelque part").not.toMatch(/sSet\(|updateWeek\(|setData\(/);
    expect(MARKE).not.toMatch(/logEreignis\(/);
  });
});
