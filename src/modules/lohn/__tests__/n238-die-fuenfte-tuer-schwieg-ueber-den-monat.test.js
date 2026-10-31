// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  TEST 53 · DÉFAUT n°238 — LA CINQUIÈME PORTE SE TAISAIT SUR LE MOIS.
//
//  MESURÉ EN PRODUCTION le 18.08.2026 (chunk index-CY8XYQjG.js), août 2026.
//  Dans le MÊME tick, sous les mêmes yeux, le mois est passé de « offen » à
//  « ✓ GESCHLOSSEN · GESCHÄFTSFÜHRUNG · photo 3 MA / 19:00 / 88,00 € » :
//
//    porte DATEV CHANTIER   `…;Grundlohn;4.00;88.00;offen;;`
//                        →  `…;Grundlohn;4.00;88.00;geschlossen;88.00;0.00`
//
//    porte DATEV BÜRO       `Personalnummer;…;Stunden;Betrag`
//                        →  `Personalnummer;…;Stunden;Betrag`   (IDENTIQUE)
//
//  Le fichier du Büro est resté OCTET POUR OCTET LE MÊME avant et après la
//  clôture : 3 195,00 € de Bürolohn (135,00 + 3 000,00 + 60,00) partaient chez
//  le Steuerberater sans un mot sur l'état du mois, pendant que le fichier
//  voisin, pour le MÊME mois et la MÊME clôture, le disait.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. Le n°231 a appris cette
//  phrase aux quatre portes qu'il connaissait (CSV et DATEV, module et legacy).
//  Le DATEV du Büro est une CINQUIÈME porte, ouverte plus tôt par le n°143 :
//  la règle ne l'a jamais atteinte. Le fait existe (`abschlussVermerk`), il est
//  calculé, il est affiché — cette porte ne l'interrogeait pas.
//
//  SOLL — la règle est celle que l'application écrit elle-même sur l'écran de
//  clôture : « Beim Schließen wird ein Stand festgehalten — danach ist jede
//  Abweichung SICHTBAR STATT UNBEMERKT. » Elle ne dit pas « sauf pour le
//  bureau ». Et le Wortlaut n°143 exige DEUX exports séparés, pas deux
//  exports de qualité différente : « le format de colonnes reste celui du
//  DATEV chantier, pour que le comptable lise les deux pareil ».
//
//  Invariants : MONEY (aucun euro ne sort sans son contexte de mois) et
//  SINGLE_SOURCE (le vermerk a UNE autorité, `abschlussVermerk` ; la porte du
//  Büro la LIT, elle ne la recalcule pas).
//
//  CE QUI N'EST PAS FAIT, ET POURQUOI : nommer n'est pas verrouiller — comme
//  au n°231, les montants exportés restent ceux du calcul vivant. Et le Büro
//  ne fabrique pas sa propre photo : la clôture du mois est UN fait, celui du
//  mois, d'où le préfixe `Monat` des trois colonnes.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// On ne simule QUE l'E/S : le magasin. La logique des DEUX voisins — la
// clôture (photo, écart, vermerk) et la paie du Büro (calcul, porte d'export)
// — reste vraie de bout en bout.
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
  // 31.10.2026 (FEHLER 130) : lib/verlauf.js meldet beim Import die eventlog-Tür am KERN an
  // (U1 c52, zeilenTuerSetzen). Ohne sie im Mock fällt die Datei beim Import (« no tests »).
  zeilenTuerSetzen: () => {},
}));

const { abschlussRepository } = await import("../../abschluss/repository.js");
const { schnappschuss, abschlussVermerk, VERMERK_SPALTEN }
  = await import("../../abschluss/logic.js");
const { bueroLohnMonat, bueroCsvDatev } = await import("../buero.js");
const { berechneLohnMonat, csvDatev } = await import("../logic.js");

const MONAT = "2026-08";

// Un homme de bureau, 10 h validées à 15 €/h = 150,00 € — vérifiable de tête.
const SD = {
  mitarbeiter: [
    { id: "b1", name: "P-T53-BUERO", personalnr: "PN-B1", datevPersonalnr: "5302", steuerklasse: "3" },   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    { id: "e1", name: "P-T53-BAU", vertrag: "vollzeit_168" },
  ],
  loehne: { b1: { std: 15 }, e1: { std: 20 } },
};
const EINTRAEGE = [
  { maId: "b1", datum: "2026-08-03", stunden: 6, geprueft: true },
  { maId: "b1", datum: "2026-08-04", stunden: 4, geprueft: true },
];
const bueroLohn = () => bueroLohnMonat(EINTRAEGE, SD, MONAT, {});

