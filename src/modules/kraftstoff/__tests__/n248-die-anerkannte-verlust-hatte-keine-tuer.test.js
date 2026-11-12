// ============================================================
//  n°248 — LA PERTE RECONNUE N'AVAIT AUCUNE PORTE
//
//  Wortlaut §4.3 / cahier §7 (Bloc 4.2) : « Belegverlust une fois par mois et
//  par personne, enregistrable par le SEUL Tank-Manager », tracé au Verlauf,
//  JAMAIS une dette automatique, hors des remboursements justifiés.
//  Wortlaut (136) le redit en propre : la règle existait en deux exemplaires,
//  « une seule reste ; le refus dit maintenant combien de fois et sur quelle
//  limite ».
//
//  MESURÉ À L'ÉCRAN le 18.08 (TEST 58), profil Kraftstoff, Leitstand →
//  « 🧾 Belege & Konten » :
//
//    · bandeau rouge « 🚨 1 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt:
//      T4-MA-STORNO » ;
//    · section « FREIGEGEBEN — BELEG FEHLT (1) » : T4-MA-STORNO · T12-A ·
//      « 🧾 BELEG FEHLT SEIT 3 TAGEN » · Freigegeben 6,98 € ·
//      Gesendet 6,98 € ;
//    · les SEULES actions offertes : « 🔔 Erinnern » et « 💬 Chat zur
//      Transaktion ».
//
//  Aucune porte pour reconnaître la perte. Le reçu de T4-MA-STORNO n'existe
//  plus dans le monde : la chasse ne pouvait donc JAMAIS s'arrêter, quel que
//  soit le nombre de relances.
//
//  CAUSE — FAMILLE (iii), LE DÉCLENCHEUR MANQUANT. La règle était juste, elle
//  était même DÉDOUBLONNÉE exprès (Wortlaut 136), et rien ne l'appelait quand
//  le fait arrivait :
//    · `belegverlustPruefung` (§4.3) — la règle, seule et complète ;
//    · `kraftstoffRepository.belegverlustErfassen` — l'écriture, avec motif
//      obligatoire, garde de profil et entrée au Verlauf ;
//    · `hooks.js#useLeitstand` — ne l'exposait PAS : aucun composant ne
//      POUVAIT l'appeler ;
//    · `repository.js#leitstand()` — ne rapportait PAS `belegverluste` :
//      même exposée, la perte serait restée un booléen muet, sans son
//      « qui, quand, pourquoi » (le Verlauf que §4.3 exige).
//
//  L'intention est ÉTABLIE, pas interprétée — TROIS lecteurs attendaient déjà
//  le fait, chacun avec son commentaire dans le code :
//    ① `logic.js#belegFehlt` : « un Belegverlust ENREGISTRÉ par le Tank-Manager
//       clôt la chasse au Beleg — plus de badge, plus de Mahnungen » ;
//    ② `logic.js#stornoKandidaten` : « perte reconnue : autre régime » ;
//    ③ le Verlauf de §4.3 lui-même.
//  Trois consommateurs, un écrivain, aucune porte entre les deux.
//
//  CE QUE LE CORRECTIF NE FAIT PAS, volontairement :
//   · il n'invente AUCUNE seconde sortie à la chasse au Beleg. On aurait pu
//     croire que « l'argent est revenu » suffit à taire le bandeau — le
//     Wortlaut n'a prévu qu'une sortie, le Belegverlust, et c'est elle qu'on
//     branche ;
//   · il ne crée aucune dette : §4.3 l'interdit noir sur blanc ;
//   · il ne retire pas la carte de la file. Reconnaître une perte n'est pas
//     l'effacer : la carte reste, avec son Verlauf.
//
//  DEUX ÉTAGES :
//    UNIT  — la règle §4.3 par sa surface exportée (limite mensuelle, motif du
//            refus qui NOMME le compte et la limite, garde de profil, les deux
//            garanties écrites) + le modèle de lecture du Leitstand, qui doit
//            porter le Verlauf jusqu'à l'écran.
//    KETTE — les VRAIS modules voisins, dans les DEUX sens :
//            AMONT  le vrai magasin `kraftstoffRepository` — `einreichen` puis
//                   `annehmen`, la décision voisine qui fait SORTIR l'argent —
//                   → `belegverlustErfassen`, appelé avec la signature exacte
//                   que l'écran passe (`(args, akteur, rolle)`) ;
//            AVAL   `leitstand()` → les VRAIS consommateurs de `logic.js`
//                   (`belegFehlt`, `stornoKandidaten`, `saldoAus`) : le badge
//                   s'éteint, le cas quitte les candidats « argent manquant »,
//                   et le compte du Mitarbeiter ne bouge pas d'un centime.
//
//  Les valeurs attendues viennent du Wortlaut et de la mesure d'écran du
//  18.08 — jamais de l'implémentation mesurée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { belegverlustPruefung } from "../plausibilitaet.js";
import { belegFehlt, stornoKandidaten, saldoAus } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { berlinTag } from "../../../lib/dates.js";

