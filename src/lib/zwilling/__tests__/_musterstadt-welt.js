// ============================================================
//  S7 · LE MONDE INVENTÉ DES DEUX BANCS (Wortlaut 268, Wortlaut 274).
//
//  « Musterstadt », Auftrag « A-MUSTER-42 », cinq nuits de KW 42 (lundi 12 au
//  vendredi 16 octobre 2026, 22:00-06:00), par nuit : 1 × 150 SA, 2 × 100 SI,
//  1 × 325 BÜP. Aucune donnée personnelle : chaque nom finit en « Muster » ou
//  « Beispiel ».
//
//  CE QUE CE MONDE PORTE, ET POURQUOI (chaque fait sert une assertion) :
//   · SA : Anna Muster est en congé jeudi et vendredi ; Bernd Muster tient
//     ces deux nuits → « cinq nuits avec deux personnes ».
//   · SI : Carla Muster déclarée partout ; Dirk Muster n'a RIEN déclaré pour
//     le mercredi (« à confirmer ») ; Emil Beispiel a dit « nein » partout ;
//     Hans Beispiel travaille le mardi 06:00-14:00 à Beispieldorf — la nuit du
//     lundi lui laisserait zéro heure de repos (ArbZG), et il a dit « nein »
//     le mercredi.
//   · BÜP : Frieda Muster est déjà prévue mardi et mercredi à Beispielhausen
//     (325 BÜP) ; Gustav Beispiel a un Schein BÜP échu le 30.09. Mardi et
//     mercredi restent donc SANS BÜP — l'option A nomme Frieda ET la vacation
//     qu'elle découvrirait à Beispielhausen, où personne ne la remplace.
//   · Matériel : deux Funkgeräte au stock ; Beispielhausen en prévoit deux le
//     mardi → l'équipement attendu est déjà affecté ailleurs ce soir-là.
//   · Unterkunft : une offre « Pension Beispiel », trouvée et non réservée,
//     250 € pour cinq nuits.
//   · Wirtschaft : prix de vente saisis au projet, 300 km aller simple, coûts
//     hors mobilité 6 800 €, Tankgeld de Kraftstoff (8 l/100 km, 1,875 €/l).
// ============================================================
import { emptyBlock } from "../../woche.js";

export const NAECHTE = ["2026-10-12", "2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16"];
export const MONTAG = new Date(2026, 9, 12);

const MA = [
  { id: "ma-anna", name: "Anna Muster" },
  { id: "ma-bernd", name: "Bernd Muster" },
  { id: "ma-carla", name: "Carla Muster" },
  { id: "ma-dirk", name: "Dirk Muster" },
  { id: "ma-emil", name: "Emil Beispiel" },
  { id: "ma-frieda", name: "Frieda Muster" },
  { id: "ma-gustav", name: "Gustav Beispiel" },
  { id: "ma-hans", name: "Hans Beispiel" },
];

const leerePers = () => ({ perDay: Array(7).fill(null).map(() => ({})) });

