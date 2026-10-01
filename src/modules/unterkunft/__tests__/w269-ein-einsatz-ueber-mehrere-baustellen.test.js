// ============================================================
//  01.10.2026 — PLUSIEURS BAUSTELLEN PROCHES, UN SEUL SÉJOUR. Dernier des
//  cas ouverts du §8 du concept Unterkunft et Tankgeld qui coûte de l'argent.
//
//  LE TROU, MESURÉ AVANT D'ÊTRE ÉCRIT, et il tombe exactement sur l'exemple
//  que la Chefin a nommé. Un homme, une semaine, deux chantiers du même code
//  postal : lundi et mardi sur l'un, mercredi à vendredi sur l'autre, 100 €
//  de Tank par jour. Ce que l'app voyait, dossier par dossier : 2 jours et
//  200 € d'un côté, 3 jours et 300 € de l'autre. Ce que l'homme vit : CINQ
//  jours d'affilée et 500 € sur la semaine.
//
//  Deux conséquences, les deux au cœur de la clause 269 :
//    ① LE REPOS NE PARLAIT JAMAIS. Le seuil est de cinq jours d'affilée ;
//       deux et trois ne l'atteignent pas. L'homme qui roule du lundi au
//       vendredi passait sans un mot, alors que la clause 269 ④ existe pour
//       lui.
//    ② L'URGENCE N'ÉTAIT JAMAIS ATTEINTE. Le seuil est de 400 € dans la
//       semaine (clause 273 ①). Chaque dossier plafonnait à 200 et à 300 :
//       « au lieu de payer 500 € de Tank en une semaine à un Mitarbeiter »,
//       mot pour mot le cas de la Chefin, restait un simple avertissement.
//
//  CE QUE LE BANC MESURE AUSSI, parce qu'une correction se juge par ce
//  qu'elle NE fait pas : le Verbund ne se forme pas entre chantiers
//  éloignés, ni sans adresse (on n'invente pas une proximité), ni pour un
//  homme sur un seul chantier, et il ne FUSIONNE pas les dossiers. Chaque
//  raison dit qu'elle parle du séjour entier, pour que deux dossiers
//  affichant « 500 € » ne se lisent pas mille.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »), chantiers
//  « Musterstadt ».
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { nahBeieinander, verbundeBilden, verbundVon, verbundSignal, verbundTank, VERBUND_NAEHE } from "../verbund.js";
import { planSignal, tagesKosten } from "../tankgeld.js";

const MA = "Jonas Muster";
const AUTRE = "Lena Muster";
const A = "Musterstadt Nord";
const B = "Musterstadt West";
const LOIN = "Fernstadt Hbf";
const REGELN = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 };

// Deux chantiers du MÊME code postal, et un troisième à l'autre bout.
const ADR = {
  [A]: "Musterweg 1, 55232 Musterstadt",
  [B]: "Musterallee 9, 55232 Musterstadt",
  [LOIN]: "Bahnhofplatz 2, 01067 Fernstadt",
};
const TAGE_A = ["2099-10-05", "2099-10-06"];
const TAGE_B = ["2099-10-07", "2099-10-08", "2099-10-09"];
const fall = (name, baustelle, tage) => ({ mitarbeiterName: name, baustelle, tage });
const FAELLE = [fall(MA, A, TAGE_A), fall(MA, B, TAGE_B)];

describe("« Proche », et la même notion que la mémoire des logements", () => {
  it("deux chantiers du même code postal sont au même endroit", () => {
    expect(nahBeieinander(A, B, ADR)).toBe("nah");
  });

  it("un chantier à l'autre bout du pays n'est pas proche", () => {
    expect(nahBeieinander(A, LOIN, ADR)).toBe(null);
  });

  it("sans adresse, on n'invente pas une proximité : null, et null n'est pas « loin »", () => {
    expect(nahBeieinander(A, B, {})).toBe(null);
    expect(nahBeieinander(A, B, { [A]: ADR[A] })).toBe(null);
  });

  it("le même chantier n'est pas un Verbund avec lui-même", () => {
    expect(nahBeieinander(A, A, ADR)).toBe(null);
    expect(nahBeieinander(A, " musterstadt nord ", ADR)).toBe(null);
  });

  it("les degrés retenus sont ceux du module, pas un seuil neuf", () => {
    expect(VERBUND_NAEHE).toEqual(["nah", "mittel"]);
  });
});