// Les identités et l'euro RÉELS de la production, mesurés le 18.08.
const MA = "T4-MA-STORNO";
const BETRAG = 6.98;
// 01.10.2026 : MONAT se recalcule AVANT CHAQUE CAS, pas au chargement du
// fichier. La suite complète du 30.09 a passé minuit entre le chargement
// (« 2026-09 ») et l'écriture du Verlauf par le repository (« 2026-10 ») :
// deux cas rouges sans qu'une ligne de src/ ait bougé.
let MONAT = berlinTag(new Date()).slice(0, 7);  //  mois/jour de Berlin, comme le code (bancs datés, A.q-waechter)
// Le mois SUIVANT se CALCULE. Ecrit en dur ("2026-09"), il a rattrape MONAT au
// 1er septembre et le test s est contredit lui-meme : Porte ROUGE depuis
// porte|2026-09-01, sans qu une ligne de src/ ait bouge.
const naechsterMonat = (monat) => {
  const [j, m] = monat.split("-").map(Number);
  return new Date(Date.UTC(j, m, 1)).toISOString().slice(0, 7);
};
let NAECHSTER_MONAT = naechsterMonat(MONAT);

beforeEach(() => {
  MONAT = berlinTag(new Date()).slice(0, 7);
  NAECHSTER_MONAT = naechsterMonat(MONAT);
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
});

/** L'argent SORT par le vrai chemin voisin : la demande est déposée, puis
 *  LIBÉRÉE par le gestionnaire. Une Besonderheit (`schichtId: null`) se passe
 *  de Schicht confirmée — c'est le cas joué à l'écran (« ⭐ Besonderheit »). */
async function ausgezahlt(maId = MA, betrag = BETRAG) {
  const a = await kraftstoffRepository.einreichen({
    maId, maName: maId, name: maId, schichtId: null,
    besonderheit: true, besonderheitGrund: "P-N248 Materialabholung",
    betrag, startAdresse: "Hauptstr. 12, 67059 Ludwigshafen",
    zielAdresse: "Industriestr. 40, 68169 Mannheim",
  });
  const r = await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: betrag,
    notiz: "P-N248 freigegeben", bearbeiter: "Kraftstoff-Manager",
  });
  return { anfrageId: a.id, transaktionId: r.transaktionId };
}

/** Ce que l'ÉCRAN lit — le modèle de lecture du Leitstand, pas le magasin. */
const ausLeitstand = async (anfrageId) => {
  const L = await kraftstoffRepository.leitstand();
  return { L, a: L.anfragen.find((x) => x.id === anfrageId) };
};

