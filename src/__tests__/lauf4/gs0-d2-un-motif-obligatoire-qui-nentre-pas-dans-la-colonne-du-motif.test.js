// ============================================================
//  LAUF 4 · GS-0 · D2 ① — QUATRE GESTES D'ARGENT QUI EXIGENT UN MOTIF ET NE
//  L'ÉCRIVENT PAS DANS LA COLONNE DU MOTIF.
//
//  LES QUATRE CELLULES, UN SEUL DÉFAUT (AUDIT, BEWEIS-BANC-2026-11-26.jsonl) :
//    :427  azkKorrekturRepository.korrigieren    « le motif « … Übernahme
//                                                  Altkonto … » n'est pas au journal »
//    :716  azkKorrekturRepository.zuruecknehmen  « le motif « … Doppelt erfasst »
//                                                  n'est pas au journal »
//    :453  sonderfallRepository.setzen           « le motif « … Kurzeinsatz
//                                                  vereinbart … » n'est pas au journal »
//    :740  sonderfallRepository.aufheben         « le motif « … Sonderfall
//                                                  irrtümlich gesetzt » n'est pas au journal »
//  Chaque fois, la mesure du contrôle montre l'entrée BIEN écrite, au bon
//  domaine, au bon nom — et `grund: null`.
//
//  CE QUE LES QUATRE PORTES PROMETTENT. Elles REFUSENT d'agir sans motif, et
//  leurs docstrings le disent en propres mots : « Le grund est OBLIGATOIRE »
//  (azk.js:79), « grund OBLIGATOIRE dans les DEUX sens » (azk.js:24), « c'est
//  un geste d'ARGENT, donc il est MOTIVÉ » (sonderfall.js:7), et pour
//  `aufheben` la revue du train 2 (22.10, G1) avait déjà corrigé l'inverse :
//  « la docstring promettait le motif, la porte ne l'exigeait pas ».
//
//  CE QU'ELLES FONT DU MOTIF. Elles le rangent dans `details.grund` et dans
//  `nachher` — et laissent VIDE la colonne `grund` de l'entrée. Or cette
//  colonne existe, elle est à `logEreignis` (`verlauf.js:311` en paramètre,
//  `...(grund ? { grund } : {})` dans l'entrée), et la maison la remplit :
//  mesuré au 25.10, **178 des 430 appels** de `logEreignis` la nomment au
//  premier niveau.
//
//  ET L'ÉCRAN LUI DONNE UNE PLACE, QUI RESTE BLANCHE. Le Verlauf rend une
//  ligne dédiée `💬 {e.grund}` (`VerlaufView.jsx:574`) et l'export CSV a une
//  colonne « Grund » (`csv.js:38`, remplie par `e.grund` à
//  `VerlaufView.jsx:396`). Pour ces quatre gestes — les seuls où le motif
//  était OBLIGATOIRE — la ligne ne s'affiche pas et la colonne sort vide.
//
//  CE QUE CE BANC NE DIT PAS, ET QUE J'AI MESURÉ AVANT D'ÉCRIRE : le motif
//  n'est pas PERDU. `verlaufSuchen` (`konsequenzen.js:187`) cherche le texte
//  dans `e.nachher`, `e.vorher` et `JSON.stringify(e.details)` : on retrouve
//  l'écriture en tapant son motif, et la clause ④ le joue. Le défaut n'est
//  donc pas une trace absente — c'est le motif rangé AILLEURS que dans la
//  colonne du motif, là où la maison, l'écran et l'export le cherchent.
//
//  LE CORRECTIF : quatre champs ajoutés, un par appel à `logEreignis`. Rien
//  d'autre ne bouge — ni `nachher`, ni `details`, ni une seule garde. Aucune
//  clause n'est éteinte : au contraire, la colonne que la maison s'est donnée
//  est enfin remplie par les gestes qui l'exigent le plus.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { verlaufSuchen } = await import("../../lib/konsequenzen.js");
const { azkKorrekturRepository, AZK_GRUND_FEHLT } = await import("../../modules/lohn/azk.js");
const { sonderfallRepository, SONDERFALL_GRUND_FEHLT } = await import("../../modules/lohn/sonderfall.js");