describe("Le séjour se forme, et seulement quand il a lieu d'être", () => {
  it("deux chantiers proches du même homme font UN séjour de cinq jours", () => {
    const v = verbundeBilden({ faelle: FAELLE, baustellenAdr: ADR });
    expect(v).toHaveLength(1);
    expect(v[0].mitarbeiterName).toBe(MA);
    expect(v[0].baustellen).toEqual([A, B].sort());
    expect(v[0].tage).toHaveLength(5);
    expect(v[0].folge.laenge).toBe(5);
    expect(v[0].naehe).toBe("nah");
  });

  it("un homme sur UN seul chantier n'a pas de séjour groupé", () => {
    const v = verbundeBilden({ faelle: [fall(MA, A, TAGE_A)], baustellenAdr: ADR });
    expect(v).toEqual([]);
  });

  it("deux chantiers ÉLOIGNÉS ne se groupent pas", () => {
    const v = verbundeBilden({ faelle: [fall(MA, A, TAGE_A), fall(MA, LOIN, TAGE_B)], baustellenAdr: ADR });
    expect(v).toEqual([]);
  });

  it("les séjours de DEUX hommes ne se mélangent pas", () => {
    const v = verbundeBilden({ faelle: [...FAELLE, fall(AUTRE, A, TAGE_A), fall(AUTRE, B, TAGE_B)],
      baustellenAdr: ADR });
    expect(v).toHaveLength(2);
    expect(v.map((x) => x.mitarbeiterName).sort()).toEqual([AUTRE, MA].sort());
    for (const x of v) expect(x.baustellen).toEqual([A, B].sort());
  });

  it("le groupement est transitif, et il dit le degré le plus LOIN du groupe", () => {
    const C = "Nachbarstadt Ost";
    const adr = { ...ADR, [C]: "Nachbarweg 3, 55999 Nachbarstadt" };
    const v = verbundeBilden({ faelle: [...FAELLE, fall(MA, C, ["2099-10-10"])], baustellenAdr: adr });
    expect(v).toHaveLength(1);
    expect(v[0].baustellen).toHaveLength(3);
    // A et B sont au même endroit, C est dans la même région : dire « même
    // endroit » pour les trois serait plus beau que vrai.
    expect(v[0].naehe).toBe("mittel");
  });

  it("un dossier retrouve SON séjour, et un dossier étranger n'en trouve aucun", () => {
    const v = verbundeBilden({ faelle: FAELLE, baustellenAdr: ADR });
    expect(verbundVon(v, fall(MA, A, TAGE_A))).not.toBe(null);
    expect(verbundVon(v, fall(MA, LOIN, TAGE_A))).toBe(null);
    expect(verbundVon(v, fall(AUTRE, A, TAGE_A))).toBe(null);
    expect(verbundVon(v, null)).toBe(null);
  });
});

