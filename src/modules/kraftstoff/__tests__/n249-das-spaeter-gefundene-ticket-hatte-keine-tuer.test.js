// ============================================================
//  n°249 — LE TICKET RETROUVÉ PLUS TARD N'AVAIT AUCUNE PORTE
//
//  Cahier §7 (Bloc 4.2), verbatim : « **Plusieurs PDF par demande** — une même
//  Tank-Anfrage doit permettre d'ajouter plusieurs fichiers PDF. »
//  Le magasin savait déjà le faire : `belegErgaenzen` existe, porte sa règle
//  en commentaire (« un deuxième ticket retrouvé se NACHREICHT, il n'écrase
//  jamais le premier »), écrit son Verlauf, et est même testée par
//  `bloc42.test.js`.
//
//  MESURÉ À L'ÉCRAN le 18.08 (chunk `index-BuWM6pTz.js`), aux DEUX bouts, sur
//  la seule transaction en Prüfung de la production — T14-MA-B ·
//  P-TEST17-STORNO · Gesendet 7,00 € · Beleg 7,00 € · 3 pièces :
//
//   · CÔTÉ GESTIONNAIRE, Kraftstoff → « 🧾 Belege & Konten » → « BELEG
//     ERHALTEN — PRÜFUNG (1) » : les pièces se LISENT (📎 Beleg 1 · 2 · 3) et
//     les seules actions sont « ✓ Eingabe behalten », « 🔍 OCR übernehmen »,
//     « ✎ Korrigieren ». Sonde DOM : `input[type=file]` dans `.kf-pruef` = 0.
//   · CÔTÉ MITARBEITER, T14-MA-B → Anträge → ⛽ Kraftstoff : la demande est
//     « BELEG ERHALTEN », le bloc rend « 🧾 Beleg: 7,00 € 📎 1 📎 2 📎 3 » en
//     lecture seule. Sonde DOM : `.kf-beleg` (le widget d'upload) = 0.
//
//  CAUSE — FAMILLE (iii), LE DÉCLENCHEUR MANQUANT, 2ᵉ occurrence après le
//  n°248 : la commande est écrite, documentée, testée, exportée par le KV ET
//  par la façade — et AUCUN hook ne l'expose, donc aucun écran ne peut
//  l'appeler. La porte du MA (`BelegUpload`) est gardée par `belegFehlt(a)`,
//  faux dès le premier dépôt ; et `belegEinreichen` refuse le second envoi
//  (« Tankbeleg bereits eingereicht »). Le ticket retrouvé dans une poche le
//  lendemain n'avait littéralement aucun chemin.
//
//  DEUX TROUS DE PLUS, TROUVÉS EN BRANCHANT LE PREMIER — n'ayant jamais
//  rencontré d'écran, la commande n'avait jamais eu à affronter les deux
//  règles d'argent de son propre module :
//
//   ① L'OCR FAISAIT FOI À LA PLACE DE L'HOMME. Elle n'acceptait qu'un
//      `ocrBetrag` et le versait DIRECTEMENT dans `belegBetrag` — le montant
//      qui fait foi. Or le Wortlaut du 17.07 est frontal : « lecture
//      automatique du montant sur la photo, MAIS ça doit être un Vorschlag
//      validé par celui qui s'occupe des carburants » ; et chaque écran du
//      module répète « Deine Eingabe zählt ». Le MA n'avait aucun moyen de
//      déclarer ce que son ticket portait : la machine décidait à sa place.
//   ② UN BELEG QUI GRANDIT REND DE L'ARGENT — et elle n'en rendait aucun. La
//      dette portée au konto au dépôt (`tankbeleg_differenz`) est calculée sur
//      l'ANCIEN montant. Wortlaut : « si la somme du beleg qu il a envoyer est
//      inferieur au trajet, cette somme est ajouter a son compte et lui ai
//      reclammer ». Le ticket manquant retrouvé fait disparaître le manque —
//      donc la réclamation. Sans rebooking, le MA restait débiteur d'un euro
//      qu'il venait de justifier.
//
//  Et une GARDE DE PHASE, au point de passage unique (convention n°239/n°245 :
//  la règle tient quel que soit l'appelant) : après la Prüfung le montant est
//  tranché et l'Anfrage close — la faire grandir en douce rouvrirait une
//  décision sans décideur. Le refus DIT SON MOTIF et renvoie au fil de
//  discussion, qui reste ouvert.
//
//  CE QUE LE CORRECTIF NE FAIT PAS, volontairement :
//   · il ne rouvre PAS un Beleg déjà tranché — le cahier ne le prévoit nulle
//     part, et `belegPruefen` refuse déjà tout Beleg qui n'est pas
//     « eingereicht » : on réutilise sa règle, on n'en invente pas une autre ;
//   · il ne donne PAS la porte au gestionnaire. Le cahier §7 attache
//     « plusieurs PDF » à la Tank-Anfrage, et l'Anfrage est celle du MA ; le
//     magasin l'avait déjà tranché en nommant son acteur par défaut
//     « Mitarbeiter ».
//
//  DEUX ÉTAGES :
//    UNIT  — `belegErgaenzen` par sa surface exportée : le fichier qui
//            s'ajoute sans écraser, la saisie du MA qui fait foi contre un OCR
//            délibérément aberrant, l'OCR archivé à côté, le rebooking du
//            konto, et les trois refus motivés.
//    KETTE — les VRAIS modules voisins, dans les DEUX sens :
//            AMONT  la vraie chaîne de production — `einreichen` (MA) →
//                   `annehmen` (le gestionnaire libère l'argent) →
//                   `belegEinreichen` (MA) → `belegErgaenzen`, appelée avec la
//                   signature EXACTE que l'écran passe, `(args, akteur)` ;
//            AVAL   les vrais consommateurs : `uebersicht()` (ce que rend
//                   l'écran du MA) et son `belegFehlt` de `logic.js` ;
//                   `leitstand()` + `nachPhasen` (la file du gestionnaire) ;
//                   `belegPruefen` (l'étape métier SUIVANTE, qui tranche sur
//                   le nouveau montant sans double-compter) ; et le vrai
//                   `notificationsRepository`, qui doit dire au gestionnaire
//                   que son dossier a changé.
//
//  Les valeurs attendues viennent du cahier §7, du Wortlaut (17.07 pour
//  l'OCR-Vorschlag, la clause de la différence réclamée) et de la mesure
//  d'écran du 18.08 — jamais de l'implémentation mesurée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { belegFehlt, nachPhasen, saldoAus, ocrLuecken } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

