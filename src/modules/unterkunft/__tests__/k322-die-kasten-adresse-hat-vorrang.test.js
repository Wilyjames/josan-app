// ============================================================
//  02.10.2026 — L'ADRESSE DU KASTEN AVAIT PRIORITÉ PARTOUT, SAUF ICI.
//
//  MESURÉ AU NAVIGATEUR, monde de démonstration, semis « P- » de la maison :
//  six personnes sur un chantier dont le Kasten de la semaine portait
//  « Bahnhofstraße 1, 55232 Alzey », six distances RELEVÉES dans la matrice
//  (route → gemessen), et le compte rendu du tour disait
//
//    « 27 Fälle geprüft · 0 neu · 0 entfernt »
//
//  tandis que le Wochenplan affichait « Unterkunft-Fälle 0 · 4× NICHT
//  BEURTEILBAR ». Personne n'était inscrit, et rien ne disait pourquoi.
//
//  LA CAUSE. Ce module résolvait l'adresse d'un chantier dans le carnet SEUL
//  (`adressBuch[e.baustelle]`), alors que la maison écrit l'inverse en deux
//  endroits : App.jsx l. 10282 prend d'abord `week.blocks[i].addr`, et le
//  texte des Stammdaten le promet au lecteur — « Eine für eine Woche gesetzte
//  Kasten-Adresse hat Vorrang ». Sans adresse, pas de clé de matrice, donc
//  pas de distance, donc « nicht beurteilbar » : la chaîne entière tombait
//  sur un carnet vide, qui l'est aussi en production.
//
//  ET L'INDEX DIRECT ÉTAIT LE DÉFAUT N°399, reproduit trois fois en
//  production : le carnet portait l'adresse, l'Unterkunft répondait « keine
//  Adresse hinterlegt », parce qu'un nom venu d'un champ libre ne se cherche
//  pas au caractère près. `baustellenAdresse` est le seul passage autorisé.
//
//  LA MATRICE DE CE BANC EST ÉCRITE PAR SA PROPRE PORTE (`matrixSchreiben`) :
//  un fixture qui recopierait le format des clés mentirait au premier
//  changement de format.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { faelleAusPlan, pruefungLauf } from "../pruefung.js";
import { matrixSchreiben, MATRIX_ART, DISTANZ_QUELLE, DISTANZ_LAGE }
  from "../../einsatzsteuerung/logic.js";

const KASTEN_ADR = "Bahnhofstraße 1, 55232 Alzey";
const WOHNORT = "Kaiserstr. 30, 67655 Kaiserslautern";

/** Une semaine dont le Kasten porte SON adresse, comme un planificateur la
 *  saisit (le geste que les Stammdaten décrivent). */
const woche = (addr = KASTEN_ADR, tage = 5) => ([{
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{
    addr,
    // CINQ JOURS, ET LE CHIFFRE N EST PAS DECORATIF. Mesure du 02.10 : a
    // TROIS jours et 72,5 km, la regle rend « kein Pruefbedarf », et elle a
    // raison — soixante-dix euros de carburant ne paient pas un lit. Le semis
    // « P- » de la maison pose justement trois jours : c est pourquoi il
    // n inscrivait personne, et ce n etait pas une panne.
    titles: Object.fromEntries([...Array(tage)].map((_, i) => [i, "Musterstadt"])),
    days: Object.fromEntries([...Array(tage)].map((_, i) => [i, { uhrzeit: "07:00-16:00" }])),
    pers: [{ perDay: Object.fromEntries([...Array(tage)]
      .map((_, i) => [i, { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }])) }],
  }],
}]);

/** Une distance RELEVÉE, posée par la porte de la matrice. */
const matrix = (von, nach, km) => matrixSchreiben({},
  { art: MATRIX_ART.MA_BAU, von, nach },
  { km, lage: DISTANZ_LAGE[DISTANZ_QUELLE.ROUTE], quelle: DISTANZ_QUELLE.ROUTE,
    am: "2026-09-28" });

