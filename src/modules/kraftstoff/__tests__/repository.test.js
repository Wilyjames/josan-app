// Tests du repository kraftstoff (backend kv sur la mémoire — même code que
// la démo/recette) : cycle einreichen → uebersicht, idempotence, upload du
// Tankbelegs avec différence portée au saldo (miroir de la RPC), seed démo
// (3 statuts + Beleg manquant + saldo −12,40 €) et garantie state:fuelwk
// jamais touché.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, kraftstoffBackend, seedeDemoKraftstoff, FUELREQ_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { belegFehlt, belegFehltSeitTagen, ocrAbweichung, saldenListe } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(kraftstoffBackend()).toBe("kv");
  });
});

describe("einreichen → uebersicht", () => {
  it("l'Anfrage soumise arrive en 'eingereicht', montants = Vorschlag arrondi", async () => {
    await kraftstoffRepository.einreichen({
      maId: "linus-tannreich", name: "Linus Tannreich",
      schichtId: "w_0_0_0", besonderheit: false,
      startAdresse: "Langgasse 27, Messel", zielAdresse: "Bf Speyer",
      hinRueck: true, umwege: [{ adresse: "Lager", grund: "Material", km: 4.2 }],
      kmEinfach: 40, kmBerechnet: 84.2, betragVorschlag: 12.63333,
    });
    const u = await kraftstoffRepository.uebersicht("linus-tannreich");
    expect(u.anfragen).toHaveLength(1);
    expect(u.anfragen[0].status).toBe("eingereicht");
    expect(u.anfragen[0].betragVorschlag).toBe(12.63);   // arrondi au centime
    expect(u.anfragen[0].betragFreigegeben).toBe(null);  // le gestionnaire décide
    expect(u.saldo).toBe(0);
  });

  it("idempotence par clientRequestId (rejeu outbox → rien de doublé)", async () => {
    const a = { maId: "m1", name: "M", besonderheit: true, besonderheitGrund: "x",
      clientRequestId: "req-1", startAdresse: "A", zielAdresse: "B", hinRueck: true, umwege: [] };
    await kraftstoffRepository.einreichen(a);
    await kraftstoffRepository.einreichen(a);
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.anfragen).toHaveLength(1);
  });

  it("le MA ne voit que SES anfragen", async () => {
    await kraftstoffRepository.einreichen({ maId: "m1", name: "A", besonderheit: true, besonderheitGrund: "x", umwege: [] });
    await kraftstoffRepository.einreichen({ maId: "m2", name: "B", besonderheit: true, besonderheitGrund: "y", umwege: [] });
    expect((await kraftstoffRepository.uebersicht("m1")).anfragen).toHaveLength(1);
    expect((await kraftstoffRepository.uebersicht("m2")).anfragen).toHaveLength(1);
  });
});

describe("Tankbeleg (cahier §15) — miroir de la RPC tankbeleg_einreichen", () => {
  const seedAngenommen = () => {
    MEM[FUELREQ_KEY] = {
      anfragen: [{ id: "a1", maId: "m1", status: "angenommen", betragVorschlag: 25, betragFreigegeben: 24, createdAt: "2026-07-16T10:00:00Z" }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 24, gesendetAm: "2026-07-16T11:00:00Z" }],
      belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 24 }],
      bewegungen: [],
    };
  };

  it("Beleg < gesendet → différence NÉGATIVE portée au saldo + statut beleg_erhalten", async () => {
    seedAngenommen();
    const r = await kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-1",
      maId: "m1", transaktionId: "t1", belegBetrag: 18.6, ocrBetrag: 18.6,
    });
    expect(r.differenz).toBe(-5.4);
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.saldo).toBe(-5.4);
    expect(u.bewegungen[0].grund).toBe("tankbeleg_differenz");
    expect(u.anfragen[0].status).toBe("beleg_erhalten");
    expect(u.anfragen[0].beleg.status).toBe("eingereicht");
    expect(u.anfragen[0].beleg.ocrBetrag).toBe(18.6);
    expect(u.anfragen[0].beleg.ocrStatus).toBe("vorschlag"); // jamais appliqué seul
    expect(belegFehlt(u.anfragen[0])).toBe(false);
  });

  it("Beleg ≥ gesendet → AUCUNE bewegung (rien à réclamer)", async () => {
    seedAngenommen();
    await kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-2", maId: "m1", transaktionId: "t1", belegBetrag: 26 });
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.saldo).toBe(0);
    expect(u.bewegungen).toHaveLength(0);
  });

  it("double envoi refusé (statut ≠ fehlt) — comme la RPC", async () => {
    seedAngenommen();
    await kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-3", maId: "m1", transaktionId: "t1", belegBetrag: 24 });
    await expect(kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-4", maId: "m1", transaktionId: "t1", belegBetrag: 24 }))
      .rejects.toThrow(/bereits eingereicht/);
  });

  // Audit 10.11.2026 (tank-fuhrpark M1) : sans photo ni PDF, la porte refuse — l'Anfrage ne passe pas à « Beleg erhalten ».
  it("Tankbeleg SANS fichier → refusé, le Beleg reste « fehlt », aucune dette posée", async () => {
    seedAngenommen();
    await expect(kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: "t1", dateiId: null, dateiIds: [], belegBetrag: 18.5 }))
      .rejects.toThrow(/Foto oder PDF/);
    await expect(kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: "t1", belegBetrag: 18.5 }))
      .rejects.toThrow(/Foto oder PDF/);
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.anfragen[0].status).toBe("angenommen");
    expect(belegFehlt(u.anfragen[0])).toBe(true);
    expect(u.bewegungen).toHaveLength(0);
    // un fichier suffisant, même s'il ne voyage que dans dateiIds
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: "t1", dateiId: null, dateiIds: ["beleg-datei-x"], belegBetrag: 18.5 });
    expect((await kraftstoffRepository.uebersicht("m1")).anfragen[0].status).toBe("beleg_erhalten");
  });
});

