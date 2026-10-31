// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  TEST 48 · DÉFAUT n°231 — LA PORTE D'EXPORT NE LISAIT PAS LA CLÔTURE.
//
//  MESURÉ EN PRODUCTION le 17.08.2026 (build index-wQqmnooE.js), August 2026
//  GESCHLOSSEN, photo du mois BRUTTO 709,29 € :
//    · l'écran NOMME l'écart après un changement de règle (SZ 50 % → 100 %) —
//      « Der Monat hat sich seit dem Abschluss verändert: 709,29 € → 759,91 €
//        (+50,62 €). Bitte erklären oder Monat neu abschließen. »
//    · les DEUX fichiers qui sortent de la maison, eux, ne portaient aucune
//      trace de la clôture ni de l'écart :
//        DATEV  `8101;Sonntagszuschlag;5.63;101.25`   (la photo dit 50,63)
//        CSV    `"Summe";;3;19.00;358.00;…;759.91`    (la photo dit 709,29)
//  Le Steuerberater bookait 759,91 € pour un mois arrêté à 709,29 € — sans
//  qu'un mot du fichier le lui dise. Preuve :
//  docs/AUTOPILOT/local/n231-exports-mois-clos-759-91.txt
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. Le fait était calculé,
//  stocké (`state:monatsabschluss`) et affiché ; les quatre portes d'export
//  (CSV et DATEV, module ET legacy) ne l'interrogeaient simplement jamais.
//
//  SOLL — LA RÈGLE EST CELLE DE L'APPLICATION, écrite par elle-même sur cet
//  écran : « Beim Schließen wird ein Stand festgehalten — danach ist jede
//  Abweichung SICHTBAR STATT UNBEMERKT. » Un fichier qui part chez le
//  Steuerberater sans nommer la clôture rend l'écart précisément unbemerkt.
//  Invariants MONEY (aucun euro ne part sans son contexte) et SINGLE_SOURCE
//  (l'écart a UNE autorité, `abweichungZumSchnappschuss`, et les portes la
//  LISENT au lieu de la recalculer).
//
//  CE QUI N'EST PAS FAIT, ET POURQUOI : nommer n'est pas verrouiller. Les
//  montants exportés restent ceux du calcul vivant — interdire l'export d'un
//  mois clos serait « une porte de plus » (famille i), et réécrire les
//  chiffres inventerait une règle que le Wortlaut ne donne pas.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// On ne simule QUE l'E/S : le magasin. La logique des DEUX voisins — la
// clôture (photo, écart) et la paie (calcul, portes d'export) — reste vraie.
const MEM = new Map();
vi.mock("../../../lib/storage.js", () => ({
  DEMO: false,
  istTeamModus: () => false,   // 26.10.2026 W2 P15 : le Verlauf (verlaufTabelle) demande au magasin s'il est en équipe
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => { MEM.set(k, v); return v; },
  seriellesRepository: (_key, roh) => roh,
  // 02.09.2026 : les depots tracent desormais leurs ecritures (doctrine
  // n°158) et logEreignis passe par sSeriell — le mock doit le porter.
  sSeriell: async (_k, fn) => fn(),
  // 24.09.2026 : le dépôt de la paie importe aussi dualSchreiben (miroir
  // vers les tables, coupé depuis le 24.07). Sans lui dans le mock, l'import
  // échoue, la clôture part en erreur avalée et l'essai attend pour rien
  // jusqu'à la limite de temps — une panne d'instrument qui ressemble à une
  // lenteur. Le miroir reste COUPÉ ici, comme en production.
  dualSchreiben: () => false,
  // 31.10.2026 (FEHLER 130) : lib/verlauf.js meldet beim Import die eventlog-Tür am KERN an
  // (U1 c52, zeilenTuerSetzen). Ohne sie im Mock fällt die Datei beim Import (« no tests »).
  zeilenTuerSetzen: () => {},
}));

