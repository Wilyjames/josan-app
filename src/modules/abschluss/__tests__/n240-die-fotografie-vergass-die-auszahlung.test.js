// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  TEST 53 · DÉFAUT n°240 — LA PHOTO DU MOIS NE RETENAIT QUE LE BRUT.
//
//  CONSTATÉ au TEST 53 (18.08.2026) sur August 2026 : `schnappschuss` fige
//  `summe.brutto` — 88,00 € — et RIEN de l'AUSZAHLUNG — 81,02 €. Or le TEST 52
//  a établi lequel des deux montants est celui que l'homme touche : c'est le
//  second. `abweichungZumSchnappschuss` ne comparait donc que des bruts.
//
//  CONSÉQUENCE EXACTE : un Abzug posé ou retiré APRÈS la clôture ne déplace pas
//  le brut. L'écran continuait d'afficher « ✓ Unverändert seit dem Abschluss »
//  pendant que le versé avait bougé — et les cinq portes d'export écrivaient
//  « MonatAbweichung 0.00 » au Steuerberater. La chose que la clôture existe
//  pour rendre visible restait « unbemerkt », le mot même du n°231.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. `auszahlung` est calculée,
//  juste, et lue par le tableau, le PDF, l'Excel, le CSV et le DATEV
//  (`mitAbzuegen`, modules/lohn/logic.js). La clôture était le SEUL lecteur de
//  cet écran à ne pas la voir — et son composant lui passait `res`, le calcul
//  NU, là où tout le reste de l'écran lit `resA`.
//
//  SOLL — la règle est celle que l'application écrit elle-même sur cet écran :
//  « Beim Schließen wird ein Stand festgehalten — danach ist jede Abweichung
//  SICHTBAR STATT UNBEMERKT. » Un mois dont le VERSÉ a bougé s'est changé ; le
//  dire est la fonction de la clôture. Invariants MONEY (aucun euro versé ne
//  bouge sans être nommé) et SINGLE_SOURCE (un seul écart, une seule autorité,
//  `abweichungZumSchnappschuss` — l'écran et les fichiers la LISENT).
//
//  CE QUI N'EST PAS FAIT, ET POURQUOI : une photo prise AVANT ce correctif n'a
//  pas de versé. On ne le reconstruit pas — un versé recalculé aujourd'hui
//  serait celui d'aujourd'hui, pas celui du jour de la clôture. Le champ reste
//  `null`, l'écart de versé reste `null`, et l'écran DIT qu'il ne peut pas
//  comparer. Nommer n'est toujours pas verrouiller : aucun montant exporté
//  n'est réécrit.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// On ne simule QUE l'E/S : le magasin. La logique des DEUX voisins — la paie
// (calcul, retenues, portes d'export) et la clôture (photo, écart) — reste
// vraie de bout en bout.
const MEM = new Map();
vi.mock("../../../lib/storage.js", () => ({
  DEMO: false,
  istTeamModus: () => false,   // 26.10.2026 W2 P15 : le Verlauf (verlaufTabelle) demande au magasin s'il est en équipe
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => { MEM.set(k, v); return v; },
  seriellesRepository: (_key, roh) => roh,
  // 02.09.2026, agents : la clôture écrit désormais sa ligne au Verlauf de la
  // maison (n°158). `logEreignis` sérialise sur la clé du journal — le faux
  // magasin doit donc offrir ce verrou-là aussi, sinon l'E/S simulée casse un
  // geste qui, lui, est réel.
  sSeriell: async (_k, fn) => fn(),
  // 31.10.2026 (FEHLER 130) : lib/verlauf.js meldet beim Import die eventlog-Tür am KERN an
  // (U1 c52, zeilenTuerSetzen). Ohne sie im Mock fällt die Datei beim Import (« no tests »).
  zeilenTuerSetzen: () => {},
}));

const { abschlussRepository } = await import("../repository.js");
const { schnappschuss, abweichungZumSchnappschuss, abschlussVermerk, vermerkFelder }
  = await import("../logic.js");
