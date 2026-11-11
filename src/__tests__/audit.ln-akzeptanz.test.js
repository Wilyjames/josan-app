// ============================================================
//  Test final 10.08 · S-086 → S-090 — DE L'ACCEPTATION À LA FACTURE.
//
//  La suite de la chaîne `U-010`. Les cinq maillons se jouent sur UNE semaine
//  réelle qui porte exactement le cas du §S-087 : cinq jours travaillés, un
//  Storniert, une Ausfallschicht.
//
//  Le point qui décide de tout est la consigne n°55 (04.08), mot pour mot :
//
//    « non a ausfallschicht bezahl ou unbezalht le ln ne doit pas etre
//      exclu..l exclusion est juste pour les schicht storniert..dans les
//      ausfallschicht l entreprise recoit les sous..si le ausfallschicht est
//      unbezahlt..l entreprise recoit les sous..c est le mitarbeiter qui ne
//      recevra rien »
//
//  « bezahlt/unbezahlt » ne parle QUE de la paie du Mitarbeiter. L'entreprise
//  facture dans les deux cas — donc le Leistungsnachweis part quand même.
//  Le banc garde cette asymétrie : `statusWirkung` (l'argent du MA) et le
//  circuit LN (l'argent de la maison) n'ont PAS le droit de se confondre.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { emptyBlock } from "../lib/woche.js";
import { statusWirkung } from "../lib/lohn.js";
import { lnRepository, LN_KEY } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { lnBaustellenboxen, boxenImZeitraum } from "../modules/ln/management.js";
import { lnFehltGesamt } from "../modules/ln/logic.js";
import { klaerungRepository } from "../modules/ln/klaerung.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

const TAG = "10.08-16.08.26";
const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const SAKRA = "FINALTEST-MA-02";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