describe("seed démo — le banc de recette (Enno Sandmark)", () => {
  it("3 anfragen (eingereicht/angenommen/abgelehnt) + Beleg manquant + saldo −12,40 €", async () => {
    seedeDemoKraftstoff([]);
    const u = await kraftstoffRepository.uebersicht("enno-sandmark");
    expect(u.anfragen.map((a) => a.status).sort())
      .toEqual(["abgelehnt", "angenommen", "eingereicht"]);
    const angenommen = u.anfragen.find((a) => a.status === "angenommen");
    expect(angenommen.betragVorschlag).toBe(24.8);       // les DEUX montants visibles
    expect(angenommen.betragFreigegeben).toBe(24);
    expect(angenommen.transaktion.betrag).toBe(24);
    expect(belegFehlt(angenommen)).toBe(true);           // badge « Tankbeleg fehlt »
    const abgelehnt = u.anfragen.find((a) => a.status === "abgelehnt");
    expect(abgelehnt.ablehnungsgrund).toMatch(/nicht erstattet/);
    expect(u.saldo).toBe(-12.4);
  });

  it("le cycle Beleg de la démo solde le badge et charge le konto", async () => {
    seedeDemoKraftstoff([]);
    const vor = await kraftstoffRepository.uebersicht("enno-sandmark");
    const tx = vor.anfragen.find((a) => a.status === "angenommen").transaktion;
    await kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-5",
      maId: "enno-sandmark", transaktionId: tx.id, belegBetrag: 20.5, ocrBetrag: 20.5,
    });
    const nach = await kraftstoffRepository.uebersicht("enno-sandmark");
    expect(nach.saldo).toBe(-15.9); // −12,40 − 3,50
    expect(nach.anfragen.find((a) => a.id === tx.anfrageId).status).toBe("beleg_erhalten");
  });

  it("state:fuelwk (tableau v1) n'est JAMAIS touché par le module", async () => {
    MEM["state:fuelwk"] = { "13.07-19.07.26": { l: 31.2, eur: 62.4, km: 390 } };
    seedeDemoKraftstoff([]);
    await kraftstoffRepository.einreichen({ maId: "m1", name: "M", besonderheit: true, besonderheitGrund: "x", umwege: [] });
    const u = await kraftstoffRepository.uebersicht("enno-sandmark");
    const tx = u.anfragen.find((a) => a.status === "angenommen").transaktion;
    await kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-6", maId: "enno-sandmark", transaktionId: tx.id, belegBetrag: 24 });
    expect(MEM["state:fuelwk"]).toEqual({ "13.07-19.07.26": { l: 31.2, eur: 62.4, km: 390 } });
  });
});

// ============================================================
//  Côté GESTIONNAIRE (Leitstand) — miroir des RPCs P3.
// ============================================================
const notifsVon = async (who) => notificationsRepository.list(who);