const { berechneLohnMonat, mitAbzuegen, csvMonat, csvDatev }
  = await import("../../lohn/logic.js");

const MONAT = "2026-08";
const MA = "P-T240-MA";

// Un seul Mitarbeiter, un seul fait payé : 10 h d'Urlaub à 20 €/h.
// Le BRUT du mois vaut donc 200,00 € — il se vérifie de tête.
const sd = {
  mitarbeiter: [{ id: "e1", name: MA, vertrag: "vollzeit_168" }],
  loehne: { e1: { std: 20 } },
};
const KATS = new Map([[MA, [{ kuerzel: "Urlaub", stunden: 10 }]]]);

/** Le calcul NU du mois : 200,00 € de brut, aucune retenue connue. */
const lohnNu = () => berechneLohnMonat({
  einsaetze: [], sd, konfig: {}, monat: MONAT, kategorienJeMa: KATS });

/** Le calcul tel que l'ÉCRAN du Lohn le tient : passé par `mitAbzuegen`, donc
 *  porteur de `abzuege` et `auszahlung`. `abzug` en euros. */
const lohnMitAbzug = (abzug) => mitAbzuegen(lohnNu(), new Map([[MA, abzug]]));

const spalten = (csv, zeile) => csv.trim().split(/\r?\n/)[zeile].split(";");
const kopf = (csv) => spalten(csv, 0);
/** La valeur d'une colonne NOMMÉE, sur la ligne demandée. */
const feld = (csv, zeile, nom) => spalten(csv, zeile)[kopf(csv).indexOf(nom)];

beforeEach(() => { MEM.clear(); });