const { abschlussRepository } = await import("../../abschluss/repository.js");
// 24.09.2026 — LA PREMIÈRE CLÔTURE PAYAIT L'OUTILLAGE, PAS LA RÈGLE.
// Depuis la décision ⑤ du 12.09, `schliessen` archive le livre du mois de
// chaque Abteilung et charge pour cela `dokumentation/repository.js` EN
// COURS D'ESSAI. Ce chargement, transformation comprise, coûte à lui seul
// plus que les vingt secondes accordées : le premier essai du fichier
// rougissait donc « Test timed out », et le deuxième passait, puisque le
// module était déjà chargé. Rien n'était cassé dans l'application — la
// mesure comptait le temps de l'atelier. On paie ce chargement ICI, avant
// que la montre parte, pour que l'essai mesure la clôture et rien d'autre.
await import("../../dokumentation/repository.js");
const { schnappschuss, abweichungZumSchnappschuss, abschlussVermerk, vermerkFelder }
  = await import("../../abschluss/logic.js");
const { berechneLohnMonat, csvMonat, csvDatev } = await import("../logic.js");

const MONAT = "2026-08";
// Un seul Mitarbeiter, un seul fait payé : 10 h d'Urlaub. Le Brutto du mois
// est alors le produit exact heures × taux — il se vérifie de tête.
const sdMit = (satz) => ({
  mitarbeiter: [{ id: "e1", name: "P-T48-MA", vertrag: "vollzeit_168" }],
  loehne: { e1: { std: satz } },
});
const KATS = new Map([["P-T48-MA", [{ kuerzel: "Urlaub", stunden: 10 }]]]);
const lohnMonat = (satz) => berechneLohnMonat({
  einsaetze: [], sd: sdMit(satz), konfig: {}, monat: MONAT, kategorienJeMa: KATS });

// Le champ N de la ligne N° `zeile`, colonnes comptées à partir de 0.
const spalten = (csv, zeile) => csv.trim().split(/\r?\n/)[zeile].split(";");
const kopf = (csv) => spalten(csv, 0);

beforeEach(() => { MEM.clear(); });

// ============================================================
//  UNIT — la règle du module CLÔTURE : ce qu'un fichier doit dire du mois.
// ============================================================
describe("n231 UNIT — abschlussVermerk : nommer l'état du mois, ou se taire", () => {
  const res = () => lohnMonat(20);            // 10 h × 20 € = 200,00 €

  // n°240 : la queue compte désormais CINQ champs — les deux derniers disent
  // le VERSÉ. `berechneLohnMonat` seul ne calcule pas de retenues, donc ces
  // deux-là sortent VIDES ici : c'est la même règle qu'au premier jour, un
  // champ vide plutôt qu'un zéro inventé.
  it("mois INCONNU : on n'affirme rien — cinq champs vides, pas des zéros", () => {
    expect(abschlussVermerk(null, res())).toBeNull();
    expect(abschlussVermerk({}, res())).toBeNull();
    // ";;;;" = cinq champs vides. Un « 0.00 » ici serait un mensonge : il
    // laisserait croire qu'un mois a été arrêté à zéro euro.
    expect(vermerkFelder(null)).toBe(";;;;");
    expect(vermerkFelder(null).split(";")).toEqual(["", "", "", "", ""]);
  });

  it("mois CLOS et intact : la photo est citée, l'écart est nul et le dit", () => {
    const snap = schnappschuss({ monat: MONAT, lohnRes: res() });
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, res());
    expect(v).toMatchObject({ status: "geschlossen", damals: 200, jetzt: 200, differenz: 0 });
    expect(v.auffaellig).toBe(false);
    expect(vermerkFelder(v)).toBe("geschlossen;200.00;0.00;;");
  });

  it("mois CLOS puis règle changée : l'écart est nommé, signé, au centime", () => {
    const snap = schnappschuss({ monat: MONAT, lohnRes: lohnMonat(20) });   // photo 200,00
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, lohnMonat(30));
    expect(v).toMatchObject({ damals: 200, jetzt: 300, differenz: 100, auffaellig: true });
    // Le signe voyage : « +100.00 » se lit comme l'écran l'écrit.
    expect(vermerkFelder(v)).toBe("geschlossen;200.00;+100.00;;");
  });

  it("un écart NÉGATIF garde son signe — on ne montre pas que ce qui grossit", () => {
    const snap = schnappschuss({ monat: MONAT, lohnRes: lohnMonat(30) });   // photo 300,00
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, lohnMonat(20));
    expect(v.differenz).toBe(-100);
    expect(vermerkFelder(v)).toBe("geschlossen;300.00;-100.00;;");
  });

  it("mois ROUVERT : l'état est nommé, l'écart NON — le fichier suit l'écran", () => {
    // La photo survit à une réouverture (le dépôt le dit), mais l'écran ne la
    // PRÉSENTE plus : le bloc d'écart de MonatsAbschluss vit sous
    // `geschlossen && schnappschuss`. Mesuré en production le 17.08.2026 sur
    // August 2026 rouvert : aucune ligne d'écart, alors que la photo existe.
    // Le fichier n'en dit pas plus que l'écran — sinon on invente une règle.
    const snap = schnappschuss({ monat: MONAT, lohnRes: lohnMonat(20) });
    const v = abschlussVermerk({ status: "offen", schnappschuss: snap }, lohnMonat(30));
    expect(v.status).toBe("offen");
    expect(v.differenz).toBeNull();
    expect(vermerkFelder(v)).toBe("offen;;;;");
  });

  it("mois clos SANS photo : l'état est dit, rien n'est inventé autour", () => {
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: null }, lohnMonat(20));
    expect(v).toMatchObject({ status: "geschlossen", damals: null, differenz: null });
    expect(vermerkFelder(v)).toBe("geschlossen;;;;");
  });
});

