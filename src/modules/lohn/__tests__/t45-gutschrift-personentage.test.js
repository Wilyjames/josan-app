// ============================================================
//  T45 — LE CRÉDIT AZK D'UN JOUR D'ABSENCE VAUT CE QUE LA PERSONNE
//  AURAIT TRAVAILLÉ CE JOUR-LÀ.
//
//  Fiche : travail/M3/fiches/45/stundenkonto-gutschrift-personne.md
//  Règle de paie (M5, verdict 20261117T013559Z-M5-M3_ma-a-jrnr) : principe du
//  « Lohnausfall » — férié EFZG § 2, maladie EFZG § 4 ; pour le congé, le
//  salaire suit BUrlG § 11, mais pour le COMPTE D'HEURES un jour de congé vaut
//  le temps prévu de la personne ce jour-là. Donc h/AT un jour travaillé, 0
//  sinon. C'est une règle de paie de la maison, pas un avis juridique.
//
//  Les trois formes de l'erreur d'avant (fiche § 3), toutes ROUGES ici avant
//  le code, et toutes neutres clé éteinte :
//   (A) un jour d'absence QUI EST un jour travaillé : crédité h/5 au lieu de
//       h/AT — il manque h × (1/AT − 1/5) ;
//   (B) un jour d'absence lun–ven qui N'EST PAS un jour travaillé : crédité
//       h/5 au lieu de 0 — offert h/5 ;
//   (C) le samedi : `urlaubstageListe` n'en rend jamais, donc un férié ou un
//       congé du samedi n'est JAMAIS crédité, même à qui travaille le samedi.
//
//  La paire :58 / :61 est une IDENTITÉ COMPTABLE — 5 jours × h/5 = h = le Soll
//  de la semaine. Les DEUX termes bougent ensemble ou aucun (banc ③).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { urlaubstageListeLunVen } from "../../../lib/arbeitstage.js";
import { abwesenheitsTage, stundenkontoGutschrift,
  GUTSCHRIFT_PERSONENTAGE_SCHALTER, gutschriftPersonentageSetzen } from "../stundenkontoGutschrift.js";
import { urlaubRegelTageSetzen } from "../../../lib/arbeitstage.js";
import { urlaubRegelSetzen } from "../../../lib/urlaubRegel.js";

const WT = "1.6-7.6.26";                 // lundi 01.06.2026 → dimanche 07.06.2026
const MO = "2026-06-01", DI = "2026-06-02", MI = "2026-06-03";
const FR = "2026-06-05", SA = "2026-06-06";
const BIS = new Date(2026, 5, 8);        // lundi suivant, exclu
const ZIEL = 40;

const tag = (iso) => ({ weekTag: WT, date: new Date(`${iso}T12:00:00`) });
const WT2 = "8.6-14.6.26";               // lundi 08.06.2026 → dimanche 14.06.2026
const MO2 = "2026-06-08", DI2 = "2026-06-09", FR2 = "2026-06-12";
const tag2 = (iso) => ({ weekTag: WT2, date: new Date(`${iso}T12:00:00`) });
const gut2 = (sd, ma, gearbeitet, feiertage, antraege = []) =>
  stundenkontoGutschrift(sd, ma, gearbeitet.map(tag2),
    abwesenheitsTage({ ma, antraege, feiertage }), new Date(2026, 5, 15), ZIEL);
/** Un Mitarbeiter à 24 h/semaine, dont les jours sont `jours` (1 = lundi). */
const mann = (jours) => ({ id: "m1", name: "Testperson", arbeitstage: jours });
const stamm = { zielStunden: ZIEL, vertragsWochenstunden: { m1: [{ ab: "2020-01-01", stunden: 24 }] } };
/** Sans heures de contrat : `vertragsWochenstunden` rend `fehlt: true`. */
const stammOhne = { zielStunden: ZIEL };

const gut = (sd, ma, gearbeitet, feiertage, antraege = []) =>
  stundenkontoGutschrift(sd, ma, gearbeitet.map(tag),
    abwesenheitsTage({ ma, antraege, feiertage }), BIS, ZIEL);

/** d2 allumé : sans ses deux clés, les jours de la personne ne comptent nulle part. */
const d2An = () => { urlaubRegelSetzen(true); urlaubRegelTageSetzen(true); };

beforeEach(() => { urlaubRegelSetzen(null); urlaubRegelTageSetzen(null); gutschriftPersonentageSetzen(null); });
afterEach(() => { urlaubRegelSetzen(null); urlaubRegelTageSetzen(null); gutschriftPersonentageSetzen(null); });

