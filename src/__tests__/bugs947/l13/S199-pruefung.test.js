// ============================================================
//  BUGS-947 · L13 — LA PRUEFUNG : LE LIT, LE PLAN QUI BOUGE, ET LE SILENCE.
//
//  S199-1 (M) · le lit se sondait au PREMIER jour du sejour, et cette
//    reponse valait pour toute la mission : un lit d une seule nuit sur
//    cinq eteignait la question (« Unterkunft vorhanden ») pour un homme
//    qui dort dehors les quatre autres.
//  S199-3 (M) · la cle d un candidat est nom|chantier|PREMIER JOUR. Le plan
//    decale son premier jour, la cle change, et le candidat qu une main
//    avait ecarte etait reinscrit : le geste de l homme perdu.
//  S199-4 (M) · un dossier tombe en « angaben_fehlen » n entrait pas dans
//    `gewaehlt`, donc la boucle du retrait en concluait « plus au plan » et
//    retirait le candidat automatique qui le portait.
//
//  Aucune donnee reelle : noms « … Muster », chantier « Musterstadt ».
// ============================================================
import { describe, it, expect } from "vitest";
import { faelleAusPlan, kandidatenAuswahl, PRUEFUNG_AKTEUR } from "../../../modules/unterkunft/pruefung.js";

const ADR = { Musterstadt: "68159 Mannheim Hbf" };
const MA = [{ id: "m1", name: "Anton Muster", start: "90402 Nürnberg" }];

/** Une semaine d un bloc, avec ses jours. 0 = lundi 2026-09-28. */
const woche = ({ tage = [0, 1, 2], titel = "Musterstadt", wer = "Anton Muster" } = {}) => ({
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{
    titles: Object.fromEntries(tage.map((d) => [d, titel])),
    days: Object.fromEntries(tage.map((d) => [d, { uhrzeit: "07:00-16:00", status: "" }])),
    pers: [{ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: wer, abgerechnet: wer }])) }],
  }],
});

/** Une maison rattachee a un chantier, avec UN sejour. */
const haus = ({ baustelle = "Musterstadt", von, bis }) => ([{
  id: "u1", name: "HAUS-MUSTER", adresse: "68159 Mannheim Weg 1", plaetze: 4,
  baustelle, belegungen: [{ id: "b1", maId: "m1", name: "Anton Muster", von, bis }],
}]);

const lauf = (extra = {}) => faelleAusPlan({
  weeks: [woche()], mitarbeiter: MA, baustellenAdr: ADR, unterkuenfte: [],
  zuordnungen: [], kandidaten: [], heute: "2026-09-28", ...extra });

// ------------------------------------------------------------
//  S199-1 — chaque jour compte
// ------------------------------------------------------------
describe("S199-1 — un lit se verifie sur TOUS les jours du sejour", () => {
  it("le defaut : un lit du seul premier jour eteignait les trois", () => {
    // La mesure du defaut, faite sans le code repare : l ANCIENNE regle
    // (« le premier jour fait foi ») sur ces memes donnees aurait rendu un
    // lit. Le fait brut est la : le jour 1 porte un lit, les jours 2 et 3
    // non. C est exactement ce qu un seul coup de sonde ne pouvait pas voir.
    const f = lauf({ unterkuenfte: haus({ von: "2026-09-28", bis: "2026-09-28" }) })[0];
    expect(f.tage).toEqual(["2026-09-28", "2026-09-29", "2026-09-30"]);
    // ... et apres la correction, la question reste OUVERTE.
    expect(f.vorhandeneUnterkunft, "un lit sur trois nuits n est pas un lit").toBeNull();
  });

  it("une couverture PARTIELLE ne dit pas « vorhanden », et se chiffre", () => {
    const f = lauf({ unterkuenfte: haus({ von: "2026-09-28", bis: "2026-09-29" }) })[0];
    expect(f.vorhandeneUnterkunft).toBeNull();
    expect(f.andereUnterkunft, "la maison est bien CELLE du chantier").toBeNull();
  });

  it("une couverture COMPLETE eteint la question, comme avant", () => {
    const f = lauf({ unterkuenfte: haus({ von: "2026-09-28", bis: "2026-09-30" }) })[0];
    expect(f.vorhandeneUnterkunft).toBeTruthy();
    expect(f.vorhandeneUnterkunft.name).toBe("HAUS-MUSTER");
  });

  it("un sejour OUVERT (sans fin) couvre aussi les jours suivants", () => {
    const f = lauf({ unterkuenfte: haus({ von: "2026-09-28", bis: "" }) })[0];
    expect(f.vorhandeneUnterkunft).toBeTruthy();
  });

  it("un lit AILLEURS reste un lit ailleurs, et donne le depart de la route", () => {
    const f = lauf({ unterkuenfte: haus({
      baustelle: "Andere Musterstadt", von: "2026-09-28", bis: "2026-09-30" }) })[0];
    expect(f.vorhandeneUnterkunft).toBeNull();
    expect(f.andereUnterkunft, "il dort quelque part, et sa route part de la").toBeTruthy();
    expect(f.startQuelle).toBe("unterkunft");
  });

  it("aucun lit du tout : rien ne change", () => {
    const f = lauf()[0];
    expect(f.vorhandeneUnterkunft).toBeNull();
    expect(f.andereUnterkunft).toBeNull();
    expect(f.startQuelle).toBe("wohnort");
  });
});