// ------------------------------------------------------------
//  UNIT — la règle §4.3, et le modèle de lecture qui la porte
// ------------------------------------------------------------
describe("UNIT — §4.3 : la règle, son refus motivé, et le Verlauf qui doit atteindre l'écran", () => {
  it("la limite est mensuelle et par personne ; le refus NOMME le compte et la limite", () => {
    const verlauf = [{ maId: MA, monat: MONAT }];

    const zweiter = belegverlustPruefung({ maId: MA, monat: MONAT, verlauf });
    expect(zweiter.erlaubt, "une DEUXIÈME perte le même mois est refusée").toBe(false);
    expect(zweiter.schonImMonat).toBe(1);
    expect(zweiter.grenze, "§4.3 : une fois par mois").toBe(1);
    expect(zweiter.grund, "le refus dit combien de fois et sur quelle limite (Wortlaut 136)")
      .toBe(`bereits 1× in ${MONAT} — Grenze 1/Monat`);

    expect(belegverlustPruefung({ maId: "ein-anderer", monat: MONAT, verlauf }).erlaubt,
      "un AUTRE Mitarbeiter garde son droit — la limite est par personne").toBe(true);
    expect(belegverlustPruefung({ maId: MA, monat: NAECHSTER_MONAT, verlauf }).erlaubt,
      "le mois SUIVANT rouvre le droit — la limite est mensuelle").toBe(true);
  });

  it("le seul Kraftstoff-Manager l'enregistre, et une perte ne crée JAMAIS de dette", () => {
    const fremd = belegverlustPruefung({ maId: MA, monat: MONAT, verlauf: [], istTankManager: false });
    expect(fremd.erlaubt).toBe(false);
    expect(fremd.grund).toMatch(/NUR der Kraftstoff-Manager/);

    const ok = belegverlustPruefung({ maId: MA, monat: MONAT, verlauf: [] });
    expect(ok.erlaubt).toBe(true);
    expect(ok.erzeugtSchuld, "§4.3 : PAS une dette automatique").toBe(false);
    expect(ok.inErstattungStatistik, "§4.3 : hors des remboursements justifiés").toBe(false);
  });

  it("LE DÉFAUT — le modèle de lecture du Leitstand porte le Verlauf de la perte", async () => {
    const { transaktionId, anfrageId } = await ausgezahlt();

    const vorher = await kraftstoffRepository.leitstand();
    expect(Array.isArray(vorher.belegverluste),
      "l'écran doit toujours recevoir la liste, même vide").toBe(true);
    expect(vorher.belegverluste).toHaveLength(0);

    await kraftstoffRepository.belegverlustErfassen(
      { transaktionId, grund: "Beleg im Regen verloren" }, "Kraftstoff-Manager", "kraftstoff");

    const { L, a } = await ausLeitstand(anfrageId);
    expect(L.belegverluste, "sans cette ligne, la carte n'a QUE le booléen : ni qui, ni quand, ni pourquoi")
      .toHaveLength(1);
    const v = L.belegverluste[0];
    expect(v.transaktionId, "la carte retrouve SA perte par la transaction").toBe(transaktionId);
    expect(v.grund).toBe("Beleg im Regen verloren");
    expect(v.akteur).toBe("Kraftstoff-Manager");
    expect(v.maId).toBe(MA);
    expect(v.monat).toBe(MONAT);
    expect(v.ts, "le « quand » du Verlauf").toBeTruthy();
    expect(a.belegVerlust, "et l'Anfrage porte le drapeau que lisent les consommateurs").toBe(true);
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais modules voisins, dans les deux sens
// ------------------------------------------------------------
describe("KETTE — de la décision qui sort l'argent jusqu'aux écrans qui la lisent", () => {
  it("AMONT : le motif est obligatoire et le profil est gardé, à la signature de l'écran", async () => {
    const { transaktionId } = await ausgezahlt();

    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId, grund: "   " }, "Kraftstoff-Manager", "kraftstoff"),
    "§4.3 : sans motif, rien ne s'enregistre").rejects.toThrow(/Grund ist Pflicht/);

    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId, grund: "Verloren" }, "Dispo", "einsatzleiter"),
    "le Wortlaut dit « le SEUL Tank-Manager »").rejects.toThrow(/NUR der Kraftstoff-Manager/);

    const L = await kraftstoffRepository.leitstand();
    expect(L.belegverluste, "un refus n'écrit rien").toHaveLength(0);
  });

  it("AVAL : la chasse s'arrête, le cas quitte « argent manquant », le compte ne bouge pas", async () => {
    const { anfrageId, transaktionId } = await ausgezahlt();

    // ① AVANT — l'état exact mesuré à l'écran : l'argent est sorti, le Beleg manque.
    const avant = await ausLeitstand(anfrageId);
    expect(belegFehlt(avant.a), "① le badge « Beleg fehlt » est allumé").toBe(true);
    expect(avant.a.transaktion.betrag, "l'euro sorti, mesuré en production").toBe(BETRAG);
    const kandidatenVorher = stornoKandidaten(
      { anfragen: [avant.a], transaktionen: [avant.a.transaktion], belege: [], bewegungen: [] },
      () => false);
    expect(kandidatenVorher, "② tant que la perte n'est pas reconnue, c'est un candidat « argent manquant »")
      .toHaveLength(1);
    const saldoVorher = saldoAus(avant.L.bewegungen.filter((b) => b.maId === MA));

    // ② L'ACTE — celui que l'écran ne pouvait pas poser.
    await kraftstoffRepository.belegverlustErfassen(
      { transaktionId, grund: "Tankstelle hat keinen Beleg mehr ausgedruckt" },
      "Kraftstoff-Manager", "kraftstoff");

    // ③ APRÈS — les trois consommateurs, lus depuis le modèle de l'écran.
    const apres = await ausLeitstand(anfrageId);
    expect(belegFehlt(apres.a),
      "① `belegFehlt` : plus de badge, plus de Mahnungen — la chasse est close").toBe(false);
    expect(stornoKandidaten(
      { anfragen: [apres.a], transaktionen: [apres.a.transaktion], belege: [], bewegungen: [] },
      () => false),
    "② `stornoKandidaten` : « perte reconnue : autre régime »").toHaveLength(0);

    // MONEY — l'invariant que §4.3 protège explicitement.
    const saldoNachher = saldoAus(apres.L.bewegungen.filter((b) => b.maId === MA));
    expect(saldoNachher, "③ une perte reconnue ne crée AUCUNE dette automatique").toBe(saldoVorher);
    expect(apres.a.transaktion.betrag, "l'euro versé reste versé — rien n'est réécrit").toBe(BETRAG);

    // Le Verlauf du module transversal — la trace que §4.3 exige.
    const v = await verlaufListe("kraftstoff");
    const eintrag = v.find((x) => x.aktion === "belegverlust");
    expect(eintrag, "l'acte est au Verlauf sous son nom").toBeTruthy();
    expect(eintrag.grund).toBe("Tankstelle hat keinen Beleg mehr ausgedruckt");
  });

  it("AVAL : la limite tient à travers le VRAI magasin, et le voisin garde son droit", async () => {
    const { transaktionId } = await ausgezahlt();
    await kraftstoffRepository.belegverlustErfassen(
      { transaktionId, grund: "Erster Verlust" }, "Kraftstoff-Manager", "kraftstoff");

    // Deuxième transaction, MÊME homme, MÊME mois.
    const zweite = await ausgezahlt(MA, 12.5);
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: zweite.transaktionId, grund: "Schon wieder verloren" },
      "Kraftstoff-Manager", "kraftstoff"),
    "le refus que l'écran doit afficher tel quel").rejects.toThrow(`bereits 1× in ${MONAT} — Grenze 1/Monat`);

    // Un AUTRE homme, même mois : son droit est intact.
    const andere = await ausgezahlt("T14-MA-B", 5);
    const e = await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: andere.transaktionId, grund: "Beleg im Auto verloren" },
      "Kraftstoff-Manager", "kraftstoff");
    expect(e.maId).toBe("T14-MA-B");

    const L = await kraftstoffRepository.leitstand();
    expect(L.belegverluste, "deux pertes, deux hommes, un seul mois").toHaveLength(2);
  });
});