describe("T45 · ⓪ `tageZwischen` recopié dans la paie = celui de lib/arbeitstage.js", () => {
  //  Remarque de paiea39-r, décidée par M5 (kmqn) : la paie porte sa propre
  //  copie de `tageZwischen`, parce que celui de lib/arbeitstage.js n'est pas
  //  exporté et que la paie ne doit pas en exporter un deuxième. Une copie
  //  SANS garde dérive. Ces deux clauses sont cette garde : l'une sur le
  //  TEXTE, l'autre sur le COMPORTEMENT, par les surfaces publiques.
  const corps = (fichier) => {
    const src = readFileSync(fichier, "utf8");
    const i = src.indexOf("function tageZwischen(vonIso, bisIso) {");
    expect(i, `tageZwischen introuvable dans ${fichier}`).toBeGreaterThan(-1);
    const j = src.indexOf("\n}", i);
    expect(j, `fin de tageZwischen introuvable dans ${fichier}`).toBeGreaterThan(i);
    return src.slice(i, j + 2);
  };

  it("le texte des deux fonctions est identique, octet pour octet", () => {
    //  Les COMMENTAIRES au-dessus diffèrent exprès (celui de la paie dit
    //  pourquoi il y a une copie) ; c'est le corps qui doit être le même.
    expect(corps("src/modules/lohn/stundenkontoGutschrift.js"))
      .toBe(corps("src/lib/arbeitstage.js"));
  });

  it("et les deux rendent les mêmes jours, bornes et cas illisibles compris", () => {
    //  Chemin de lecture : avec des cases lun–ven, `tageDerPerson` (la copie
    //  de la paie) filtré sur lundi–vendredi doit rendre EXACTEMENT ce que
    //  rend `urlaubstageListeLunVen` (qui passe par celui de lib).
    d2An(); gutschriftPersonentageSetzen(true);
    const cinq = mann([1, 2, 3, 4, 5]);
    const cas = [
      [MO, FR],                        // une semaine ouvrée
      [MO, MO],                        // un seul jour
      [SA, "2026-06-07"],              // un week-end entier : zéro jour
      [FR, MO],                        // bornes inversées : zéro jour
      ["", FR],                        // début illisible
      ["pas-une-date", FR],            // début illisible, autrement
      [MO, ""],                        // fin vide : `bis` retombe sur `von`
      ["2026-12-28", "2027-01-04"],    // à cheval sur l'année
      ["2026-03-25", "2026-03-31"],    // passage à l'heure d'été (29.03)
      ["2026-10-20", "2026-11-02"],    // retour à l'heure d'hiver (25.10)
      ["2024-02-26", "2024-03-04"],    // 29 février d'une année bissextile
    ];
    for (const [von, bis] of cas) {
      const antraege = [{ maId: "m1", typ: "urlaub", status: "genehmigt", von, bis }];
      const vus = Object.keys(abwesenheitsTage({ ma: cinq, antraege })).sort();
      expect(vus, `période ${JSON.stringify([von, bis])}`)
        .toEqual(urlaubstageListeLunVen(von, bis).slice().sort());
    }
  });
});

describe("T45 · la clé existe et part ÉTEINTE", () => {
  it("la clé se nomme lohn:gutschrift_personentage", () => {
    expect(GUTSCHRIFT_PERSONENTAGE_SCHALTER).toBe("lohn:gutschrift_personentage");
  });
});

describe("T45 · ① AUS = aujourd'hui, à l'octet (le ÷ 5 compris)", () => {
  it("clé éteinte, cases posées, d2 allumé : le férié d'un jour travaillé vaut toujours h/5", () => {
    d2An();
    const r = gut(stamm, mann([1, 2, 3]), [DI, MI], [MO]);
    expect(r.tage.map((x) => x.tag)).toEqual([MO]);
    expect(r.minuten).toBe(Math.round((24 * 60) / 5));   // 288
  });
  it("clé éteinte : le férié d'un jour NON travaillé est encore crédité h/5", () => {
    d2An();
    const r = gut(stamm, mann([1, 2, 3]), [MO, DI, MI], [FR]);
    expect(r.tage.map((x) => x.tag)).toEqual([FR]);
    expect(r.minuten).toBe(288);
  });
  it("clé éteinte : le samedi reste invisible, même pour qui le travaille", () => {
    d2An();
    const r = gut(stamm, mann([1, 2, 6]), [MO, DI], [SA]);
    expect(r.tage).toEqual([]);
    expect(r.minuten).toBe(0);
  });
  it("clé éteinte : abwesenheitsTage ne nomme aucun samedi", () => {
    d2An();
    expect(abwesenheitsTage({ ma: mann([1, 2, 6]), feiertage: [SA] })).toEqual({});
  });
});

describe("T45 · ② un temps plein lun–ven ne change pas", () => {
  it("AT = 5 : clé AN rend exactement ce que rend clé AUS", () => {
    d2An();
    const cinq = mann([1, 2, 3, 4, 5]);
    const aus = gut(stamm, cinq, [DI, MI], [MO]);
    gutschriftPersonentageSetzen(true);
    const an = gut(stamm, cinq, [DI, MI], [MO]);
    expect(an).toEqual(aus);
    expect(an.minuten).toBe(288);
  });
});

