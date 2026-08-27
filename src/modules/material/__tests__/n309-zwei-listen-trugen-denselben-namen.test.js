// ============================================================
//  n°309 — DEUX LISTES PORTAIENT LE MÊME NOM ; LE NOM RETOURNE
//  À CELLE QUI L'A MÉRITÉ.
//
//  LA RÈGLE VIENT DE WILFRID, PAS DE MOI. Il a DÉLÉGUÉ le choix de Q9
//  le 21.08.2026, verbatim : « q9 et q8 choisi ce qui est optimal ».
//  La réponse est transcrite au Wortlaut 164 :
//   « ① le nom “Rückgabe-Radar” appartient au SEUL calcul défini par
//       l'entrée 160 : `offeneRueckgaben` sur l'inventaire QR.
//     ② la tuile de la Geschäftsführung (`material/logic.js#
//       rueckgabeRadar`) est RENOMMÉE pour dire ce qu'elle compte : du
//       matériel PLANIFIÉ encore “auf Baustelle”/“bei Mitarbeiter” sur
//       une semaine passée, inconnu de l'inventaire QR. Libellé au
//       style de l'app (proposition par défaut : “Plan: draußen aus
//       Vorwochen”) ; le `⚠` garde son comportement ; la POPULATION ne
//       change pas.
//     ③ RIEN n'entre dans `offeneRueckgaben` : pas de matériel sans
//       `artikelId`, sans porteur et sans “Rückgabe erfassen” possible
//       dans le radar QR, le BaustellenPostfach, la sentinelle ou les
//       relances. RIEN ne disparaît de la vue de la direction.
//     ④ `radarWert` (l.312), valeur sans aucun lecteur en production :
//       le chantier lui donne son lecteur ou le retire avec son motif
//       écrit — une valeur que personne ne lit ne reste pas sans
//       verdict. »
//
//  AUCUN SOLL DE CE BANC N'EST RECOPIÉ DU CODE CORRIGÉ : le libellé
//  vient du Wortlaut 164 ②, les deux populations de l'entrée 160 et du
//  code MESURÉ AVANT le correctif, le seuil de la constante que
//  l'application portait déjà (`RADAR_TAGE = 7`).
//
//  LA MESURE D'AVANT, EN PRODUCTION, chunk `index-BnxFKHir.js` (21.08,
//  RETEST P2 l.165) : un seul écran se contredisait. Semis
//  `P-N307-PLANRADAR` (plan `Mo 10.08.26`, `auf Baustelle`, absent de
//  l'inventaire du Lager) → `Zahlen-Cockpit ▸ 📦 Materialwirtschaft`
//  affichait « ⚠ Rückgabe-Radar: 1 » pendant que `Material ▸ Bestand &
//  Radar` affichait « RÜCKGABE-RADAR (0) · alles zurück », et que le
//  digest Leitung du MÊME composant restait muet. Deux autorités, un
//  seul nom.
//
//  LA CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE LIT (au sens
//  exact : personne ne la lit POUR CE QU'ELLE EST). La tuile publiait
//  un nombre sous le nom d'un autre calcul : la direction croyait lire
//  le radar des retours QR et lisait l'âge d'une SEMAINE DE PLAN. Et
//  `radarWert`, qui valorise cette même liste, n'avait aucun lecteur du
//  tout — exporté, testé, appelé nulle part en production.
//
//  DEUX ÉTAGES :
//   UNIT  — la règle par la surface exportée de `material/logic.js` :
//           le nom quitte le calcul du PLAN, sa population ne bouge
//           pas d'une ligne, et rien n'entre dans `offeneRueckgaben`.
//   KETTE — les VRAIS modules voisins, dans les DEUX sens :
//           · AVAL  `material/logic.js#materialKachel` →
//             `modules/koordination/logic.js#abteilungsKacheln` (autre
//             module) : la tuile de la direction porte le nom NEUF, le
//             même nombre, le même `⚠`, la même couleur ;
//           · AMONT `weeks` (le plan) + `bewegungen` (le magasin) →
//             `offeneRueckgaben` : le nom « Rückgabe-Radar » reste à
//             CETTE liste-là, et le semis de plan n'y entre pas — donc
//             `modules/notifications/ereignisse.js` (encore un autre
//             module) reste SILENCIEUX (§39, pas de bruit).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as MAT from "../logic.js";
import {
  RADAR_TAGE, DRAUSSEN_STATUS,
  materialVerlauf, materialBestand, materialKachel,
  offeneRueckgaben, verfolgungKennzahlen, traegerAnteile,
} from "../logic.js";
import { abteilungsKacheln } from "../../koordination/logic.js";
import { rueckgabeFaelligNotifikationen } from "../../notifications/ereignisse.js";
import I18N_AUTO from "../../../i18n.auto.js";