const AZK = "src/modules/lohn/azk.js";
const SONDERFALL = "src/modules/lohn/sonderfall.js";
const VERLAUF = "src/lib/verlauf.js";
const VIEW = "src/modules/verlauf/components/VerlaufView.jsx";
const CSV = "src/modules/verlauf/csv.js";

/** `spure` poste par `ohneWarten` : on laisse le battement finir. */
const ruhe = () => new Promise((r) => setTimeout(r, 0));
const journal = async () => { await ruhe(); return verlaufListe("lohn"); };
const eintrag = async (aktion) => (await journal()).find((e) => e.aktion === aktion);

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "VT2609 Lohnbüro · Sabine Krug", drole: "lohn" });
});

describe("LAUF 4 · GS-0 · D2 ① un motif obligatoire qui n'entre pas dans la colonne du motif", () => {
  it("① azkKorrekturRepository.korrigieren — le motif est exigé, et il entre au journal", async () => {
    // d'abord la promesse de la porte : sans motif, elle n'agit pas
    await expect(azkKorrekturRepository.korrigieren({
      maId: "m01", name: "Jonas Weber", monat: "2026-11", bereich: "baustelle",
      stunden: 12.5, grund: "  ", akteur: "Sabine Krug",
    })).rejects.toThrow(AZK_GRUND_FEHLT);

    const MOTIF = "Übernahme Altkonto aus Papierliste";
    const e = await azkKorrekturRepository.korrigieren({
      maId: "m01", name: "Jonas Weber", monat: "2026-11", bereich: "baustelle",
      stunden: 12.5, grund: MOTIF, akteur: "Sabine Krug",
    });
    expect(e.grund).toBe(MOTIF);
    const j = await eintrag("azk_korrektur_gesetzt");
    expect(j).toBeTruthy();
    expect(j.grund).toBe(MOTIF);                      // LA COLONNE DU MOTIF
    // et ce qui ne bouge pas : la valeur neuve reste la valeur neuve
    expect(j.nachher).toBe(`+12,5 h — ${MOTIF}`);
    expect(j.details.grund).toBe(MOTIF);
  });

  it("② azkKorrekturRepository.zuruecknehmen — reprendre est motivé aussi", async () => {
    const e = await azkKorrekturRepository.korrigieren({
      maId: "m01", name: "Jonas Weber", monat: "2026-11", bereich: "baustelle",
      stunden: 12.5, grund: "Übernahme Altkonto aus Papierliste", akteur: "Sabine Krug",
    });
    await expect(azkKorrekturRepository.zuruecknehmen({ id: e.id, grund: "", akteur: "Sabine Krug" }))
      .rejects.toThrow(AZK_GRUND_FEHLT);

    const MOTIF = "Doppelt erfasst";
    await azkKorrekturRepository.zuruecknehmen({ id: e.id, grund: MOTIF, akteur: "Sabine Krug" });
    const j = await eintrag("azk_korrektur_zurueckgenommen");
    expect(j).toBeTruthy();
    expect(j.grund).toBe(MOTIF);
    expect(j.nachher).toBe(MOTIF);
    expect(j.vorher).toBe("+12,5 h — Übernahme Altkonto aus Papierliste");
  });

  it("③ sonderfallRepository.setzen et aufheben — poser et lever, deux motifs, deux colonnes", async () => {
    await expect(sonderfallRepository.setzen({
      name: "Jonas Weber", maId: "m01", datum: "2026-11-26", grund: "", akteur: "Sabine Krug",
    })).rejects.toThrow(SONDERFALL_GRUND_FEHLT);

    const POSE = "Kurzeinsatz vereinbart — Tag ohne 8-Stunden-Aufstockung";
    await sonderfallRepository.setzen({
      name: "Jonas Weber", maId: "m01", datum: "2026-11-26", grund: POSE, akteur: "Sabine Krug",
    });
    const jp = await eintrag("lohn_sonderfall_gesetzt");
    expect(jp.grund).toBe(POSE);
    expect(jp.nachher).toBe(POSE);

    await expect(sonderfallRepository.aufheben({
      name: "Jonas Weber", datum: "2026-11-26", grund: "", akteur: "Sabine Krug",
    })).rejects.toThrow(SONDERFALL_GRUND_FEHLT);

    const LEVE = "Sonderfall irrtümlich gesetzt";
    await sonderfallRepository.aufheben({
      name: "Jonas Weber", datum: "2026-11-26", grund: LEVE, akteur: "Sabine Krug",
    });
    const jl = await eintrag("lohn_sonderfall_aufgehoben");
    expect(jl.grund).toBe(LEVE);                      // le motif DU GESTE
    expect(jl.vorher).toBe(POSE);                     // celui qu'on lève reste lisible
    expect(jl.nachher).toBe(LEVE);
  });

  it("④ LA COLONNE EXISTE, L'ÉCRAN LUI DONNE UNE PLACE — et le motif n'était pas perdu", async () => {
    // la colonne, à sa ligne : paramètre nommé, puis champ de l'entrée
    const v = readFileSync(VERLAUF, "utf8");
    expect(v).toContain("vorher = null, nachher = null, grund = null, dateien = null, demo = false }");
    expect(v).toContain("...(grund ? { grund } : {}),");
    // la place que l'écran lui garde, et la colonne de l'export
    expect(readFileSync(VIEW, "utf8")).toContain('{personText(e.grund) && <div className="vlf-grund">💬 {personText(e.grund)}</div>}');   // mod-verlauf 11.11 : la même ligne dédiée au motif, qui ne tombe plus sur un motif non textuel (n°128) — aussi strict
    expect(readFileSync(VIEW, "utf8")).toContain("personText(e.vorher), personText(e.nachher), personText(e.grund),");   // mod-verlauf 11.11 : la colonne « Grund » reste remplie par le motif — lisible même s'il n'est pas un texte
    expect(readFileSync(CSV, "utf8")).toContain('"Vorher", "Nachher", "Grund", "Bezug", "Richtigstellung"];');
    // les quatre portes nomment la colonne, chacune avec SON motif
    const a = readFileSync(AZK, "utf8");
    expect(a).toContain("        grund: eintrag.grund,\n        details: { monat: m, bereich: eintrag.bereich");
    expect(a).toContain("        grund: marke.grund,\n        details: { monat: alt.monat");
    const so = readFileSync(SONDERFALL, "utf8");
    expect(so).toContain("        grund: eintrag.grund,\n        details: { tag, grund: eintrag.grund");
    expect(so).toContain("        grund: clean(grund) || null,\n        details: { tag } });");
    // ET CE QUE CE BANC NE DIT PAS : le motif n'était pas introuvable — il
    // était ailleurs. `verlaufSuchen` le lit dans `nachher` et dans `details`.
    const MOTIF = "Kurzeinsatz vereinbart — Tag ohne 8-Stunden-Aufstockung";
    await sonderfallRepository.setzen({
      name: "Jonas Weber", maId: "m01", datum: "2026-11-26", grund: MOTIF, akteur: "Sabine Krug",
    });
    const alle = await journal();
    expect(verlaufSuchen(alle, { text: "Kurzeinsatz vereinbart" }).length).toBe(1);
    const sans = alle.map((e) => ({ ...e, grund: undefined }));   // le monde d'avant le correctif
    expect(verlaufSuchen(sans, { text: "Kurzeinsatz vereinbart" }).length).toBe(1);
  });
});