// L'euro et l'identité RÉELS de la production, mesurés le 18.08 sur la seule
// transaction en Prüfung. Le premier ticket ne couvre pas tout : c'est le cas
// qui a de l'argent en jeu, donc le seul qui prouve le rebooking.
const MA = "T14-MA-B";
const GESENDET = 7.00;
const ERSTER_BELEG = 4.00;      // ce qu'il retrouve tout de suite
const ZWEITER_BELEG = 3.00;     // le ticket retrouvé le lendemain
const SCHULD = -3.00;           // 4,00 € pour 7,00 € envoyés → 3,00 € réclamés
// Le destinataire tel que la cloche l'exige (routage strict A5, `passtZuWho`) :
// un OBJET, pas la chaîne « dispo:kraftstoff » — une chaîne retombe sur la
// branche Mitarbeiter et ne matche que les diffusions `ma:*`.
const GESTIONNAIRE = { art: "dispo", drole: "kraftstoff" };

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

/** LA VRAIE CHAÎNE AMONT : le MA demande, le gestionnaire LIBÈRE l'argent.
 *  Une Besonderheit (`schichtId: null`) se passe de Schicht confirmée — c'est
 *  le chemin joué à l'écran au n°248. */
async function ausgezahlt(betrag = GESENDET) {
  const a = await kraftstoffRepository.einreichen({
    maId: MA, maName: MA, name: MA, schichtId: null,
    besonderheit: true, besonderheitGrund: "P-N249 Tankfuellung",
    betrag, startAdresse: "Hauptstr. 12, 67059 Ludwigshafen",
    zielAdresse: "Bahnhofstr. 5, 67346 Speyer",
  });
  const r = await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: betrag,
    notiz: "P-N249 freigegeben", bearbeiter: "Kraftstoff-Manager",
  });
  return { anfrageId: a.id, transaktionId: r.transaktionId };
}

/** Le premier ticket, par la VRAIE porte du MA — avec son ticket OCR, pour que
 *  l'accumulation du dossier de Prüfung se prouve (1 → 2, pas 0 → 1). */
