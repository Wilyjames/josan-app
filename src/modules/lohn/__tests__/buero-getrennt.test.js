// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  Wortlaut n°143 (09.08) — LE BÜRO EST UNE PAIE À PART ENTIÈRE.
//
//  « bureau c est le abrechnung des gens qui travaille au bureau … il ne vont
//  pas au chantier » — et « un mitarbeiter qui travaille au bureau peut aussi
//  aller au baustelle .. mais dans ce cas il a DEUX nachweis INDÉPENDANTS ».
//
//  Deux dangers que ces tests gardent :
//   ① l'homme de bureau pur n'existait NULLE PART dans l'export DATEV ;
//   ② un jour d'Urlaub compté dans les deux documents serait payé deux fois.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkMerkKey, azkVormonatAuto, azkJournalFuer } from "../nachweis.js";
import { bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev } from "../buero.js";
// n°238 : l'en-tête du chantier se LIT à sa source, il ne se recopie plus.
import { berechneLohnMonat, csvDatev } from "../logic.js";

const sd = normSd({
  mitarbeiter: [
    { id: "b1", name: "Sabine Büro", vertrag: "vollzeit_168", personalnr: "P-100", datevPersonalnr: "100", steuerklasse: 1 },   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    { id: "m1", name: "Malick Beides", vertrag: "vollzeit_168", personalnr: "P-200", datevPersonalnr: "200" },   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
  ],
  loehne: { b1: { std: 20 }, m1: { std: 18 } },
});

const gepr = { von: "Lohnbüro", ts: "2026-08-31T10:00:00Z" };
const bueroTage = [
  { maId: "b1", datum: "2026-08-03", stunden: 8, von: "08:00", bis: "16:30", geprueft: gepr },
  { maId: "b1", datum: "2026-08-04", stunden: 8, von: "08:00", bis: "16:30", geprueft: gepr },
  { maId: "m1", datum: "2026-08-05", stunden: 6, von: "09:00", bis: "15:00", geprueft: gepr },
  { maId: "m1", datum: "2026-08-06", stunden: 4, von: "09:00", bis: "13:00" }, // NON validé
];

const einsatz = {
  name: "Malick Beides", monday: new Date("2026-08-03T00:00:00.000Z").toISOString(), tag: 0,
  funktion: "100 SI", von: "08:00", bis: "16:00", net: 450, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "08:00-16:00",
};

describe("① l'homme de bureau pur atteint enfin le Steuerberater", () => {
  const lohn = bueroLohnMonat(bueroTage, sd, "2026-08");

  it("son salaire de bureau est calculé sur les heures VALIDÉES", () => {
    expect(lohn.b1.stunden).toBe(16);
    expect(lohn.b1.betrag).toBe(320);           // 16 × 20 €
    expect(lohn.m1.stunden, "les 4 h non validées ne font pas foi").toBe(6);
  });

  it("il porte une ligne DATEV, avec sa Lohnart à lui", () => {
    const z = bueroDatevZeilen(lohn, sd, "2026-08");
    const sabine = z.find((x) => x.name === "Sabine Büro");
    expect(sabine, "AVANT : la liste était vide, il n'existait pas").toBeTruthy();
    expect(sabine.personalnr).toBe("100");   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    expect(sabine.betrag).toBe(320);
    expect(sabine.lohnart, "1010 ≠ 1000 : le comptable voit que ce n'est pas un chantier").toBe(1010);
  });

  it("le salaire FIXE écrase les heures et se distingue au DATEV", () => {
    const fix = bueroLohnMonat(bueroTage, sd, "2026-08", { b1: { modus: "fix", fixgehalt: 2400 } });
    const z = bueroDatevZeilen(fix, sd, "2026-08").find((x) => x.name === "Sabine Büro");
    expect(z.betrag).toBe(2400);
    expect(z.stunden, "un fixe ne se paie pas à l'heure").toBe(0);
    expect(z.lohnart).toBe(1011);
  });

  // n°238 : cette assertion recopiait l'en-tête du chantier À LA MAIN. Quand le
  // n°231 a ajouté les trois colonnes de clôture à la porte chantier, la copie
  // est restée figée — et le banc a alors GARDÉ EN PLACE l'écart qu'il existait
  // pour interdire : il exigeait que le Büro n'ait PAS les colonnes que le
  // chantier venait de gagner. Un banc qui fige une valeur au lieu de la
  // comparer à sa source devient, en silence, le gardien du défaut.
  // Désormais la comparaison se fait contre la VRAIE porte chantier.
  it("le CSV porte l'en-tête du DATEV chantier — le comptable lit les deux pareil", () => {
    const csv = bueroCsvDatev(lohn, sd, "2026-08");
    const chantier = csvDatev(berechneLohnMonat({ einsaetze: [], sd, konfig: {}, monat: "2026-08" }), sd, null);
    expect(csv.split(/\r?\n/)[0]).toBe(chantier.split(/\r?\n/)[0]);
    expect(csv).toMatch(/100;Sabine Büro;1;2026-08;1010;Bürolohn;16,00;320,00/);   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
  });
});

