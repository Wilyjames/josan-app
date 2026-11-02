// ============================================================
//  AUDIT — Prozess KRAFTSTOFF von Anfang bis Ende (Wortlaut 24.07 :
//  « simule par exemple le processe pour la demande du carburant du debut
//  a la fin … tu regardes les lacunes , la synchronisaton »).
//
//  Ce fichier ne teste pas des fonctions isolées : il REJOUE le parcours
//  réel, à travers les vrais repositories, en vérifiant à chaque étape que
//  l'information arrive bien chez le profil concerné. C'est la seule façon
//  de prouver qu'un maillon manque — plutôt que de le supposer.
//
//  Parcours : Mitarbeiter dépose une Anfrage → le Kraftstoff-Manager la voit,
//  l'accepte (transaction) → le MA reçoit l'argent et téléverse son Beleg →
//  le manager le contrôle (correction de montant) → échange écrit dans les
//  deux sens → libération de la compensation sur le salaire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

const MA = { id: "ma-dorian", name: "Dorian Hellmann" };
const MANAGER = "Kraftstoff";

/** La cloche telle que la voit RÉELLEMENT un destinataire donné. */
const glocke = (who) => notificationsRepository.list(who);
const fuerMa = () => glocke({ art: "ma", id: MA.id });
const fuerManager = () => glocke({ art: "dispo", drole: "kraftstoff" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur la mémoire — EXACTEMENT le chemin de prod
  _resetDemo(); // repartir d'une cloche propre (le seed démo ne doit pas polluer)
});

describe("Kraftstoff — parcours complet Mitarbeiter → Manager → Mitarbeiter", () => {
  it("① le MA dépose une Anfrage — elle arrive chez le Kraftstoff-Manager", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Kaiserslautern Hbf",
      km: 120, betragGeschaetzt: 28, schichtId: "plan:KW30:b0:t0",
    });
    expect(a.status).toBe("eingereicht");

    // (a) elle est dans la liste de travail du manager
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.some((x) => x.id === a.id)).toBe(true);

    // (b) et le manager en est AVERTI — sans cela il faudrait qu'il pense à
    //     regarder l'écran, ce qui n'est pas un workflow.
    const n = await fuerManager();
    expect(n.some((x) => x.typ === "kraftstoff_anfrage" || /Anfrage/i.test(x.titel || "")))
      .toBe(true);
  });

  it("② le manager accepte — le MA est averti et voit le montant libéré", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Speyer Bf", km: 80, betragGeschaetzt: 20,
    });
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 22, notiz: "ok", bearbeiter: MANAGER,
    });
    expect(r).toBeTruthy();

    const ma = await kraftstoffRepository.uebersicht(MA.id);
    const meine = (ma.anfragen || []).find((x) => x.id === a.id);
    expect(meine.status).toBe("angenommen");

    const n = await fuerMa();
    expect(n.length).toBeGreaterThan(0);
    expect(n.some((x) => /genehmigt|freigegeben/i.test((x.titel || "") + (x.text || "")))).toBe(true);
  });

  it("③ le manager refuse — le MA apprend le motif", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Homburg", km: 40, betragGeschaetzt: 10,
    });
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Fahrt nicht nötig", bearbeiter: MANAGER });

    const ma = await kraftstoffRepository.uebersicht(MA.id);
    expect((ma.anfragen || []).find((x) => x.id === a.id).status).toBe("abgelehnt");

    const n = await fuerMa();
    expect(n.some((x) => /nicht nötig|abgelehnt/i.test((x.text || "") + (x.titel || "")))).toBe(true);
  });

  it("④ le MA téléverse son Beleg — le manager le reçoit et en est averti", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Mannheim Rbf", km: 100, betragGeschaetzt: 25,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 25, notiz: "geprüft", bearbeiter: MANAGER });
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    const tx = (ma.anfragen.find((x) => x.id === a.id) || {}).transaktion;
    expect(tx, "eine angenommene Anfrage muss eine Transaktion erzeugen").toBeTruthy();

    const beleg = await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "file-1", belegBetrag: 23.4, kmStand: 84210,
    });
    expect(beleg).toBeTruthy();

    const lt = await kraftstoffRepository.leitstand();
    const imLeitstand = (lt.anfragen || []).find((x) => x.id === a.id);
    expect(imLeitstand.beleg, "der Beleg muss beim Manager ankommen").toBeTruthy();

    const n = await fuerManager();
    expect(n.some((x) => /beleg/i.test((x.titel || "") + (x.text || "")))).toBe(true);
  });

  it("⑤ le manager corrige le montant — le MA en est informé (ça touche son compte)", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Karlsruhe Gbf", km: 150, betragGeschaetzt: 35,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 35, notiz: "geprüft", bearbeiter: MANAGER });
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    const tx = (ma.anfragen.find((x) => x.id === a.id) || {}).transaktion;
    const beleg = await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "file-2", belegBetrag: 40,
    });

    const geprueft = await kraftstoffRepository.belegPruefen({
      belegId: beleg.beleg.id, betragFinal: 31.5, bearbeiter: MANAGER,
    });
    expect(geprueft.betragFinal).toBe(31.5);

    const n = await fuerMa();
    expect(n.some((x) => /korrigiert|geprüft|Betrag/i.test((x.titel || "") + (x.text || "")))).toBe(true);
  });

  it("⑥ échange écrit : chaque message atteint l'AUTRE partie", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Speyer", km: 60, betragGeschaetzt: 15,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 15, notiz: "geprüft", bearbeiter: MANAGER });
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    const tx = (ma.anfragen.find((x) => x.id === a.id) || {}).transaktion;

    // le manager écrit au MA (cas signalé : « le mitarbeiter ne recoit pas le message »)
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.id, von: "dispo", name: MANAGER, text: "Beleg unleserlich, bitte neu fotografieren.",
    });
    const nMa = await fuerMa();
    expect(nMa.some((x) => /unleserlich|Nachricht/i.test((x.text || "") + (x.titel || ""))),
      "der Mitarbeiter MUSS die Nachricht des Managers bekommen").toBe(true);

    // le MA répond → le manager doit le voir
    await kraftstoffRepository.chatSenden({
      transaktionId: tx.id, von: "ma", name: MA.name, text: "Mache ich morgen früh.",
    });
    const nMg = await fuerManager();
    expect(nMg.some((x) => /morgen früh|Nachricht|Antwort/i.test((x.text || "") + (x.titel || ""))),
      "die Antwort des Mitarbeiters MUSS beim Manager ankommen").toBe(true);
  });

  it("⑦ compensation avec le salaire : le MA est prévenu avant sa fiche de paie", async () => {
    await kraftstoffRepository.aufrechnungFreischalten({ maId: MA.id, an: true });
    const n = await fuerMa();
    expect(n.some((x) => /Verrechnung|Lohn/i.test((x.titel || "") + (x.text || "")))).toBe(true);
  });
});
