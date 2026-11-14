// ============================================================
//  03.09.2026 (17 h) — LES MOTS QUI AVAIENT DEUX MAISONS, OU AUCUNE.
//
//  Trois défauts déposés en « offen » à 15 h par les axes R22 et R19, plus
//  deux dettes nommées le même jour dans les commentaires du dépôt :
//
//   ④ R22 · A10 — effacer un taux horaire ORPHELIN (écran des salaires des
//      Stammdaten) n'écrivait AUCUNE ligne au Verlauf (garde n°158). Mesuré
//      ici de bout en bout : le geste trace, et il trace QUI et QUOI.
//   ⑤ R19 · K-1677 — le mot du régime carburant avait DEUX maisons : la copie
//      jumelle de `koordination/components/GfCockpit.jsx` (l.62-88) doublait
//      le domicile unique `statistik/logic.js`. La copie part.
//   ⑥ K-1676 — l'onglet Konditionen (`lohn/components/LohnBereich.jsx`
//      l.1154/1157) émettait encore « grundlohn geaendert » et « fester
//      stundensatz geaendert » AVEC DES ESPACES, alors que l'écran jumeau des
//      Stammdaten écrit le même acte en souligné : un acte, deux clés.
//   ⑦ K-1676 — `src/lib/verlauf.js` l.151-160 pose une entrée SANS passer par
//      `logEreignis` (verrou `sSeriell`, un appel récursif se bloquerait) :
//      `verlauf_archiv_grenze_ueberschritten` échappait au balayage, n'avait
//      AUCUN libellé, et l'écran Verlauf le rendait par le repli brut hors
//      tt() — pour les six langues.
//
//  Les portes sont RÉELLES : le vrai `logEreignis`, le vrai `verlaufListe`,
//  le vrai magasin (`lib/storage.js` en MEM/DEMO), le vrai balayage du dépôt,
//  et les composants RENDUS par `react-dom/server`. Aucun mock.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { setDemo, MEM } from "../lib/storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur } from "../lib/verlauf.js";
import { AKTION_LABEL, AKTION_HISTORISCH, aktionLabel, aktionRepli }
  from "../modules/verlauf/aktionen.js";
import { aktionenBalayen } from "../modules/verlauf/__tests__/aktionen-balayage.js";
import { verwaisteLohnsaetze } from "../lib/stammdaten.js";
import { kraftstoffModusInfo, KRAFTSTOFF_MODUS_WORT } from "../modules/statistik/logic.js";
import { kraftstoffModusInfo as ausGfCockpit, KraftstoffModusPastille as GfPastille }
  from "../modules/koordination/components/GfCockpit.jsx";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
/** Le CODE seul : les commentaires citent les mots (la dette i18n de K-1677 est
 *  nommée dans deux en-têtes), et une citation n'est pas un second domicile. */