// ============================================================
//  KETTE — les VRAIS voisins, dans les DEUX sens :
//    CLÔTURE  → PAIE : le dépôt ferme le mois, les portes d'export le lisent.
//    PAIE     → CLÔTURE : le chiffre écrit dans le fichier EST celui de l'écran.
// ============================================================
describe("n231 KETTE — du dépôt de clôture jusqu'aux deux fichiers du Steuerberater", () => {
  it("CLÔTURE → PAIE : un mois fermé par le VRAI dépôt se retrouve nommé dans les deux portes", async () => {
    const avant = lohnMonat(20);                                  // 200,00 €
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST48", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: avant }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);
    expect(satz.status).toBe("geschlossen");

    // La règle change APRÈS la clôture — exactement le geste de la clause F.
    const apres = lohnMonat(30);                                  // 300,00 €
    expect(apres.summe.brutto).toBe(300);

    const csv = csvMonat(apres, sdMit(30), satz);
    const datev = csvDatev(apres, sdMit(30), satz);

    // Les deux fichiers portent les trois mêmes colonnes, au même endroit :
    // EN QUEUE, pour qu'un lecteur positionnel garde ses colonnes d'origine.
    for (const f of [csv, datev]) {
      expect(kopf(f).slice(-5)).toEqual(["MonatStatus", "MonatAbschlussBrutto", "MonatAbweichung",
        "MonatAbschlussAuszahlung", "MonatAbweichungAuszahlung"]);
      for (const ligne of f.trim().split(/\r?\n/).slice(1)) {
        // n°240 : le versé reste vide tant que l'appelant n'a pas fait passer
        // le calcul par `mitAbzuegen` — ce cas-ci mesure le BRUT.
        expect(ligne.split(";").slice(-5)).toEqual(["geschlossen", "200,00", "+100,00", "", ""]);
      }
    }
    // Le fait est dans le FICHIER, pas seulement à l'écran.
    expect(csv).toContain("geschlossen;200,00;+100,00");
    expect(datev).toContain("geschlossen;200,00;+100,00");
  });

  it("PAIE → CLÔTURE : le fichier cite le MÊME écart que l'écran, au centime", async () => {
    const avant = lohnMonat(20);
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST48", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: avant }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);
    const apres = lohnMonat(30);

    // Ce que l'écran affiche (MonatsAbschluss lit CETTE fonction) :
    const ecran = abweichungZumSchnappschuss(satz.schnappschuss, apres);
    // Ce que le fichier écrit :
    // n°240 : les colonnes du BRUT sont désormais suivies de celles du versé —
    // on lit les siennes par leur place dans la queue de cinq.
    const ligne = spalten(csvDatev(apres, sdMit(30), satz), 1);
    const fichier = { damals: +ligne.at(-4).replace(",", "."), differenz: +ligne.at(-3).replace(",", ".") };

    // Les deux bouts sont cités, et ils sont ÉGAUX — c'est la charnière.
    expect(ecran.damals).toBe(200);
    expect(fichier.damals).toBe(ecran.damals);
    expect(fichier.differenz).toBe(ecran.differenz);
    expect(fichier.differenz).toBe(100);
  });

  it("l'export ne RÉÉCRIT rien : les montants restent ceux du calcul vivant", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST48", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnMonat(20) }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);
    const apres = lohnMonat(30);
    const datev = csvDatev(apres, sdMit(30), satz);

    // Lohnart 1003 = Urlaub : 10,00 h à 30 € = 300,00 €. Nommer la clôture
    // n'a pas ramené le fichier à la photo — ce serait inventer une règle.
    const urlaub = datev.trim().split(/\r?\n/).map((l) => l.split(";"))
      .find((c) => c[4] === "1003");
    expect(urlaub[6]).toBe("10,00");
    expect(urlaub[7]).toBe("300,00");
    // Et le récapitulatif dit toujours son Brutto vivant.
    expect(csvMonat(apres, sdMit(30), satz)).toContain(";300,00;");
  });

  it("mois OUVERT ou inconnu : les colonnes existent, vides — et les colonnes d'origine ne bougent pas", async () => {
    const res = lohnMonat(20);
    // (a) aucun enregistrement : rien n'est affirmé.
    const inconnu = csvDatev(res, sdMit(20), await abschlussRepository.fuerMonat(MONAT));
    expect(spalten(inconnu, 1).slice(-5)).toEqual(["", "", "", "", ""]);

    // (b) les huit colonnes du DATEV restent EXACTEMENT à leur place — c'est
    //     la promesse faite au lecteur positionnel du Steuerberater.
    expect(kopf(inconnu).slice(0, 8)).toEqual(
      ["Personalnummer", "Name", "Steuerklasse", "Monat", "Lohnart", "Bezeichnung", "Stunden", "Betrag"]);
    expect(kopf(csvMonat(res, sdMit(20))).slice(0, 10)).toEqual(
      ["Mitarbeiter", "Steuerklasse", "Einsaetze", "NettoStunden", "Grundlohn", "Zuschlaege",
        "AbwesenheitBezahlt", "Brutto", "Abzuege", "Auszahlung"]);

    // (c) un mois rouvert par le VRAI dépôt, motif exigé : le fichier NOMME
    //     qu'il est redevenu ouvert, et cesse de le comparer à une photo que
    //     l'écran ne présente plus. Ni plus ni moins que l'écran.
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST48", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: res }) });
    await abschlussRepository.oeffnen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST48", grund: "P-TEST48 — sol rendu apres la clause F" });
    const rouvert = await abschlussRepository.fuerMonat(MONAT);
    expect(rouvert.status).toBe("offen");
    expect(rouvert.schnappschuss).toBeTruthy();          // la photo, elle, reste
    expect(spalten(csvDatev(lohnMonat(30), sdMit(30), rouvert), 1).slice(-5))
      .toEqual(["offen", "", "", "", ""]);
  });

  it("un export reste une LECTURE : deux appels de suite donnent le même fichier", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST48", schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnMonat(20) }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);
    const res = lohnMonat(30);
    expect(csvDatev(res, sdMit(30), satz)).toBe(csvDatev(res, sdMit(30), satz));
    expect(csvMonat(res, sdMit(30), satz)).toBe(csvMonat(res, sdMit(30), satz));
  });
});
