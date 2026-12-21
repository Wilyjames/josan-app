// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : le stock PSA se perd sans un mot (formulaire ✎ périmé ; livraison d'un article au Papierkorb) — à verdir par la correction dans src/modules/verwaltung/repository.js (psaArtikelSpeichern l. 3102-3103, psaBestellungLiefern l. 3239-3241) et src/modules/verwaltung/components/VerwaltungBereich.jsx (l. 2833)
// ============================================================
//  PARCOURS 044 (Verwaltung · PSA & Kleidung) · 11.11.2026
//
//  JOUÉ AU NAVIGATEUR (monde de banc local, compte verwaltung, 1366×768) :
//  ① DEUX ONGLETS. Onglet 2 : ✎ Warnweste, Bestand 7 → 9, « ✓ gespeichert ».
//    Onglet 1 (formulaire ✎ ouvert AVANT) : Mindest 5 → 1, « ✓ gespeichert ».
//    Résultat en base : Bestand 7, Mindest 1 — le 9 de l'onglet 2 a disparu,
//    et l'onglet 2 affiche encore 9. Aucun des deux n'a été prévenu.
//  ② LIVRAISON PENDANT L'ÉDITION (même cause, plus grave) : le formulaire ✎
//    porte `bestand` tel qu'il était à l'ouverture (`setArtForm({ ...a })`,
//    VerwaltungBereich.jsx l. 2833) ; `psaArtikelSpeichern` fait
//    `{ ...alt, ...felder }` (repository.js l. 3103) : la livraison de +10
//    reçue entre-temps est effacée, alors que sa Kostenposition reste
//    dans la Statistik. 10 Warnwesten payées, absentes du stock, et le
//    radar « unter Mindestbestand » repart sur un faux chiffre.
//  ③ LIVRAISON D'UNE BESTELLUNG DONT L'ARTICLE EST AU PAPIERKORB : le toast
//    dit « Geliefert — Bestand & Kosten gebucht » ; le coût est posé, mais
//    `psaBestellungLiefern` ne cherche l'article que dans `psaArtikel`
//    (l. 3239-3241) : le stock n'est crédité NULLE PART (ni au Papierkorb,
//    ni au retour de l'article). Même « demi-geste » que R07.
//
//  ATTENDU : jamais un chiffre de stock perdu en silence. Soit le geste
//  aboutit en gardant ce que l'autre a écrit (fusion par champ modifié),
//  soit il est refusé avec un message (« inzwischen geändert — neu öffnen »,
//  « Artikel ist im Papierkorb — erst wiederherstellen »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository as repo } from "../../modules/verwaltung/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

const artikel = async (id) => {
  const u = await repo.uebersicht();
  return (u.psaArtikel || []).find((a) => a.id === id) || (u.psaArtikelPapierkorb || []).find((a) => a.id === id) || null;
};
/** Ce que fait l'écran : ✎ ouvre le formulaire sur la fiche telle qu'elle est À CET INSTANT. */
const formularOeffnen = async (id) => { const a = await artikel(id); return { ...a, bestand: a.bestand, mindest: a.mindest ?? "" }; };

describe("P044 · PSA — le stock ne se perd jamais en silence", () => {
  it("② une livraison reçue pendant que ✎ est ouvert n'est pas effacée par « Speichern »", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Warnweste", groesse: "L", bestand: 2, mindest: 5 });
    const form = await formularOeffnen(a.id);                      // Verwaltung ouvre ✎ (Bestand 2)
    const b = await repo.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 120, datum: "2026-11-11" });
    await repo.psaBestellungLiefern(b.id);                          // ailleurs : +10 → 12
    expect((await artikel(a.id)).bestand).toBe(12);
    let refus = null;
    try { await repo.psaArtikelSpeichern({ ...form, mindest: "1" }); } catch (e) { refus = e; }   // elle ne change que le Mindest
    const nach = await artikel(a.id);
    // vert si : refusé avec un message, OU enregistré SANS effacer la livraison
    if (!refus) expect(nach.bestand, "les 10 livrés (et payés) ont disparu du stock").toBe(12);
    else expect(String(refus.message)).not.toBe("");
  });

  it("① deux onglets : le Bestand posé dans l'un n'est pas écrasé par le formulaire périmé de l'autre", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Warnweste", groesse: "L", bestand: 7, mindest: 5 });
    const onglet1 = await formularOeffnen(a.id);
    const onglet2 = await formularOeffnen(a.id);
    await repo.psaArtikelSpeichern({ ...onglet2, bestand: "9" });
    let refus = null;
    try { await repo.psaArtikelSpeichern({ ...onglet1, mindest: "1" }); } catch (e) { refus = e; }
    const nach = await artikel(a.id);
    if (!refus) expect(nach.bestand, "le 9 de l'onglet 2 est revenu à 7 sans prévenir").toBe(9);
    else expect(String(refus.message)).not.toBe("");
  });

  it("③ livrer une Bestellung dont l'article est au Papierkorb : refusé, ou le stock est crédité", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Warnweste", groesse: "L", bestand: 7, mindest: 5 });
    const b = await repo.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 120, datum: "2026-11-11" });
    await repo.psaArtikelLoeschen(a.id, { grund: "nicht mehr geführt", akteur: "P-Verwaltung" });
    let refus = null;
    try { await repo.psaBestellungLiefern(b.id); } catch (e) { refus = e; }
    const u = await repo.uebersicht();
    const kosten = (u.kostenPositionen || []).filter((k) => k.quelle === "psa_bestellung" && k.quelleId === b.id);
    if (refus) {
      expect(kosten, "refusé : aucun coût posé").toHaveLength(0);
    } else {
      expect((await artikel(a.id)).bestand, "« Bestand & Kosten gebucht » — mais le stock n'a rien reçu").toBe(17);
    }
  });

  it("GEGENPROBE (grün) — sans geste concurrent, ✎ change le Mindest et garde le Bestand", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Helm", groesse: "M", bestand: 20, mindest: 5 });
    const form = await formularOeffnen(a.id);
    await repo.psaArtikelSpeichern({ ...form, mindest: "3" });
    const nach = await artikel(a.id);
    expect([nach.bestand, nach.mindest]).toEqual([20, 3]);
  });
});
