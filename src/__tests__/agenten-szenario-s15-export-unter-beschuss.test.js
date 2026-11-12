import "./_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  S15 — « Export unter Beschuss: Loeschung, Konkurrenz, Sprache »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, ligne 638)
//
//  CE QUE LE MESUREUR A RENDU, ET CE QU'IL N'A PAS PU JOUER.
//  Le rendu 15.json est ROUGE, et son unique rouge dit « cellules non
//  lues ». Deux des cellules qu'il nomme sont des gestes que l'écran ne
//  pouvait pas jouer un soir d'exploitation — le Demo-Modus (geste GLOBAL,
//  interdit par le propriétaire le 04.09) et le retrait de `lohn.export` sur le
//  compte `p-rolle-lohn` (partagé entre quatre voies simultanées). Elles
//  restent hors de ce banc.
//
//  MAIS LA CELLULE CENTRALE, ELLE, ÉTAIT MESURABLE EN MACHINE, ET ELLE EST
//  FAUSSE. Le tableau d'impact de S15 porte trois lignes qui disent la même
//  chose sous trois angles :
//     · DATEV      — « fichier complet malgré la suppression · Elena
//                     présente · 985,50 € · identique au 1er tirage » ;
//     · Lohn-Monat — « INCHANGÉ, et c'est la preuve · 985,50 € APRÈS la
//                     suppression » ;
//     · Statistik  — « INCHANGÉE, et c'est la preuve ».
//  Sa signature d'échec, mot pour mot : « Elena absente du 2e fichier · un
//  fichier tronqué ».
//
//  CE QUE LA MACHINE A TROUVÉ. La ligne survivait — le mesureur avait
//  raison sur ce point, et le commentaire de `mitarbeiterEntfernen`
//  (« la ligne de paie survit … rien à réparer là », S34) aussi. C'est
//  L'ARGENT QUI PARTAIT. Trois portes se tenaient par la main :
//
//    ① `mitarbeiterEntfernen` (lib/stammdaten.js) SUPPRIME `sd.loehne[id]`
//       — voulu (n°168 : le taux part avec l'homme, sinon aucun écran ne le
//       montre et personne ne peut plus l'effacer) ;
//    ② `lohnVoll` (lib/lohn.js:246) lit le taux par `maByName(sd, e.name)` :
//       plus de fiche → `id` indéfini → **`rate = 0`** ;
//    ③ `datevZeilen` n'écarte la ligne Grundlohn que si le mois est vide
//       (`A.count || grundStd || grundEur`). Le compteur d'Einsätze, lui,
//       reste : la ligne s'écrit donc, avec **0,00 €**.
//
//  Le 2e tirage ne perdait pas Elena : il la payait ZÉRO. Un fichier remis
//  au Steuerberater, complet en apparence, ligne par ligne, où le mois
//  travaillé d'un homme parti vaut rien. Et la Personalnummer basculait au
//  passage sur le NOM (`ma.personalnr || ma.id || A.name`), la Steuerklasse
//  tombait à vide (DATEV col. 3 et CSV du mois col. 2) : trois colonnes qui
//  bougent dans un fichier que le scénario veut « identique au centime,
//  même ordre de lignes ».
//
//  LA RÉPARATION. Le registre `sd.austritte` — déjà à part de `loehne`
//  depuis S34, précisément pour ne pas ressusciter un salaire orphelin —
//  garde maintenant CE QU'IL FAUT POUR PAYER UNE DERNIÈRE FOIS : le nom, le
//  jour, la Personalnummer, la Steuerklasse, le contrat et le taux. Une
//  seule autorité le relit (`ausgeschiedenerStamm`), une seule porte la
//  consulte au moment de payer (`lohnStamm`, lib/lohn.js), et la règle de
//  S34 tient toujours : QUI REVIENT N'EST PLUS PARTI — une fiche vivante du
//  même nom fait foi et le registre se tait.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  berechneLohnMonat, mitAbzuegen, csvMonat, csvDatev, datevZeilen,
} from "../modules/lohn/logic.js";
import { mitarbeiterEntfernen, austrittsDatum, ausgeschiedenerStamm, verwaisteLohnsaetze } from "../lib/stammdaten.js";
import { lohnStamm, statusWirkung } from "../lib/lohn.js";
import { zuschlaegeErlaubt } from "../lib/vertrag.js";
import { namensSchluessel } from "../lib/format.js";