// ============================================================
//  UNIT — la règle du module CLÔTURE, par sa surface exportée.
// ============================================================
describe("n240 UNIT — la photo retient les DEUX montants du mois", () => {
  it("① elle fige ce qui est RETENU et ce qui est VERSÉ, pas seulement le brut", () => {
    // 200,00 € produits, 30,00 € retenus : l'homme touche 170,00 €.
    const s = schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(30) });
    expect(s.lohn.brutto, "ce que les Schichten ont produit").toBe(200);
    expect(s.lohn.abzuege, "ce qui a été retenu").toBe(30);
    expect(s.lohn.auszahlung, "ce que l'homme a touché — le montant du TEST 52").toBe(170);
  });

  it("② un calcul SANS retenues ne fabrique pas un versé : null, pas zéro", () => {
    // « Aucune retenue » et « on n'a pas regardé » sont deux faits différents.
    // Un 0,00 € ici laisserait croire qu'un mois a été versé à zéro euro.
    const s = schnappschuss({ monat: MONAT, lohnRes: lohnNu() });
    expect(s.lohn.brutto).toBe(200);
    expect(s.lohn.abzuege).toBeNull();
    expect(s.lohn.auszahlung).toBeNull();
  });

  it("③ LE DÉFAUT : le brut ne bouge pas, le VERSÉ bouge — et cela se voit", () => {
    // Le geste exact du constat : mois clos avec une retenue, retenue annulée
    // ensuite. Aucune Schicht n'a changé, donc le brut est identique.
    const photo = schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(30) });   // 200 / 170
    const apres = lohnMitAbzug(0);                                              // 200 / 200
    const ab = abweichungZumSchnappschuss(photo, apres);

    expect(ab.damals, "le brut d'alors").toBe(200);
    expect(ab.jetzt, "le brut d'aujourd'hui — INCHANGÉ").toBe(200);
    expect(ab.differenz, "d'où l'écart de brut : zéro").toBe(0);

    expect(ab.auszahlungDamals, "le versé d'alors").toBe(170);
    expect(ab.auszahlungJetzt, "le versé d'aujourd'hui").toBe(200);
    expect(ab.auszahlungDifferenz, "30,00 € de plus dans la poche de l'homme").toBe(30);

    // AVANT le correctif, cette ligne valait `false` : l'écran disait
    // « ✓ Unverändert seit dem Abschluss » sur un mois dont le versé avait
    // bougé de trente euros.
    expect(ab.auffaellig, "un mois qui a changé le DIT").toBe(true);
  });

  it("④ l'écart de versé garde son signe — une retenue AJOUTÉE se voit aussi", () => {
    const photo = schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(0) });    // 200 / 200
    const ab = abweichungZumSchnappschuss(photo, lohnMitAbzug(30));             // 200 / 170
    expect(ab.differenz, "le brut n'a toujours pas bougé").toBe(0);
    expect(ab.auszahlungDifferenz, "30,00 € de MOINS pour l'homme").toBe(-30);
    expect(ab.auffaellig).toBe(true);
  });

  it("⑤ un centime de versé ne réveille personne ; un euro, si", () => {
    const photo = schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(0) });
    expect(abweichungZumSchnappschuss(photo, lohnMitAbzug(0.4)).auffaellig,
      "40 centimes de retenue : on n'appelle pas la comptable").toBe(false);
    expect(abweichungZumSchnappschuss(photo, lohnMitAbzug(1)).auffaellig,
      "un euro retenu en plus : cela s'explique").toBe(true);
  });

  it("⑥ une photo d'AVANT le n°240 n'a pas de versé — on ne l'invente pas", () => {
    // Le cas des mois déjà clos en production. Le brut reste comparable ; le
    // versé, lui, est honnêtement inconnu — surtout pas égal au brut.
    const vieille = schnappschuss({ monat: MONAT, lohnRes: lohnNu() });
    const ab = abweichungZumSchnappschuss(vieille, lohnMitAbzug(30));
    expect(ab.differenz, "le brut se compare encore").toBe(0);
    expect(ab.auszahlungDamals, "rien n'a été figé ce jour-là").toBeNull();
    expect(ab.auszahlungDifferenz, "donc rien à comparer — pas un zéro").toBeNull();
    expect(ab.auffaellig, "et aucune alerte inventée sur un fait inconnu").toBe(false);
  });

  it("⑦ le vermerk porte les deux montants, et se tait quand il ne sait pas", () => {
    const photo = schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(30) });
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: photo }, lohnMitAbzug(0));
    expect(v).toMatchObject({ damals: 200, differenz: 0,
      auszahlungDamals: 170, auszahlungJetzt: 200, auszahlungDifferenz: 30 });
    expect(vermerkFelder(v), "cinq champs, le versé signé comme le brut")
      .toBe("geschlossen;200.00;0.00;170.00;+30.00");

    // Une porte qui ne connaît pas les retenues (le menu legacy, le DATEV du
    // Büro) laisse les deux derniers champs VIDES plutôt que d'affirmer.
    const aveugle = abschlussVermerk({ status: "geschlossen", schnappschuss: photo },
      { summe: { brutto: 200 } });
    expect(vermerkFelder(aveugle)).toBe("geschlossen;200.00;0.00;170.00;");
  });
});