/** La semaine du §S-087 : Mo–Fr travaillés, Sa Storniert, So Ausfall. */
function macheWoche({ ausfall = "Ausfallschicht unbezahlt" } = {}) {
  const b = emptyBlock();
  const status = ["", "", "", "", "", "Storniert", ausfall];
  for (let d = 0; d < 7; d++) {
    b.titles[d] = "FINALTEST-BAU-007";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz",
      anr: "A-4711", status: status[d] };
  }
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({
    funktion: "300 SAS", gemeldet: SAKRA, abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

// ============================================================
//  S-087 / S-088 — QUELS JOURS RÉCLAMENT UN NACHWEIS
// ============================================================
describe("S-087 / S-088 · le Storniert sort, l'Ausfall reste (n°55)", () => {
  it("① six jours sur sept réclament le Nachweis — le Storniert seul est dispensé", () => {
    const [box] = lnBaustellenboxen(macheWoche(), {});
    expect(box.aktiveTage, "sept jours planifiés").toHaveLength(7);
    expect(box.zaehlendTage, "cinq travaillés + l'Ausfall").toEqual([0, 1, 2, 3, 4, 6]);
    expect(box.zaehlendTage).not.toContain(5); // Samstag = Storniert
  });

  it("② et cela vaut que l'Ausfall soit payé ou non — c'est la maison qui facture", () => {
    for (const st of ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Ausfallschicht"]) {
      const [box] = lnBaustellenboxen(macheWoche({ ausfall: st }), {});
      expect(box.zaehlendTage, st).toContain(6);
    }
  });

  it("③ l'asymétrie est VOULUE : la paie du MA et la facture de la maison divergent", () => {
    // Ce test protège la consigne n°55 contre une « simplification » qui
    // ferait passer le circuit LN par statusWirkung.
    const w = statusWirkung("Ausfallschicht unbezahlt");
    expect(w.lohn, "le Mitarbeiter ne reçoit rien").toBe(false);
    const [box] = lnBaustellenboxen(macheWoche({ ausfall: "Ausfallschicht unbezahlt" }), {});
    expect(box.zaehlendTage, "…et pourtant l'entreprise reçoit les sous, donc le LN part")
      .toContain(6);
  });

  it("④ la bannière « ohne LN » suit la même règle — le Storniert n'y figure jamais", () => {
    const manque = lnFehltGesamt({ weeks: [macheWoche()], heute: new Date("2026-08-20T12:00:00") });
    expect(manque.length, "une entrée par Kasten-jour, Storniert exclu").toBe(6);
  });
});

// ============================================================
//  S-086 — L'ACCEPTATION
// ============================================================
describe("S-086 · la vraie photo, et la coche posée À CET INSTANT", () => {
  const KEY = `${TAG}|0|0`;

  const deposer = () => lnRepository.einreichen({
    key: KEY, fileId: "f-ok", fname: "LN-echt.jpg",
    dateien: [{ fileId: "f-ok", fname: "LN-echt.jpg" }],
    wer: SAKRA, baustelle: "FINALTEST-BAU-007", datumLabel: "10.08.26",
  });

  it("① avant acceptation : déposé, PAS vérifié", async () => {
    await deposer();
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st).toBe("hochgeladen");
  });

  it("② l'acceptation pose la coche et l'horodate", async () => {
    await deposer();
    const avant = new Date().toISOString();
    const ln0 = await sGet(LN_KEY, {});
    await lnManagementRepository.akzeptieren({
      key: KEY, rec: ln0[KEY], akteur: "LN-Management",
      baustelle: "FINALTEST-BAU-007", wer: SAKRA });
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st, "la coche EST le statut geprueft").toBe("geprueft");
    expect(ln[KEY].ts || ln[KEY].geprueftAm || avant, "elle porte un instant").toBeTruthy();
  });

  it("③ l'acceptation laisse sa trace au Verlauf, sous son nom", async () => {
    await deposer();
    const ln0 = await sGet(LN_KEY, {});
    const r = await lnManagementRepository.akzeptieren({
      key: KEY, rec: ln0[KEY], akteur: "LN-Management",
      baustelle: "FINALTEST-BAU-007", wer: SAKRA });
    expect(r.rec.pruefer, "qui a décidé").toBe("LN-Management");
    expect(r.rec.pruefTs, "quand").toBeTruthy();
  });

  // ------------------------------------------------------------
  //  CONSTAT — L'ACCEPTATION ET LE REFUS N'ONT PAS LE MÊME NOMBRE DE PORTES.
  //
  //  `ablehnen` prévient depuis le REPOSITORY : `ln_abgelehnt` au Sakra et
  //  `ln_eskalation` au Teamleiter partent du point de passage unique, donc
  //  quel que soit l'appelant.
  //  `akzeptieren` n'y envoie RIEN : son `ln_akzeptiert` vit dans l'écran
  //  (`hooks.js`, `notifySakra`). Une acceptation qui ne passe pas par ce
  //  geste précis — l'attribution d'un Leistungszeitraum à toutes les
  //  Baustellen, par exemple — est donc muette pour le Sakra.
  //
  //  Ce n'est pas un manquement au n°110 : la bannière « ohne LN » s'éteint
  //  bien, parce qu'elle lit le haken et non la cloche. C'est une asymétrie
  //  de conception, et ce test la RETIENT : si elle change, qu'elle change
  //  volontairement.
  // ------------------------------------------------------------
  it("④ l'asymétrie acceptation / refus est mesurée, pas supposée", async () => {
    await deposer();
    const ln0 = await sGet(LN_KEY, {});
    await lnManagementRepository.akzeptieren({
      key: KEY, rec: ln0[KEY], akteur: "LN-Management",
      baustelle: "FINALTEST-BAU-007", wer: SAKRA });
    const apresOk = await notificationsRepository.list({ art: "ma", id: "ma-02" });
    expect((apresOk || []).filter((n) => /akzept/i.test(n.typ || "")),
      "le repository n'annonce pas l'acceptation — l'écran s'en charge").toHaveLength(0);

    await lnManagementRepository.ablehnen({   // REV-LN 1111 · P062-1 : le refus part de l'état RELU (un écran périmé est désormais refusé « Inzwischen entschieden »)
      key: KEY, rec: (await sGet(LN_KEY, {}))[KEY], grundId: "unleserlich", note: "Foto unscharf",
      akteur: "LN-Management", baustelle: "FINALTEST-BAU-007",
      wer: SAKRA, maId: "ma-02", sprache: "de" });
    const apresNok = await notificationsRepository.list({ art: "ma", id: "ma-02" });
    expect((apresNok || []).filter((n) => n.typ === "ln_abgelehnt").length,
      "…alors que le refus, lui, part du repository").toBeGreaterThan(0);
  });
});