const MONAT = "2026-09";
const ELENA = "Elena Marin";
const ALI = "Ali Demir";

// La troupe P-KETTE de S15, réduite à ce que la porte de l'argent lit.
// Elena : Werkstudentin, contrat AVEC Zuschläge, taux 12,50 €/h.
const SD = () => ({
  mitarbeiter: [
    // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV ne lit que `datevPersonalnr` (1–5 chiffres).
    { id: "p-kette-s15-elena", name: ELENA, personalnr: "P-KETTE-S15-EL", datevPersonalnr: "1501",
      steuerklasse: 1, vertrag: "vollzeit_168" },
    { id: "p-kette-s15-ali", name: ALI, personalnr: "P-KETTE-S15-AL", datevPersonalnr: "1502",
      steuerklasse: 3, vertrag: "vollzeit_168" },
  ],
  loehne: { "p-kette-s15-elena": { std: 12.5 }, "p-kette-s15-ali": { std: 18 } },
});

/** Dix Schichten de 8 h nettes du 07 au 16.09.2026 — 80 h × 12,50 € =
 *  1 000,00 € de Grundlohn, plus les majorations du samedi 12 et du
 *  dimanche 13 (50,00 €) : 1 050,00 € bruts. L'Abzug de 14,49 € (le
 *  Vorschuss de S10) porte le net à 1 035,51 €, que le régime « euro »
 *  verse à 1 036,00 € : la Lohnart 2001 vaut donc les 0,49 € que le
 *  tableau d'impact de S15 nomme. Le week-end n'est pas décoratif — il
 *  fait passer la clause « ohne Zuschläge » par la porte, et c'est elle
 *  que le départ faisait sauter (bloc ④). */
const schichten = (name) => Array.from({ length: 10 }, (_, i) => ({
  id: `s15-${name}-${i}`, date: new Date(2026, 8, 7 + i), name, funktion: "100 SI",
  von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", status: "",
  wirk: statusWirkung(""),
}));

const EINSAETZE = [...schichten(ELENA), ...schichten(ALI)];
const ABZUEGE = () => new Map([[namensSchluessel(ELENA), 14.49]]);

const monat = (sd) => mitAbzuegen(
  berechneLohnMonat({ einsaetze: EINSAETZE, sd, konfig: { rundung: "euro" }, monat: MONAT }),
  ABZUEGE());

const zeileVon = (res, name) => res.rows.find((r) => r.name === name);
/** L'index d'Elena dans `sd.mitarbeiter`, tel que l'écran le passe à la porte. */
const idxElena = (sd) => sd.mitarbeiter.findIndex((m) => m.name === ELENA);

describe("S15 ① 09:00 — le 1er tirage, avant que la cascade ne parte", () => {
  it("Elena est payée 1 050,00 € bruts, 1 036,00 € versés, Rundung 0,49 €", () => {
    const A = zeileVon(monat(SD()), ELENA);
    expect(A.grund).toBe(1000);
    expect(A.zuschlagSum).toBe(50);
    expect(A.brutto).toBe(1050);
    expect(A.abzuege).toBe(14.49);
    expect(A.auszahlung).toBe(1036);
    expect(A.rundung).toBe(0.49);
  });

  it("le fichier DATEV porte sa Personalnummer, sa Steuerklasse et la Lohnart 2001", () => {
    const datei = csvDatev(monat(SD()), SD(), null);
    expect(datei).toContain("1501");   // EXT-06b 28.10 : datevPersonalnr, plus personalnr
    expect(datei).toMatch(/1501;Elena Marin;1;2026-09;1000;/);
    expect(datei).toMatch(/2001;Rundung \(Auszahlung\);0,00;0,49;/);
  });
});