// ============================================================
//  KETTE — les VRAIS voisins, dans les DEUX sens :
//    PAIE    → CLÔTURE : `mitAbzuegen` produit le versé, le VRAI dépôt le fige.
//    CLÔTURE → PAIE    : la photo stockée ressort par les portes d'export.
// ============================================================
describe("n240 KETTE — du calcul de la paie jusqu'au fichier du Steuerberater", () => {
  it("PAIE → CLÔTURE : le versé calculé par le Lohn arrive INTACT dans le dépôt", async () => {
    const vivant = lohnMitAbzug(30);
    // Amont — ce que le module PAIE remet : 200,00 € bruts, 170,00 € versés.
    expect(vivant.summe.brutto).toBe(200);
    expect(vivant.summe.auszahlung).toBe(170);

    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST53",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: vivant }) });

    // Aval — ce que le module CLÔTURE a réellement gardé, relu du dépôt.
    const satz = await abschlussRepository.fuerMonat(MONAT);
    expect(satz.status).toBe("geschlossen");
    expect(satz.schnappschuss.lohn.brutto, "① le brut remis").toBe(200);
    expect(satz.schnappschuss.lohn.auszahlung, "② le versé remis — les deux bouts sont ÉGAUX").toBe(170);
    expect(satz.schnappschuss.lohn.auszahlung).toBe(vivant.summe.auszahlung);
  });

  it("CLÔTURE → PAIE : la retenue annulée après clôture est NOMMÉE dans les deux fichiers", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST53",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(30) }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);

    // La retenue est annulée APRÈS la clôture : le brut ne bouge pas.
    const apres = lohnMitAbzug(0);
    expect(apres.summe.brutto).toBe(200);

    const csv = csvMonat(apres, sd, satz);
    const datev = csvDatev(apres, sd, satz);

    for (const f of [csv, datev]) {
      // Le fichier dit « rien n'a bougé au brut » ET « trente euros de plus
      // ont été versés ». Avant le n°240 il ne disait que la première moitié.
      expect(feld(f, 1, "MonatAbweichung")).toBe("0,00");
      expect(feld(f, 1, "MonatAbschlussAuszahlung")).toBe("170,00");
      expect(feld(f, 1, "MonatAbweichungAuszahlung")).toBe("+30,00");
    }
  });

  it("LA CHARNIÈRE : le fichier cite le MÊME écart de versé que l'écran, au centime", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST53",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(30) }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);
    const apres = lohnMitAbzug(0);

    // Ce que l'écran affiche (MonatsAbschluss lit CETTE fonction) :
    const ecran = abweichungZumSchnappschuss(satz.schnappschuss, apres);
    // Ce que le fichier écrit :
    const datev = csvDatev(apres, sd, satz);
    const fichier = {
      damals: +feld(datev, 1, "MonatAbschlussAuszahlung").replace(",", "."),
      differenz: +feld(datev, 1, "MonatAbweichungAuszahlung").replace(",", "."),
    };

    expect(ecran.auszahlungDamals).toBe(170);
    expect(ecran.auszahlungDifferenz).toBe(30);
    expect(fichier.damals, "les deux bouts sont cités…").toBe(ecran.auszahlungDamals);
    expect(fichier.differenz, "…et ils sont ÉGAUX").toBe(ecran.auszahlungDifferenz);
  });

  it("les colonnes d'ORIGINE ne bougent pas : les deux neuves sont en QUEUE", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST53",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(30) }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);
    const datev = csvDatev(lohnMitAbzug(0), sd, satz);

    // La promesse faite au lecteur positionnel du Steuerberater (n°231) tient :
    // les huit colonnes du DATEV restent EXACTEMENT à leur place.
    expect(kopf(datev).slice(0, 8)).toEqual(
      ["Personalnummer", "Name", "Steuerklasse", "Monat", "Lohnart", "Bezeichnung", "Stunden", "Betrag"]);
    expect(kopf(datev).slice(-5)).toEqual(["MonatStatus", "MonatAbschlussBrutto", "MonatAbweichung",
      "MonatAbschlussAuszahlung", "MonatAbweichungAuszahlung"]);
  });

  it("l'export ne RÉÉCRIT rien : nommer le versé n'a pas ramené le fichier à la photo", async () => {
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, akteur: "P-TEST53",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnMitAbzug(30) }) });
    const satz = await abschlussRepository.fuerMonat(MONAT);
    const apres = lohnMitAbzug(0);
    const csv = csvMonat(apres, sd, satz);

    // La ligne du Mitarbeiter porte le versé VIVANT (200,00 €), pas celui de la
    // photo (170,00 €). Réécrire les montants inventerait une règle.
    expect(feld(csv, 1, "Auszahlung")).toBe("200,00");
    expect(feld(csv, 1, "Abzuege")).toBe("0,00");
    // …et la photo reste citée à côté, intacte.
    expect(feld(csv, 1, "MonatAbschlussAuszahlung")).toBe("170,00");
  });
});