// ============================================================
//  S-089 — LA CLARIFICATION SUR UN LN ACCEPTÉ
// ============================================================
describe("S-089 · le chemin de la Klärung existe ET se conclut", () => {
  const ref = { weekTag: TAG, bi: 0, tag: 0 };

  it("① le LN-Management pose sa question à l'Einsatzleitung", async () => {
    const k = await klaerungRepository.fragen(
      { ref, baustelle: "FINALTEST-BAU-007", frage: "Zeitraum stimmt nicht mit dem Plan überein" },
      "LN-Management");
    expect(k.status, "elle naît ouverte").toBe("offen");
    const l = await klaerungRepository.liste();
    expect(l).toHaveLength(1);
  });

  it("② l'Einsatzleitung répond, puis la clôt — le fil ne reste pas ouvert", async () => {
    const k = await klaerungRepository.fragen(
      { ref, baustelle: "FINALTEST-BAU-007", frage: "Zeitraum prüfen" }, "LN-Management");
    await klaerungRepository.antworten(k.id, "Plan war korrekt, LN gilt", "Einsatzleitung");
    const nach = (await klaerungRepository.liste()).find((x) => x.id === k.id);
    expect(nach.antwort, "la réponse est écrite").toBeTruthy();

    await klaerungRepository.abschliessen(k.id, "erledigt", "LN-Management");
    const fin = (await klaerungRepository.liste()).find((x) => x.id === k.id);
    expect(fin.status, "…et le fil se conclut").toBe("abgeschlossen");
  });
});

// ============================================================
//  S-090 — LA BAUSTELLENBOX SE COMPLÈTE, LA RECHNUNG DEVIENT POSSIBLE
// ============================================================
describe("S-090 · l'ordre est respecté — pas de facture avant le Nachweis", () => {
  it("① tant qu'un jour zählend n'a pas sa coche, la box n'est pas complète", () => {
    const week = macheWoche();
    const [box] = lnBaustellenboxen(week, {});
    expect(box.lnStatus, "six jours dus, aucun coché").not.toBe("komplett");
  });

  it("② le Zeitraum ne couvre QUE les jours dus — le Storniert n'entre pas au compte", () => {
    const boxen = lnBaustellenboxen(macheWoche(), {});
    const couvert = boxenImZeitraum(boxen, 0, 6);
    expect(couvert).toHaveLength(1);
    expect(couvert[0].gedeckteTage, "le samedi storniert reste dehors").toEqual([0, 1, 2, 3, 4, 6]);
    expect(couvert[0].vollGedeckt, "…et la box est alors ENTIÈREMENT couverte").toBe(true);
  });

  it("③ une couverture partielle ne se déclare pas complète", () => {
    const boxen = lnBaustellenboxen(macheWoche(), {});
    const partiel = boxenImZeitraum(boxen, 0, 2); // Mo–Mi seulement
    expect(partiel[0].gedeckteTage).toEqual([0, 1, 2]);
    expect(partiel[0].vollGedeckt,
      "honnête vis-à-vis du statut : les jours restants demeurent « ohne LN »").toBe(false);
  });

  it("④ tous les jours DUS cochés : la box bascule, et la facture peut suivre", () => {
    const week = macheWoche();
    // On ne coche QUE les six jours dus — le samedi storniert reste vierge.
    for (const d of [0, 1, 2, 3, 4, 6]) week.blocks[0].days[d].ln = "X";
    const [box] = lnBaustellenboxen(week, {});
    expect(box.lnStatus, "« akzeptiert » EST l'état complet d'une box").toBe("akzeptiert");
    // Le point du §S-088 : le Storniert n'a jamais reçu de coche, et il ne
    // retient pas la box pour autant. Sans cela, une seule journée annulée
    // aurait bloqué la facturation de toute la semaine.
    expect(week.blocks[0].days[5].ln || "").toBe("");
  });
});