// ------------------------------------------------------------
//  S199-3 — le retrait d une main survit au decalage du plan
// ------------------------------------------------------------
describe("S199-3 — un candidat ecarte par une main ne revient pas decale", () => {
  // La forme du PRODUCTEUR (`entscheidungKern`) : `orientierung` est un mot,
  // `motiv` une liste, et la garde de l objet veut l un de ses trois faits
  // (ici la distance : `stand: "kandidat"`).
  const fall = (von, bis) => ({
    mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
    orientierung: "unterkunft_pruefen", motiv: ["450,00 € Tank für 5 Tage"],
    stand: "kandidat", plzStufe: "fern", signalFamilien: ["kosten"],
    tageInFolge: { von, bis, laenge: 5 },
  });
  const weg = (von, bis, extra = {}) => ({
    id: "k1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
    von, bis, quelle: "automatisch", entfernt: true,
    entferntGrund: "Er fährt mit dem Kollegen", entferntVon: "Chefin", ...extra,
  });

  it("le defaut : la cle NE correspond plus des que le premier jour bouge", () => {
    // La mesure du defaut, sur la cle elle-meme : c est elle qui a laisse
    // passer le doublon. Rien d autre n avait change du cas.
    const a = weg("2026-10-05", "2026-10-09");
    const b = fall("2026-10-06", "2026-10-10");
    expect(`${a.mitarbeiterName}|${a.baustelle}|${a.von}`)
      .not.toBe(`${b.mitarbeiterName}|${b.baustelle}|${b.tageInFolge.von}`);
  });

  it("le plan decale d un jour : il ne se reinscrit pas", () => {
    const r = kandidatenAuswahl({
      faelle: [fall("2026-10-06", "2026-10-10")],
      kandidaten: [weg("2026-10-05", "2026-10-09")],
    });
    expect(r.anlegen, "le geste de l homme tient").toHaveLength(0);
  });

  it("la cle EXACTE tient toujours, comme avant", () => {
    const r = kandidatenAuswahl({
      faelle: [fall("2026-10-05", "2026-10-09")],
      kandidaten: [weg("2026-10-05", "2026-10-09")],
    });
    expect(r.anlegen).toHaveLength(0);
  });

  it("une periode qui NE chevauche PAS est un autre sejour : il s inscrit", () => {
    const r = kandidatenAuswahl({
      faelle: [fall("2026-11-02", "2026-11-06")],
      kandidaten: [weg("2026-10-05", "2026-10-09")],
    });
    expect(r.anlegen, "un sejour d un autre mois est un autre besoin").toHaveLength(1);
    expect(r.anlegen[0].von).toBe("2026-11-02");
  });

  it("un AUTRE chantier n est pas couvert par le retrait", () => {
    const r = kandidatenAuswahl({
      faelle: [{ ...fall("2026-10-06", "2026-10-10"), baustelle: "Andere Musterstadt" }],
      kandidaten: [weg("2026-10-05", "2026-10-09")],
    });
    expect(r.anlegen).toHaveLength(1);
  });

  it("un AUTRE homme non plus", () => {
    const r = kandidatenAuswahl({
      faelle: [{ ...fall("2026-10-06", "2026-10-10"), mitarbeiterName: "Berta Muster" }],
      kandidaten: [weg("2026-10-05", "2026-10-09")],
    });
    expect(r.anlegen).toHaveLength(1);
  });

  it("la casse ne fabrique pas deux hommes (n°345)", () => {
    const r = kandidatenAuswahl({
      faelle: [fall("2026-10-06", "2026-10-10")],
      kandidaten: [weg("2026-10-05", "2026-10-09", { mitarbeiterName: "anton muster" })],
    });
    expect(r.anlegen).toHaveLength(0);
  });

  it("le retrait de la MACHINE, lui, ne bloque pas un cas revenu decale", () => {
    // « le cas a disparu du plan » n est pas « on n en veut pas » : si le
    // besoin revient, il doit se revoir. La cle exacte garde son
    // comportement d avant ; la tolerance au decalage, non.
    const r = kandidatenAuswahl({
      faelle: [fall("2026-10-06", "2026-10-10")],
      kandidaten: [weg("2026-10-05", "2026-10-09", { entferntVon: PRUEFUNG_AKTEUR })],
    });
    expect(r.anlegen).toHaveLength(1);
  });

  it("un candidat NON retire garde le comportement d avant", () => {
    const r = kandidatenAuswahl({
      faelle: [fall("2026-10-06", "2026-10-10")],
      kandidaten: [weg("2026-10-05", "2026-10-09", { entfernt: false, entferntVon: null })],
    });
    // Sa cle ne correspond plus : il se retire (son cas a bouge) et le
    // nouveau s inscrit. C est le tour qui range SES propres inscriptions.
    expect(r.anlegen).toHaveLength(1);
    expect(r.entfernen.map((e) => e.id)).toEqual(["k1"]);
  });
});