const monde = (o = {}) => ({
  weeks: woche(), mitarbeiter: [{ id: "m1", name: "Anton Muster", start: WOHNORT }],
  baustellenAdr: {}, unterkuenfte: [], zuordnungen: [], kandidaten: [],
  tankAnfragen: [], distanzMatrix: matrix(WOHNORT, KASTEN_ADR, 72.5),
  regeln: { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 },
  heute: "2026-09-28", ...o });

describe("L'adresse du Kasten est l'adresse du chantier", () => {
  it("le carnet est VIDE et le dossier a quand même son adresse et ses km", () => {
    const [f] = faelleAusPlan(monde());
    expect(f._ziel).toBe(KASTEN_ADR);
    // Et la chaîne suit : la clé de matrice se forme, la distance se lit.
    expect(f.routeKm).toBe(72.5);
    expect(f.plzStufe).toBeTruthy();
  });

  it("le Kasten PASSE DEVANT le carnet, parce que la maison le promet", () => {
    const [f] = faelleAusPlan(monde({
      baustellenAdr: { Musterstadt: "Marktplatz 5, 55232 Alzey" } }));
    expect(f._ziel).toBe(KASTEN_ADR);
  });

  it("sans Kasten, le carnet se lit SANS égard à la casse ni aux blancs (n°399)", () => {
    const [f] = faelleAusPlan(monde({
      weeks: woche(""), baustellenAdr: { "  MUSTERSTADT ": KASTEN_ADR } }));
    expect(f._ziel, "un nom venu d'un champ libre ne se cherche pas au caractère près")
      .toBe(KASTEN_ADR);
  });

  it("et une adresse ABSENTE reste absente — jamais le nom du chantier", () => {
    const [f] = faelleAusPlan(monde({ weeks: woche(""), baustellenAdr: {} }));
    expect(f._ziel).toBe("");
    expect(f._ziel).not.toBe("Musterstadt");
    expect(f.routeKm).toBe(null);
  });
});

describe("Le tour inscrit, et il rend compte de ce qu'il ne peut pas juger", () => {
  it("TROIS JOURS NE PAIENT PAS UN LIT, et le tour ne force rien", () => {
    const r = pruefungLauf(monde({ weeks: woche(KASTEN_ADR, 3) }));
    expect(r.anlegen).toEqual([]);
  });

  it("LE CHEMIN POSITIF : le tour inscrit un candidat tout seul", () => {
    const r = pruefungLauf(monde());
    expect(r.praemissen.tragfaehig).toBe(true);
    expect(r.anlegen).toHaveLength(1);
    expect(r.anlegen[0].mitarbeiterName).toBe("Anton Muster");
    expect(r.anlegen[0].baustelle).toBe("Musterstadt");
    expect(r.anlegen[0].quelle).toBe("automatisch");
    expect(r.anlegen[0].grund.length).toBeGreaterThan(5);
  });

  it("UN CAS INJUGEABLE EST NOMMÉ, et « 0 neu » ne se dit plus tout seul", () => {
    // Le monde de l'écran : aucune adresse, donc aucune distance. La règle
    // juge « Angaben fehlen » — c'est sa décision, et le tour n'en discute
    // pas ; il refuse seulement de laisser croire qu'il n'y a rien à faire.
    // TROIS jours : a cinq, le signal de REPOS rend le dossier
    // « unterkunft_pruefen » et le tour l ecarte en nommant le carnet
    // d adresses — un autre motif, deja tenu par son propre banc. Ici on
    // veut le cas que la REGLE declare injugeable.
    const r = pruefungLauf(monde({ weeks: woche("", 3), baustellenAdr: {},
      distanzMatrix: {} }));
    expect(r.anlegen).toEqual([]);
    const ligne = r.bericht.find((b) => b.grund === "nicht_beurteilbar");
    expect(ligne, "treize dossiers sans distance sortaient d'un compte rendu muet")
      .toBeTruthy();
    expect(ligne.anzahl).toBe(1);
    expect(ligne.namen).toContain("Anton Muster");
    expect(ligne.text).toMatch(/nicht beurteilbar/);
  });
});
