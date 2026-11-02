// ============================================================
//  SCÉNARIO 3 — KRAFTSTOFF (docs/SZENARIEN.md)
//
//  A : « Ma journée de contrôle » — 20 étapes, seul.
//  B : « Le litige : un Beleg illisible, un MA qui conteste » — 14 étapes.
//
//  Le risque propre à ce profil : chaque geste touche de l'ARGENT sur le
//  compte d'une personne. Une correction portée deux fois, une dette qui
//  survit à un remboursement, un coût qui reste sur un chantier dont on l'a
//  détaché — rien de tout cela ne lève d'erreur à l'écran.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze } from "../lib/woche.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { kraftstoffProBaustelle, pauschalKraftstoff } from "../modules/kraftstoff/logic.js";
import { postfachBaustellen, postfachKraftstoff } from "../modules/dateien/logic.js";
import { darfFuhrparkSchreiben } from "../lib/roles.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const MANAGER = "Kraftstoff";
const MA = [
  { id: "ma-a", name: "Anna Muster" },
  { id: "ma-b", name: "Bernd Klein" },
  { id: "ma-c", name: "Carla Weiss" },
];

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

function macheWoche() {
  const blocks = [];
  for (const [bi, titel] of [[0, "Speyer Bf"], [1, "Karlsruhe Gbf"]]) {
    const b = emptyBlock();
    b.addr = `Adresse ${titel}`;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: `A-47${bi}0` };
    }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? MA[bi].name : "",
      abgerechnet: "", auto: d < 5 ? "X" : "" })) }];
    blocks.push(b);
  }
  return { tag: TAG, monday: MONTAG, blocks };
}

/** Demande → acceptation → Beleg. Retourne le contexte complet. */
async function bisBeleg({ ma, freigegeben, belegBetrag, schichtId, besonderheit }) {
  const a = await kraftstoffRepository.einreichen({
    maId: ma.id, name: ma.name, zielAdresse: "Ziel", km: 100,
    betragGeschaetzt: freigegeben, schichtId: schichtId || null,
    besonderheit: !!besonderheit, besonderheitGrund: besonderheit || null,
  });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: freigegeben, notiz: "geprüft", bearbeiter: MANAGER,
  });
  const u = await kraftstoffRepository.uebersicht(ma.id);
  const tx = (u.anfragen.find((x) => x.id === a.id) || {}).transaktion;
  if (belegBetrag == null) return { anfrage: a, tx, beleg: null };
  const r = await kraftstoffRepository.belegEinreichen({
    maId: ma.id, transaktionId: tx.id, dateiId: "f-" + a.id, belegBetrag,
  });
  return { anfrage: a, tx, beleg: r.beleg, differenz: r.differenz };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — « Ma journée de contrôle »
