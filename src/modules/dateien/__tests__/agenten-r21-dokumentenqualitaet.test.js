// ============================================================
//  R21 · DATEIEN — QUALITE ET DOUBLONS DES DOCUMENTS (agent V10, 02.09.26)
//
//  CE QUI A FAIT NAITRE CE BANC : `src/modules/dateien/qualitaet.js` est lu
//  par l'ecran `DokumentPruefung` du Datencenter (l.15 : dubletten,
//  vollstaendigkeit, qualitaet). Le dossier R21 lui demande trois choses :
//  A5 les bords (le fichier de zero octet, le format inconnu), A11 l'argent
//  (« les justificatifs SONT des preuves d'argent »), A12 le temps (le mois
//  clos, la photo datee — fuseau Berlin).
//
//  CE QUI EST MESURE : la sortie des trois fonctions PURES, exercee avec des
//  bords reels (minuit a Berlin, zero page, la meme facture scannee deux
//  fois), plus le TEXTE des sources la ou une regle deja payee doit tenir.
//  Jamais suppose : chaque `it.fails` porte ses entrees et la sortie fausse.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dubletten, qualitaet, vollstaendigkeit, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";

const QUAL_SRC = readFileSync(new URL("../qualitaet.js", import.meta.url), "utf8");
const DATES_SRC = readFileSync(new URL("../../../lib/dates.js", import.meta.url), "utf8");

// ============================================================
//  I. A12 · « QUEL JOUR SOMMES-NOUS ? » — LE FUSEAU BERLIN
// ============================================================
describe("R21 · A12 · la validite d'un document et le jour de Berlin", () => {
  // SAIN — en pleine journee, la peremption se dit juste.
  it("SAIN · a 12:00 a Berlin, un document echu la veille est bien « abgelaufen »", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: "2027-03-01" }],
      heute: new Date("2027-03-02T12:00:00+01:00"),
    });
    expect(v.zeilen[0].zustand).toBe("abgelaufen");
    expect(v.vollstaendig).toBe(false);
  });

  // SCENARIO MESURE : la Disposition ouvre le Postfach a 00:30, heure de
  // Berlin, le mardi 02.03.27 (hiver, UTC+1). Le Sicherheitsplan du chantier
  // etait valable jusqu'au 01.03.27 — il est PERIME depuis une demi-heure.
  //   `vollstaendigkeit` (qualitaet.js l.134) fait
  //       tag(heute instanceof Date ? heute.toISOString() : heute)
  //   soit "2027-03-01T23:30:00.000Z" -> h = "2027-03-01" : le jour UTC, la
  //   VEILLE. La comparaison "2027-03-01" < "2027-03-01" est fausse
  //   -> zustand = "vorhanden", quote = 100 %, vollstaendig = true.
  //   L'ecran declare le chantier en regle avec un plan de securite perime.
  // La maison a DEJA paye cette famille : lib/dates.js, n°252 — « QUEL JOUR
  // SOMMES-NOUS ? NE SE DEMANDE PAS A UTC ».
  it.fails("A12 · a 00:30 a Berlin, un document perime la veille est declare « vorhanden »", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: "2027-03-01" }],
      heute: new Date("2027-03-02T00:30:00+01:00"),
    });
    expect(v.zeilen[0].zustand, "il est le 02.03 a Berlin : le plan est echu").toBe("abgelaufen");
  });

  it.fails("A12 · et le verdict de completude ment avec lui : 100 %, « vollstaendig »", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: "2027-03-01" }],
      heute: new Date("2027-03-02T00:30:00+01:00"),
    });
    expect(v.vollstaendig, "un plan perime n'est pas un dossier complet").toBe(false);
  });

  // La chaine : la regle payee vit dans lib/dates.js, et ce module ne la lit pas.
  it.fails("KETTE · la regle n°252 est ecrite dans lib/dates.js, qualitaet.js demande quand meme le jour a UTC", () => {
    expect(DATES_SRC, "la maison a paye la regle").toMatch(/NE SE DEMANDE PAS À UTC/);
    expect(QUAL_SRC, "le jour se lit en heure locale, pas en toISOString()")
      .not.toMatch(/heute instanceof Date \? heute\.toISOString\(\)/);
  });
});

