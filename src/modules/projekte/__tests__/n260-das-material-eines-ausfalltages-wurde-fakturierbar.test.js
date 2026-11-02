// ============================================================
//  n°260 — LE MATÉRIEL D'UN JOUR SANS PERSONNE ENTRAIT DANS L'IST DU PROJET,
//          ET EN RESSORTAIT FACTURABLE AU CLIENT.
//
//  MESURÉ EN PRODUCTION le 18.08 (chunk `index-CUBvK4ZI.js`), preuve
//  différentielle jouée d'une seule main sur `P-TEST13-BAU · KW 10 ·
//  08.03-14.03.27`, deux positions du MÊME article :
//        · lundi 08.03.27   P-N260-KABEL · Mg. 5
//        · mardi 09.03.27   P-N260-KABEL · Mg. 2
//
//    A · les deux jours ordinaires
//        Projekte ▸ P-N260-PROJEKT ▸ NACHTRAG-KANDIDATEN (1)
//          MATERIAL ÜBER SOLL — « P-N260-KABEL: 7 Stück geplant, 3 vereinbart »
//
//    B · le lundi passe à `Ausfallschicht bezahlt` (rien d'autre ne bouge)
//        Wochenbilanz KW 10 § 06 MATERIAL IM EINSATZ :
//          DIENSTAG · P-N260-KABEL · Mg. 2          ← le lundi a disparu
//        Projekte ▸ P-N260-PROJEKT, au même instant :
//          MATERIAL ÜBER SOLL — « P-N260-KABEL: 7 Stück geplant, 3 vereinbart »
//                                                   ← les 5 du lundi sont là
//        …et le bouton `⚖ Als Nachtrag erfassen` a produit le Nachtrag
//        `N-001 · ERFASST · Material über Soll · 4 Stück`, avec son
//        `📄 PDF (für den Kunden)` (Josan_Nachtrag_P-N260-N-001_2026-08-18.pdf).
//
//  Deux lecteurs de la MÊME donnée, deux réponses : 2 contre 7. Et celui qui
//  se trompe est celui qui envoie la facture.
//
//  LE SOLL — il ne vient pas de l'implémentation mesurée :
//  Wortlaut n°116 (06.08.2026), verbatim : « lorsque un schicht est storniert
//  ou manuellement gelöscht..tout ce qui concerne le schicht doit etre
//  storniert ou geloscht dans toute l application ». La maison a écrit la
//  règle sous son nom métier — `niemandVorOrt` (woche.js l. 487), à qui
//  `keinMaterialAusgang` délègue : « personne n'est allé sur le chantier, donc
//  aucun matériel n'en sort », et cela vaut pour TOUS les Ausfall, y compris
//  BEZAHLT (la Schicht est payée ; le chantier, lui, n'a pas eu lieu).
//
//  LA CAUSE — famille (ii), une valeur lue à moitié.
//  `projektIst` LISAIT bien `b.days[m.tag].status`, mais ne le comparait
//  qu'au mot exact « Storniert » (logic.js l. 175). Le commentaire d'audit
//  posé juste au-dessus disait pourtant l'enjeu depuis le 06.08 : « On
//  proposait de facturer au client le matériel d'un chantier qui n'a pas eu
//  lieu ». Quatre lecteurs appliquaient déjà la règle entière — Wochenbilanz
//  § 06, `stornoMaterial`, la liste de pénurie, le volet Material du Postfach
//  (n°259) ; ce cinquième n'en retenait qu'un statut sur deux.
//
//  CE QUE LE CORRECTIF NE FAIT PAS : il ne touche NI aux heures (un Ausfall
//  ne comptait déjà pas ses heures), NI au candidat `Ausfallschicht (bezahlt)`
//  — « quand il y a le Ausfallschicht ça coupe toujours » (n°108) reste vrai :
//  ce qui est dû au titre de l'annulation se facture, le matériel qui n'est
//  jamais sorti ne se facture pas.
//
//  DEUX ÉTAGES, comme l'exige la campagne :
//   UNIT  — la règle par la surface exportée du module, contre-épreuve
//           comprise (un jour ordinaire garde son matériel) et garde de
//           non-régression sur l'unité (JOSAN-P1-030).
//   KETTE — les VRAIS modules voisins, dans les deux sens :
//           · material → projekte : `materialVerlauf` + `stornoMaterial`
//             (module Material) désignent la position dont la sortie est
//             annulée ; l'Ist du projet doit retirer EXACTEMENT celle-là —
//             une seule règle, lue de deux côtés, jamais recopiée ;
//           · projekte → export : le document CLIENT (`nachtragDokument`,
//             projekte/export.js) ne peut plus porter la ligne matériel du
//             jour sans personne, et porte toujours celle d'un jour ordinaire.
// ============================================================
import { describe, it, expect } from "vitest";
import { projektIst, nachtragKandidaten } from "../logic.js";
import { nachtragDokument } from "../export.js";
import { materialVerlauf, stornoMaterial } from "../../material/logic.js";