// ============================================================
describe("Szenario 3A — Kraftstoff : la journée de contrôle, seul", () => {
  it("les 20 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();

    // ①②③④ 12 demandes : 6 acceptées, 2 refusées, 4 en attente
    const anfragen = [];
    for (let i = 0; i < 12; i++) {
      anfragen.push(await kraftstoffRepository.einreichen({
        maId: MA[i % 3].id, name: MA[i % 3].name, zielAdresse: "Ziel " + i,
        km: 100, betragGeschaetzt: 40,
      }));
    }
    for (let i = 0; i < 6; i++) {
      await kraftstoffRepository.annehmen({
        anfrageId: anfragen[i].id, betragFreigegeben: 40, notiz: "geprüft", bearbeiter: MANAGER,
      });
    }
    // ② la note est OBLIGATOIRE — c'est la trace de la décision
    await expect(kraftstoffRepository.annehmen({
      anfrageId: anfragen[6].id, betragFreigegeben: 40, bearbeiter: MANAGER,
    })).rejects.toThrow(/Notiz/);
    // ③ le motif de refus l'est aussi
    await expect(kraftstoffRepository.ablehnen({
      anfrageId: anfragen[6].id, bearbeiter: MANAGER,
    })).rejects.toThrow();
    await kraftstoffRepository.ablehnen({ anfrageId: anfragen[6].id, grund: "Fahrt unnötig", bearbeiter: MANAGER });
    await kraftstoffRepository.ablehnen({ anfrageId: anfragen[7].id, grund: "Doppelt", bearbeiter: MANAGER });

    let lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.filter((a) => a.status === "angenommen"), "① 6 acceptées").toHaveLength(6);
    expect(lt.anfragen.filter((a) => a.status === "abgelehnt"), "③ 2 refusées").toHaveLength(2);
    expect(lt.anfragen.filter((a) => a.status === "eingereicht"), "④ 4 en attente").toHaveLength(4);

    // ⑤ cinq Belege contrôlés : conformes, à la baisse, au-dessus du versé
    const b1 = await bisBeleg({ ma: MA[0], freigegeben: 50, belegBetrag: 50 });
    const b2 = await bisBeleg({ ma: MA[1], freigegeben: 50, belegBetrag: 38 });
    const b3 = await bisBeleg({ ma: MA[2], freigegeben: 50, belegBetrag: 38 });

    await kraftstoffRepository.belegPruefen({ belegId: b1.beleg.id, betragFinal: 50, bearbeiter: MANAGER });
    const k2 = await kraftstoffRepository.belegPruefen({ belegId: b2.beleg.id, betragFinal: 42, bearbeiter: MANAGER });
    expect(k2.korrektur, "⑤ seul l'ÉCART avec la dette déjà portée bouge").toBe(4);
    const k3 = await kraftstoffRepository.belegPruefen({ belegId: b3.beleg.id, betragFinal: 61, bearbeiter: MANAGER });
    expect(k3.differenz, "l'écart brut est rendu tel quel…").toBe(11);

    expect((await kraftstoffRepository.uebersicht(MA[0].id)).saldo, "conforme → 0").toBe(0);
    expect((await kraftstoffRepository.uebersicht(MA[1].id)).saldo, "−12 puis +4 = −8").toBe(-8);
    expect((await kraftstoffRepository.uebersicht(MA[2].id)).saldo, "dette effacée, pas de crédit").toBe(0);

    // ⑥ rattachements : manuel, Leistungszeitraum, A-Nummer
    await lnManagementRepository.tankbelegZuordnen({
      belegId: b1.beleg.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf",
      note: "Materialfahrt", akteur: MANAGER,
    });
    await lnManagementRepository.tankbelegMehrfachZuordnen({
      belegId: b2.beleg.id,
      ziele: [{ baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf" },
        { baustelleKey: `${TAG}|1`, baustelle: "Karlsruhe Gbf" }],
      note: "Tour", modus: "zeitraum", zrVon: "2026-07-20", zrBis: "2026-07-24", akteur: MANAGER,
    });
    await lnManagementRepository.tankbelegMehrfachZuordnen({
      belegId: b3.beleg.id,
      ziele: [{ baustelleKey: `${TAG}|1`, baustelle: "Karlsruhe Gbf" }],
      note: "per A-Nr", modus: "anr", anr: "A-4710", akteur: MANAGER,
    });
    let z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[b1.beleg.id].von, "⑥ chaque Zuordnung porte son auteur").toBe(MANAGER);
    expect(z[b2.beleg.id].ziele, "…et peut couvrir plusieurs chantiers").toHaveLength(2);

    // ⑦ détacher puis remettre ailleurs
    await lnManagementRepository.tankbelegAufheben({ belegId: b1.beleg.id, akteur: MANAGER, baustelle: "Speyer Bf", grund: "Banc: Zuordnung aufgehoben" });
    z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[b1.beleg.id], "⑦ le détachement libère vraiment").toBeUndefined();
    await lnManagementRepository.tankbelegZuordnen({
      belegId: b1.beleg.id, baustelleKey: `${TAG}|1`, baustelle: "Karlsruhe Gbf", akteur: MANAGER,
    });
    z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[b1.beleg.id].baustelleKey).toBe(`${TAG}|1`);

    // le coût suit : Speyer perd ce Beleg, Karlsruhe le gagne
    const fuelreq = MEM["state:fuelreq"];
    const kaesten = postfachBaustellen([week]);
    const kastenVon = (t) => kaesten.find((k) => k.title === t);
    const speyer = postfachKraftstoff(fuelreq, kastenVon("Speyer Bf"), z, 7.5);
    expect(speyer.belege.map((x) => x.belegId), "plus à Speyer").not.toContain(b1.beleg.id);

    // ⑧ deux Besondere Fahrten non rattachables → forfaitaires
    await bisBeleg({ ma: MA[0], freigegeben: 30, belegBetrag: 30, besonderheit: "Materialtransport" });
    await bisBeleg({ ma: MA[1], freigegeben: 25, belegBetrag: 25, besonderheit: "Werkstattfahrt" });
    const pausch = pauschalKraftstoff(MEM["state:fuelreq"], {
      kaesten, tankbelegZuordnung: await lnManagementRepository.tankbelegZuordnungList(),
    });
    expect(pausch, "⑧ les Besondere Fahrten non rattachées sont réparties").toBeTruthy();

    // ⑨⑩ comptes et Aufrechnung
    expect((await kraftstoffRepository.uebersicht(MA[1].id)).saldo).toBeLessThan(0);
    await kraftstoffRepository.aufrechnungFreischalten({ maId: MA[1].id, an: true });
    const nachFrei = await bisBeleg({ ma: MA[1], freigegeben: 40, belegBetrag: null });
    const u1 = await kraftstoffRepository.uebersicht(MA[1].id);
    const angenommen = u1.anfragen.find((x) => x.id === nachFrei.anfrage.id);
    expect(angenommen.transaktion.betrag,
      "⑩ la dette est défalquée du versement, pas du salaire").toBeLessThan(40);

    // ⑪⑫ remboursement direct demandé puis clôturé
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: b2.anfrage.id, maId: MA[1].id, maName: MA[1].name,
      betrag: 8, grund: "alte Schuld", bearbeiter: MANAGER,
    });
    expect(rz.status || "offen").toBe("offen");
    await expect(kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: b2.anfrage.id, maId: MA[1].id, maName: MA[1].name,
      betrag: 8, grund: "nochmal", bearbeiter: MANAGER,
    }), "⑪ pas deux demandes pour la même chose").rejects.toThrow(/bereits/);
    await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "bar" });
    const S = MEM["state:fuelreq"];
    expect((S.rueckzahlungen || []).find((r) => r.id === rz.id).status,
      "⑫ la demande est close").not.toBe("offen");

    // ⑬ relance d'un Beleg manquant
    const ohneBeleg = await bisBeleg({ ma: MA[2], freigegeben: 35, belegBetrag: null });
    const S2 = MEM["state:fuelreq"];
    const fehlend = S2.belege.find((b) => b.transaktionId === ohneBeleg.tx.id);
    expect(fehlend.status).toBe("fehlt");
    await kraftstoffRepository.erinnern({ belegId: fehlend.id });
    const nMa = await glockeMa(MA[2].id);
    expect(nMa.some((x) => /Tankbeleg/i.test(txt(x))), "⑬ la relance atteint le MA").toBe(true);

    // ⑭ Tankbeleg autonome + suppression du doublon
    const direkt = await kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "f-direkt", belegBetrag: 88, note: "Rechnung Büro", akteur: MANAGER,
      von: "2026-07-20", bis: "2026-07-24",
    });
    const doppelt = await kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "f-doppelt", belegBetrag: 88, note: "versehentlich doppelt", akteur: MANAGER,
    });
    await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: doppelt.beleg.id, grund: "Beleg doppelt eingereicht" });
    const S3 = MEM["state:fuelreq"];
    // 04.09 (ronde ABC) : tankbelegDirektLoeschen est une CORBEILLE (geloescht:true + Papierkorb + wiederherstellen),
    // plus un filter sec — la piece reste au magasin, marquee ; les listes (leitstand, uebersicht) la filtrent.
    const direktIds = S3.belege.filter((b) => b.direkt && !b.geloescht).map((b) => b.id);
    expect(S3.belege.find((b) => b.id === doppelt.beleg.id)?.geloescht, "…le doublon est au Papierkorb, pas detruit").toBe(true);
    expect(direktIds, "⑭ l'autonome reste").toContain(direkt.beleg.id);
    expect(direktIds, "…le doublon part").not.toContain(doppelt.beleg.id);

    // ⑰⑱ le Fuhrpark est LISIBLE mais non modifiable
    expect(darfFuhrparkSchreiben("kraftstoff"), "⑰ lecture seule").toBe(false);
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 42", typ: "auto", verbrauch: "7.5" });
    const liste = await kraftstoffRepository.fahrzeuge();
    expect(liste.some((f) => f.id === fz.id), "⑱ il voit bien la flotte").toBe(true);

    // ⑳ la colonne « mit Auto » — sa seule écriture au plan
    const mitAuto = weekEinsaetze(week).filter((e) => e.auto);
    expect(mitAuto.length, "⑳ le récapitulatif des MA avec voiture").toBeGreaterThan(0);

    // ---- BILAN DE VÉRITÉ ----
    lt = await kraftstoffRepository.leitstand();
    const angenommenAnz = lt.anfragen.filter((a) => ["angenommen", "beleg_erhalten", "abgeschlossen"].includes(a.status));
    const S4 = MEM["state:fuelreq"];
    expect(S4.transaktionen.length,
      "chaque acceptation a produit UNE transaction, pas deux").toBe(angenommenAnz.length);
    expect(S4.belege.filter((b) => !b.direkt).length,
      "…et UN Beleg attendu par transaction").toBe(S4.transaktionen.length);
  });
});