describe("Le trou que la correction ferme, mesuré des deux côtés", () => {
  const verbund = verbundeBilden({ faelle: FAELLE, baustellenAdr: ADR })[0];

  it("CE QUE CHAQUE DOSSIER VOYAIT : le repos ne parle pas, l'urgence non plus", () => {
    for (const [tage, tank] of [[TAGE_A, 200], [TAGE_B, 300]]) {
      const k = tagesKosten({ verlaufProTag: tank / tage.length, regeln: REGELN });
      const s = planSignal({ proTag: k.proTag, planTage: tage.length, kostenQuelle: k.quelle, regeln: REGELN });
      // Le coût parle bien sur chaque bout : ce n'est pas lui qui manquait.
      expect(s.familien).toContain("kosten");
      // Mais jamais le repos, et jamais l'urgence.
      expect(s.familien).not.toContain("ruhe");
      expect(s.stark).toBe(false);
    }
  });

  it("① LE REPOS PARLE sur le séjour : cinq jours d'affilée, et il le dit", () => {
    const s = verbundSignal({ verbund, tankEuro: 500, regeln: REGELN });
    expect(s.aktiv).toBe(true);
    expect(s.familien).toContain("ruhe");
    expect(s.tage).toBe(5);
    const ligne = s.gruende.find((g) => /Tage in Folge/.test(g));
    expect(ligne).toMatch(/ganzen Einsatz/);
  });

  it("② L'URGENCE EST ATTEINTE : 500 € sur la semaine, le cas de la Chefin", () => {
    const s = verbundSignal({ verbund, tankEuro: 500, regeln: REGELN });
    expect(s.familien).toContain("kosten");
    expect(s.stark).toBe(true);
    expect(s.tankEuro).toBe(500);
    const ligne = s.gruende.find((g) => /Tank über den ganzen Einsatz/.test(g));
    expect(ligne).toMatch(/500,00 €/);
    // La phrase dit POURQUOI personne ne l'avait vu.
    expect(ligne).toMatch(/je Baustelle einzeln bleibt jeder Betrag unter der Schwelle/);
  });

  it("chaque raison NOMME les chantiers du séjour : deux dossiers ne font pas mille euros", () => {
    const s = verbundSignal({ verbund, tankEuro: 500, regeln: REGELN });
    for (const g of s.gruende) {
      expect(g).toMatch(/Einsatz/);
      expect(g).toContain(A);
      expect(g).toContain(B);
    }
  });

  it("TANK NON LU : seule la famille Repos parle, et null n'est pas zéro", () => {
    const s = verbundSignal({ verbund, tankEuro: null, regeln: REGELN });
    expect(s.tankEuro).toBe(null);
    expect(s.familien).toContain("ruhe");
    expect(s.familien).not.toContain("kosten");
  });

  it("sous les seuils, le séjour ne fabrique aucun signal à lui seul", () => {
    const court = verbundeBilden({
      faelle: [fall(MA, A, ["2099-10-05"]), fall(MA, B, ["2099-10-06"])], baustellenAdr: ADR })[0];
    const s = verbundSignal({ verbund: court, tankEuro: 40, regeln: REGELN });
    expect(s.aktiv).toBe(false);
    expect(s.gruende).toEqual([]);
  });

  it("sans séjour, aucune ligne : le signal ne parle pas d'un groupe qui n'existe pas", () => {
    expect(verbundSignal({ verbund: null, tankEuro: 500, regeln: REGELN }).aktiv).toBe(false);
    expect(verbundSignal({ verbund: { baustellen: [A], folge: { laenge: 9 } }, tankEuro: 900,
      regeln: REGELN }).aktiv).toBe(false);
  });
});

// ============================================================
//  CE QUE LA CORRECTION NE FAIT PAS, épinglé pour que personne ne le fasse
//  par inadvertance : elle ne fusionne pas les dossiers. Une décision et une
//  Zuordnung appartiennent à UNE Baustelle ; fusionner obligerait à choisir
//  laquelle porte le logement, et ce choix est une question de conception.
// ============================================================
const lis = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("Le séjour est un FAIT à côté des dossiers, pas une fusion", () => {
  it("le module le dit lui-même, en toutes lettres", () => {
    const src = lis("../verbund.js");
    // Le retour à la ligne du commentaire ne doit pas entrer dans la mesure :
    // on normalise les blancs, sinon l'assertion épingle la MISE EN PAGE du
    // commentaire et rougit au premier reformatage.
    expect(src.replace(/\s+/g, " ")).toMatch(/Il ne FUSIONNE pas les \/\/ dossiers/);
  });

  it("et il ne touche ni au repository des décisions ni à celui des Zuordnungen", () => {
    const src = lis("../verbund.js");
    // On vise l'APPEL, pas le mot : l'en-tête nomme
    // `unterkunftZuordnungRepository` justement pour dire qu'il ne l'emploie
    // pas. Une assertion sur le mot rougissait sur sa propre explication.
    const code = src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code).not.toMatch(/Repository\s*\./);
    expect(code).not.toMatch(/import .*repository/i);
    // Et il n'écrit rien : une fonction pure n'a pas d'await.
    expect(code).not.toMatch(/\bawait\b/);
  });

  it("« proche » vient de lib/geo.js, et d'un seul endroit", () => {
    const src = lis("../verbund.js");
    expect(src).toMatch(/import \{ naehe \} from "\.\.\/\.\.\/lib\/geo\.js"/);
    // Aucun nombre de kilomètres codé ici : le seuil est celui du module.
    expect(src).not.toMatch(/km\s*[<>]=?\s*\d/);
  });
});