const MONTAG = "2027-03-08";                       // KW 10 · 08.03-14.03.27
const BAUSTELLE = "P-TEST13-BAU";
const ARTIKEL = "P-N260-KABEL";

const projekt = {
  id: "p-n260", titel: "P-N260-PROJEKT", pnr: "P-N260", kunde: "",
  baustellen: [BAUSTELLE], anrs: [],
  sollMaterial: [{ name: ARTIKEL, menge: 3 }],
};

/** La semaine mesurée : lundi et mardi portent le même article ;
 *  `montag` = le statut du jour du lundi, la SEULE chose qui bouge. */
const woche = (montag, mat = [
  { tag: 0, name: ARTIKEL, menge: "5", status: "", standort: "" },
  { tag: 1, name: ARTIKEL, menge: "2", status: "", standort: "" },
]) => ({
  tag: "08.03-14.03.27", monday: MONTAG,
  blocks: [{
    titles: [BAUSTELLE, BAUSTELLE, BAUSTELLE, "", "", "", ""],
    days: Array.from({ length: 7 }, (_, d) => ({
      uhrzeit: d < 3 ? "07:00-15:00" : "", kunde: "", anr: "",
      status: d === 0 ? montag : "",
    })),
    // un seul homme, le lundi : c'est lui qui rattache le Kasten au projet.
    pers: [{ perDay: { 0: { gemeldet: "P-TEST13-MA", funktion: "150 SA" } } }],
    mat,
  }],
});

const ist = (montag, mat) => projektIst({ weeks: [woche(montag, mat)], projekt });
const mengeVon = (i, name = ARTIKEL) => (i.material || {})[name];

// ============================================================
//  UNIT — le jour sans personne ne fournit plus de matériel à facturer
// ============================================================
describe("n260 UNIT — l'Ist du projet ne prend que le matériel des jours qui ont eu lieu", () => {
  it("① AUSFALLSCHICHT BEZAHLT : le matériel du lundi sort de l'Ist, celui du mardi reste", () => {
    const i = ist("Ausfallschicht bezahlt");
    expect(mengeVon(i), "5 du lundi (Ausfall) + 2 du mardi = 7 avant le correctif").toBe(2);
  });

  it("② AUSFALLSCHICHT UNBEZAHLT : même règle, même verdict", () => {
    expect(mengeVon(ist("Ausfallschicht unbezahlt"))).toBe(2);
  });

  it("③ STORNIERT : le comportement acquis au n°116 est conservé", () => {
    expect(mengeVon(ist("Storniert"))).toBe(2);
  });

  it("④ CONTRE-ÉPREUVE — deux jours ordinaires : les 7 pièces comptent bien", () => {
    expect(mengeVon(ist("")), "état A mesuré à l'écran").toBe(7);
    expect(mengeVon(ist("Erfolgreich")), "un jour réussi n'annule rien").toBe(7);
  });

  it("⑤ un jour PROBLEM/KRITISCH n'est pas un jour annulé : le matériel reste", () => {
    expect(mengeVon(ist("Problem"))).toBe(7);
    expect(mengeVon(ist("Kritisch"))).toBe(7);
  });

  it("⑥ les HEURES et le candidat AUSFALL ne bougent pas — n°108 reste vrai", () => {
    const i = ist("Ausfallschicht bezahlt");
    expect(i.schichten, "un Ausfall ne comptait déjà pas ses heures").toBe(0);
    expect(i.gesamtStunden).toBe(0);
    expect(i.ausfaelle).toHaveLength(1);
    expect(i.ausfaelle[0].bezahlt, "« quand il y a le Ausfallschicht ça coupe toujours »").toBe(true);
  });

  it("⑦ JOSAN-P1-030 — l'unité reste portée par la clé, jour annulé ou non", () => {
    const mat = [
      { tag: 0, name: ARTIKEL, menge: "400", einheit: "Meter" },
      { tag: 1, name: ARTIKEL, menge: "2", einheit: "Rolle" },
    ];
    const normal = ist("", mat);
    expect(normal.material[`${ARTIKEL}\u0000Meter`]).toBe(400);
    expect(normal.material[`${ARTIKEL}\u0000Rolle`]).toBe(2);
    const ausfall = ist("Ausfallschicht bezahlt", mat);
    expect(ausfall.material[`${ARTIKEL}\u0000Meter`], "les mètres du jour annulé partent").toBeUndefined();
    expect(ausfall.material[`${ARTIKEL}\u0000Rolle`], "les rouleaux du mardi restent").toBe(2);
  });
});

