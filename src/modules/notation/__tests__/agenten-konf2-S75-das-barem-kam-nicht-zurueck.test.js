// ============================================================
//  S75 — KONF2 · « LE BARÈME QUI N'EST PAS REVENU, ET LA LIGNE QUE
//  PERSONNE NE SAVAIT DÉSIGNER ».
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S75.confirm.json —
//   verdikt ROUGE du 06.09 : quatre lignes repariert, deux VRAIES, deux
//   vraies POUR MOITIÉ.)
//
//  ------------------------------------------------------------
//  ① L3 · « LE × DE STAMMDATEN » — FAUX ROUGE, ET IL SE DIT.
//
//  Rendu : « bouton de suppression introuvable sur la ligne du témoin
//  (button.edp-del vide), DEUX tentatives indépendantes ». Le bouton est là,
//  sans condition, sur chaque ligne de la table MITARBEITER :
//      <td><button className="edp-del" onClick={()=>del(i)}>{tt("×")}</button></td>
//  Ce qui manquait n'était pas le bouton, c'était LA LIGNE. Les deux
//  tentatives la cherchaient par
//      rows.find(tr => (tr.innerText || "").includes(nom))
//  et le nom d'un Mitarbeiter vit dans un `<input value={m.name}>` : la
//  valeur d'un champ de saisie n'appartient NI à `innerText` NI à
//  `textContent`. Cette recherche ne pouvait JAMAIS tomber sur cette table.
//
//  CE PIÈGE ÉTAIT DÉJÀ ÉCRIT DANS LA MAISON. S21, le 05.09, l'a mesuré,
//  nommé et rangé dans un instrument
//  (`scripts/v10/schirm/proben/_s21-stammdaten-lesen.mjs`, champ
//  `ligneParInput`, garde `darfEntfernen`). Personne ne l'a relu, et il a
//  mordu une seconde fois vingt-quatre heures plus tard. Le détail qui a
//  masqué le défaut : la garde de présence, elle, VOYAIT le témoin —
//  parce que la table STUNDENLÖHNE du MÊME écran écrit le nom en TEXTE
//  (`<td className="b">{m.name}`). L'écran disait « il est là » pendant que
//  la recherche de ligne disait « introuvable ».
//
//  RÉPARÉ : la porte partagée `supprimerMitarbeiterTemoin` (recherche par la
//  valeur du champ + garde P-KETTE de l'incident S21), et un attribut
//  `data-ma` sur la ligne — un seul attribut, aucun style, aucune clef i18n,
//  le même geste que `.ma-ohne-note` posé pour S75 la veille.
//
//  ------------------------------------------------------------
//  ② LE CONSTAT « PRIORITAIRE » — LE BARÈME RESTÉ À 98, ET POURQUOI.
//
//  Mesure (SCHIRM-KONF2-VOIE5.json, `menageBaremeStandard`) :
//      s75menage_seuil_gut_lu_avant  = "98"
//      s75menage_reset_boite_texte   = « … Zum Bestätigen dieses Wort
//                                        eingeben: ZURÜCKSETZEN … »
//      s75menage_seuil_gut_lu_apres  = "98"
//
//  LE CHIFFRE QUI TRANCHE EST LE TROISIÈME, ET CE N'EST PAS « 98 » : c'est
//  qu'il ait pu être LU. Le seuil se lit dans l'`<input>` du panneau ouvert.
//  Or `setOffen(false)` est la ligne qui SUIT `await onReset()`. Un panneau
//  encore ouvert une seconde après est la preuve que cette ligne n'a jamais
//  été atteinte : la promesse a rompu DANS `onReset`, et rien ne l'a
//  rattrapée — ce bouton était le seul geste destructif du panneau sans
//  try/catch, quand son voisin « Speichern », le moins grave des deux, en
//  porte un depuis toujours.
//
//  L'OPÉRATEUR NE VOYAIT RIEN : pas de toast, pas de rouge, pas de panneau
//  qui se ferme. Et ce n'est pas un témoin P-KETTE — ce barème décide de la
//  Stufe LUE des 66 Mitarbeiter réels.
//
//  DEUX DÉFAUTS D'INSTRUMENT VENAIENT PAR-DESSUS, et ils sont réparés ici :
//  le `.ok` de la boîte était mesuré puis jeté (on ne pouvait pas dire si le
//  bouton de confirmation avait été atteint), et la relecture interrogeait
//  le FORMULAIRE, dont l'état local n'est resynchronisé qu'à l'ouverture —
//  jamais le magasin. La sonde ferme et ROUVRE désormais avant de relire.
//
//  ------------------------------------------------------------
//  ③ L2 · « NOTATION (STUFE) » — LA MESURE CONFIRMAIT, ELLE N'INFIRMAIT PAS.
//
//  Lu : « kf-item orange » avant ET après. Rendu « non confirmé » parce
//  qu'aucune bascule n'a été vue (le seuil était déjà à 98 : durcir 98 → 98
//  est un no-op). Mais ORANGE À 97 AVEC UN SEUIL À 98 EST LA BONNE RÉPONSE
//  D'UNE LECTURE VIVANTE : au seuil standard 80, la même note rendrait
//  `gruen`. La couleur lue PROUVE donc que le seuil est relu à chaque
//  rendu ; ce qui manquait au lauf, c'était un point de départ standard,
//  pas le mécanisme.
//
//  ------------------------------------------------------------
//  CE BANC NE RÉPARE RIEN DANS `logic.js` NI DANS `repository.js` : la porte
//  du retour au standard était juste, et il le démontre. Ce qui est réparé
//  est l'ÉCRAN (le chemin d'échec) et l'INSTRUMENT (la ligne, la relecture).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notationRepository } from "../repository.js";
import {
  notationFuerMa, noteStufe100, NOTE_FARBE,
  notationRegelnMitStandard, NOTATION_REGELN_STANDARD,
} from "../logic.js";
import { darfEntfernen } from "../../../../scripts/v10/schirm/proben/_s21-stammdaten-lesen.mjs";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const ECRAN = lis("../components/StellungnahmeBereich.jsx");
const APP = quelle();
const SONDE_PORTE = lis("../../../../scripts/v10/schirm/proben/_s75-77-89-voie5-terrain-gemeinsam.mjs");
const SONDE_TERRAIN = lis("../../../../scripts/v10/schirm/proben/s75-voie5-terrain.schirm.mjs");
const SONDE_MENAGE = lis("../../../../scripts/v10/schirm/proben/s73-75-77-konf2-voie5.schirm.mjs");

