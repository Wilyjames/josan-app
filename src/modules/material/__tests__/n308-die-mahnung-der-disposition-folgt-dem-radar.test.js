// ============================================================
//  n°308 — LA RELANCE DE LA DISPOSITION SUIT LE RADAR ; CELLE DE
//  L'HOMME NE BOUGE PAS.
//
//  LA RÈGLE VIENT DE LE PROPRIÉTAIRE, PAS DE MOI. Il a DÉLÉGUÉ le choix de Q8
//  le 21.08.2026, verbatim : « q9 et q8 choisi ce qui est optimal ».
//  La réponse est transcrite au Wortlaut 163 :
//   « ① la notification au Mitarbeiter “bitte zurückbringen” reste
//       EXACTEMENT ce qu'elle est : fin d'Einsatz selon le plan, rien
//       d'autre. JAMAIS de relance automatique à un homme pour du
//       matériel dehors depuis plus de 7 jours sur un Einsatz encore
//       ouvert — le plan dit qu'il PEUT l'avoir, et un automate
//       n'accuse pas un homme sur une heuristique.
//     ② le Vorschlag `rueckgabe_faellig` (côté Disposition) lit l'UNION
//       du Wortlaut 160, et son détail NOMME le motif exact du cas :
//       “Einsatz laut Plan beendet” OU “seit über 7 Tagen draußen
//       (Einsatz läuft noch)” — plus jamais un motif faux à l'écran.
//     ③ pour le cas des 7 jours, c'est le magasin / la Disposition qui
//       décide s'il faut écrire à l'homme, par les canaux existants. »
//
//  AUCUN SOLL DE CE BANC N'EST RECOPIÉ DU CODE CORRIGÉ : les deux
//  conditions viennent du Wortlaut 160, les deux phrases du Wortlaut
//  163, le seuil de la constante que l'application portait déjà
//  (`RADAR_TAGE = 7`).
//
//  LA MESURE D'AVANT, EN PRODUCTION, chunk `index-BWey5M1p.js`
//  (21.08 ~04:48, Material-QR sous `master`) : `RÜCKGABEN OFFEN (1)` —
//  `P-TEST40-Kegel · T12-C · 4 draußen · seit 20.08.2026` — et
//  `VORSCHLÄGE DES RADARS (0)`. Le radar sait déjà montrer l'union
//  (n°305) ; la Disposition, elle, ne se voyait rien proposer tant que
//  le plan n'était pas fini.
//
//  LA CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE LIT : depuis le
//  n°305 `offeneRueckgaben` calcule `ueberfaellig` ET `grund` (trois
//  motifs distincts). Le seul lecteur de `grund` était l'étiquette du
//  radar ; la relance, elle, relisait `einsatzVorbei` et RÉÉCRIVAIT en
//  dur « Einsatz laut Plan beendet ». Le motif existait, calculé, à
//  côté — et le producteur de la phrase l'ignorait.
//
//  DEUX ÉTAGES :
//   UNIT  — la règle par la surface exportée de `material/logic.js` :
//           `vorschlagGrundText` (les trois motifs, la parenthèse qui
//           ne ment pas) et la frontière exacte de `materialVorschlaege`.
//   KETTE — les VRAIS modules voisins, dans les DEUX sens :
//           · AMONT  `weeks` (le plan) + `bewegungen` (le magasin) →
//             `artikelStand`/`baustelleEnde` → `offeneRueckgaben` →
//             `materialVorschlaege` : ce sont eux qui décident, pas la
//             relance ;
//           · AVAL   `materialVorschlaege` → `baustellenMitMaterialbedarf`
//             (même module, autre autorité) et → un AUTRE module,
//             `modules/notifications/ereignisse.js`
//             (`rueckgabeFaelligNotifikationen`), qui doit rester
//             SILENCIEUX là où la Disposition parle.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  RADAR_TAGE, RUECKGABE_GRUND, vorschlagGrundText,
  offeneRueckgaben, materialVorschlaege, baustellenMitMaterialbedarf,
  artikelStand, baustelleEnde,
} from "../logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";

const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const EREIGNISSE = readFileSync(new URL("../../notifications/ereignisse.js", import.meta.url), "utf8");

const NOW = new Date("2026-08-21T04:48:00");
const TAG = 86400000;
const vorTagen = (n) => new Date(NOW.getTime() - n * TAG).toISOString();

const artikel = { id: "mat-p-n308-kegel", name: "P-N308-Kegel", bestand: 20, kategorie: "sonstiges" };

// Un plan minimal : une Baustelle dont le dernier jour est CHOISI par le test.
const planBis = (titel, iso) => [{
  tag: "x", monday: iso,
  blocks: [{ titles: [titel, "", "", "", "", "", ""],
    days: [{ uhrzeit: "07-15" }, {}, {}, {}, {}, {}, {}] }],
}];