// La paie CHANTIER du même mois : 10 h d'Urlaub × taux — c'est ELLE que la
// photo du mois retient, et donc elle qui fait l'écart.
const KATS = new Map([["P-T53-BAU", [{ kuerzel: "Urlaub", stunden: 10 }]]]);
const bauLohn = (satz = 20) => berechneLohnMonat({
  einsaetze: [], sd: { ...SD, loehne: { ...SD.loehne, e1: { std: satz } } },
  konfig: {}, monat: MONAT, kategorienJeMa: KATS });

const zeilen = (csv) => csv.trim().split(/\r?\n/);
const kopf = (csv) => zeilen(csv)[0].split(";");
const feld = (csv, z, name) => {
  const k = kopf(csv);
  return zeilen(csv)[z].split(";")[k.indexOf(name)];
};

beforeEach(() => { MEM.clear(); });

// ============================================================
//  UNIT — la porte du Büro, par sa surface exportée.
// ============================================================
describe("n238 UNIT — bueroCsvDatev nomme l'état du mois", () => {
  it("les trois colonnes du n°231 EXISTENT dans l'en-tête du Büro", () => {
    const csv = bueroCsvDatev(bueroLohn(), SD, MONAT, null);
    for (const c of VERMERK_SPALTEN.split(";")) expect(kopf(csv)).toContain(c);
    // Et elles sont EN QUEUE : un lecteur positionnel (l'import DATEV du
    // Steuerberater) garde ses colonnes 1..8 intactes.
    expect(kopf(csv).slice(0, 8)).toEqual(
      ["Personalnummer", "Name", "Steuerklasse", "Monat", "Lohnart", "Bezeichnung", "Stunden", "Betrag"]);
    expect(kopf(csv).slice(8)).toEqual(VERMERK_SPALTEN.split(";"));
  });

  it("mois INCONNU : trois champs vides — on n'affirme rien, on n'invente pas un zéro", () => {
    const csv = bueroCsvDatev(bueroLohn(), SD, MONAT, null);
    expect(feld(csv, 1, "MonatStatus")).toBe("");
    expect(feld(csv, 1, "MonatAbschlussBrutto")).toBe("");
    expect(feld(csv, 1, "MonatAbweichung")).toBe("");
    // les colonnes d'argent du Büro ne bougent pas d'un centime pour autant
    expect(feld(csv, 1, "Betrag")).toBe("150,00");
    expect(feld(csv, 1, "Lohnart")).toBe("1010");
  });

  it("mois CLOS : chaque ligne de Bürolohn porte le statut, la photo et l'écart", () => {
    const snap = schnappschuss({ monat: MONAT, lohnRes: bauLohn(20) });   // photo 200,00
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, bauLohn(20));
    const csv = bueroCsvDatev(bueroLohn(), SD, MONAT, v);
    expect(feld(csv, 1, "MonatStatus")).toBe("geschlossen");
    expect(feld(csv, 1, "MonatAbschlussBrutto")).toBe("200,00");
    expect(feld(csv, 1, "MonatAbweichung")).toBe("0,00");
  });

  it("mois clos PUIS bougé : l'écart signé voyage jusque dans le fichier du Büro", () => {
    const snap = schnappschuss({ monat: MONAT, lohnRes: bauLohn(20) });   // photo 200,00
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, bauLohn(30));
    const csv = bueroCsvDatev(bueroLohn(), SD, MONAT, v);
    expect(feld(csv, 1, "MonatAbweichung")).toBe("+100,00");
  });

  it("LE DÉFAUT LUI-MÊME : le fichier du Büro n'est plus le même avant et après la clôture", () => {
    // C'est l'exacte mesure de production : avant le correctif, ces deux
    // chaînes étaient IDENTIQUES octet pour octet.
    const offen = bueroCsvDatev(bueroLohn(), SD, MONAT,
      abschlussVermerk({ status: "offen" }, bauLohn(20)));
    const snap = schnappschuss({ monat: MONAT, lohnRes: bauLohn(20) });
    const zu = bueroCsvDatev(bueroLohn(), SD, MONAT,
      abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, bauLohn(20)));
    expect(offen).not.toBe(zu);
    expect(feld(offen, 1, "MonatStatus")).toBe("offen");
    expect(feld(zu, 1, "MonatStatus")).toBe("geschlossen");
    // et l'argent du Büro, lui, n'a pas bougé : nommer n'est pas réécrire
    expect(feld(offen, 1, "Betrag")).toBe(feld(zu, 1, "Betrag"));
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les deux sens.
//
//  amont   : module CLÔTURE (dépôt réel + `abschlussVermerk`) → porte du Büro
//  aval    : porte du Büro → le fichier que lit le Steuerberater, comparé à
//            celui de la porte CHANTIER pour le MÊME mois
// ============================================================
describe("n238 KETTE — la clôture parle, les DEUX portes du même mois répondent pareil", () => {
  it("amont : ce que le dépôt de clôture a enregistré arrive jusque dans le CSV du Büro", async () => {
    // Le vrai geste de l'écran : fermer le mois avec la photo de la paie.
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "P-T53", rolle: "chefin",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: bauLohn(20) }),
    });
    // Personne ne recalcule : on relit le dépôt, comme le fait l'écran.
    const ab = await abschlussRepository.fuerMonat(MONAT);
    expect(ab.status).toBe("geschlossen");

    const csv = bueroCsvDatev(bueroLohn(), SD, MONAT, abschlussVermerk(ab, bauLohn(20)));
    expect(feld(csv, 1, "MonatStatus")).toBe("geschlossen");
    expect(feld(csv, 1, "MonatAbschlussBrutto")).toBe("200,00");
  });

  it("aval : Büro et Chantier disent du mois EXACTEMENT la même chose", async () => {
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "P-T53", rolle: "chefin",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: bauLohn(20) }),
    });
    const ab = await abschlussRepository.fuerMonat(MONAT);
    const jetzt = bauLohn(30);                       // la règle a bougé depuis

    const bueroCsv = bueroCsvDatev(bueroLohn(), SD, MONAT, abschlussVermerk(ab, jetzt));
    const bauCsv = csvDatev(jetzt, SD, ab);          // la porte CHANTIER, telle quelle

    // Les colonnes de queue sont identiques des deux côtés — c'est la
    // définition même de SINGLE_SOURCE : un seul fait de mois, deux fichiers.
    const queueVon = (csv) => VERMERK_SPALTEN.split(";").map((c) => feld(csv, 1, c));
    expect(queueVon(bueroCsv)).toEqual(queueVon(bauCsv));
    // n°240 : les deux derniers champs disent le VERSÉ. Aucune de ces deux
    // portes ne passe par `mitAbzuegen` — elles sortent donc VIDES, des deux
    // côtés pareil. Un « 0.00 » ici affirmerait un versé que personne n'a
    // calculé, et les deux fichiers mentiraient de la même façon.
    expect(queueVon(bueroCsv)).toEqual(["geschlossen", "200,00", "+100,00", "", ""]);
    // et les en-têtes se terminent pareil : « que le comptable lise les deux
    // pareil » (Wortlaut n°143)
    expect(kopf(bueroCsv).slice(-5)).toEqual(kopf(bauCsv).slice(-5));
  });

  it("aval : la RÉOUVERTURE du mois se lit aussi dans le fichier du Büro", async () => {
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "P-T53", rolle: "chefin",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: bauLohn(20) }),
    });
    await abschlussRepository.oeffnen({ monat: MONAT, akteur: "P-T53", rolle: "chefin",
      grund: "P-T53 — Kontrolle der Wiedereröffnung" });
    const ab = await abschlussRepository.fuerMonat(MONAT);

    const csv = bueroCsvDatev(bueroLohn(), SD, MONAT, abschlussVermerk(ab, bauLohn(30)));
    // Le mois est redevenu vivant : le fichier le NOMME, et — comme l'écran,
    // qui ne présente plus d'écart sur un mois rouvert — n'affirme pas d'écart.
    expect(feld(csv, 1, "MonatStatus")).toBe("offen");
    expect(feld(csv, 1, "MonatAbschlussBrutto")).toBe("");
    expect(feld(csv, 1, "MonatAbweichung")).toBe("");
  });

  it("le Fixgehalt du Büro porte le vermerk comme les heures — aucune ligne oubliée", async () => {
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "P-T53", rolle: "chefin",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: bauLohn(20) }),
    });
    const ab = await abschlussRepository.fuerMonat(MONAT);
    const lohn = bueroLohnMonat(EINTRAEGE, SD, MONAT,
      { b1: { modus: "fix", fixgehalt: 3000 } });
    const csv = bueroCsvDatev(lohn, SD, MONAT, abschlussVermerk(ab, bauLohn(20)));
    expect(feld(csv, 1, "Lohnart")).toBe("1011");        // Bürolohn (Fixgehalt)
    expect(feld(csv, 1, "Betrag")).toBe("3000,00");
    expect(feld(csv, 1, "MonatStatus")).toBe("geschlossen");
  });

  it("la Steuerklasse continue de sortir (n°102) — le n°238 n'a rien décalé", () => {
    const csv = bueroCsvDatev(bueroLohn(), SD, MONAT, null);
    expect(feld(csv, 1, "Steuerklasse")).toBe("3");
    expect(feld(csv, 1, "Personalnummer")).toBe("5302");   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
  });
});