describe("S15 ② 09:00:04 — Anja retire Elena PENDANT que l'export tourne", () => {
  it("le registre garde le jour, le nom, la Personalnummer, la Steuerklasse, le contrat ET le taux", () => {
    const sd = SD();
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    // La fiche est partie, et son Stundenlohn avec elle (n°168 — inchangé).
    expect(nach.mitarbeiter.map((m) => m.name)).toEqual([ALI]);
    expect(nach.loehne["p-kette-s15-elena"]).toBeUndefined();
    // Le registre, lui, sait encore payer une dernière fois.
    expect(austrittsDatum(nach, ELENA)).toBe("2026-09-30");
    const aus = ausgeschiedenerStamm(nach, ELENA);
    expect(aus).toMatchObject({
      id: "p-kette-s15-elena", name: ELENA, datum: "2026-09-30",
      personalnr: "P-KETTE-S15-EL", steuerklasse: 1, vertrag: "vollzeit_168",
    });
    expect(aus.satz).toEqual({ std: 12.5 });
  });

  it("le registre ne devient PAS un salaire orphelin (doctrine S34 : les deux tables se lisent à part)", () => {
    const sd = SD();
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    expect(verwaisteLohnsaetze(nach)).toEqual([]);
  });

  it("QUI REVIENT N'EST PLUS PARTI — une fiche vivante du même nom fait taire le registre", () => {
    const sd = SD();
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    const wieder = { ...nach,
      mitarbeiter: [...nach.mitarbeiter, { id: "p-kette-s15-elena-2", name: ELENA,
        personalnr: "P-KETTE-S15-EL2", steuerklasse: 4, vertrag: "vollzeit_168" }],
      loehne: { ...nach.loehne, "p-kette-s15-elena-2": { std: 15 } } };
    expect(ausgeschiedenerStamm(wieder, ELENA)).toBeNull();
    // …et la porte de l'argent lit la fiche NEUVE, pas l'ancienne.
    const st = lohnStamm(wieder, ELENA);
    expect(st.ma.id).toBe("p-kette-s15-elena-2");
    expect(st.ausgeschieden).toBe(false);
  });
});

describe("S15 ③ 09:05 — Irina compare l'ancien et le nouveau fichier", () => {
  it("LE DÉFAUT : après le retrait, le mois d'Elena valait ZÉRO — il vaut ses 1 050,00 €", () => {
    const sd = SD();
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    const A = zeileVon(monat(nach), ELENA);
    expect(A, "la ligne survit à la suppression (S34)").toBeTruthy();
    // Ce qui manquait : l'argent. `rate = 0` faisait « 0,00 € brut », et
    // comme le Vorschuss, lui, se retenait toujours, la ligne remise au
    // Steuerberater versait **−14,00 €** à un homme qui avait travaillé
    // le mois entier. C'est le chiffre mesuré avant la réparation.
    expect(A.brutto).toBe(1050);
    expect(A.auszahlung).toBe(1036);
    expect(A.rundung).toBe(0.49);
    expect(A.auszahlung).toBeGreaterThan(0);
  });

  it("les DEUX tirages DATEV sont identiques — au centime, colonne par colonne, ligne par ligne", () => {
    const sd = SD();
    const erste = csvDatev(monat(sd), sd, null);
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    const zweite = csvDatev(monat(nach), nach, null);
    expect(zweite).toBe(erste);
    // Et l'on nomme ce que la comparaison brute couvre : la Personalnummer
    // (qui basculait sur le nom), la Steuerklasse (qui tombait à vide) et
    // l'ordre des lignes, que S15 exige inchangé.
    expect(zweite).toContain("1501;Elena Marin;1;2026-09;1000;");   // EXT-06b 28.10 : datevPersonalnr (registre des départs)
    expect(zweite).toMatch(/2001;Rundung \(Auszahlung\);0,00;0,49;/);
    const namen = (t) => t.trim().split(/\r?\n/).slice(1).map((l) => l.split(";")[1]);
    expect(namen(zweite)).toEqual(namen(erste));
  });

  it("les Lohnarten d'Elena sont les mêmes des deux côtés du geste — 1000, 8100+, 2000, 2001", () => {
    const sd = SD();
    const vorher = datevZeilen(monat(sd), sd).filter((z) => z.name === ELENA);
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    const nachher = datevZeilen(monat(nach), nach).filter((z) => z.name === ELENA);
    expect(nachher).toEqual(vorher);
    expect(vorher.map((z) => z.lohnart)).toContain(1000);
    expect(vorher.map((z) => z.lohnart)).toContain(2000);
    expect(vorher.map((z) => z.lohnart)).toContain(2001);
    // La retenue reste NÉGATIVE, et elle n'est plus seule : avant la
    // réparation, la ligne 2000 était la seule à porter un euro.
    expect(vorher.find((z) => z.lohnart === 2000).betrag).toBe(-14.49);
    expect(vorher.find((z) => z.lohnart === 1000).betrag).toBe(1000);
  });

  it("le CSV du mois ne perd pas la Steuerklasse d'un homme parti", () => {
    const sd = SD();
    const erste = csvMonat(monat(sd), sd, null);
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    expect(csvMonat(monat(nach), nach, null)).toBe(erste);
  });

  it("le voisin ne bouge pas : Ali est payé pareil des deux côtés du geste", () => {
    const sd = SD();
    const avant = zeileVon(monat(sd), ALI);
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    expect(zeileVon(monat(nach), ALI).brutto).toBe(avant.brutto);
  });
});

