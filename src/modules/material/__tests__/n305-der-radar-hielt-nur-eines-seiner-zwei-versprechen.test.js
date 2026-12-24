// ============================================================
//  n°305 — LE RÜCKGABE-RADAR NE TENAIT QU'UNE DE SES DEUX PROMESSES.
//
//  LA RÈGLE VIENT DE PROPRIETAIRE, PAS DE MOI. Wortlaut 160 (21.08.2026,
//  réponse à Q5 : « corrige le 1 ») :
//   « LA RÈGLE : le radar montre TOUT matériel jamais rendu qui remplit
//     L'UNE OU L'AUTRE condition — ① dernier mouvement plus vieux que
//     7 jours, encore « auf Baustelle » ou « bei Mitarbeiter » (ce que
//     le texte du radar promet depuis toujours) ; ② Einsatz terminé
//     selon le plan (ce que le code faisait déjà, et que les textes
//     « Überfällig = Einsatz laut Plan vorbei » décrivent).
//     POURQUOI L'UNION ET PAS UN REMPLACEMENT : corriger ne peut pas
//     faire taire une alerte existante. […] Chaque texte d'écran doit
//     dire exactement ce que SA liste montre. »
//  Aucun SOLL de ce banc n'est recopié du code corrigé : les deux
//  conditions viennent du Wortlaut, le seuil de la constante que
//  l'application portait déjà (`RADAR_TAGE = 7`).
//
//  LA MESURE D'AVANT, EN PRODUCTION, chunk `index-BMvYRbO1.js` :
//   · `Material ▸ Bestand & Radar` — `RÜCKGABE-RADAR (0)` sous un texte
//     qui promet « dessen letzter Stand älter als 7 Tage ist », alors
//     que 4 P-TEST40-Kegel étaient dehors sur `T12-C` ;
//   · après le semis `P-N305-20260821-001` (1 pièce transférée sur
//     `T6-BAU-AUSFALL`, chantier dont le plan s'arrête au 10.08.26) :
//     `RÜCKGABE-RADAR (1)` et la ligne dit « seit 21.08.26 » — DEHORS
//     DEPUIS ZÉRO JOUR, listée par une section qui en exige sept.
//     Les deux moitiés du mensonge, sur une seule ligne d'écran.
//
//  LA CAUSE — famille (ii), une valeur que personne ne lit : l'âge de
//  la position était calculable (`seit` est même AFFICHÉ) et aucun
//  lecteur ne s'en servait ; `ueberfaellig` ne portait que la fin
//  d'Einsatz.
//
//  DÉCISION + MOTIF, écrits ici parce qu'un banc doit dire ce qu'il ne
//  prouve pas : l'union entre dans `ueberfaellig` (ce que les écrans
//  MONTRENT), et les DEUX producteurs de relance — le Vorschlag
//  `rueckgabe_faellig` et la notification « bitte zurückbringen » —
//  restaient sur `einsatzVorbei`, question gelée (Q8).
//
//  MISE À JOUR 21.08 — Q8 EST TRANCHÉE (Wortlaut 163, par délégation :
//  « q9 et q8 choisi ce qui est optimal ») et le gel est levé. La règle
//  a SCINDÉ les deux producteurs : ② le Vorschlag de la Disposition lit
//  l'UNION et NOMME son motif (c'est le n°308, banc à part) ; ① la
//  cloche de l'homme reste EXACTEMENT sur `einsatzVorbei` — « un
//  automate n'accuse pas un homme sur une heuristique ». Ce banc garde
//  donc le pin ① (⑬) et mesure la nouvelle frontière (⑯).
//
//  TROIS ÉTAGES :
//   UNIT   — la règle par la surface exportée de `material/logic.js`,
//            ses trois motifs et sa frontière exacte.
//   SOURCE — les quatre textes d'écran qui DÉFINISSENT le drapeau
//            nomment les DEUX conditions, et le seuil reste unique
//            (`RADAR_TAGE`) : sans cette exigence, un écran redeviendra
//            demain plus étroit que sa liste.
//   KETTE  — les VRAIS modules voisins, dans les DEUX sens :
//            · AMONT `weeks` (le plan) + `bewegungen` (le magasin) →
//              `artikelStand`/`baustelleEnde` → `offeneRueckgaben` ;
//            · AVAL  `offeneRueckgaben` → `verfolgungKennzahlen` (le
//              KPI « ÜBERFÄLLIG » de l'écran), → `materialVorschlaege`
//              et → `modules/notifications/ereignisse.js`
//              (`rueckgabeFaelligNotifikationen`, un AUTRE module).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  RADAR_TAGE, RUECKGABE_GRUND, ueberfaelligGrundLabel,
  offeneRueckgaben, verfolgungKennzahlen, materialVorschlaege, artikelStand, baustelleEnde,
} from "../logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const POSTFACH = readFileSync(new URL("../../dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const EREIGNISSE = readFileSync(new URL("../../notifications/ereignisse.js", import.meta.url), "utf8");