async function ersterBeleg(transaktionId, betrag = ERSTER_BELEG, ocr = ERSTER_BELEG) {
  return kraftstoffRepository.belegEinreichen({
    maId: MA, transaktionId, dateiId: "f1", dateiIds: ["f2"],
    belegBetrag: betrag, ocrBetrag: ocr,
    ocrTickets: [{ datei: "P-N249-ticket-1.pdf", betrag: ocr, unsicher: [] }],
  });
}

/** Ce que l'ÉCRAN DU MITARBEITER lit — son modèle de lecture, pas le magasin. */
const ausUebersicht = async (anfrageId) => {
  const U = await kraftstoffRepository.uebersicht(MA);
  return { U, a: U.anfragen.find((x) => x.id === anfrageId) };
};

// ------------------------------------------------------------
//  UNIT — la commande par sa surface exportée
// ------------------------------------------------------------
describe("UNIT — belegErgaenzen : ce qui s'ajoute, ce qui fait foi, ce qui se refuse", () => {
  it("① le deuxième ticket S'AJOUTE — il n'écrase jamais le premier (cahier §7)", async () => {
    const { transaktionId } = await ausgezahlt();
    await ersterBeleg(transaktionId);

    const { beleg } = await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG }, "Mitarbeiter");

    expect(beleg.dateien, "les deux premières pièces survivent, la troisième s'ajoute")
      .toEqual(["f1", "f2", "f3"]);
    expect(beleg.dateiId, "la pièce historique reste la première (compat)").toBe("f1");
  });

  it("② c'est la SAISIE DU MITARBEITER qui fait grandir le Beleg — jamais l'OCR (Wortlaut 17.07)", async () => {
    const { transaktionId } = await ausgezahlt();
    await ersterBeleg(transaktionId);

    // L'OCR lit un montant DÉLIBÉRÉMENT ABERRANT. S'il faisait foi, le Beleg
    // sauterait à 104,00 € — plus que ce qui a été envoyé — et la dette
    // deviendrait un crédit. C'est le contre-exemple qui sépare les deux rôles.
    const { beleg } = await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG, ocrBetrag: 100 }, "Mitarbeiter");

    expect(beleg.belegBetrag, "4,00 € + les 3,00 € qu'il DÉCLARE = 7,00 €").toBe(7);
    expect(beleg.ocrBetrag, "l'OCR s'archive à côté (4 + 100), il ne décide pas").toBe(104);
    expect(beleg.ocrStatus, "il reste un Vorschlag tant que personne ne l'a repris").toBe("vorschlag");
  });

  it("③ le Beleg qui grandit REND L'ARGENT — la réclamation calculée sur l'ancien montant est corrigée", async () => {
    const { transaktionId, anfrageId } = await ausgezahlt();
    await ersterBeleg(transaktionId);

    const vorher = await kraftstoffRepository.uebersicht(MA);
    expect(vorher.saldo, "4,00 € justifiés sur 7,00 € envoyés → 3,00 € réclamés").toBe(SCHULD);

    const { korrektur } = await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG }, "Mitarbeiter");

    expect(korrektur, "le manque a disparu : +3,00 € reviennent au compte").toBe(3);
    const nachher = await kraftstoffRepository.uebersicht(MA);
    expect(nachher.saldo, "plus rien n'est réclamé — le trajet est justifié en entier").toBe(0);

    const korr = nachher.bewegungen.filter((b) => b.grund === "korrektur");
    expect(korr.length, "UNE écriture, pas deux : le delta, jamais le montant entier").toBe(1);
    expect(korr[0].betrag).toBe(3);
    expect(korr[0].maId, "l'écriture porte le nom du bon homme").toBe(MA);
    expect(nachher.saldo, "et le solde reste celui de saldoAus, l'autorité de logic.js")
      .toBe(saldoAus(nachher.bewegungen));
    expect(anfrageId).toBeTruthy();
  });

  it("④ TROP TARD — un Beleg déjà tranché ne grandit plus, et le refus dit pourquoi", async () => {
    const { transaktionId } = await ausgezahlt();
    const { beleg } = await ersterBeleg(transaktionId);
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, bearbeiter: "Kraftstoff-Manager" });

    await expect(kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG }, "Mitarbeiter"))
      .rejects.toThrow(/bereits geprüft/);

    const nach = await kraftstoffRepository.uebersicht(MA);
    const b = nach.anfragen[0].beleg;
    expect(b.dateien, "le refus n'écrit rien — les pièces sont intactes").toEqual(["f1", "f2"]);
    expect(b.belegBetrag, "et le montant tranché ne bouge pas").toBe(ERSTER_BELEG);
  });

  it("⑤ TROP TÔT — sans premier Beleg, on n'ajoute pas : le refus renvoie à la bonne porte", async () => {
    const { transaktionId } = await ausgezahlt();

    await expect(kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG }, "Mitarbeiter"))
      .rejects.toThrow(/zuerst den Beleg senden/);

    await expect(kraftstoffRepository.belegErgaenzen({
      transaktionId: "gibt-es-nicht", dateiId: "f3" }, "Mitarbeiter"))
      .rejects.toThrow(/Kein Beleg zu dieser Transaktion/);
  });

  it("⑥ sans fichier, il n'y a rien à nachreichen — et le Verlauf nomme les deux montants", async () => {
    const { transaktionId } = await ausgezahlt();
    await ersterBeleg(transaktionId);

    await expect(kraftstoffRepository.belegErgaenzen({ transaktionId, belegBetrag: 3 }, "Mitarbeiter"))
      .rejects.toThrow(/Datei fehlt/);

    await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG }, "T14-MA-B");
    const v = await verlaufListe("kraftstoff");
    const e = v.find((x) => x.aktion === "beleg_ergaenzt");
    expect(e, "l'acte entre au Verlauf").toBeTruthy();
    expect(e.akteur, "sous le nom de celui qui l'a posé").toBe("T14-MA-B");
    expect(e.details.betragVorher).toBe(ERSTER_BELEG);
    expect(e.details.betragNachher).toBe(7);
    expect(e.details.kontoKorrektur, "et dit l'euro rendu").toBe(3);
  });

  it("⑦ une SECONDE photo du même ticket n'invente aucun euro (0 € assumé)", async () => {
    const { transaktionId } = await ausgezahlt();
    await ersterBeleg(transaktionId);

    const { beleg, korrektur } = await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: 0 }, "Mitarbeiter");

    expect(beleg.dateien.length, "la pièce entre au dossier").toBe(3);
    expect(beleg.belegBetrag, "et le montant ne bouge pas d'un centime").toBe(ERSTER_BELEG);
    expect(korrektur, "donc le compte non plus").toBe(0);
    const U = await kraftstoffRepository.uebersicht(MA);
    expect(U.saldo).toBe(SCHULD);
    expect(U.bewegungen.filter((b) => b.grund === "korrektur").length,
      "aucune écriture inutile quand rien ne change").toBe(0);
  });

  it("⑧ le nachreichen ne fait PERDRE aucun doute au gestionnaire", async () => {
    // MESURÉ À L'ÉCRAN le 18.08 sur le chunk du correctif, et corrigé dans le
    // même tick. `ocrLuecken` a deux régimes : tant que `ocrNichtGelesen` est
    // ABSENT (les Belege d'avant le n°242) il DÉDUIT les trous des tickets
    // sans montant ; dès que le champ existe, il ne lit plus que lui. Le
    // premier nachreichen faisait donc disparaître les doutes déduits — le
    // gestionnaire décidait avec MOINS d'information qu'avant l'ajout.
    const { transaktionId } = await ausgezahlt();
    await kraftstoffRepository.belegEinreichen({
      maId: MA, transaktionId, dateiId: "f1", belegBetrag: ERSTER_BELEG,
      ocrBetrag: ERSTER_BELEG,
      // Un Beleg à l'ancienne : des tickets, dont un ILLISIBLE, et AUCUN
      // `ocrNichtGelesen` — exactement la transaction de production.
      ocrTickets: [
        { datei: "P-N249-lisible.pdf", betrag: ERSTER_BELEG, unsicher: [] },
        { datei: "P-N249-unleserlich.pdf", betrag: null, unsicher: ["betrag"] },
      ],
    });

    // La FORME LEGACY, telle qu'elle vit en production : les Belege déposés
    // avant le n°242 n'ont PAS de champ `ocrNichtGelesen` — `belegEinreichen`
    // l'écrit toujours aujourd'hui (au pire `[]`), donc on ne peut pas en
    // fabriquer un par la porte. On retire le champ dans le magasin : c'est la
    // DONNÉE d'époque qu'on reproduit, aucune règle métier n'est simulée.
    const S0 = await sGet(FUELREQ_KEY, null);
    await sSet(FUELREQ_KEY, { ...S0, belege: S0.belege.map((b) => {
      const kopie = { ...b }; delete kopie.ocrNichtGelesen; return kopie; }) });

    const U0 = await kraftstoffRepository.uebersicht(MA);
    const avant = ocrLuecken(U0.anfragen[0].beleg).dateien.map((d) => d.datei);
    expect(avant, "le doute est DÉDUIT tant que rien n'est mesuré")
      .toEqual(["P-N249-unleserlich.pdf"]);

    await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG,
      ocrNichtGelesen: [{ datei: "P-N249-nachtrag.pdf", ticket: true }],
    }, MA);

    const U1 = await kraftstoffRepository.uebersicht(MA);
    const apres = ocrLuecken(U1.anfragen[0].beleg).dateien.map((d) => d.datei);
    expect(apres, "l'ancien doute SURVIT, le nouveau s'ajoute — aucun ne se perd")
      .toEqual(["P-N249-unleserlich.pdf", "P-N249-nachtrag.pdf"]);

    // Et un même fichier annoncé deux fois ne se dédouble pas.
    await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f4", belegBetrag: 0,
      ocrNichtGelesen: [{ datei: "P-N249-nachtrag.pdf", ticket: true }],
    }, MA);
    const U2 = await kraftstoffRepository.uebersicht(MA);
    expect(ocrLuecken(U2.anfragen[0].beleg).dateien.map((d) => d.datei))
      .toEqual(["P-N249-unleserlich.pdf", "P-N249-nachtrag.pdf"]);
  });

  it("⑨ un Beleg déjà amputé se REPARE au nachreichen suivant", async () => {
    // La transaction de production a subi la perte AVANT le correctif : son
    // champ mesuré ne contient plus que le fichier du nachtrag, et le doute
    // déduit avait disparu. Les deux régimes étant désormais RÉUNIS, le geste
    // suivant le fait revenir — sans qu'on aille réécrire le magasin à la main.
    const { transaktionId } = await ausgezahlt();
    await kraftstoffRepository.belegEinreichen({
      maId: MA, transaktionId, dateiId: "f1", belegBetrag: ERSTER_BELEG,
      ocrTickets: [
        { datei: "P-N249-lisible.pdf", betrag: ERSTER_BELEG, unsicher: [] },
        { datei: "P-N249-unleserlich.pdf", betrag: null, unsicher: ["betrag"] },
      ],
    });
    // L'état ABÎMÉ, tel que mesuré en production : la mesure ne porte que le
    // nachtrag, le doute déduit a été effacé.
    const S0 = await sGet(FUELREQ_KEY, null);
    await sSet(FUELREQ_KEY, { ...S0, belege: S0.belege.map((b) => (
      { ...b, ocrNichtGelesen: [{ datei: "P-N249-nachtrag.pdf", ticket: true }] })) });
    const abgeschnitten = await kraftstoffRepository.uebersicht(MA);
    expect(ocrLuecken(abgeschnitten.anfragen[0].beleg).dateien.map((d) => d.datei),
      "l'état abîmé : un seul doute, l'ancien perdu").toEqual(["P-N249-nachtrag.pdf"]);

    await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f9", belegBetrag: 0 }, MA);

    const U = await kraftstoffRepository.uebersicht(MA);
    expect(ocrLuecken(U.anfragen[0].beleg).dateien.map((d) => d.datei),
      "le doute déduit revient, le mesuré reste").toEqual(["P-N249-unleserlich.pdf", "P-N249-nachtrag.pdf"]);
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais modules voisins, dans les DEUX sens
// ------------------------------------------------------------
describe("KETTE — la chaîne réelle : le gestionnaire libère, le MA dépose, puis il nachreicht", () => {
  it("AMONT → MODULE : la porte de l'écran du MA existe et mène au magasin", async () => {
    const { transaktionId, anfrageId } = await ausgezahlt();
    await ersterBeleg(transaktionId);

    // Ce que le composant possède au moment du clic : l'objet `anfrage` de
    // son propre modèle de lecture. Rien d'autre.
    const { a } = await ausUebersicht(anfrageId);
    expect(belegFehlt(a), "le widget d'upload a bien disparu — c'est LÀ que le trou était")
      .toBe(false);
    expect(a.beleg.status, "et c'est cet état qui doit ouvrir le nachreichen").toBe("eingereicht");

    // La signature EXACTE que l'écran passe : (args, akteur).
    const r = await kraftstoffRepository.belegErgaenzen({
      transaktionId: a.transaktion.id, dateiId: "f3", dateiIds: ["f4"],
      belegBetrag: ZWEITER_BELEG, ocrBetrag: 2.9,
      ocrTickets: [{ datei: "P-N249-ticket-2.pdf", betrag: 2.9, unsicher: ["fahrzeug"] }],
      ocrNichtGelesen: [],
    }, MA);
    expect(r.beleg.dateien).toEqual(["f1", "f2", "f3", "f4"]);
  });

  it("MODULE → AVAL : l'écran du Mitarbeiter, la file du gestionnaire et sa cloche voient la pièce", async () => {
    const { transaktionId, anfrageId } = await ausgezahlt();
    await ersterBeleg(transaktionId);
    const avant = (await notificationsRepository.list(GESTIONNAIRE)).length;

    await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG,
      ocrBetrag: 2.9, ocrTickets: [{ datei: "P-N249-ticket-2.pdf", betrag: 2.9, unsicher: [] }],
    }, MA);

    // ① l'écran du MA (vrai modèle de lecture + vrai logic.js)
    const { a } = await ausUebersicht(anfrageId);
    expect(a.beleg.dateien.length, "trois pièces au dossier du MA").toBe(3);
    expect(a.beleg.belegBetrag).toBe(7);
    expect(belegFehlt(a), "et toujours aucun Beleg manquant").toBe(false);

    // ② la file du gestionnaire (vrai leitstand + vrai nachPhasen)
    const L = await kraftstoffRepository.leitstand();
    const phasen = nachPhasen(L.anfragen);
    const inPruefung = phasen.beleg_erhalten || [];
    expect(inPruefung.some((x) => x.id === anfrageId),
      "la transaction reste EN PRÜFUNG — nachreichen ne tranche rien").toBe(true);
    const vueGest = L.anfragen.find((x) => x.id === anfrageId);
    expect(vueGest.beleg.dateien.length, "et il voit les trois pièces, pas deux").toBe(3);
    expect(vueGest.beleg.ocrTickets.length, "les tickets lus s'accumulent pour sa Prüfung").toBe(2);

    // ③ sa cloche : un dossier qui change pendant qu'il décide doit se dire
    const notifs = await notificationsRepository.list(GESTIONNAIRE);
    expect(notifs.length, "une notification de plus").toBe(avant + 1);
    expect(notifs.some((n) => /nachgereicht/i.test(n.titel || "")),
      "et elle dit que le Beleg a été nachgereicht").toBe(true);
  });

  it("MODULE → AVAL : la Prüfung tranche sur le NOUVEAU montant, sans double-compter l'euro", async () => {
    const { transaktionId, anfrageId } = await ausgezahlt();
    const { beleg } = await ersterBeleg(transaktionId);

    await kraftstoffRepository.belegErgaenzen({
      transaktionId, dateiId: "f3", belegBetrag: ZWEITER_BELEG }, MA);

    // L'étape métier SUIVANTE, jouée pour de vrai par le module voisin.
    const r = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, bearbeiter: "Kraftstoff-Manager" });

    expect(r.betragFinal, "il décide sur les 7,00 € reconstitués").toBe(7);
    expect(r.korrektur, "et il n'a plus rien à corriger : le nachreichen l'avait fait").toBe(0);

    const U = await kraftstoffRepository.uebersicht(MA);
    expect(U.saldo, "le compte reste à zéro — l'euro n'est rendu qu'UNE fois").toBe(0);
    expect(U.bewegungen.filter((b) => b.grund === "korrektur").length,
      "une seule correction sur toute la chaîne").toBe(1);
    const fin = U.anfragen.find((x) => x.id === anfrageId);
    expect(fin.status, "et l'Anfrage se clôt normalement").toBe("abgeschlossen");
  });

  it("MODULE → AVAL : sans le nachreichen, la Prüfung tranchait sur un dossier incomplet", async () => {
    // CONTRE-ÉPREUVE — le même geste sans le ticket retrouvé. C'est ce qui se
    // passait AVANT le correctif, faute de porte : le MA payait 3,00 € de sa
    // poche pour un plein qu'il avait bel et bien fait.
    const { transaktionId } = await ausgezahlt();
    const { beleg } = await ersterBeleg(transaktionId);

    const r = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, bearbeiter: "Kraftstoff-Manager" });
    expect(r.betragFinal).toBe(ERSTER_BELEG);

    const U = await kraftstoffRepository.uebersicht(MA);
    expect(U.saldo, "la dette de 3,00 € reste — et plus aucune porte ne peut l'effacer")
      .toBe(SCHULD);
  });
});