export function welt() {
  // Beispielhausen : Frieda tient le 325 BÜP mardi et mercredi, deux
  // Funkgeräte sortent le mardi.
  const bh = emptyBlock();
  bh.titles = Array(7).fill("Beispielhausen");
  for (const d of [1, 2]) bh.days[d] = { ...bh.days[d], uhrzeit: "22:00-06:00", kunde: "Beispielkunde" };
  bh.pers = [leerePers()];
  bh.pers[0].perDay[1] = { gemeldet: "Frieda Muster", funktion: "325 BÜP" };
  bh.pers[0].perDay[2] = { gemeldet: "Frieda Muster", funktion: "325 BÜP" };
  bh.mat = [{ name: "Funkgerät", menge: 2, tag: 1 }];
  // Beispieldorf : Hans travaille le mardi de jour.
  const bd = emptyBlock();
  bd.titles = Array(7).fill("Beispieldorf");
  bd.days[1] = { ...bd.days[1], uhrzeit: "06:00-14:00", kunde: "Beispielkunde" };
  bd.pers = [leerePers()];
  bd.pers[0].perDay[1] = { gemeldet: "Hans Beispiel", funktion: "100 SI" };

  const weeks = [{ tag: "12.10-18.10.26", monday: MONTAG.toISOString(), blocks: [bh, bd] }];

  const alle = (wert) => Object.fromEntries(NAECHTE.map((n) => [n, wert]));
  const verf = {
    "ma-anna": alle("ja"), "ma-bernd": alle("ja"), "ma-carla": alle("ja"),
    // Dirk : rien pour le mercredi — ni oui, ni non.
    "ma-dirk": { "2026-10-12": "ja", "2026-10-13": "ja", "2026-10-15": "ja", "2026-10-16": "ja" },
    "ma-emil": alle("nein"), "ma-frieda": alle("ja"), "ma-gustav": alle("ja"),
    "ma-hans": { ...alle("ja"), "2026-10-14": "nein" },
  };
  const antraege = [{ id: "a-1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-anna",
    name: "Anna Muster", von: "2026-10-15", bis: "2026-10-16" }];
  const qualis = [
    { id: "q1", maId: "ma-anna", name: "Sakra-Schein", ablauf: "2028-01-01" },
    { id: "q2", maId: "ma-bernd", name: "Sakra-Schein", ablauf: "2028-01-01" },
    { id: "q3", maId: "ma-carla", name: "SiPo-Schein", ablauf: "2028-01-01" },
    { id: "q4", maId: "ma-dirk", name: "SiPo-Schein", ablauf: "2028-01-01" },
    { id: "q5", maId: "ma-emil", name: "SiPo-Schein", ablauf: "2028-01-01" },
    { id: "q6", maId: "ma-frieda", name: "BÜP-Schein", ablauf: "2028-01-01" },
    { id: "q7", maId: "ma-gustav", name: "BÜP-Schein", ablauf: "2026-09-30" },
    { id: "q8", maId: "ma-hans", name: "SiPo-Schein", ablauf: "2028-01-01" },
  ];
  return {
    auftrag: {
      projektId: "p-muster-42", titel: "Auftrag A-MUSTER-42", baustelle: "Musterstadt",
      kunde: "Muster AG", anr: "A-MUSTER-42", naechte: [...NAECHTE], uhrzeit: "22:00-06:00",
      funktionen: [{ code: "150", anzahl: 1 }, { code: "100", anzahl: 2 }, { code: "325", anzahl: 1 }],
      material: [{ name: "Funkgerät", menge: 1 }],
      wirtschaft: { entfernungKm: 300, kostenOhneMobilitaetEuro: 6800 },
    },
    weeks,
    sd: { mitarbeiter: MA.map((m) => ({ ...m })) },
    verf,
    antraege,
    // 23.12.2026 (ohne Sperre kein Blockieren) : le Schein échu de Gustav ne le ferme que parce que la Sperre « 325 BÜP » est ACTIVÉE.
    dokumente: { maDokumente: [{ id: "d-gustav", mitarbeiterId: "ma-gustav", typId: "t-buep", ablaufAm: "2026-09-30", pruefung: { status: "geprueft" } }],
      dokumentTypen: [{ id: "t-buep", name: "BÜP-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["325"] }], qualis, schulungen: [] },
    material: { inventar: [{ id: "art-funk", name: "Funkgerät", bestand: 2 }], bewegungen: [] },
    unterkuenfte: {
      entscheidungen: [{ id: "e-1", baustelle: "Musterstadt", wahl: "unterkunft",
        angebotName: "Pension Beispiel", quelle: "Telefon", schritt: "angebot_gefunden",
        von: "2026-10-12", bis: "2026-10-17", kostenEuro: 250, naechte: 5, mitarbeiterName: "Anna Muster" }],
      regeln: {},
      kraftstoff: { verbrauchL100: 8, preisEurL: 1.875 },
      baustellenAdr: {},
    },
    preise: { projekt: { preise: { 150: 75, 100: 50, 325: 87.5 } }, katalogKunde: {} },
    jetzt: "2026-10-01T09:00:00.000Z",
  };
}