// Les sondes CITENT le sélecteur fautif dans leur en-tête — c'est le « se
// dit » de la règle du faux rouge, et il doit y rester mot pour mot. Le
// garde juge donc le CODE, pas ce que le code explique.
const codeSeul = (src) => src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

// Le seuil trouvé en entrant dans le lauf du 06.09, et la note du témoin.
const SEUIL_TROUVE = 98;
const GESAMT_TEMOIN = 97;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Jörg Petrak", rolle: "teamleiter" });
});

// ------------------------------------------------------------------
//  ① LA PORTE DU RETOUR AU STANDARD — elle n'a jamais été en cause.
// ------------------------------------------------------------------
describe("S75/KONF2 ① — « remettre au standard » : la porte rend 80, et elle le RENDAIT déjà", () => {
  it("le barème durci à 98 revient à 80, et l'entreprise n'a plus de barème propre", async () => {
    await notationRepository.regelnSpeichern({
      ...NOTATION_REGELN_STANDARD, stufen: { gut: SEUIL_TROUVE, mittel: 60 },
    });
    const durci = await notationRepository.uebersicht();
    expect(notationRegelnMitStandard(durci.regeln).stufen.gut,
      "l'état trouvé en entrant dans le lauf du 06.09").toBe(SEUIL_TROUVE);
    expect(durci.regelnEigen, "le bouton ↺ Standard n'existe que si `eigen`").toBe(true);

    // LA PORTE REND LE BARÈME — c'est exactement ce que l'écran jetait.
    const rendu = await notationRepository.regelnZuruecksetzen("Zurueck zum Hausstandard");
    expect(rendu.stufen.gut, "la valeur avec laquelle le formulaire peut se resynchroniser").toBe(80);

    const apres = await notationRepository.uebersicht();
    expect(notationRegelnMitStandard(apres.regeln).stufen.gut).toBe(80);
    expect(apres.regelnEigen, "plus de barème propre : le bouton ↺ disparaît de lui-même").toBe(false);
  });

  it("et le retour laisse sa ligne au Verlauf, avec le chiffre d'avant", async () => {
    await notationRepository.regelnSpeichern({
      ...NOTATION_REGELN_STANDARD, stufen: { gut: SEUIL_TROUVE, mittel: 60 },
    });
    await notationRepository.regelnZuruecksetzen("Zurueck zum Hausstandard");
    const log = await verlaufListe("notation");
    const zurueck = log.find((e) => e.aktion === "bewertungsregeln_zurueckgesetzt");
    expect(zurueck, "un geste qui change ce que coûtera la prochaine faute se trace").toBeTruthy();
    expect(zurueck.vorher["stufe.gut"]).toBe(SEUIL_TROUVE);
    expect(zurueck.nachher["stufe.gut"]).toBe(80);
  });

  it("LE REMÈDE DISPONIBLE SANS RECOMPILER : « Speichern » avec gut = 80 rend le standard aux 66 réels", async () => {
    await notationRepository.regelnSpeichern({
      ...NOTATION_REGELN_STANDARD, stufen: { gut: SEUIL_TROUVE, mittel: 60 },
    });
    expect(noteStufe100(GESAMT_TEMOIN, (await notationRepository.uebersicht()).regeln)).toBe("mittel");
    // Le chemin « Speichern », lui, a TOUJOURS eu son try/catch : il est
    // praticable ce soir, sur le build servi, sans attendre un rebuild.
    await notationRepository.regelnSpeichern({
      ...NOTATION_REGELN_STANDARD, stufen: { gut: 80, mittel: 60 },
    });
    const { regeln } = await notationRepository.uebersicht();
    expect(notationRegelnMitStandard(regeln).stufen.gut).toBe(80);
    expect(noteStufe100(GESAMT_TEMOIN, regeln), "la Stufe des 66 réels retrouve le standard").toBe("gut");
  });
});