describe("T45 · ③ la paire tient : les DEUX termes bougent ensemble", () => {
  it("AN : une semaine servie dont les 3 jours de la personne sont en congé crédite h entier", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const antraege = [{ maId: "m1", typ: "urlaub", status: "genehmigt", von: MO, bis: MI }];
    // la semaine est SERVIE : un Einsatz le vendredi, qui n'est pas un jour de la personne
    const r = gut(stamm, mann([1, 2, 3]), [FR], [], antraege);
    expect(r.tage.map((x) => x.tag)).toEqual([MO, DI, MI]);
    expect(r.minuten).toBe(24 * 60);   // 3 × 480 = 1440 = le Soll de la semaine, pas 3 × 288
  });
});

describe("T45 · ④ cas (A) : l'absence d'un jour travaillé vaut h/AT", () => {
  it("férié le lundi, ma + me faits : 480 min au lieu de 288", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut(stamm, mann([1, 2, 3]), [DI, MI], [MO]);
    expect(r.tage.map((x) => x.tag)).toEqual([MO]);
    expect(r.minuten).toBe(Math.round((24 * 60) / 3));   // 480
  });
  it("Krank le lundi : même règle (EFZG § 4)", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const antraege = [{ maId: "m1", typ: "krank", status: "genehmigt", von: MO, bis: MO }];
    const r = gut(stamm, mann([1, 2, 3]), [DI, MI], [], antraege);
    expect(r.tage.map((x) => x.art)).toEqual(["Krank"]);
    expect(r.minuten).toBe(480);
  });
});

describe("T45 · ⑤ cas (B) : l'absence d'un jour NON travaillé ne vaut rien", () => {
  it("férié le vendredi, lu + ma + me faits : 0 min au lieu de 288", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut(stamm, mann([1, 2, 3]), [MO, DI, MI], [FR]);
    expect(r.tage).toEqual([]);
    expect(r.minuten).toBe(0);
  });
  it("abwesenheitsTage ne nomme plus le vendredi d'un 3 j/sem", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    expect(abwesenheitsTage({ ma: mann([1, 2, 3]), feiertage: [FR] })).toEqual({});
  });
});

describe("T45 · ⑥ la garde : sans heures de contrat, on garde le ÷ 5", () => {
  it("vertragsWochenstunden.fehlt : clé AN, le diviseur reste 5 — aucune minute inventée", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut(stammOhne, mann([1, 2, 3]), [DI, MI], [MO]);
    expect(r.minuten).toBe(Math.round((ZIEL * 60) / 5));   // 480, pas 40 × 60 / 3 = 800
  });
});

describe("T45 · ⑦ cas (C) : le samedi de qui travaille le samedi est crédité", () => {
  it("AN : férié un samedi, personne lu/ma/sa → h/AT", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut(stamm, mann([1, 2, 6]), [MO, DI], [SA]);
    expect(r.tage.map((x) => x.tag)).toEqual([SA]);
    expect(r.minuten).toBe(Math.round((24 * 60) / 3));   // 480
  });
  it("AN : le samedi de qui ne travaille pas le samedi reste à zéro", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut(stamm, mann([1, 2, 3]), [MO, DI, MI], [SA]);
    expect(r.tage).toEqual([]);
    expect(r.minuten).toBe(0);
  });
});

describe("T45 · ⑧ les jours se lisent à LEUR date, pas à celle d'aujourd'hui", () => {
  it("passée de 5 à 3 j/sem le 01.05.2026 : la semaine de juin suit les 3 jours", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const ma = { id: "m1", name: "Testperson", arbeitstage: [1, 2, 3],
      arbeitstageVerlauf: [{ bis: "2026-04-30", arbeitstage: [1, 2, 3, 4, 5] }] };
    const r = gut(stamm, ma, [DI, MI], [MO]);
    expect(r.minuten).toBe(480);
  });
  // Le banc qui MORD si quelqu'un lit les jours d'aujourd'hui au lieu de ceux
  // de la semaine : ici la fiche porte 3 jours MAINTENANT, mais la semaine de
  // juin est encore couverte par le Verlauf à 5 jours.
  it("passera à 3 j/sem seulement le 01.07.2026 : la semaine de juin vaut encore 5 jours", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const ma = { id: "m1", name: "Testperson", arbeitstage: [1, 2, 3],
      arbeitstageVerlauf: [{ bis: "2026-06-30", arbeitstage: [1, 2, 3, 4, 5] }] };
    const r = gut(stamm, ma, [DI, MI], [MO]);
    expect(r.minuten).toBe(288);               // h/5, pas h/3
    // et le vendredi est encore un de ses jours à cette date-là
    expect(Object.keys(abwesenheitsTage({ ma, feiertage: [FR] }))).toEqual([FR]);
  });
});