describe("leitstand — la vue du gestionnaire (seed démo)", () => {
  it("3 anfragen EINGEREICHT traitables + 1 Beleg fehlt + 1 Beleg zu prüfen", async () => {
    seedeDemoKraftstoff([]);
    const L = await kraftstoffRepository.leitstand();
    const offene = L.anfragen.filter((a) => a.status === "eingereicht");
    expect(offene).toHaveLength(3);
    expect(new Set(offene.map((a) => a.maId)))
      .toEqual(new Set(["enno-sandmark", "sverre-morgental", "arvid-brachfeld"]));
    // Beleg fehlt seit 5 Tagen (badge + relance)
    const fehlt = L.anfragen.find((a) => a.beleg && a.beleg.status === "fehlt");
    expect(belegFehltSeitTagen(fehlt)).toBe(5);
    // Prüfung : écart saisie MA (32,50) ↔ OCR (23,50) surligné
    const zuPruefen = L.anfragen.find((a) => a.beleg && a.beleg.status === "eingereicht");
    expect(zuPruefen.maId).toBe("linus-tannreich");
    expect(ocrAbweichung(zuPruefen.beleg)).toEqual({ differenz: -9, weicht: true });
    // Saldi + chat de transaction
    expect(saldenListe(L).find((s) => s.maId === "enno-sandmark").saldo).toBe(-12.4);
    expect(L.chats.filter((c) => c.transaktionId === fehlt.transaktion.id)).toHaveLength(2);
  });
});

describe("annehmen — miroir de la RPC anfrage_annehmen", () => {
  beforeEach(() => { _resetDemo(); seedeDemoKraftstoff([]); });

  it("notiz Pflicht, betrag fixé, transaction + Beleg 'fehlt', notification MA", async () => {
    await expect(kraftstoffRepository.annehmen({ anfrageId: "kfa-demo-4", betragFreigegeben: 18, notiz: "  " }))
      .rejects.toThrow(/Notiz ist Pflicht/);
    const r = await kraftstoffRepository.annehmen({
      anfrageId: "kfa-demo-4", betragFreigegeben: 18, notiz: "Standardroute bestätigt", bearbeiter: "Leo" });
    expect(r.auszahlung).toBe(18);
    expect(r.aufrechnung).toBe(0);
    const L = await kraftstoffRepository.leitstand();
    const a = L.anfragen.find((x) => x.id === "kfa-demo-4");
    expect(a.status).toBe("angenommen");
    expect(a.betragVorschlag).toBe(18.69);        // les DEUX montants restent stockés
    expect(a.betragFreigegeben).toBe(18);
    expect(a.bearbeitungNotiz).toBe("Standardroute bestätigt");
    expect(a.transaktion.betrag).toBe(18);
    expect(a.beleg.status).toBe("fehlt");
    // La cloche du MA reçoit la Freigabe ; la Chefin (montants überwacht) l'info.
    const ma = await notifsVon({ art: "ma", id: "sverre-morgental" });
    expect(ma.some((n) => n.typ === "kraftstoff_anfrage_angenommen")).toBe(true);
    const chefin = await notifsVon({ art: "dispo", drole: "chefin" });
    expect(chefin.some((n) => n.typ === "kraftstoff_freigabe")).toBe(true);
    // Routage strict : le profil Lohn ne voit RIEN du domaine Kraftstoff.
    const lohn = await notifsVon({ art: "dispo", drole: "lohn" });
    expect(lohn.some((n) => n.typ === "kraftstoff_freigabe")).toBe(false);
  });

  it("Aufrechnung : saldo négatif défalqué SEULEMENT si freigeschaltet", async () => {
    // Sans Freischaltung : plein montant envoyé malgré le saldo −12,40.
    const r1 = await kraftstoffRepository.annehmen({
      anfrageId: "kfa-demo-1", betragFreigegeben: 24, notiz: "ok" });
    expect(r1).toMatchObject({ aufrechnung: 0, auszahlung: 24 });
    // Avec Freischaltung : la dette est retenue sur la Freigabe suivante.
    seedeDemoKraftstoff([]);
    await kraftstoffRepository.aufrechnungFreischalten({ maId: "enno-sandmark", an: true });
    const r2 = await kraftstoffRepository.annehmen({
      anfrageId: "kfa-demo-1", betragFreigegeben: 24, notiz: "ok" });
    expect(r2).toMatchObject({ betragFreigegeben: 24, aufrechnung: 12.4, auszahlung: 11.6 });
    const u = await kraftstoffRepository.uebersicht("enno-sandmark");
    expect(u.saldo).toBe(0);                       // −12,40 + 12,40 (bewegung aufrechnung)
    const a = u.anfragen.find((x) => x.id === "kfa-demo-1");
    expect(a.transaktion.betrag).toBe(11.6);       // gesendet = betrag − aufrechnung
    expect(a.beleg.betragGesendet).toBe(11.6);
  });

  it("double traitement refusé (statut ≠ eingereicht) — comme la RPC", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "kfa-demo-1", betragFreigegeben: 24, notiz: "ok" });
    await expect(kraftstoffRepository.annehmen({ anfrageId: "kfa-demo-1", betragFreigegeben: 24, notiz: "ok" }))
      .rejects.toThrow(/bereits bearbeitet/);
  });
});