describe("② deux Nachweise indépendants — rien n'est compté deux fois", () => {
  // Ce que l'écran construit : sources DISJOINTES.
  const absences = [{ datum: "2026-08-07", kuerzel: "Urlaub", stunden: 8 }];
  const bueroKat = [{ datum: "2026-08-05", kuerzel: "Büro", stunden: 6, von: "09:00", bis: "15:00" }];

  const nBaustelle = nachweisMonat({ monat: "2026-08", name: "Malick Beides", sd,
    einsaetze: [einsatz], kategorien: absences });
  const nBuero = nachweisMonat({ monat: "2026-08", name: "Malick Beides", sd,
    einsaetze: [], kategorien: bueroKat });

  it("le Nachweis Baustelle ne porte AUCUNE heure de bureau", () => {
    expect(nBaustelle.zaehler.kategorien.buero || 0).toBe(0);
    expect(nBaustelle.zeilen.some((z) => z.als === "Büro")).toBe(false);
    expect(nBaustelle.lohnkosten.grundlohn.stunden, "7,5 chantier + 8 Urlaub").toBe(15.5);
  });

  it("le Nachweis Büro ne porte AUCUN chantier — c'est ce qui le rend indépendant", () => {
    expect(nBuero.zeilen.every((z) => z.art === "kategorie")).toBe(true);
    expect(nBuero.zaehler.kategorien.buero).toBe(6);
    expect(nBuero.lohnkosten.grundlohn.stunden).toBe(6);
    expect(nBuero.lohnkosten.grundlohn.summe, "6 × 18 € au Grundlohn NU").toBe(108);
  });

  it("l'Urlaub ne figure QUE dans un seul des deux documents", () => {
    expect(nBaustelle.zaehler.kategorien.urlaub).toBe(8);
    expect(nBuero.zaehler.kategorien.urlaub || 0,
      "un jour de congé est UN jour — le payer dans les deux serait le payer deux fois").toBe(0);
  });

  it("aucun Funktionszusatz ne contamine les heures de bureau", () => {
    expect(nBuero.kontrollen.keinZusatzAufKategorien).toBe(true);
    expect(nBuero.lohnkosten.zuschlaege.nz.summe).toBe(0);
  });

  it("chaque document se boucle sur lui-même (les 3 contrôles du gabarit)", () => {
    for (const n of [nBaustelle, nBuero]) {
      expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
      expect(n.kontrollen.azkKette).toBe(true);
    }
  });
});

describe("③ les deux PDF ne se confondent pas", () => {
  it("titre et nom de fichier portent la marque du document", async () => {
    const { nachweisVorlageDaten } = await import("../nachweisVorlage.js");
    const nB = nachweisMonat({ monat: "2026-08", name: "Malick Beides", sd,
      einsaetze: [], kategorien: [{ datum: "2026-08-05", kuerzel: "Büro", stunden: 6 }] });
    const d = nachweisVorlageDaten(nB);
    // Ce que `nachweisPdfErzeugen` compose (la génération elle-même exige jsPDF).
    const marke = "Büro";
    const titel = `${d.kopf.titel} · ${marke}`;
    const datei = `Nachweis_${marke.replace("ü", "ue")}_${d.kopf.mitarbeiter.replace(/\s+/g, "_")}_${d.kopf.monat}.pdf`;
    expect(titel).toBe("Stundenzettel – Zusammenstellung · Büro");
    expect(datei).toBe("Nachweis_Buero_Malick_Beides_2026-08.pdf");
    // AVANT : les deux s'appelaient `Nachweis_Malick_Beides_2026-08.pdf`.
    expect(datei).not.toBe(`Nachweis_${d.kopf.mitarbeiter.replace(/\s+/g, "_")}_${d.kopf.monat}.pdf`);
  });
});