const NOW = new Date("2026-08-21T02:00:00");
const TAG = 86400000;
const vorTagen = (n) => new Date(NOW.getTime() - n * TAG).toISOString();

const artikel = { id: "mat-p-n305-kegel", name: "P-N305-Kegel", bestand: 10, kategorie: "sonstiges" };

// Un plan minimal : une Baustelle dont le dernier jour est CHOISI par le test.
const planBis = (titel, iso) => [{
  tag: "x", monday: iso,
  blocks: [{ titles: [titel, "", "", "", "", "", ""],
    days: [{ uhrzeit: "07-15" }, {}, {}, {}, {}, {}, {}] }],
}];

// Une position dehors : une seule Ausgabe, jamais rendue.
const draussenSeit = (baustelle, isoTs, menge = 3) => ([
  { id: "b-" + baustelle, artikelId: artikel.id, typ: "ausgabe", baustelle, menge, ts: isoTs,
    empfaenger: "Pezun Kufof", empfaengerId: "ma-alex" },
]);

const einePosition = (bew, weeks) => {
  const offen = offeneRueckgaben([artikel], bew, weeks, NOW);
  expect(offen).toHaveLength(1);
  return offen[0];
};

// ------------------------------------------------------------
//  UNIT — la règle, par la surface exportée
// ------------------------------------------------------------
describe("n305 UNIT · le radar montre l'UNION des deux retards", () => {
  it("① l'ANCIENNETÉ SEULE suffit : 30 jours dehors, Einsatz encore ouvert", () => {
    // Le cône oublié que le Wortlaut 160 donne en exemple : chantier qui
    // tourne encore (fin de plan en 2027), pièce dehors depuis un mois.
    const o = einePosition(draussenSeit("T12-C", vorTagen(30)), planBis("T12-C", "2027-02-15"));
    expect(o.einsatzVorbei).toBe(false);      // ② ne dit rien
    expect(o.zuLangeDraussen).toBe(true);     // ① parle
    expect(o.ueberfaellig).toBe(true);        // et l'union le montre
    expect(o.grund).toBe(RUECKGABE_GRUND.alter);
  });

  it("② LA FIN D'EINSATZ SEULE suffit encore : sortie d'hier, chantier fini", () => {
    // « corriger ne peut pas faire taire une alerte existante » : c'est
    // exactement le semis P-N305 mesuré en production (seit = aujourd'hui,
    // plan arrêté le 10.08) — il DOIT rester au radar.
    const o = einePosition(draussenSeit("T6-BAU-AUSFALL", vorTagen(1)), planBis("T6-BAU-AUSFALL", "2026-08-10"));
    expect(o.zuLangeDraussen).toBe(false);
    expect(o.einsatzVorbei).toBe(true);
    expect(o.ueberfaellig).toBe(true);
    expect(o.grund).toBe(RUECKGABE_GRUND.einsatz);
  });

  it("③ les DEUX ensemble donnent un seul motif, et une seule ligne", () => {
    const bew = draussenSeit("T6-BAU-AUSFALL", vorTagen(30));
    const offen = offeneRueckgaben([artikel], bew, planBis("T6-BAU-AUSFALL", "2026-08-10"), NOW);
    expect(offen).toHaveLength(1);            // jamais compté deux fois
    expect(offen[0].grund).toBe(RUECKGABE_GRUND.beides);
    expect(offen[0].ueberfaellig).toBe(true);
  });

  it("④ NI L'UN NI L'AUTRE : dehors depuis 2 jours, Einsatz ouvert → rien", () => {
    // La contre-épreuve que la ligne de file exigeait, et l'état réel de
    // `T12-C` en production le 21.08 (4 pièces, sorties la veille).
    const o = einePosition(draussenSeit("T12-C", vorTagen(2)), planBis("T12-C", "2027-02-15"));
    expect(o.ueberfaellig).toBe(false);
    expect(o.grund).toBe(null);
  });

  it("⑤ LA FRONTIÈRE est le seuil que l'application portait déjà, pas un neuf", () => {
    expect(RADAR_TAGE).toBe(7);
    const plan = planBis("T12-C", "2027-02-15");
    const pile = einePosition(draussenSeit("T12-C", vorTagen(RADAR_TAGE)), plan);
    expect(pile.zuLangeDraussen).toBe(false);           // « älter als 7 » : 7 pile ne l'est pas
    const juste = offeneRueckgaben([artikel],
      [{ id: "b1", artikelId: artikel.id, typ: "ausgabe", baustelle: "T12-C", menge: 3,
        ts: new Date(NOW.getTime() - RADAR_TAGE * TAG - 1).toISOString() }], plan, NOW);
    expect(juste[0].zuLangeDraussen).toBe(true);        // une milliseconde plus tôt : oui
  });

  it("⑥ UN MATÉRIEL RENDU N'APPARAÎT JAMAIS — quel que soit son âge", () => {
    const bew = [
      ...draussenSeit("T12-C", vorTagen(30)),
      { id: "r1", artikelId: artikel.id, typ: "rueckgabe", baustelle: "T12-C", menge: 3, ts: vorTagen(29) },
    ];
    expect(artikelStand(artikel, bew).jeBaustelle).toEqual({});
    expect(offeneRueckgaben([artikel], bew, planBis("T12-C", "2027-02-15"), NOW)).toHaveLength(0);
  });

  it("⑦ L'UNION NE FAIT TAIRE PERSONNE : tout `einsatzVorbei` reste `ueberfaellig`", () => {
    // La garde structurelle de la clause ② du Wortlaut, écrite comme une
    // implication, pas comme un exemple.
    for (const jours of [0, 1, 6, 7, 8, 30, 400]) {
      for (const fin of ["2026-08-10", "2027-02-15"]) {
        const o = einePosition(draussenSeit("B", vorTagen(jours)), planBis("B", fin));
        if (o.einsatzVorbei) expect(o.ueberfaellig).toBe(true);
      }
    }
  });

  it("⑧ chaque motif a UN mot, et l'absence de motif n'en invente aucun", () => {
    expect(ueberfaelligGrundLabel(RUECKGABE_GRUND.alter)).toBe("letzter Stand älter als 7 Tage");
    expect(ueberfaelligGrundLabel(RUECKGABE_GRUND.einsatz)).toBe("Einsatz laut Plan vorbei");
    expect(ueberfaelligGrundLabel(RUECKGABE_GRUND.beides))
      .toBe("letzter Stand älter als 7 Tage · Einsatz laut Plan vorbei");
    expect(ueberfaelligGrundLabel(null)).toBe("");
  });
});