const nurCode = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
  .split("\n").map((l) => l.replace(/(^|[^:"'`\\])\/\/[\s\S]*$/, "$1")).join("\n");
const APP = lies("../legacy/App.jsx");
const KOND = lies("../modules/lohn/components/LohnBereich.jsx");
const GF = lies("../modules/koordination/components/GfCockpit.jsx");
const BALAYAGE = aktionenBalayen(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
// Une fausse traduction : elle prouve que la chaîne EST passée par tt().
const ttFalsch = (s) => (s ? `[xx]${s}` : s);

// ============================================================
//  ④ R22 · A10 — LE TAUX ORPHELIN QUI PARTAIT SANS UN MOT AU JOURNAL.
// ============================================================
describe("④ R22 · A10 — effacer un taux horaire orphelin laisse SA ligne (n°158)", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur(null); });

  it("MESURE — le magasin traîne bien un taux sans porteur, et la règle le nomme", () => {
    // Le cas de production du 16.08 : une entrée de `loehne` sous un id que
    // plus aucun Mitarbeiter ne porte. La table du dessous se dessine en
    // parcourant `sd.mitarbeiter` — donc rien ne le MONTRAIT.
    const sd = {
      mitarbeiter: [{ id: "ma-1", name: "Anna Weber" }],
      loehne: { "ma-1": { std: 21 }, "ma-weg": { std: 18, Vorarbeiter: 24, zusaetze: { LO: 2 } } },
    };
    expect(verwaisteLohnsaetze(sd)).toEqual(["ma-weg"]);
  });

  it("PREUVE VERTE — le geste écrit au Verlauf : QUI, QUOI, avant → après", async () => {
    // La chaîne réelle : `setVerlaufAkteur` (posé par App à l'ouverture de
    // session) → le VRAI `logEreignis` avec la charge exacte du handler
    // `waiseEntfernen` → `verlaufListe("lohn")`, ce que consomme l'écran.
    setVerlaufAkteur({ name: "Proprietaire", rolle: "master" });
    await logEreignis({
      domaene: "lohn", aktion: "verwaister_stundenlohn_entfernt", ref: { id: "ma-weg" },
      vorher: "18,00 €/h", nachher: null,
      details: { id: "ma-weg", std: 18, feste: 1, zusaetze: 1 },
    });
    const liste = await verlaufListe("lohn");
    const e = liste.find((x) => x.aktion === "verwaister_stundenlohn_entfernt");
    expect(e, "la ligne existe, dans SON domaine").toBeTruthy();
    expect(e.akteur).toBe("Proprietaire");            // QUI
    expect(e.rolle).toBe("master");
    expect(e.ref).toEqual({ id: "ma-weg" });     // SUR QUOI (leçon n°129)
    expect(e.vorher).toBe("18,00 €/h");          // le taux qui s'en va
    expect(e.nachher).toBeNull();
    expect(e.details.std).toBe(18);
    // …et elle n'atterrit PAS dans un autre domaine.
    expect((await verlaufListe("stamm")).some((x) => x.aktion === "verwaister_stundenlohn_entfernt"))
      .toBe(false);
  });

  it("PREUVE VERTE — le code est lisible à l'écran, dans les six langues", () => {
    expect(AKTION_LABEL.verwaister_stundenlohn_entfernt).toBe("Verwaister Stundenlohn entfernt");
    expect(aktionLabel("verwaister_stundenlohn_entfernt", ttFalsch))
      .toBe("[xx]Verwaister Stundenlohn entfernt");
    // L'ancienne orthographe à espace reste lisible : le journal en porte.
    expect(AKTION_HISTORISCH).toContain("verwaister stundenlohn entfernt");
    expect(aktionLabel("verwaister stundenlohn entfernt", ttFalsch))
      .toBe("[xx]Verwaister Stundenlohn entfernt");
  });

  it("SOURCE — la trace part de CE geste-là, et l'argent passe par la boîte à MOT", () => {
    const H = APP.slice(APP.indexOf("const waiseEntfernen=async(id)=>{"),
      APP.indexOf("return(<>", APP.indexOf("const waiseEntfernen=async(id)=>{")));
    expect(H.length, "le handler a bien été trouvé").toBeGreaterThan(200);
    // Ce qui part est de l'ARGENT : mot à saisir, comme le retrait d'un
    // Mitarbeiter (n°168).
    expect(H).toContain('wort:tt("LÖSCHEN")');
    // La trace est DANS le handler, et elle porte l'avant et l'après.
    expect(H).toContain('aktion:"verwaister_stundenlohn_entfernt"');
    expect(H).toContain("vorher:satz,nachher:null");
    expect(H).toContain("ref:{id}");
    // Elle part APRÈS le retrait effectif, jamais avant.
    expect(H.indexOf("setStammdaten({...sd,loehne:Lo});"))
      .toBeLessThan(H.indexOf("logEreignis({domaene:\"lohn\""));
  });
});

// ============================================================
//  ⑤ R19 · K-1677 — LE MOT DU RÉGIME CARBURANT N'A PLUS QU'UNE MAISON.
// ============================================================
describe("⑤ R19 · K-1677 — un seul domicile pour le mot du régime carburant", () => {
  const NUR_TAG = { "2026-W28": { modus: "tag" }, "2026-W29": { modus: "tag" } };
  const NUR_WOCHE = { "2026-W30": { modus: "woche" } };
  const GEMISCHT = { ...NUR_TAG, ...NUR_WOCHE };
  const markup = (C, props) => renderToStaticMarkup(createElement(C, props));

  it("MESURE — la copie jumelle de GfCockpit.jsx a DISPARU du fichier", () => {
    // C'était l'exemplaire de trop : deux endroits à corriger le jour où une
    // TROISIÈME règle de datation apparaîtra.
    expect(GF).not.toMatch(/function kraftstoffModusInfo/);
    expect(nurCode(GF)).not.toContain('"Kraftstoff: je Woche, gemittelt"');
    expect(nurCode(GF)).not.toContain('"Kraftstoff: je Tag"');
    // Et il importe le domicile unique — `logic.js`, pas l'écran Statistik
    // (qui traînerait PDF, Excel et DATEV).
    expect(GF).toMatch(/import \{ kraftstoffModusInfo, KRAFTSTOFF_MODUS_WORT \} from "\.\.\/\.\.\/statistik\/logic\.js"/);
    expect(GF).not.toMatch(/from "\.\.\/\.\.\/statistik\/components\//);
    expect(GF).toContain("export { kraftstoffModusInfo };");
    expect(GF).toContain("tt(KRAFTSTOFF_MODUS_WORT[m])");
  });

  it("PREUVE VERTE — la porte du cockpit du patron EST le domicile unique", () => {
    // Plus une comparaison de jumeaux : la même fonction, littéralement.
    expect(ausGfCockpit).toBe(kraftstoffModusInfo);
    for (const M of [NUR_TAG, NUR_WOCHE, GEMISCHT, {}, null])
      expect(ausGfCockpit(M)).toEqual(kraftstoffModusInfo(M));
    expect(kraftstoffModusInfo(GEMISCHT)).toEqual({ modus: "gemischt", tag: 2, woche: 1, wochen: 3 });
  });

  it("PREUVE VERTE — la pastille RENDUE dit le mot de la table commune", () => {
    const tag = markup(GfPastille, { fuelModus: NUR_TAG });
    expect(tag).toContain(KRAFTSTOFF_MODUS_WORT.tag);
    expect(tag).not.toContain(KRAFTSTOFF_MODUS_WORT.woche);
    const woche = markup(GfPastille, { fuelModus: NUR_WOCHE });
    expect(woche).toContain(KRAFTSTOFF_MODUS_WORT.woche);
    // Deux régimes mêlés : DEUX pastilles, chacune chiffrée — et toutes deux
    // PEINTES (`.kf-chip` nu ne peint rien : `gruen` / `grau`).
    const gem = markup(GfPastille, { fuelModus: GEMISCHT });
    expect(gem).toContain("kf-chip gruen");
    expect(gem).toContain("kf-chip grau");
    expect(gem).toContain("(2)");
    expect(gem).toContain("(1)");
    // Aucune semaine ne verse : on ne qualifie pas un total absent.
    expect(markup(GfPastille, { fuelModus: {} })).toBe("");
    expect(markup(GfPastille, { fuelModus: NUR_TAG, wochen: [] })).toBe("");
  });

  it("NON-RÉGRESSION — les deux mots ne sont plus écrits qu'UNE fois dans tout src/", () => {
    // Le domicile unique se mesure : un littéral de plus, et ce compte monte.
    const fichiers = ["../modules/statistik/logic.js", "../modules/statistik/components/StatistikBereich.jsx",
      "../modules/statistik/components/WirtschaftCockpit.jsx", "../modules/koordination/components/GfCockpit.jsx"];
    const compte = fichiers.reduce((s, f) =>
      s + (nurCode(lies(f)).match(/"Kraftstoff: je (?:Tag|Woche, gemittelt)"/g) || []).length, 0);
    expect(compte, "les deux mots, une seule fois — dans logic.js").toBe(2);
    expect(lies("../modules/statistik/logic.js")).toContain('tag: "Kraftstoff: je Tag"');
  });
});

// ============================================================
//  ⑥ + ⑦ K-1676 — UN ACTE, UNE CLÉ ; ET LE JOURNAL QUI S'ÉCRIT LUI-MÊME
//     A ENFIN UN NOM.
// ============================================================
describe("⑥ K-1676 — l'onglet Konditionen écrit la MÊME clé que son écran jumeau", () => {
  it("MESURE puis PREUVE VERTE — les deux codes sont passés au souligné", () => {
    // W3f (27.10.2026, « un seul éditeur ») : Konditionen n'écrit plus les
    // taux ; l'éditeur unique (App.jsx, LohnSaetze) porte les deux clés.
    expect(KOND).not.toContain("setLohnSatz");
    expect(KOND).not.toContain('"grundlohn geaendert"');
    expect(KOND).not.toContain('"fester stundensatz geaendert"');
    // …et c'est bien la MÊME clé que l'écran jumeau des Stammdaten (App.jsx).
    expect(APP).toContain('"grundlohn_geaendert"');
    expect(APP).toContain('"fester_stundensatz_geaendert"');
  });

  it("PREUVE VERTE — le dépôt n'émet plus AUCUNE des deux formes à espace", () => {
    expect(BALAYAGE.codes).toContain("grundlohn_geaendert");
    expect(BALAYAGE.codes).toContain("fester_stundensatz_geaendert");
    expect(BALAYAGE.codes).not.toContain("grundlohn geaendert");
    expect(BALAYAGE.codes).not.toContain("fester stundensatz geaendert");
  });

  it("NON-RÉGRESSION — les formes à espace restent LISIBLES, et sont déclarées mortes", () => {
    // Le journal de production en porte : elles doivent se lire toujours.
    for (const alt of ["grundlohn geaendert", "fester stundensatz geaendert"]) {
      expect(AKTION_HISTORISCH, `« ${alt} » déclaré historique`).toContain(alt);
      expect(aktionLabel(alt, ttFalsch).startsWith("[xx]"), `« ${alt} » passe par tt()`).toBe(true);
      expect(AKTION_LABEL[alt]).not.toBe(aktionRepli(alt));
    }
    expect(aktionLabel("grundlohn geaendert", (s) => s)).toBe("Grundlohn geändert");
    expect(aktionLabel("fester_stundensatz_geaendert", (s) => s)).toBe("Fester Stundensatz geändert");
  });
});

describe("⑦ K-1676 — l'entrée du seuil d'archive a un libellé, et le balayage la voit", () => {
  it("MESURE — elle est bien écrite HORS `logEreignis` (verrou `sSeriell`)", () => {
    const V = lies("../lib/verlauf.js");
    expect(V).toContain('aktion: "verlauf_archiv_grenze_ueberschritten"');
    // Elle est posée dans la MÊME passe que l'archive, jamais par un appel
    // récursif : c'est la raison pour laquelle elle échappait au balayage.
    //
    // 08.10.2026 · clause 480 — LA LIGNE A CHANGÉ, LA RAISON N'A PAS BOUGÉ.
    // L'archive ne s'écrit plus d'un bloc dans `EVENTLOG_ARCHIV_KEY` (1,46 Mo
    // réécrits à chaque acte, mesuré en production le 08.10) : le débordement
    // part dans la tranche de son propre jour, et la marque rejoint la
    // DERNIÈRE tranche touchée, qui est lue et écrite de toute façon. Ce que
    // ce banc garde est inchangé : la marque est posée dans la MÊME passe, par
    // un `sSet` direct sur la clef de la tranche, et jamais par un appel
    // récursif à `logEreignis`, qui se bloquerait sur le verrou `sSeriell`.
    // perf-0311 (03.11) : la tranche ne se réécrit que si elle CHANGE (filtre des ids déjà archivés) — la marque reste dans la MÊME passe, par sSet direct
    expect(V).toContain("const dazu = k === letzte ? [...nurNeu.get(k), ...marke] : nurNeu.get(k);");   // F3 bis (M4 T41, 14.11.2026) — LA LIGNE A CHANGÉ UNE SECONDE FOIS, LA RAISON N'A PAS BOUGÉ. Le compteur de l'archive dérivait : la file rejouée réarchivait des entrées déjà archivées et `standVorher + N` comptait plusieurs fois le même débordement (mesuré : version de tranche 8 pour un seul acte). La passe ne pose donc plus que les entrées VRAIMENT neuves (`nurNeu`, filtrées sur les ids déjà archivés), et le compteur suit ce chiffre. Ce que ce banc garde est inchangé, et l'assertion suivante le dit : la marque est posée dans la MÊME passe, par un `sSet` direct sur la clef de la tranche, jamais par un appel récursif à `logEreignis`, qui se bloquerait sur le verrou `sSeriell`.
    expect(V).toContain("await sSet(k, [...gelesen.get(k), ...dazu]);");
  });

  it("PREUVE VERTE — le libellé existe, il est de l'allemand, et il passe par tt()", () => {
    expect(AKTION_LABEL.verlauf_archiv_grenze_ueberschritten)
      .toBe("Archivgrenze des Verlaufs überschritten");
    // Le défaut mesuré : ce que l'écran rendait AVANT.
    expect(aktionRepli("verlauf_archiv_grenze_ueberschritten"))
      .toBe("verlauf archiv grenze ueberschritten");
    // Ce qu'il rend MAINTENANT.
    expect(aktionLabel("verlauf_archiv_grenze_ueberschritten", ttFalsch))
      .toBe("[xx]Archivgrenze des Verlaufs überschritten");
    // …et le libellé n'est pas le code déguisé (clause ⑤ de K-1676).
    expect(AKTION_LABEL.verlauf_archiv_grenze_ueberschritten)
      .not.toBe(aktionRepli("verlauf_archiv_grenze_ueberschritten"));
  });

  it("PREUVE VERTE — le balayage lit désormais la QUATRIÈME porte du journal", () => {
    expect(BALAYAGE.codes, "le code est vivant, donc vu").toContain("verlauf_archiv_grenze_ueberschritten");
    expect(BALAYAGE.quelle.get("verlauf_archiv_grenze_ueberschritten")).toContain("lib/verlauf.js");
    // Il n'est donc PAS déclaré mort — ce qui aurait été un mensonge.
    expect(AKTION_HISTORISCH).not.toContain("verlauf_archiv_grenze_ueberschritten");
  });

  it("NON-RÉGRESSION — codes morts === AKTION_HISTORISCH, dans les deux sens", () => {
    // La clause ⑨ de K-1676, rejouée ici : un code qui meurt sans être
    // déclaré rougit, et un « historique » ressuscité aussi.
    const tot = Object.keys(AKTION_LABEL).filter((c) => !BALAYAGE.codes.includes(c)).sort();
    expect([...AKTION_HISTORISCH].sort()).toEqual(tot);
  });
});