// Une position dehors : une seule Ausgabe, jamais rendue.
const draussenSeit = (baustelle, isoTs, menge = 3) => ([
  { id: "b-" + baustelle, artikelId: artikel.id, typ: "ausgabe", baustelle, menge, ts: isoTs,
    empfaenger: "Alex Nguefack", empfaengerId: "ma-alex" },
]);

const traeger = () => [{ id: "ma-alex", name: "Alex Nguefack", menge: 3 }];
const relancen = (bew, weeks) =>
  materialVorschlaege([artikel], bew, weeks, { now: NOW })
    .filter((v) => v.typ === "rueckgabe_faellig");

// Le chantier qui TOURNE ENCORE, et celui qui est FINI selon le plan.
const OFFEN = planBis("T12-C", "2027-02-15");
const FERTIG = planBis("T12-C", "2026-08-10");

// ------------------------------------------------------------
//  UNIT — la règle, par la surface exportée
// ------------------------------------------------------------
describe("n308 UNIT · le motif exact, jamais une phrase fausse", () => {
  it("① l'ANCIENNETÉ SEULE : la phrase dit l'âge ET que l'Einsatz court", () => {
    const s = vorschlagGrundText(RUECKGABE_GRUND.alter);
    expect(s).toBe(`seit über ${RADAR_TAGE} Tagen draußen (Einsatz läuft noch)`);
    expect(s).not.toContain("beendet");   // le mensonge que ce défaut corrige
  });

  it("② LA FIN D'EINSATZ SEULE : la phrase d'avant, mot pour mot, avec sa date", () => {
    expect(vorschlagGrundText(RUECKGABE_GRUND.einsatz)).toBe("Einsatz laut Plan beendet");
    expect(vorschlagGrundText(RUECKGABE_GRUND.einsatz, "2026-08-10T00:00:00.000Z"))
      .toBe("Einsatz laut Plan beendet (2026-08-10)");
  });

  it("③ LES DEUX : les deux motifs sont nommés, et la parenthèse ne ment PAS", () => {
    const s = vorschlagGrundText(RUECKGABE_GRUND.beides, "2026-08-10T00:00:00.000Z");
    expect(s).toContain("Einsatz laut Plan beendet (2026-08-10)");
    expect(s).toContain(`seit über ${RADAR_TAGE} Tagen draußen`);
    // « (Einsatz läuft noch) » serait FAUX ici : l'Einsatz est fini.
    expect(s).not.toContain("läuft noch");
  });

  it("④ un `grund` inconnu ou absent retombe sur la phrase la plus stricte", () => {
    // Défensif : jamais `undefined` à l'écran, et jamais une affirmation
    // d'ancienneté qui n'a pas été mesurée.
    expect(vorschlagGrundText(null)).toBe("Einsatz laut Plan beendet");
    expect(vorschlagGrundText("quatsch")).toBe("Einsatz laut Plan beendet");
  });

  it("⑤ 30 jours dehors, Einsatz OUVERT : la Disposition reçoit sa relance", () => {
    // C'est le cône oublié que le Wortlaut 160 donne en exemple, et que
    // le Wortlaut 163 ② envoie désormais à la Disposition.
    const vor = relancen(draussenSeit("T12-C", vorTagen(30)), OFFEN);
    expect(vor).toHaveLength(1);
    expect(vor[0].grund).toBe(RUECKGABE_GRUND.alter);
    expect(vor[0].detail).toBe(`3 noch draußen — seit über ${RADAR_TAGE} Tagen draußen (Einsatz läuft noch).`);
    expect(vor[0].prioritaet).toBe("hoch");
    expect(vor[0].aktion).toEqual({ typ: "rueckgabe", artikelId: artikel.id, baustelle: "T12-C", menge: 3 });
  });

  it("⑥ sortie d'HIER, Einsatz OUVERT : RIEN — la relance n'est pas devenue bavarde", () => {
    // La frontière exacte : sans l'un des deux motifs, pas de Vorschlag.
    expect(relancen(draussenSeit("T12-C", vorTagen(1)), OFFEN)).toHaveLength(0);
  });

  it("⑦ LE SEUIL EST CELUI DU MODULE, des deux côtés de la frontière", () => {
    // `RADAR_TAGE` jours moins une heure : encore muet. Plus une heure : il parle.
    const juste = new Date(NOW.getTime() - RADAR_TAGE * TAG + 3600000).toISOString();
    const knapp = new Date(NOW.getTime() - RADAR_TAGE * TAG - 3600000).toISOString();
    expect(relancen(draussenSeit("T12-C", juste), OFFEN)).toHaveLength(0);
    expect(relancen(draussenSeit("T12-C", knapp), OFFEN)).toHaveLength(1);
  });

  it("⑧ la part déjà en Prüfung est toujours déduite (rien n'a été perdu)", () => {
    const bew = draussenSeit("T12-C", vorTagen(30), 3);
    const rueck = [{ id: "r1", artikelId: artikel.id, baustelle: "T12-C", menge: 2, status: "pruefung" }];
    const vor = materialVorschlaege([artikel], bew, OFFEN, { now: NOW, rueckgaben: rueck })
      .filter((v) => v.typ === "rueckgabe_faellig");
    expect(vor).toHaveLength(1);
    expect(vor[0].menge).toBe(1);
    expect(vor[0].detail).toContain("2 bereits zur Prüfung eingereicht.");
    // Tout en Prüfung → plus de relance du tout (décision, pas relance).
    const alles = [{ id: "r2", artikelId: artikel.id, baustelle: "T12-C", menge: 3, status: "pruefung" }];
    expect(materialVorschlaege([artikel], bew, OFFEN, { now: NOW, rueckgaben: alles })
      .filter((v) => v.typ === "rueckgabe_faellig")).toHaveLength(0);
  });

  it("⑨ la CLÉ porte le FAIT (n°346, Wortlaut 166) — un refus couvre SON occurrence, jamais l'avenir", () => {
    // Ce cas gelait la clé « en attendant Q11 ». le propriétaire a tranché le 26.08
    // (« Q11) b ») : la clé gagne le jour de `seit`, et une décision d'avant
    // (clé sans fait) ne couvre l'occurrence courante que si son `ts` tombe
    // PENDANT elle.
    const bew = draussenSeit("T12-C", vorTagen(30));
    const altKey = `rueckgabe_faellig|${artikel.id}|t12-c`;
    const [v] = relancen(bew, OFFEN);
    expect(v.key.startsWith(altKey + "|"), "le fait est dans la clé").toBe(true);
    // un refus écrit sur la NOUVELLE clé tait l'occurrence
    expect(materialVorschlaege([artikel], bew, OFFEN,
      { now: NOW, entscheidungen: { [v.key]: { status: "abgelehnt", ts: NOW.toISOString() } } })
      .filter((x) => x.typ === "rueckgabe_faellig")).toHaveLength(0);
    // un refus D'AVANT (clé sans fait), pris PENDANT l'occurrence : il couvre
    expect(materialVorschlaege([artikel], bew, OFFEN,
      { now: NOW, entscheidungen: { [altKey]: { status: "abgelehnt", ts: NOW.toISOString() } } })
      .filter((x) => x.typ === "rueckgabe_faellig")).toHaveLength(0);
    // le MÊME refus d'avant, pris AVANT cette occurrence (marchandise
    // re-sortie depuis) : il ne fait plus taire — c'est le défaut du 21.08
    expect(materialVorschlaege([artikel], bew, OFFEN,
      { now: NOW, entscheidungen: { [altKey]: { status: "abgelehnt", ts: vorTagen(60) } } })
      .filter((x) => x.typ === "rueckgabe_faellig")).toHaveLength(1);
  });

  it("⑩ UNE SEULE autorité pour le motif : la relance LIT `grund`, ne le refait pas", () => {
    // Sans cette exigence, la phrase et le drapeau divergeraient un jour —
    // c'est exactement la forme (ii) que ce défaut corrige.
    expect(LOGIC).toContain("vorschlagGrundText(o.grund, o.ende)");
    expect(LOGIC).toContain("if (!o.ueberfaellig) continue;");
    expect(LOGIC).not.toContain("if (!o.einsatzVorbei) continue;");
    // et le seuil du TEXTE vient de la constante, jamais d'un 7 recopié
    expect(LOGIC).toContain("seit über ${RADAR_TAGE} Tagen draußen");
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais voisins, dans les deux sens
// ------------------------------------------------------------
describe("n308 KETTE · du plan et du magasin jusqu'à la Disposition, et le silence côté homme", () => {
  const vieux = draussenSeit("T12-C", vorTagen(30));

  it("⑪ AMONT : ce sont le PLAN et le MAGASIN qui commandent la relance", () => {
    // Le magasin donne la quantité et la date, le plan donne la fin :
    // UN SEUL jour de plan déplacé, et le MOTIF de la relance change.
    expect(artikelStand(artikel, vieux).jeBaustelle).toEqual({ "T12-C": 3 });
    expect(baustelleEnde(OFFEN, "T12-C").getFullYear()).toBe(2027);
    expect(baustelleEnde(FERTIG, "T12-C").getFullYear()).toBe(2026);
    expect(relancen(vieux, OFFEN)[0].grund).toBe(RUECKGABE_GRUND.alter);
    expect(relancen(vieux, FERTIG)[0].grund).toBe(RUECKGABE_GRUND.beides);
    // Sans plan du tout, l'Einsatz n'est pas « fini » : l'âge décide seul.
    expect(relancen(vieux, [])[0].grund).toBe(RUECKGABE_GRUND.alter);
  });

  it("⑫ AMONT : le radar et la relance parlent de la MÊME position", () => {
    const offen = offeneRueckgaben([artikel], vieux, OFFEN, NOW);
    expect(offen).toHaveLength(1);
    expect(offen[0].ueberfaellig).toBe(true);
    const vor = relancen(vieux, OFFEN);
    expect(vor[0].artikelId).toBe(offen[0].artikelId);
    expect(vor[0].baustelle).toBe(offen[0].baustelle);
    expect(vor[0].grund).toBe(offen[0].grund);      // un seul motif, deux écrans
    expect(vor[0].menge).toBe(offen[0].menge);
  });

  it("⑬ AVAL · AUTRE MODULE : sur l'ancienneté seule, l'homme n'est PAS sommé — mais la Dispo ENTEND (n°357)", () => {
    // L'HISTOIRE EN DEUX TEMPS. ① Wortlaut 163 ① (21.08) : la Disposition
    // voit au radar, PERSONNE ne reçoit de cloche — étendre était une règle
    // de métier gardée pour le propriétaire. ② le propriétaire a tranché le 27.08
    // (« q10a », Wortlaut 172) : la CLOCHE DE LA DISPO suit l'union et
    // nomme son motif exact ; le canal HOMME, lui, ne bouge toujours pas.
    const offen = offeneRueckgaben([artikel], vieux, OFFEN, NOW);
    expect(relancen(vieux, OFFEN)).toHaveLength(1);                 // la Dispo parle (Vorschlag)
    const notifs = rueckgabeFaelligNotifikationen(offen, traeger);
    expect(notifs.filter((n) => String(n.an).startsWith("ma:")),
      "l'homme n'est jamais sommé sur une heuristique").toHaveLength(0);
    const dispo = notifs.filter((n) => String(n.an) === "dispo:material");
    expect(dispo, "la cloche Dispo NEUVE du Wortlaut 172").toHaveLength(1);
    expect(dispo[0].text).toContain("seit über 7 Tagen draußen (Einsatz läuft noch)");
    expect(dispo[0].text).not.toContain("Einsatz beendet");
  });

  it("⑭ AVAL · AUTRE MODULE : Einsatz FINI → les DEUX partent, comme avant", () => {
    const offen = offeneRueckgaben([artikel], vieux, FERTIG, NOW);
    const notifs = rueckgabeFaelligNotifikationen(offen, traeger);
    expect(notifs.some((n) => String(n.an) === "ma:ma-alex")).toBe(true);
    expect(notifs.some((n) => String(n.an) === "dispo:material")).toBe(true);
    const vor = relancen(vieux, FERTIG);
    expect(vor).toHaveLength(1);
    expect(vor[0].detail).toContain("Einsatz laut Plan beendet (2026-08-10)");
  });

  it("⑮ AVAL : `baustellenMitMaterialbedarf` ne compte QUE `ausgeben_geplant`", () => {
    // Le nouveau Vorschlag ne doit pas se glisser dans la seconde autorité :
    // elle ferme les avis « Material geplant », qui parlent de SORTIES.
    expect(relancen(vieux, OFFEN)).toHaveLength(1);
    expect(baustellenMitMaterialbedarf([artikel], vieux, OFFEN, { now: NOW })).toEqual([]);
  });

  it("⑯ AVAL : une position des DEUX motifs ne produit qu'UNE relance par canal", () => {
    const offen = offeneRueckgaben([artikel], vieux, FERTIG, NOW);
    expect(relancen(vieux, FERTIG)).toHaveLength(1);
    expect(rueckgabeFaelligNotifikationen(offen, traeger)
      .filter((n) => String(n.an) === "ma:ma-alex")).toHaveLength(1);
  });

  it("⑰ LE PIN DU CANAL HOMME EST ÉCRIT DANS L'AUTRE MODULE, et il y reste", () => {
    // n°357 : la PORTE de l'émetteur suit l'union (Wortlaut 172) — mais la
    // sommation de l'HOMME reste derrière `einsatzVorbei` (Wortlaut 163 ①).
    // Sans ce garde, un prochain passage étendrait la sommation automatique
    // à 65 salariés sans que personne ne l'ait décidé (§39, pas de bruit).
    expect(EREIGNISSE).toContain("if (!o || !o.ueberfaellig) continue;");
    expect(EREIGNISSE).toMatch(/if \(o\.einsatzVorbei\)\s*\n\s*for \(const t of/);
  });
});
