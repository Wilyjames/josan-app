// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A11 : L'ARGENT
//
//  Le dossier (III, A11) : « Les couts des Schulungen avec statut paye (72)
//  et l'inventaire PSA (27) : chaque cout a sa ligne, frontiere R19 pour
//  les statistiques. »
//
//  Chaque euro se suit par les portes reelles : une Schulung qui coute et
//  qui se paye, une Bestellung PSA qui devient stock ET ligne de cout, et
//  la defaite du geste — Q52 (« la livraison PSA se defait a moitie :
//  l'argent s'en va, la marchandise reste ») rejouee dans les deux sens.
//
//  FRONTIERE R19 (statistiques) prouvee de CE cote : la ligne produite par
//  la livraison porte `kategorie: "psa_kleidung"` et `quelle:
//  "psa_bestellung"` — c'est SUR ce contrat que le Statistiker lit. Ce banc
//  fige le contrat ; R19 prouve qu'il le consomme.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { kostenSumme, kostenNachKategorie, schulungenKosten, psaUnterMindest,
  psaBestellungenSumme, psaBestellungFehler, kostenFehler } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · A11 — chaque cout a sa ligne", () => {
  it("① Wortlaut 72 : la Schulung coute, et son statut de paiement se verifie (offen → bezahlt)", async () => {
    const s = await verwaltungRepository.schulungSpeichern({
      thema: "P-A11-Erste Hilfe", mitarbeiterId: "P-A11-ma", von: "2026-09-10", bis: "2026-09-12", kosten: 480,
    });
    expect(s.kosten).toBe(480);
    expect(s.bezahlt, "72 : rien n'est paye tant que personne ne l'a confirme").toBe("offen");

    let u = await verwaltungRepository.uebersicht();
    expect(schulungenKosten(u.schulungen)).toBe(480);

    // Le geste « Als bezahlt markieren » de l'ecran : on repasse la Schulung telle
    // qu'elle est au magasin. K-1516 (repare) : elle ne doit PAS y perdre sa fin.
    const s2 = await verwaltungRepository.schulungSpeichern({ ...s, bezahlt: "bezahlt" });
    expect(s2.bezahlt).toBe("bezahlt");
    expect(s2.bis, "la periode survit au marquage de paiement").toBe("2026-09-12");
    expect(s2.bisDatum, "les deux graphies disent la meme fin").toBe("2026-09-12");
    expect(s2.kosten, "le montant ne bouge pas quand on marque paye").toBe(480);

    u = await verwaltungRepository.uebersicht();
    expect(schulungenKosten(u.schulungen), "une Schulung, un cout — pas deux").toBe(480);
  });

  it("② un cout negatif est refuse aux DEUX portes (Schulung et kostenPosition)", async () => {
    await expect(verwaltungRepository.schulungSpeichern({ thema: "P-A11-neg", von: "2026-11-03", kosten: -1 })) // 23.10 : date ajoutee — la porte exige desormais une date (SIM5 lot A) et son refus passait AVANT celui du cout. Ce cas nomme le COUT NEGATIF : la date le laisse l'atteindre. Le refus sans date a son propre cas (sim5-schulung-avis-ort-und-datum ⑨).
      .rejects.toThrow(/negativ/i);
    expect(kostenFehler({ kategorie: "ausbildung", betrag: -5 })).toMatch(/negativ/i);
    expect(psaBestellungFehler({ artikelName: "P-A11-x", menge: 1, betrag: -3 })).toMatch(/negativ/i);
    const u = await verwaltungRepository.uebersicht();
    expect(u.schulungen, "rien d'ecrit apres un refus").toHaveLength(0);
  });

  it("③ Wortlaut 27 : la livraison PSA fait DEUX gestes — le stock et la ligne de cout (contrat R19)", async () => {
    const art = await verwaltungRepository.psaArtikelSpeichern({ name: "P-A11-Sicherheitsschuhe", bestand: 0, mindest: 5 });
    let u = await verwaltungRepository.uebersicht();
    expect(psaUnterMindest(u.psaArtikel), "0 < 5 : sous le minimum").toHaveLength(1);

    const b = await verwaltungRepository.psaBestellungSpeichern({
      artikelId: art.id, menge: 10, betrag: 500, lieferant: "P-A11-Lieferant", datum: "2026-09-01",
    });
    expect(b.status).toBe("offen");
    u = await verwaltungRepository.uebersicht();
    expect(kostenSumme(u.kostenPositionen), "commander n'est pas payer : rien au recap avant la livraison").toBe(0);
    expect(psaBestellungenSumme(u.psaBestellungen, { nur: "offen" })).toBe(500);

    await verwaltungRepository.psaBestellungLiefern(b.id);
    u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((a) => a.id === art.id).bestand, "geste 1 : le stock").toBe(10);
    expect(kostenSumme(u.kostenPositionen), "geste 2 : la ligne de cout").toBe(500);
    expect(psaUnterMindest(u.psaArtikel), "le minimum est couvert par de la marchandise REELLE").toHaveLength(0);
    // Le contrat que le Statistiker (R19) lit : categorie + quelle + quelleId.
    const k = u.kostenPositionen[0];
    expect(k.kategorie).toBe("psa_kleidung");
    expect(k.quelle).toBe("psa_bestellung");
    expect(k.quelleId).toBe(b.id);
    expect(kostenNachKategorie(u.kostenPositionen)).toEqual({ psa_kleidung: 500 });
  });

  it("④ Q52 : la suppression defait EXACTEMENT les deux gestes — plus de marchandise fantome", async () => {
    const art = await verwaltungRepository.psaArtikelSpeichern({ name: "P-A11-Weste", bestand: 2, mindest: 5 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: art.id, menge: 10, betrag: 500 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    let u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((a) => a.id === art.id).bestand).toBe(12);
    expect(kostenSumme(u.kostenPositionen)).toBe(500);

    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    u = await verwaltungRepository.uebersicht();
    expect(kostenSumme(u.kostenPositionen), "l'argent s'en va").toBe(0);
    expect(u.psaArtikel.find((a) => a.id === art.id).bestand, "K-1517/Q52 : la marchandise s'en va AUSSI").toBe(2);
    expect(psaUnterMindest(u.psaArtikel), "le manque redevient visible").toHaveLength(1);
    expect(u.psaBestellungen).toHaveLength(0);
  });

  it("⑤ une Bestellung NON livree supprimee ne touche ni le stock ni l'argent (l'inverse ne s'invente pas)", async () => {
    const art = await verwaltungRepository.psaArtikelSpeichern({ name: "P-A11-Handschuh", bestand: 7, mindest: 5 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: art.id, menge: 10, betrag: 90 });
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((a) => a.id === art.id).bestand, "jamais livree : le stock est intact").toBe(7);
    expect(kostenSumme(u.kostenPositionen)).toBe(0);
  });

  it("⑥ la livraison est idempotente : rappelee, elle ne double ni le stock ni le cout (A6 sur l'argent)", async () => {
    const art = await verwaltungRepository.psaArtikelSpeichern({ name: "P-A11-Helm", bestand: 0, mindest: 1 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: art.id, menge: 4, betrag: 200 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    await verwaltungRepository.psaBestellungLiefern(b.id);
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((a) => a.id === art.id).bestand, "quatre casques, pas douze").toBe(4);
    expect(u.kostenPositionen, "une seule ligne de cout").toHaveLength(1);
    expect(kostenSumme(u.kostenPositionen)).toBe(200);
  });

  it("⑦ une Bestellung deja livree ne se re-edite pas — le montant deja booke est fige", async () => {
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelName: "P-A11-Jacke", menge: 1, betrag: 60 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    await expect(verwaltungRepository.psaBestellungSpeichern({ ...b, betrag: 6000 }))
      .rejects.toThrow(/Gelieferte Bestellung/);
    const u = await verwaltungRepository.uebersicht();
    expect(kostenSumme(u.kostenPositionen), "60, pas 6000").toBe(60);
  });
});