// ============================================================
//  « l azk doit etre independant .. c est deux procedures differentes »
//  « azk bureau pour bureau .. azk baustelle pour baustelle » (09.08)
// ============================================================
describe("④ deux comptes-temps, deux procédures", () => {
  const bueroKat = [
    { datum: "2026-08-03", kuerzel: "Büro", stunden: 8 },
    { datum: "2026-08-04", kuerzel: "Büro", stunden: 8 },
  ];

  it("le Nachweis Büro se juge contre SON Soll, pas contre le contrat chantier", () => {
    // Sans la bascule : 16 h comparées aux 168 h du contrat → Abbau 152.
    const contrat = nachweisMonat({ monat: "2026-08", name: "Sabine Büro", sd,
      einsaetze: [], kategorien: bueroKat });
    expect(contrat.azk.soll, "le contrat de chantier").toBe(168);
    expect(contrat.azk.abbau, "un compte-temps faux sur un document officiel").toBe(152);

    // Avec son propre Soll (Büro-Konditionen : 20 h/mois) : le compte est juste.
    const propre = nachweisMonat({ monat: "2026-08", name: "Sabine Büro", sd,
      einsaetze: [], kategorien: bueroKat, sollStunden: 20 });
    expect(propre.azk.soll).toBe(20);
    expect(propre.azk.ist).toBe(16);
    expect(propre.azk.abbau).toBe(4);
    expect(propre.azk.neu).toBe(-4);
  });

  it("les deux mémoires de Vormonat ne se touchent pas", () => {
    expect(azkMerkKey("m1", "2026-08", "baustelle")).toBe("m1|2026-08");
    expect(azkMerkKey("m1", "2026-08", "buero")).toBe("m1|buero|2026-08");
    expect(azkMerkKey("m1", "2026-08", null),
      "la clé historique reste celle du chantier — aucune valeur déjà saisie ne bouge")
      .toBe("m1|2026-08");
  });

  it("un Vormonat saisi pour le chantier ne démarre PAS le compte du bureau", () => {
    const merk = { "m1|2026-07": { azkVormonat: 40 } }; // corrigé à la main, chantier
    const kategorienVon = (m) => (m === "2026-07" ? bueroKat : []);
    const vmBuero = azkVormonatAuto({ monat: "2026-08", name: "Malick Beides", sd,
      einsaetze: [einsatz], kategorienVon, merk, maId: "m1",
      bereich: "buero", sollStunden: 16 });
    expect(vmBuero, "16 h faites pour 16 h dues : le compte du bureau part de 0").toBe(0);

    const vmBst = azkVormonatAuto({ monat: "2026-08", name: "Malick Beides", sd,
      einsaetze: [einsatz], kategorienVon, merk, maId: "m1", bereich: "baustelle" });
    expect(vmBst, "…tandis que le chantier reprend bien sa correction manuelle").toBe(40);
  });

  it("le journal du bureau ne raconte que le bureau", () => {
    const merk = {
      "m1|2026-07": { azkVormonat: 40, datum: "2026-07-31", grund: "Baustelle" },
      "m1|buero|2026-07": { azkVormonat: 5, datum: "2026-07-31", grund: "Büro" },
    };
    const jBuero = azkJournalFuer({ name: "Malick Beides", sd, einsaetze: [einsatz],
      kategorienVon: (m) => (m === "2026-07" ? bueroKat : []), merk, maId: "m1",
      bisMonat: "2026-08", bereich: "buero", sollStunden: 16 });
    expect(jBuero.every((z) => z.grund !== "Baustelle"),
      "aucune correction du chantier ne doit apparaître dans le journal du bureau").toBe(true);
    expect(jBuero.some((z) => z.grund === "Büro")).toBe(true);
  });
});