describe("ablehnen — miroir de la RPC anfrage_ablehnen", () => {
  beforeEach(() => { _resetDemo(); seedeDemoKraftstoff([]); });

  it("grund Pflicht, statut abgelehnt, notification MA", async () => {
    await expect(kraftstoffRepository.ablehnen({ anfrageId: "kfa-demo-5", grund: "" }))
      .rejects.toThrow(/Pflicht/);
    await kraftstoffRepository.ablehnen({ anfrageId: "kfa-demo-5", grund: "Keine dienstliche Fahrt" });
    const L = await kraftstoffRepository.leitstand();
    const a = L.anfragen.find((x) => x.id === "kfa-demo-5");
    expect(a.status).toBe("abgelehnt");
    expect(a.ablehnungsgrund).toBe("Keine dienstliche Fahrt");
    const ma = await notifsVon({ art: "ma", id: "arvid-brachfeld" });
    expect(ma.some((n) => n.typ === "kraftstoff_anfrage_abgelehnt")).toBe(true);
  });
});

describe("belegPruefen — le gestionnaire TRANCHE (miroir tankbeleg_pruefen)", () => {
  beforeEach(() => { _resetDemo(); seedeDemoKraftstoff([]); });

  it("garder la saisie du MA (défaut) : beleg 32,50 ≥ gesendet 30 → aucune dette", async () => {
    const r = await kraftstoffRepository.belegPruefen({ belegId: "kfb-demo-6" });
    expect(r).toMatchObject({ betragFinal: 32.5, differenz: 2.5, korrektur: 0 });
    const L = await kraftstoffRepository.leitstand();
    const a = L.anfragen.find((x) => x.id === "kfa-demo-6");
    expect(a.status).toBe("abgeschlossen");
    expect(a.beleg.status).toBe("geprueft");
    expect(a.beleg.ocrStatus).toBe("korrigiert"); // l'OCR n'a PAS été repris
    expect((await kraftstoffRepository.uebersicht("linus-tannreich")).saldo).toBe(0);
  });

  it("OCR übernehmen (décision EXPLICITE) : 23,50 < 30 → différence au konto + notification", async () => {
    const r = await kraftstoffRepository.belegPruefen({ belegId: "kfb-demo-6", ocrUebernommen: true });
    expect(r).toMatchObject({ betragFinal: 23.5, differenz: -6.5, korrektur: -6.5 });
    const u = await kraftstoffRepository.uebersicht("linus-tannreich");
    expect(u.saldo).toBe(-6.5);
    expect(u.bewegungen[0].grund).toBe("korrektur");
    const L = await kraftstoffRepository.leitstand();
    expect(L.anfragen.find((x) => x.id === "kfa-demo-6").beleg.ocrStatus).toBe("uebernommen");
    const ma = await notifsVon({ art: "ma", id: "linus-tannreich" });
    expect(ma.some((n) => n.typ === "tankbeleg_korrektur")).toBe(true);
  });

  it("correction manuelle + rebooking : la différence déjà verbucht est ajustée, jamais doublée", async () => {
    // Le MA de la démo (Dorian) envoie d'abord un Beleg 20,50 < 24 → dette −3,50.
    await kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-7",
      maId: "enno-sandmark", transaktionId: "kft-demo-2", belegBetrag: 20.5, ocrBetrag: 20.5 });
    expect((await kraftstoffRepository.uebersicht("enno-sandmark")).saldo).toBe(-15.9);
    // Le gestionnaire corrige à 22,00 → nouvelle différence −2,00, delta +1,50.
    const L1 = await kraftstoffRepository.leitstand();
    const belegId = L1.anfragen.find((x) => x.id === "kfa-demo-2").beleg.id;
    const r = await kraftstoffRepository.belegPruefen({ belegId, betragFinal: 22 });
    expect(r).toMatchObject({ betragFinal: 22, korrektur: 1.5 });
    expect((await kraftstoffRepository.uebersicht("enno-sandmark")).saldo).toBe(-14.4);
  });

  it("garde-fous : OCR absent → Übernahme impossible ; double Prüfung refusée", async () => {
    await expect(kraftstoffRepository.belegPruefen({ belegId: "kfb-demo-2", ocrUebernommen: true }))
      .rejects.toThrow(/nicht prüfbar/); // encore 'fehlt'
    await kraftstoffRepository.belegPruefen({ belegId: "kfb-demo-6" });
    await expect(kraftstoffRepository.belegPruefen({ belegId: "kfb-demo-6" }))
      .rejects.toThrow(/nicht prüfbar/);
  });
});