// ------------------------------------------------------------
//  SOURCE — chaque texte dit ce que SA liste montre
// ------------------------------------------------------------
describe("n305 SOURCE · les textes d'écran nomment les DEUX conditions", () => {
  it("⑨ le sub du RÜCKGABE-RADAR ne promet plus la seule ancienneté", () => {
    expect(APP).not.toContain(
      'sub="Material, dessen letzter Stand älter als 7 Tage ist und noch „auf Baustelle“ oder „bei Mitarbeiter“ steht — nie zurückgebucht."');
    const sub = /sub="Nie zurückgebuchtes Material[^"]*"/.exec(APP);
    expect(sub).toBeTruthy();
    expect(sub[0]).toContain("älter als 7 Tage");
    expect(sub[0]).toContain("Einsatz ist laut Plan vorbei");
  });

  it("⑩ l'état VIDE du radar dit les deux raisons de ne rien montrer", () => {
    expect(APP).not.toContain('tt("Alles zurück oder aktuell im Einsatz.")');
    expect(APP).toContain('tt(oderLuecke("Nichts überfällig: alles zurück — oder keine 7 Tage draußen und der Einsatz läuft noch.",QUELLE.material))');   // 23.12 : la même phrase ; Material pas lu : « nicht gelesen »
  });

  it("⑪ le hint de RÜCKGABEN OFFEN et le sub du Baustellen-Postfach suivent", () => {
    expect(VERFOLGUNG).not.toContain('„Überfällig“ = Einsatz laut Plan vorbei. Bei Nichtrückgabe');
    expect(VERFOLGUNG).toContain('„Überfällig“ = Einsatz laut Plan vorbei ODER letzter Stand älter als 7 Tage.');
    expect(POSTFACH).not.toContain('„⏰“ = Einsatz laut Plan vorbei, dringend zurückholen.');
    expect(POSTFACH).toContain('„⏰“ = Einsatz laut Plan vorbei ODER letzter Stand älter als 7 Tage — dringend zurückholen.');
  });

  it("⑫ UN SEUL SEUIL dans le module : `RADAR_TAGE`, jamais un 7 recopié", () => {
    // Deux endroits qui écrivent « 7 jours » finissent par diverger — c'est
    // la leçon du n°304 (huit copies d'une même réponse).
    const corps = LOGIC.slice(LOGIC.indexOf("export function offeneRueckgaben"));
    expect(corps.slice(0, 1800)).toContain("RADAR_TAGE * 86400000");
    expect(/\b7\s*\*\s*86400000/.test(LOGIC)).toBe(false);
  });

  it("⑬ le CANAL HOMME reste pinné sur `einsatzVorbei` (Wortlaut 163 ①)", () => {
    // Q8 EST TRANCHÉE (Wortlaut 163, 21.08) : le pin du VORSCHLAG saute — il
    // lit maintenant l'union, et c'est le n°308 qui le prouve. Puis Q10
    // (« q10a », 27.08, Wortlaut 172 / n°357) : la PORTE de l'émetteur suit
    // l'union pour la cloche DISPO — mais le pin du CANAL HOMME, lui, RESTE :
    // « JAMAIS de relance automatique à un homme pour du matériel dehors
    // depuis plus de 7 jours sur un Einsatz encore ouvert ». La sommation vit
    // désormais derrière `if (o.einsatzVorbei)`, et c'est elle qu'on pinne.
    expect(EREIGNISSE).toContain("if (!o || !o.ueberfaellig) continue;");
    expect(EREIGNISSE).toMatch(/if \(o\.einsatzVorbei\)[\s\S]{0,10}for \(const t of/);
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais voisins, dans les deux sens
// ------------------------------------------------------------
describe("n305 KETTE · du plan et du magasin jusqu'aux écrans et à la cloche", () => {
  const vieux = draussenSeit("T12-C", vorTagen(30));

  it("⑭ AMONT : ce sont le PLAN et le MAGASIN qui décident, pas le radar", () => {
    // Le magasin donne la quantité et la date ; le plan donne la fin.
    expect(artikelStand(artikel, vieux).jeBaustelle).toEqual({ "T12-C": 3 });
    expect(baustelleEnde(planBis("T12-C", "2027-02-15"), "T12-C").getFullYear()).toBe(2027);
    const ouvert = einePosition(vieux, planBis("T12-C", "2027-02-15"));
    expect(ouvert.seit).toBe(vieux[0].ts);
    expect(ouvert.grund).toBe(RUECKGABE_GRUND.alter);
    // UN SEUL jour de plan déplacé, et la SEULE moitié qui change est ②.
    const ferme = einePosition(vieux, planBis("T12-C", "2026-08-10"));
    expect(ferme.zuLangeDraussen).toBe(true);
    expect(ferme.grund).toBe(RUECKGABE_GRUND.beides);
  });

  it("⑮ AVAL : le KPI « ÜBERFÄLLIG » de l'écran compte l'union", () => {
    const kz = verfolgungKennzahlen([artikel], vieux, planBis("T12-C", "2027-02-15"), NOW);
    expect(kz.artikelDraussen).toBe(1);
    expect(kz.mengeDraussen).toBe(3);
    expect(kz.ueberfaellig).toBe(1);   // 0 avant le n°305 : l'Einsatz court jusqu'en 2027
  });

  it("⑯ AVAL : sur l'ANCIENNETÉ SEULE, la Disposition voit et l'homme n'est pas sommé", () => {
    // Wortlaut 163 : ② la Disposition reçoit le Vorschlag (n°308), ① la
    // cloche de l'homme se tait. Le premier a changé, le second est le pin.
    const vor = materialVorschlaege([artikel], vieux, planBis("T12-C", "2027-02-15"), { now: NOW })
      .filter((v) => v.typ === "rueckgabe_faellig");
    expect(vor).toHaveLength(1);
    expect(vor[0].detail).not.toContain("beendet");   // plus jamais un motif faux
    const offen = offeneRueckgaben([artikel], vieux, planBis("T12-C", "2027-02-15"), NOW);
    expect(offen[0].ueberfaellig).toBe(true);          // l'écran la montre…
    const notifs = rueckgabeFaelligNotifikationen(offen,
      () => [{ id: "ma-alex", name: "Pezun Kufof", menge: 3 }]);
    // …l'HOMME se tait toujours — et depuis le n°357 (« q10a », Wortlaut
    // 172) la DISPO entend ce cas, au motif exact des 7 jours.
    expect(notifs.filter((n) => String(n.an).startsWith("ma:"))).toHaveLength(0);
    const dispo = notifs.filter((n) => String(n.an) === "dispo:material");
    expect(dispo).toHaveLength(1);
    expect(dispo[0].text).toContain("seit über 7 Tagen draußen (Einsatz läuft noch)");
  });

  it("⑰ AVAL : la relance part TOUJOURS quand l'Einsatz est fini (rien n'est perdu)", () => {
    const plan = planBis("T12-C", "2026-08-10");
    const vor = materialVorschlaege([artikel], vieux, plan, { now: NOW })
      .filter((v) => v.typ === "rueckgabe_faellig");
    expect(vor).toHaveLength(1);
    expect(vor[0].detail).toContain("Einsatz laut Plan beendet");   // et la phrase reste vraie
    const notifs = rueckgabeFaelligNotifikationen(offeneRueckgaben([artikel], vieux, plan, NOW),
      () => [{ id: "ma-alex", name: "Pezun Kufof", menge: 3 }]);
    expect(notifs.length).toBeGreaterThan(0);
    expect(notifs.some((n) => String(n.an) === "ma:ma-alex")).toBe(true);
  });

  it("⑱ AVAL : une position des DEUX motifs ne produit qu'UNE relance", () => {
    const bew = draussenSeit("T6-BAU-AUSFALL", vorTagen(30));
    const plan = planBis("T6-BAU-AUSFALL", "2026-08-10");
    expect(materialVorschlaege([artikel], bew, plan, { now: NOW })
      .filter((v) => v.typ === "rueckgabe_faellig")).toHaveLength(1);
  });
});