// ------------------------------------------------------------
//  S199-4 — un dossier illisible ne fait pas disparaitre son candidat
// ------------------------------------------------------------
describe("S199-4 — « je n ai pas pu juger » n est pas « le cas a disparu »", () => {
  const illisible = (o = {}) => ({
    mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
    orientierung: "angaben_fehlen", motiv: ["fehlt: Entfernung"],
    tageInFolge: { von: "2026-09-28", bis: "2026-09-30", laenge: 3 }, ...o });
  const kand = (o = {}) => ({ id: "k1", mitarbeiterName: "Anton Muster",
    baustelle: "Musterstadt", von: "2026-09-28", bis: "2026-09-30",
    quelle: "automatisch", entfernt: false, ...o });

  it("le candidat de ce cas RESTE, et le tour ne l efface pas", () => {
    const r = kandidatenAuswahl({
      faelle: [illisible()], kandidaten: [kand()],
      praemissen: { tragfaehig: true, vollstaendig: true, fehlt: [] },
    });
    expect(r.entfernen, "l Einsatz est toujours au plan").toHaveLength(0);
    expect(r.anlegen, "et on n inscrit pas un besoin qu on n a pas etabli").toHaveLength(0);
  });

  it("il se dit quand meme : le compte rendu le nomme « nicht beurteilbar »", () => {
    const r = kandidatenAuswahl({
      faelle: [illisible()], kandidaten: [kand()],
      praemissen: { tragfaehig: true, vollstaendig: true, fehlt: [] },
    });
    expect(r.uebergangen).toHaveLength(1);
    expect(r.uebergangen[0].grund).toBe("nicht_beurteilbar");
    expect(r.uebergangen[0].mitarbeiterName).toBe("Anton Muster");
  });

  it("un cas VRAIMENT disparu du plan fait toujours retirer son candidat", () => {
    const r = kandidatenAuswahl({
      faelle: [], kandidaten: [kand()],
      praemissen: { tragfaehig: true, vollstaendig: true, fehlt: [] },
    });
    expect(r.entfernen).toHaveLength(1);
    expect(r.entfernen[0].id).toBe("k1");
    expect(r.entfernen[0].grund).toMatch(/Nicht mehr im Plan/);
  });

  it("et une inscription HUMAINE n est jamais retiree par le tour", () => {
    const r = kandidatenAuswahl({
      faelle: [], kandidaten: [kand({ quelle: "hand" })],
      praemissen: { tragfaehig: true, vollstaendig: true, fehlt: [] },
    });
    expect(r.entfernen).toHaveLength(0);
  });
});