describe("erinnern — relance Tankbeleg SANS blocage (§2.3)", () => {
  beforeEach(() => { _resetDemo(); seedeDemoKraftstoff([]); });

  it("notification au MA + stufe +1 ; le Beleg déjà là ne se relance pas", async () => {
    const r = await kraftstoffRepository.erinnern({ belegId: "kfb-demo-2" });
    expect(r.stufe).toBe(2);
    const ma = await notifsVon({ art: "ma", id: "enno-sandmark" });
    expect(ma.some((n) => n.typ === "tankbeleg_fehlt")).toBe(true);
    await expect(kraftstoffRepository.erinnern({ belegId: "kfb-demo-6" }))
      .rejects.toThrow(/bereits vor/);
    // SANS blocage : le MA peut toujours soumettre une nouvelle Anfrage.
    const neu = await kraftstoffRepository.einreichen({
      maId: "enno-sandmark", name: "Enno Sandmark",
      besonderheit: true, besonderheitGrund: "Neue Fahrt", umwege: [] });
    expect(neu.status).toBe("eingereicht");
  });
});

describe("chat par transaction (léger, repository demo/kv)", () => {
  beforeEach(() => { _resetDemo(); seedeDemoKraftstoff([]); });

  it("envoi + lecture dans le fil de la transaction", async () => {
    await kraftstoffRepository.chatSenden({
      transaktionId: "kft-demo-6", von: "kraftstoff", name: "Leo", text: "Beleg ist unscharf — bitte neu fotografieren." });
    const L = await kraftstoffRepository.leitstand();
    const faden = L.chats.filter((c) => c.transaktionId === "kft-demo-6");
    expect(faden).toHaveLength(1);
    expect(faden[0].name).toBe("Leo");
    await expect(kraftstoffRepository.chatSenden({ transaktionId: "gibtsnicht", text: "x" }))
      .rejects.toThrow(/nicht gefunden/);
    await expect(kraftstoffRepository.chatSenden({ transaktionId: "kft-demo-6", text: "   " }))
      .rejects.toThrow(/Leere Nachricht/);
  });
});

describe("cycle COMPLET démo : Anfrage → Freigabe → Beleg → Prüfung → clôture", () => {
  it("recette P3 : chaque étape aboutit et le saldo suit", async () => {
    _resetDemo(); seedeDemoKraftstoff([]);
    // ① Freigabe (Vorschlag 18,69 → freigegeben 18,00)
    await kraftstoffRepository.annehmen({ anfrageId: "kfa-demo-4", betragFreigegeben: 18, notiz: "ok" });
    // ② Le MA envoie le Beleg (16,00 < 18,00 → dette −2,00)
    const u1 = await kraftstoffRepository.uebersicht("sverre-morgental");
    const tx = u1.anfragen.find((a) => a.id === "kfa-demo-4").transaktion;
    const rb = await kraftstoffRepository.belegEinreichen({ dateiId: "beleg-datei-8",
      maId: "sverre-morgental", transaktionId: tx.id, belegBetrag: 16, ocrBetrag: 16.4 });
    expect(rb.differenz).toBe(-2);
    // ③ Prüfung : le gestionnaire garde la saisie → clôture
    const L = await kraftstoffRepository.leitstand();
    const beleg = L.anfragen.find((a) => a.id === "kfa-demo-4").beleg;
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id });
    const u2 = await kraftstoffRepository.uebersicht("sverre-morgental");
    expect(u2.anfragen.find((a) => a.id === "kfa-demo-4").status).toBe("abgeschlossen");
    expect(u2.saldo).toBe(-2);
  });
});