// ------------------------------------------------------------
//  23.09.2026 (bloc BE) — UNE PERTE REPRISE NE COMPTE PLUS DANS LE QUOTA.
//  `belegverlustZuruecknehmen` ne supprime jamais l entree : il y ecrit
//  `zurueckgenommenAm`. `belegverlustPruefung` la comptait quand meme, donc le
//  droit du mois etait consomme POUR TOUJOURS par une perte que le pupitre
//  avait retiree — la paire erfassen / zuruecknehmen ne pouvait se jouer
//  qu une fois par mois d horloge, et la fiche promet le contraire.
// ------------------------------------------------------------
describe("UNIT — 23.09 : la perte reprise rend le droit du mois", () => {
  it("une entree portant `zurueckgenommenAm` ne compte pas ; une entree vive compte", () => {
    const reprise = [{ maId: MA, monat: MONAT, zurueckgenommenAm: "2026-10-07T10:00:00.000Z" }];
    const r = belegverlustPruefung({ maId: MA, monat: MONAT, verlauf: reprise });
    expect(r.erlaubt, "la perte reprise a rendu le droit").toBe(true);
    expect(r.schonImMonat).toBe(0);

    const vive = [...reprise, { maId: MA, monat: MONAT }];
    const v = belegverlustPruefung({ maId: MA, monat: MONAT, verlauf: vive });
    expect(v.erlaubt, "la perte vive, elle, consomme le droit").toBe(false);
    expect(v.schonImMonat, "la reprise n est pas comptee a cote de la vive").toBe(1);
  });
});