// ------------------------------------------------------------------
//  ② L'ÉCRAN — le geste qui échouait en silence.
// ------------------------------------------------------------------
describe("S75/KONF2 ② — le ↺ Standard a désormais un chemin d'échec, et il le DIT", () => {
  it("MESURE DU TORT : le panneau relu ouvert prouve que `setOffen(false)` n'a pas été atteint", () => {
    // La ligne de fermeture suit l'appel ; elle est donc inatteignable dès
    // que l'appel rompt. C'est tout le défaut, et il se lit dans la source.
    const code = codeSeul(ECRAN);
    const bloc = code.slice(code.indexOf("Bewertungsregeln auf Standard zurücksetzen?"));
    // 23.09.2026 (Gate Sweep ⑤) — l'appel porte désormais le motif de la boîte.
    const i = bloc.indexOf("await onReset(a.text.trim())");
    expect(i, "le geste existe").toBeGreaterThan(-1);
    expect(bloc.slice(i, bloc.indexOf(";", bloc.indexOf("setOffen(false)", i)) + 1), "et il se termine par la fermeture du panneau").toContain("setOffen(false)");
  });

  it("le geste est encadré : try / catch / toast d'échec, comme son voisin Speichern", () => {
    const code = codeSeul(ECRAN);
    const i = code.indexOf('okLabel: tt("Ja, auf Standard zurücksetzen")');
    expect(i, "le bloc du bouton ↺ Standard").toBeGreaterThan(-1);
    const bloc = code.slice(i, code.indexOf("}", code.indexOf("catch", i)) + 1);
    expect(bloc, "l'appel est encadré").toMatch(/try \{[\s\S]*const neu = await onReset\(a\.text\.trim\(\)\)/);
    expect(bloc, "et l'échec se dit — clef déjà traduite dans les six langues")
      .toMatch(/catch \(e\)[\s\S]*tt\("Nicht gespeichert"\)[\s\S]*"err"/);
  });

  it("et le formulaire se resynchronise sur ce que la porte a rendu, au lieu de garder l'ancien chiffre", () => {
    const code = codeSeul(ECRAN);
    expect(code, "le panneau reprend la réponse de la porte").toMatch(/const neu = await onReset\(a\.text\.trim\(\)\);\s*\n\s*if \(neu\) setR\(neu\);/);
    expect(code, "et l'emballage la rend au lieu de la jeter")
      .toMatch(/onReset=\{async \(grund\) => \{ const neu = await no\.regelnZuruecksetzen\(grund\); await ladeRegelVerlauf\(\); return neu; \}\}/);
  });

  it("le voisin « Speichern » gardait déjà le sien — c'est l'asymétrie qui était le défaut", () => {
    expect(codeSeul(ECRAN)).toMatch(/try \{ await onSave\(r\);[\s\S]*catch \(e\) \{ toast && toast\(tt\(e\.message\), "err"\); \}/);
  });
});

// ------------------------------------------------------------------
//  ③ L2 — la Stufe est une LECTURE : la couleur mesurée le prouvait.
// ------------------------------------------------------------------
describe("S75/KONF2 ③ — « kf-item orange » à 97 avec le seuil à 98 est la BONNE réponse", () => {
  it("la même note, deux barèmes, deux couleurs — sans le moindre événement nouveau", () => {
    const durci = { ...NOTATION_REGELN_STANDARD, stufen: { gut: SEUIL_TROUVE, mittel: 60 } };
    expect(noteStufe100(GESAMT_TEMOIN, NOTATION_REGELN_STANDARD), "seuil standard 80").toBe("gut");
    expect(NOTE_FARBE[noteStufe100(GESAMT_TEMOIN, NOTATION_REGELN_STANDARD)]).toBe("gruen");
    expect(noteStufe100(GESAMT_TEMOIN, durci), "seuil 98").toBe("mittel");
    expect(NOTE_FARBE[noteStufe100(GESAMT_TEMOIN, durci)],
      "EXACTEMENT la classe lue à l'écran le 06.09 — la lecture était vivante").toBe("orange");
  });

  it("l'écran calcule bien la couleur à CHAQUE rendu, depuis le barème vivant", () => {
    expect(ECRAN, "la classe de la ligne vient d'un calcul, pas d'un champ enregistré")
      .toMatch(/className=\{"kf-item " \+ \(NOTE_FARBE\[noteStufe100\(n\.gesamt, regeln\)\] \|\| "grau"\)\}/);
    expect(ECRAN, "et `regeln` suit le magasin")
      .toMatch(/const regeln = useMemo\(\(\) => notationRegelnMitStandard\(no\.regeln\), \[no\.regeln\]\);/);
  });

  it("« Notation (passé) » : le point posé garde son delta pendant que la couleur bouge", async () => {
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: "ma-zeuge", quelle: "ln_verspaetung", delta: -3,
      notiz: "LN verspätet", erstelltVon: "Jörg",
    });
    const avant = await notationRepository.uebersicht();
    expect(notationFuerMa(avant.bewertungEreignisse, "ma-zeuge").gesamt,
      "le « gesamt: 97 » lu à l'écran").toBe(GESAMT_TEMOIN);

    await notationRepository.regelnSpeichern({
      ...NOTATION_REGELN_STANDARD,
      deltas: { ...NOTATION_REGELN_STANDARD.deltas, ln_verspaetung: -8 },
      stufen: { gut: SEUIL_TROUVE, mittel: 60 },
    });
    const apres = await notationRepository.uebersicht();
    expect(apres.bewertungEreignisse.map((e) => e.delta), "le delta écrit ne se réécrit pas").toEqual([-3]);
    expect(notationFuerMa(apres.bewertungEreignisse, "ma-zeuge").gesamt,
      "gesamt inchangé — c'est la moitié de L2 qui a été confirmée à l'écran").toBe(GESAMT_TEMOIN);
    expect(NOTE_FARBE[noteStufe100(GESAMT_TEMOIN, apres.regeln)],
      "et la couleur, elle, suit le nouveau seuil").toBe("orange");
  });
});