const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const KOORD = readFileSync(new URL("../../koordination/logic.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// Wortlaut 164 ② — le libellé que Wilfrid propose lui-même.
const NEUER_NAME = "Plan: draußen aus Vorwochen";
// Wortlaut 164 ① — le nom qui appartient au SEUL calcul de l'entrée 160.
const ALTER_NAME = "Rückgabe-Radar";

const NOW = new Date("2026-08-21T05:30:00");
const TAG = 86400000;
const vorTagen = (n) => new Date(NOW.getTime() - n * TAG).toISOString();

// ------------------------------------------------------------
//  LE TERRAIN — les DEUX populations, et un cas qui n'est vu que par
//  l'une puis que par l'autre. C'est la mesure du 21.08, rejouée.
// ------------------------------------------------------------

// (1) LA POPULATION DU PLAN. `P-N309-PLANRADAR` est planifié « auf
//     Baustelle » sur une semaine de plan vieille de 11 jours, et il
//     n'existe PAS dans l'inventaire du Lager : le radar QR ne peut
//     structurellement pas le voir (il boucle sur `inventar`).
const weeks = [
  { tag: "10.08-16.08", monday: "2026-08-10",
    blocks: [{
      titles: ["T8-BAU-KASKADE", "", "", "", "", "", ""],
      days: Array.from({ length: 7 }, () => ({ status: "" })),
      mat: [
        { tag: 0, name: "P-N309-PLANRADAR", menge: "2", status: "auf Baustelle" },
        { tag: 1, name: "P-N309-IM-LAGER", menge: "5", status: "im Lager" },
      ],
    }] },
  { tag: "17.08-23.08", monday: "2026-08-17",
    blocks: [{
      titles: ["T12-A", "", "", "", "", "", ""],
      days: Array.from({ length: 7 }, () => ({ status: "" })),
      mat: [{ tag: 0, name: "P-N309-FRISCH", menge: "1", status: "auf Baustelle" }],
    }] },
];

// (2) LA POPULATION QR. `P-N309-Kegel` est à l'inventaire, sorti il y a
//     8 jours et jamais rendu ; sa Baustelle n'est dans aucun plan, donc
//     l'Einsatz n'est PAS fini — il est überfällig par la seule
//     ancienneté (Wortlaut 160 ①). Il n'est planifié nulle part : la
//     tuile du plan ne peut pas le voir.
const ARTIKEL = { id: "a-n309-kegel", name: "P-N309-Kegel", bestand: 10, kategorie: "sonstiges" };
const BEWEGUNGEN = [{
  id: "b-n309-1", artikelId: ARTIKEL.id, typ: "ausgabe", baustelle: "T12-C", menge: 4,
  ts: vorTagen(8), empfaenger: "Alex Nguefack", empfaengerId: "ma-alex",
}];

const planListe = () => MAT.planDraussenVorwochen(materialBestand(materialVerlauf(weeks)), NOW);
const kachel = () => materialKachel(weeks, { inventar: [ARTIKEL], bewegungen: BEWEGUNGEN, now: NOW });
const qrListe = () => offeneRueckgaben([ARTIKEL], BEWEGUNGEN, weeks, NOW, []);

// ------------------------------------------------------------
//  UNIT — la règle, par la surface exportée
// ------------------------------------------------------------
describe("n309 UNIT · le nom quitte le calcul du plan, la liste ne bouge pas", () => {
  it("① le nom « Rückgabe-Radar » n'est plus attaché au calcul du PLAN (Wortlaut 164 ①)", () => {
    expect(MAT.rueckgabeRadar).toBeUndefined();
    expect(typeof MAT.planDraussenVorwochen).toBe("function");
  });

  it("② la POPULATION ne change pas : planifié + dehors + semaine passée (Wortlaut 164 ②)", () => {
    const noms = planListe().map((v) => v.name);
    // Le semis du 21.08 : plan `Mo 10.08`, `auf Baustelle` → compté.
    // `P-N309-FRISCH` (plan du 17.08, 4 jours) → trop récent.
    // `P-N309-IM-LAGER` → pas dans DRAUSSEN_STATUS.
    expect(noms).toEqual(["P-N309-PLANRADAR"]);
    expect(DRAUSSEN_STATUS).toContain("auf Baustelle");
    expect(DRAUSSEN_STATUS).toContain("bei Mitarbeiter");
  });

  it("③ la borne reste celle de l'app : `RADAR_TAGE` jours, jamais un 7 recopié", () => {
    expect(RADAR_TAGE).toBe(7);
    const semaineDe = (iso) => [{ tag: "x", monday: iso,
      blocks: [{ titles: ["T-BORNE", "", "", "", "", "", ""],
        days: Array.from({ length: 7 }, () => ({ status: "" })),
        mat: [{ tag: 0, name: "P-N309-BORNE", menge: "1", status: "auf Baustelle" }] }] }];
    const listePour = (iso) =>
      MAT.planDraussenVorwochen(materialBestand(materialVerlauf(semaineDe(iso))), NOW);
    // Le lundi pile à la limite n'est pas encore « d'une semaine passée » ;
    // un jour de plus l'est. (Comportement d'avant le renommage : ② l'exige.)
    expect(listePour(new Date(NOW.getTime() - RADAR_TAGE * TAG).toISOString())).toHaveLength(0);
    expect(listePour(new Date(NOW.getTime() - (RADAR_TAGE + 1) * TAG).toISOString())).toHaveLength(1);
  });

  it("④ `radarWert` est RETIRÉ — verdict écrit du Wortlaut 164 ④", () => {
    // Motif (consigné au commit et à ABDECKUNG) : aucun lecteur en
    // production ; la seule valeur € du radar affichée à l'écran est
    // calculée sur l'INVENTAIRE (App.jsx `radarW`, prix de l'article),
    // pas sur `matpreise`. Garder un second calcul d'euros sous un nom
    // qui s'en va recréerait exactement le défaut que ce tick supprime.
    expect(MAT.radarWert).toBeUndefined();
    expect(LOGIC).not.toContain("function radarWert");
    // Le motif, lui, RESTE écrit dans le fichier — c'est la clause ④.
    expect(LOGIC).toContain("radarWert");
  });

  it("⑤ RIEN ne disparaît de la vue de la direction : la tuile compte toujours (164 ②)", () => {
    expect(kachel().radar).toBe(1);
    // les 3 lignes de matériel du plan, dehors ou non — inchangé
    expect(kachel().positionen).toBe(3);
  });

  it("⑥ RIEN n'entre dans `offeneRueckgaben` : le semis de PLAN reste invisible du QR (164 ③)", () => {
    const qr = qrListe();
    expect(qr.map((o) => o.name)).not.toContain("P-N309-PLANRADAR");
    // et la liste QR garde intacte SA propre population : 4 pièces dehors
    // depuis 8 jours sur une Baustelle dont aucun plan ne dit la fin.
    expect(qr).toHaveLength(1);
    expect(qr[0]).toMatchObject({ name: "P-N309-Kegel", baustelle: "T12-C", menge: 4,
      ueberfaellig: true, einsatzVorbei: false, zuLangeDraussen: true });
  });

  it("⑦ GARDE DE SOURCE : `material/logic.js` ne porte plus le nom de l'autre liste", () => {
    expect(LOGIC).not.toContain("rueckgabeRadar");
    // Et l'en-tête du calcul du plan DIT où le nom est parti : sans ce
    // renvoi, un lecteur pressé recréera la collision dans six mois.
    const i = LOGIC.indexOf("export function planDraussenVorwochen");
    expect(i).toBeGreaterThan(0);
    const entete = LOGIC.slice(Math.max(0, i - 2200), i);
    expect(entete).toContain("offeneRueckgaben");
    expect(entete).toContain("164");
  });
});

// ------------------------------------------------------------
//  KETTE — les VRAIS modules voisins, dans les DEUX sens
// ------------------------------------------------------------
describe("n309 KETTE · la tuile de la direction et le radar du magasin", () => {
  it("⑧ AVAL `materialKachel` → `koordination#abteilungsKacheln` : la tuile porte le nom NEUF", () => {
    const k = kachel();
    const kacheln = abteilungsKacheln({
      material: { positionen: k.positionen, radar: k.radar, nachbestellen: k.nachbestellen },
    });
    const tuile = kacheln.find((c) => c.rolle === "material");
    expect(tuile.metriken.map((m) => m.label)).toContain(NEUER_NAME);
    expect(tuile.metriken.map((m) => m.label)).not.toContain(ALTER_NAME);
    // Aucune autre tuile du cockpit ne reprend le nom non plus.
    expect(JSON.stringify(kacheln)).not.toContain(ALTER_NAME);
  });

  it("⑨ le NOMBRE, le `⚠` et la couleur sont INCHANGÉS (Wortlaut 164 ②)", () => {
    const k = kachel();
    const metrik = (radar) => abteilungsKacheln({ material: { positionen: k.positionen, radar, nachbestellen: 0 } })
      .find((c) => c.rolle === "material");
    const alarme = metrik(k.radar);
    expect(alarme.metriken.find((m) => m.label === NEUER_NAME)).toMatchObject(
      { wert: planListe().length, alarm: true });
    expect(alarme.farbe).toBe("rot");
    const muet = metrik(0);
    expect(muet.metriken.find((m) => m.label === NEUER_NAME)).toMatchObject({ wert: 0, alarm: false });
    expect(muet.farbe).toBe("gruen");
  });

  it("⑩ AMONT le nom « Rückgabe-Radar » reste au calcul de l'entrée 160, et à lui seul", () => {
    // L'autorité QR ne connaît QUE ses mouvements : elle ignore le semis du
    // plan et compte SA position en retard. Les deux nombres diffèrent — et
    // c'est légitime dès l'instant où ils ne portent plus le même nom.
    expect(verfolgungKennzahlen([ARTIKEL], BEWEGUNGEN, weeks, NOW, []).ueberfaellig).toBe(1);
    expect(kachel().radar).toBe(1);
    expect(qrListe().map((o) => o.name)).toEqual(["P-N309-Kegel"]);
    expect(planListe().map((v) => v.name)).toEqual(["P-N309-PLANRADAR"]);
  });

  it("⑪ §39 PAS DE BRUIT : la population du PLAN ne relance personne (autre module)", () => {
    const traeger = (o) => traegerAnteile(BEWEGUNGEN, { artikelId: o.artikelId, baustelle: o.baustelle });
    const notifs = rueckgabeFaelligNotifikationen(qrListe().filter((o) => o.ueberfaellig), traeger);
    // Le matériel du plan n'a ni `artikelId`, ni porteur, ni geste de retour :
    // aucune relance ne peut le nommer. La seule position QR en retard l'est
    // par l'ANCIENNETÉ, sur un Einsatz encore ouvert : l'HOMME reste muet
    // (Wortlaut 163 ①) — mais depuis le n°357 (« q10a », Wortlaut 172) la
    // DISPO entend ce cas-là, au motif exact des 7 jours.
    expect(JSON.stringify(notifs)).not.toContain("P-N309-PLANRADAR");
    expect(notifs.filter((n) => String(n.an).startsWith("ma:")),
      "aucun homme n'est sommé sur l'ancienneté").toHaveLength(0);
    const dispo = notifs.filter((n) => String(n.an) === "dispo:material");
    expect(dispo).toHaveLength(1);
    expect(dispo[0].text).toContain("seit über 7 Tagen draußen (Einsatz läuft noch)");
  });

  it("⑫ GARDE DE SOURCE croisée : un seul fichier peut encore afficher ce nom", () => {
    // Aucune CHAÎNE D'ÉCRAN du cockpit ne porte plus le nom (les commentaires
    // du fichier, eux, doivent au contraire dire où il est parti — ⑦).
    expect(KOORD).not.toContain(`"${ALTER_NAME}"`);
    expect(KOORD).toContain(`"${NEUER_NAME}"`);
    expect(KOORD).toContain("planDraussenVorwochen");
    // L'écran du magasin garde le nom ET le calcul de l'entrée 160.
    expect(APP).toContain("RÜCKGABE-RADAR (");
    expect(APP).toContain("offeneRueckgaben(mat.inventar,mat.bewegungen,data.weeks,heute).filter(r=>r.ueberfaellig)");
  });

  it("⑬ le libellé neuf est traduit dans les 5 langues non allemandes", () => {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      const t = I18N_AUTO[lang] && I18N_AUTO[lang][NEUER_NAME];
      expect(typeof t, lang).toBe("string");
      expect(t.length, lang).toBeGreaterThan(0);
      expect(t, lang).not.toBe(NEUER_NAME);
    }
  });
});