// ============================================================
//  KETTE — material → projekte → document client
// ============================================================
describe("n260 KETTE amont — le module Material désigne, le projet retire la MÊME position", () => {
  it("⑧ `stornoMaterial` nomme le lundi ; l'Ist du projet perd exactement sa quantité", () => {
    const w = woche("Ausfallschicht bezahlt");
    const verlauf = materialVerlauf([w], { inventar: [], bewegungen: [], rueckgaben: [] });
    const ohneAusgang = stornoMaterial(verlauf);

    expect(verlauf, "le module Material voit les deux positions").toHaveLength(2);
    expect(ohneAusgang, "…et n'en annule qu'une : celle du lundi").toHaveLength(1);
    expect(ohneAusgang[0].dtag).toBe(0);
    expect(ohneAusgang[0].baustelle).toBe(BAUSTELLE);

    const gesamt = verlauf.reduce((s, v) => s + (+v.menge || 0), 0);          // 7
    const annulliert = ohneAusgang.reduce((s, v) => s + (+v.menge || 0), 0);  // 5
    expect(gesamt).toBe(7);
    expect(annulliert).toBe(5);
    // LA CHARNIÈRE, aux deux bouts : ce que Material retire, le projet le retire.
    expect(mengeVon(projektIst({ weeks: [w], projekt }))).toBe(gesamt - annulliert);
  });

  it("⑨ jour ordinaire : le module Material n'annule rien, le projet garde tout", () => {
    const w = woche("");
    const verlauf = materialVerlauf([w], { inventar: [], bewegungen: [], rueckgaben: [] });
    expect(stornoMaterial(verlauf), "rien n'est annulé ici").toHaveLength(0);
    expect(mengeVon(projektIst({ weeks: [w], projekt }))).toBe(7);
  });
});

describe("n260 KETTE aval — le document du client ne peut plus porter ce matériel", () => {
  const dokumentAus = (kandidat) => nachtragDokument({
    projekt,
    nachtrag: { nr: "N-001", status: "erfasst", typLabel: kandidat.typLabel,
      betreff: kandidat.betreff, menge: kandidat.menge, einheit: kandidat.einheit,
      betrag: kandidat.betrag, begruendung: "" },
  });
  const positionen = (dok) => dok.bloecke.find((b) => b.typ === "tabelle" && b.titel === "POSITION").zeilen;

  it("⑩ jour ORDINAIRE : le candidat matériel existe et s'imprime chez le client", () => {
    const kand = nachtragKandidaten({ projekt, ist: ist("") });
    const mat = kand.find((k) => k.typ === "material");
    expect(mat, "7 > 3 : la machine propose").toBeTruthy();
    expect(mat.betreff).toBe(`${ARTIKEL}: 7 Stück geplant, 3 vereinbart`);
    expect(mat.menge).toBe(4);
    const zeilen = positionen(dokumentAus(mat));
    expect(zeilen[0][1]).toBe(`${ARTIKEL}: 7 Stück geplant, 3 vereinbart`);
    expect(zeilen[0][2]).toBe("4 Stück");
  });

  it("⑪ jour AUSFALL BEZAHLT : plus AUCUN candidat matériel — 2 ≤ 3, rien à facturer", () => {
    const kand = nachtragKandidaten({ projekt, ist: ist("Ausfallschicht bezahlt") });
    expect(kand.filter((k) => k.typ === "material"),
      "le document client ne peut plus naître de ce matériel").toHaveLength(0);
  });

  it("⑫ …mais le Nachtrag DÛ pour l'annulation, lui, part toujours au client", () => {
    const kand = nachtragKandidaten({ projekt, ist: ist("Ausfallschicht bezahlt") });
    const ausfall = kand.find((k) => k.typ === "ausfall");
    expect(ausfall, "n°108 : « ça coupe toujours »").toBeTruthy();
    expect(ausfall.betreff).toContain("2027-03-08");
    expect(ausfall.betreff).toContain(BAUSTELLE);
    expect(positionen(dokumentAus(ausfall))[0][0]).toBe("Ausfallschicht (bezahlt)");
  });

  it("⑬ un Soll dépassé par le SEUL jour ordinaire reste facturable", () => {
    const maigre = { ...projekt, sollMaterial: [{ name: ARTIKEL, menge: 1 }] };
    const i = projektIst({ weeks: [woche("Ausfallschicht bezahlt")], projekt: maigre });
    const kand = nachtragKandidaten({ projekt: maigre, ist: i });
    const mat = kand.find((k) => k.typ === "material");
    expect(mat.betreff, "2 planifiées pour 1 convenue — l'écart réel demeure")
      .toBe(`${ARTIKEL}: 2 Stück geplant, 1 vereinbart`);
    expect(mat.menge).toBe(1);
  });
});