// ============================================================
//  II. A11 · L'ARGENT — LA MEME FACTURE, DEUX FOIS
// ============================================================
describe("R21 · A11 · les doublons de justificatifs", () => {
  // SAIN — deux pieces vraiment differentes du meme fournisseur ne sont pas
  // rapprochees : la mesure ci-dessous ne reclame pas un faux positif.
  it("SAIN · deux Belegnummern differentes du meme fournisseur restent deux pieces", () => {
    expect(dubletten([
      { id: "a", name: "Shell.pdf", lieferant: "Shell", referenz: "R-1", betragCt: 6240 },
      { id: "b", name: "Shell.pdf", lieferant: "Shell", referenz: "R-2", betragCt: 6240 },
    ])).toEqual([]);
  });

  // SCENARIO MESURE : le Tankbeleg Shell R-1, 62,40 €, du 10.08. Le
  // Mitarbeiter le PHOTOGRAPHIE au telephone (hash "a1b2"), puis la
  // Verwaltung recoit le meme justificatif SCANNE par mail (hash "c3d4").
  // Deux binaires differents, un seul argent.
  //   `dubletten` (qualitaet.js l.39-55) est une chaine `if / else if` :
  //   des qu'un fichier porte un `hash`, il n'est compare QU'AUX hashes.
  //   L'identite economique (fournisseur + Belegnummer, l.43) n'est jamais
  //   essayee pour lui.
  //   -> dubletten([...]) === []  : l'ecran ne signale rien, les 62,40 €
  //      peuvent etre rembourses deux fois.
  // Or l'en-tete du MEME fichier (l.8-12) promet exactement ce cas :
  // « la meme facture arrive photographiee deux fois, scannee puis renvoyee
  //  par mail : jamais le meme octet, toujours le meme argent ».
  it.fails("A11 · la meme facture photographiee PUIS scannee n'est pas rapprochee (les deux ont un hash)", () => {
    const d = dubletten([
      { id: "foto", name: "IMG_2291.jpg", hash: "a1b2", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
      { id: "scan", name: "Shell_R-1.pdf", hash: "c3d4", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
    ]);
    expect(d, "meme fournisseur, meme Belegnummer, meme montant, meme jour").toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
  });

  it.fails("KETTE · l'en-tete de qualitaet.js promet le rapprochement economique que la chaine if/else empeche", () => {
    expect(QUAL_SRC, "la promesse est ecrite dans la source").toMatch(/jamais le même octet, toujours le même argent/);
    const paar = [
      { id: "a", hash: "h1", lieferant: "Shell", referenz: "R-1", betragCt: 6240 },
      { id: "b", hash: "h2", lieferant: "Shell", referenz: "R-1", betragCt: 6240 },
    ];
    expect(dubletten(paar).length, "la promesse tenue").toBeGreaterThan(0);
  });
});

// ============================================================
//  III. A5 · LES BORDS — LE DOCUMENT DE ZERO PAGE
// ============================================================
describe("R21 · A5 · le document vide passe le controle de qualite", () => {
  // SAIN — une page qui manque sur trois est bien reprochee (la mesure sait
  // faire, quand le compte est > 0).
  it("SAIN · 1 page sur 3 attendues : « schlecht », et le texte le dit", () => {
    const q = qualitaet({ lesbar: true, seiten: 1, seitenErwartet: 3 });
    expect(q.stufe).toBe("schlecht");
    expect(q.maengel[0].text).toBe("1 von 3 Seiten");
  });

  // SCENARIO MESURE : un PDF depose au Postfach est illisible pour le lecteur
  // de pages (fichier tronque a l'envoi) : `seiten = 0`, alors que le LN en
  // attend 3 ; le fichier s'ouvre quand meme (`lesbar: true`).
  //   `qualitaet` (qualitaet.js l.96) exige `+d.seiten > 0` AVANT de comparer
  //   a `seitenErwartet` — donc zero page ne declenche ni « seite_fehlt »
  //   (l.97) ni « unvollstaendig » (l.98-99, qui exige lui aussi > 0).
  //   -> { maengel: [], stufe: "gut", text: "in Ordnung", brauchbar: true }
  //   L'ecran de controle affiche « in Ordnung » sur un document de zero page,
  //   et le §12.2 le compte comme « vorhanden ».
  it.fails("A5 · zero page sur trois attendues : le document est declare « in Ordnung »", () => {
    const q = qualitaet({ lesbar: true, seiten: 0, seitenErwartet: 3 });
    expect(q.maengel.map((m) => m.art), "0 von 3 Seiten est le manque le plus grand")
      .toContain("seite_fehlt");
  });

  it.fails("A5 · et un nombre de pages NEGATIF (import errone) passe aussi pour « gut »", () => {
    const q = qualitaet({ lesbar: true, seiten: -2, seitenErwartet: 3 });
    expect(q.stufe, "un compte de pages negatif n'est pas un bon document").not.toBe("gut");
  });
});