describe("S15 ④ le bord que la réparation ne doit PAS ouvrir", () => {
  // 05.09.2026, CONFIRMATION KONF2 — FAUX VERT NOMMÉ ET REMPLACÉ. Cette
  // mesure disait « minijob », et « minijob » N'EXISTE PAS dans
  // `VERTRAGSARTEN` (lib/vertrag.js l.20-29) : les deux contrats « ohne
  // Zuschläge » de la maison s'appellent `teilzeit_80_oz` et
  // `teilzeit_100_oz`. `vertragsart("minijob")` rend `null`, donc
  // `zuschlaegeErlaubt` rend TRUE — « Sans contrat réglé : OUI ». Elle
  // mesurait la survie d'une CHAÎNE DE CARACTÈRES au registre des départs,
  // jamais la suppression d'une majoration : elle serait restée VERTE avec
  // l'ancienne règle. Le contrat est désormais un contrat RÉEL, et la clause
  // est lue là où elle sert. L'euro, lui, se mesure sur une Ausfall-bezahlt
  // de nuit — agenten-konf2-S15-die-freigabe-verlor-den-ausgeschiedenen ⑥.
  it("un contrat « ohne Zuschläge » le reste après le départ", () => {
    const sd = SD();
    sd.mitarbeiter[0].vertrag = "teilzeit_100_oz";
    expect(zuschlaegeErlaubt(sd.mitarbeiter[0])).toBe(false);
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    const st = lohnStamm(nach, ELENA);
    expect(st.ausgeschieden).toBe(true);
    expect(st.ma.vertrag).toBe("teilzeit_100_oz");
    // LA CLAUSE, pas seulement son nom : c'est elle que la porte interroge.
    expect(zuschlaegeErlaubt(st.ma)).toBe(false);
  });

  it("un nom que personne ne porte — ni vivant ni parti — ne paie rien", () => {
    const sd = SD();
    expect(ausgeschiedenerStamm(sd, "Niemand Hier")).toBeNull();
    expect(lohnStamm(sd, "Niemand Hier")).toBeNull();
    const res = berechneLohnMonat({
      einsaetze: schichten("Niemand Hier"), sd, konfig: {}, monat: MONAT });
    expect(zeileVon(res, "Niemand Hier").brutto).toBe(0);
  });

  it("un retrait SANS taux enregistré ne fabrique pas d'argent", () => {
    const sd = SD();
    delete sd.loehne["p-kette-s15-elena"];
    const nach = mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    expect(ausgeschiedenerStamm(nach, ELENA).satz).toBeNull();
    expect(zeileVon(monat(nach), ELENA).brutto).toBe(0);
  });

  it("le retrait reste PUR — les Stammdaten qu'on lui donne ne bougent pas", () => {
    const sd = SD();
    mitarbeiterEntfernen(sd, idxElena(sd), "2026-09-30");
    expect(sd.mitarbeiter).toHaveLength(2);
    expect(sd.loehne["p-kette-s15-elena"]).toEqual({ std: 12.5 });
    expect(sd.austritte).toBeUndefined();
  });
});