// ------------------------------------------------------------------
//  ④ L3 — la ligne que personne ne savait désigner.
// ------------------------------------------------------------------
describe("S75/KONF2 ④ — le « × » de Stammdaten : le bouton était là, la ligne était introuvable", () => {
  it("le nom d'un Mitarbeiter vit dans un <input> : il n'est PAS du texte", () => {
    expect(APP, "table MITARBEITER, cellule Name")
      .toMatch(/<td data-lbl=\{tt\("Name"\)\}><StammTextFeld className="inp cell" wert=\{m\.name\}/);
    // Et le leurre du même écran, celui qui a fait dire « il est là » à la
    // garde de présence pendant que la ligne restait introuvable.
    expect(APP, "STUNDENLÖHNE, elle, écrit le nom en TEXTE").toMatch(/<td className="b">\{m\.name\}/);
  });

  it("le bouton de suppression est sur CHAQUE ligne, sans condition — il n'a jamais manqué", () => {
    expect(APP).toMatch(/<td><button className="edp-del" onClick=\{\(\)=>del\(i\)\}>\{tt\("×"\)\}<\/button><\/td><\/tr>\)\)\}/);
  });

  it("la ligne est désormais DÉSIGNABLE : `data-ma` porte le nom à côté du champ", () => {
    // La ligne d'un homme peut porter une seconde rangée (la map rend alors un
    // tableau « ([<tr …>, …]) ») : la première garde son `data-ma`.
    // 09.10.2026 : la recherche de Stammdaten filtre la ligne (`!maPasst(...)?null:`)
    // sans toucher à `data-ma`, qui reste posé à côté du champ.
    expect(APP).toMatch(/<tbody>\{sd\.mitarbeiter\.map\(\(m,i\)=>(?:!maPasst\(m,maSuche\)\?null:)?\((?:<StammMaZeile key=\{m\.id\|\|i\} rang=\{i\} id=\{m\.id\}>\{)?\[?<tr key=\{m\.id\|\|i\} data-ma=\{m\.name\|\|""\}/);   // 23.11 : n°453 (70042edb33) emballe la ligne dans <StammMaZeile> (lenteur) ; data-ma reste sur le <tr>
  });

  it("la porte partagée cherche par la VALEUR DU CHAMP, et porte la garde P-KETTE de S21", () => {
    const code = codeSeul(SONDE_PORTE);
    expect(code, "la fonction existe et est exportée").toMatch(/export async function supprimerMitarbeiterTemoin\(page, o, cle, nom\)/);
    expect(code, "la garde d'abord — une suppression qui se trompe de ligne efface un homme")
      .toMatch(/if \(!darfEntfernen\(nom\)\)/);
    expect(code, "puis la ligne, par la valeur du champ")
      .toMatch(/const r = lignes\.find\(\(tr\) => \[\.\.\.tr\.querySelectorAll\("input"\)\]\.some\(\(i\) => \(i\.value \|\| ""\) === k\)\);/);
    expect(code, "et seulement ensuite le bouton, sur CETTE ligne")
      .toMatch(/const btn = r && r\.querySelector\("button\.edp-del"\);/);
    expect(code, "le mot de la boîte est saisi — le clic seul ne supprime rien").toContain('"LÖSCHEN"');
  });

  it("la garde refuse un Mitarbeiter réel et n'accepte que le témoin semé", () => {
    expect(darfEntfernen("P-KETTE-S75-ZEUGE")).toBe(true);
    expect(darfEntfernen("Elena Popa"), "un des 66 réels").toBe(false);
    expect(darfEntfernen("P-KETTE-"), "le préfixe seul ne nomme personne").toBe(false);
    expect(darfEntfernen(null)).toBe(false);
  });

  it("les deux sondes qui ont rendu le faux rouge ne portent plus AUCUNE recherche de ligne à elles", () => {
    for (const [nom, src] of [["s75-voie5-terrain", SONDE_TERRAIN], ["s73-75-77-konf2-voie5", SONDE_MENAGE]]) {
      const code = codeSeul(src);
      expect(code, `${nom} : plus de bouton de suppression cherché sur place`).not.toContain("edp-del");
      expect(code, `${nom} : le geste passe par la porte partagée`).toContain("supprimerMitarbeiterTemoin");
    }
  });
});

// ------------------------------------------------------------------
//  ⑤ L'INSTRUMENT DU BARÈME — on relisait le formulaire, pas le magasin.
// ------------------------------------------------------------------
describe("S75/KONF2 ⑤ — la relecture du seuil interroge le barème vivant", () => {
  it("l'état local du panneau n'est resynchronisé qu'À L'OUVERTURE — donc on rouvre avant de relire", () => {
    expect(ECRAN, "la cause : `setR(regeln)` vit dans l'ouverture")
      .toMatch(/onClick=\{\(\) => \{ setR\(regeln\); setOffen\(true\); onVerlauf && onVerlauf\(\); \}\}/);
    const code = codeSeul(SONDE_MENAGE);
    expect(code, "la sonde ferme puis rouvre").toMatch(/klickText\(page, "Abbrechen"\)[\s\S]{0,400}klickText\(page, "Bewertungsregeln"\)/);
    expect(code, "et elle mesure la réouverture").toContain("s75menage_bareme_rouvert");
  });

  it("le `.ok` de la boîte de confirmation n'est plus jeté", () => {
    expect(codeSeul(SONDE_MENAGE)).toContain('o.mesure("s75menage_reset_boite_ok", boite.ok);');
  });
});