describe("T45 · ⑧bis LE RÉGIME D'UNE SEMAINE EST CELUI DE SON LUNDI", () => {
  //  M5, verdict az0p point 2 (cas relevé par paiea39-r) : quelqu'un qui passe
  //  de 5 à 3 jours un MERCREDI ne coupe pas sa semaine en deux. La semaine du
  //  changement se calcule ENTIÈRE à 5, la suivante à 3. Sinon la liste serait
  //  à 3 jours contre un diviseur à 5 — l'AZK repartirait de travers.
  //  Passage au mercredi 03.06 : l'ancien régime vaut jusqu'au mardi 02.06.
  const bascule = { id: "m1", name: "Testperson", arbeitstage: [1, 2, 3],
    arbeitstageVerlauf: [{ bis: "2026-06-02", arbeitstage: [1, 2, 3, 4, 5] }] };

  it("la semaine du changement reste ENTIÈRE à 5 jours — le vendredi compte encore", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut(stamm, bascule, [MO, DI, MI], [FR]);
    expect(r.tage.map((x) => x.tag)).toEqual([FR]);   // jugé au lundi 01.06, encore un jour à elle
    expect(r.minuten).toBe(288);                      // h/5, pas h/3, et pas 0
  });
  it("la semaine SUIVANTE est à 3 jours — le vendredi ne compte plus", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut2(stamm, bascule, [MO2, DI2], [FR2]);
    expect(r.tage).toEqual([]);
    expect(r.minuten).toBe(0);
  });
  it("la semaine SUIVANTE divise par 3", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const r = gut2(stamm, bascule, [DI2], [MO2]);
    expect(r.tage.map((x) => x.tag)).toEqual([MO2]);
    expect(r.minuten).toBe(480);                      // h/3
  });
  //  La borne juste AVANT un lundi : le régime change le lundi 08.06, donc
  //  l'ancien vaut jusqu'au dimanche 07.06. Ce cas attrape un « lundi » calculé
  //  d'un jour trop tôt (le dimanche de la veille).
  it("le lundi est bien le LUNDI, pas le dimanche d'avant", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const ma = { id: "m1", name: "Testperson", arbeitstage: [1, 2, 3],
      arbeitstageVerlauf: [{ bis: "2026-06-07", arbeitstage: [1, 2, 3, 4, 5] }] };
    // semaine du 08.06 : déjà le nouveau régime à 3 jours
    expect(gut2(stamm, ma, [MO2, DI2], [FR2]).tage).toEqual([]);
    expect(gut2(stamm, ma, [DI2], [MO2]).minuten).toBe(480);   // h/3
    // et la semaine d'avant (01.06) est encore entière à 5 jours
    expect(gut(stamm, ma, [MO, DI, MI], [FR]).minuten).toBe(288);
  });

  it("liste et diviseur sont au MÊME régime : AT jours × h/AT = h, les deux semaines", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const antraege = [{ maId: "m1", typ: "urlaub", status: "genehmigt", von: MO, bis: FR2 }];
    //  Chaque semaine est SERVIE par un Einsatz du SAMEDI — qui n'est un jour
    //  d'elle dans aucun des deux régimes, donc il ne change aucun crédit. Une
    //  semaine ENTIÈREMENT absente resterait neutre (hors Soll, hors
    //  Gutschrift), et ne prouverait rien.
    // semaine du changement : 5 jours à elle, créditée h entier
    expect(gut(stamm, bascule, [SA], [], antraege).minuten).toBe(24 * 60);
    // semaine suivante : 3 jours à elle, créditée h entier aussi
    expect(gut2(stamm, bascule, ["2026-06-13"], [], antraege).minuten).toBe(24 * 60);
  });
});

describe("T45 · ⑨ d2 seul ne bouge rien ici (banc 10 de P54d2, vu de ce côté)", () => {
  it("d2 AN, cette clé AUS : mêmes minutes et mêmes jours qu'avec d2 éteint", () => {
    const ma = mann([1, 2, 3]);
    const eteint = gut(stamm, ma, [DI, MI], [MO]);
    d2An();
    expect(gut(stamm, ma, [DI, MI], [MO])).toEqual(eteint);
  });
});

describe("T45 · ⑩ sans cases, rien ne change pour cette personne", () => {
  it("clé AN mais fiche sans arbeitstage : lun–ven et ÷ 5, à l'octet", () => {
    d2An(); gutschriftPersonentageSetzen(true);
    const sans = { id: "m1", name: "Testperson" };
    const r = gut(stamm, sans, [DI, MI], [MO]);
    expect(r.tage.map((x) => x.tag)).toEqual([MO]);
    expect(r.minuten).toBe(288);
  });
});