// ============================================================
//  LE TANK DU SÉJOUR, borné par ses chantiers et par ses jours.
//  `tankDerWoche` ne sait sommer que sur UNE Baustelle et une semaine ISO :
//  c'est exactement ce qui laissait les 500 € invisibles.
// ============================================================
describe("Le Tank se somme sur le séjour, pas sur un bout", () => {
  const verbund = verbundeBilden({ faelle: FAELLE, baustellenAdr: ADR })[0];
  const anfr = (id, tag, bs, betrag, o = {}) => ({ id, maId: "ma-1", name: MA,
    schichtInfo: { baustelle: bs }, status: "ausgezahlt",
    createdAt: `${tag}T08:00:00.000Z`, betragVorschlag: betrag, betragFreigegeben: betrag, ...o });
  const ANFRAGEN = [
    ...TAGE_A.map((t, i) => anfr("a" + i, t, A, 100)),
    ...TAGE_B.map((t, i) => anfr("b" + i, t, B, 100)),
  ];

  it("les cinq demandes des DEUX chantiers font les 500 € du séjour", () => {
    const t = verbundTank({ verbund, anfragen: ANFRAGEN, maId: "ma-1", maName: MA });
    expect(t.summe).toBe(500);
    expect(t.anzahl).toBe(5);
  });

  it("une demande d'un chantier HORS du séjour n'y entre pas", () => {
    const t = verbundTank({ verbund,
      anfragen: [...ANFRAGEN, anfr("z", TAGE_A[0], LOIN, 900)], maId: "ma-1", maName: MA });
    expect(t.summe).toBe(500);
  });

  it("une demande d'un JOUR hors du séjour n'y entre pas non plus", () => {
    const t = verbundTank({ verbund,
      anfragen: [...ANFRAGEN, anfr("z", "2099-11-20", A, 900)], maId: "ma-1", maName: MA });
    expect(t.summe).toBe(500);
  });

  it("une demande d'un AUTRE homme n'y entre pas", () => {
    const t = verbundTank({ verbund,
      anfragen: [...ANFRAGEN, { ...anfr("z", TAGE_A[0], A, 900), maId: "ma-9", name: AUTRE }],
      maId: "ma-1", maName: MA });
    expect(t.summe).toBe(500);
  });

  it("un refus et une Besonderheit ne comptent pas", () => {
    const t = verbundTank({ verbund,
      anfragen: [...ANFRAGEN, anfr("r", TAGE_A[0], A, 900, { status: "abgelehnt" }),
        anfr("b9", TAGE_A[0], A, 900, { besonderheit: true })],
      maId: "ma-1", maName: MA });
    expect(t.summe).toBe(500);
  });

  it("DEMANDES NON LUES : null, et null n'est pas « zéro euro »", () => {
    expect(verbundTank({ verbund, anfragen: null, maId: "ma-1", maName: MA })).toBe(null);
    expect(verbundTank({ verbund, anfragen: [], maId: "ma-1", maName: MA }).summe).toBe(0);
  });

  it("et c'est ce montant qui rend l'urgence : 500 € là où chaque bout plafonnait", () => {
    const t = verbundTank({ verbund, anfragen: ANFRAGEN, maId: "ma-1", maName: MA });
    const s = verbundSignal({ verbund, tankEuro: t.summe, regeln: REGELN });
    expect(s.stark).toBe(true);
    expect(s.tankEuro).toBe(500);
  });
});