// ============================================================
//  B — « Le litige »
// ============================================================
describe("Szenario 3B — Kraftstoff × Mitarbeiter : le litige", () => {
  it("les 14 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const ANNA = MA[0];
    const week = macheWoche();

    // ①② Anna demande 60 €, le manager accepte 47 € avec motif
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Bf", km: 180,
      betragGeschaetzt: 60, schichtId: `${TAG}_0_0_0`,
      umwege: [{ ziel: "Baumarkt", grund: "Material", km: 12 },
        { ziel: "Umleitung B9", grund: "Sperrung", km: 20 }],
    });
    _resetDemo();
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 47, notiz: "Umweg 2 nicht belegt", bearbeiter: MANAGER,
    });

    // ③ Anna est notifiée du montant réduit
    let nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /freigegeben|Kraftstoff/i.test(txt(x))), "③ elle apprend le montant").toBe(true);

    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = (u.anfragen.find((x) => x.id === a.id) || {}).transaktion;

    // ④⑤ échange écrit, dans les DEUX sens
    _resetDemo();
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.id, von: "ma", name: ANNA.name,
      text: "Umweg 2 war eine amtliche Umleitung.",
    });
    const nMgr = await glockeDispo("kraftstoff");
    expect(nMgr.some((x) => /Umleitung|Nachricht/i.test(txt(x))), "④ le manager reçoit").toBe(true);

    _resetDemo();
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.id, von: "dispo", name: MANAGER,
      text: "Verstanden. Bitte Beleg trotzdem nachreichen.",
    });
    nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /nachreichen|Nachricht/i.test(txt(x))), "⑤ Anna reçoit la réponse").toBe(true);

    // ⑥ Beleg déposé : 63 €, photo floue
    const r1 = await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f-unscharf", belegBetrag: 63,
    });
    expect(r1.beleg.status).toBe("eingereicht");

    // ⑦⑧ le manager écrit, Anna ne peut PAS déposer deux fois
    _resetDemo();
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.id, von: "dispo", name: MANAGER, text: "Foto unlesbar — bitte neu.",
    });
    await expect(kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f-scharf", belegBetrag: 63,
    }), "⑧ un seul Beleg par transaction").rejects.toThrow(/bereits eingereicht/);

    // ⑨ l'OCR propose, le manager VALIDE — la saisie du MA fait foi jusque-là
    const geprueft = await kraftstoffRepository.belegPruefen({
      belegId: r1.beleg.id, betragFinal: 63, bearbeiter: MANAGER,
    });
    expect(geprueft.betragFinal).toBe(63);

    // ⑩ dépensé 63 > reçu 47 → aucune dette
    let ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo, "⑩ ni dette ni crédit").toBe(0);

    // ⑪⑫ nouvelle demande le lendemain : 55 €, sans Aufrechnung
    const a2 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Bf", km: 160,
      betragGeschaetzt: 55, schichtId: `${TAG}_0_1_0`,
    });
    const r2 = await kraftstoffRepository.annehmen({
      anfrageId: a2.id, betragFreigegeben: 55, notiz: "ok", bearbeiter: MANAGER,
    });
    expect(r2.aufrechnung, "⑫ rien à défalquer : aucune dette").toBe(0);
    expect(r2.auszahlung).toBe(55);

    const u2 = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx2 = (u2.anfragen.find((x) => x.id === a2.id) || {}).transaktion;
    const r3 = await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx2.id, dateiId: "f2", belegBetrag: 55,
    });

    // ⑬ les deux Belege sur le MÊME chantier
    for (const b of [r1.beleg, r3.beleg]) {
      await lnManagementRepository.tankbelegZuordnen({
        belegId: b.id, baustelleKey: `${TAG}|0`, baustelle: "Speyer Bf", akteur: MANAGER,
      });
    }
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(Object.keys(z), "⑬ deux Belege rattachés").toHaveLength(2);

    // ⑭ le coût du chantier reflète les DEUX
    const kaesten = postfachBaustellen([week]);
    const k = postfachKraftstoff(MEM["state:fuelreq"], kaesten.find((x) => x.title === "Speyer Bf"), z, 7.5);
    expect(k.belege, "⑭ les deux dans le dossier").toHaveLength(2);
    const konso = kraftstoffProBaustelle(MEM["state:fuelreq"], {
      namen: ["Speyer Bf"], anrs: ["A-4700"], weekTag: TAG, bi: 0,
      tankbelegZuordnung: z, verbrauch: 7.5,
    });
    expect(konso.betrag, "les coûts du chantier ne sont pas nuls").toBeGreaterThan(0);

    // ---- BILAN DE VÉRITÉ ----
    ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo, "le solde d'Anna reste 0 — jamais positif").toBe(0);
    // le coût du chantier = ce qui a été VERSÉ (47 + 55), pas ce qu'elle a dépensé
    const S = MEM["state:fuelreq"];
    const versendet = S.transaktionen.reduce((s, t) => s + t.betrag, 0);
    expect(versendet, "l'entreprise a versé 47 + 55").toBe(102);
  });
});
