// ROUGE VOULU : un onglet périmé « Ablehnen » sur une Rückgabe déjà freigegeben affiche « Rückgabe abgelehnt » sans rien écrire — à verdir par la correction dans
// src/modules/material/repository.js (rueckgabeEntscheiden, l. 1880).
// ============================================================
//  PARCOURS 084 (11.11.2026) · P084-03 — LA DÉCISION CONTRAIRE AVALÉE.
//  Mesuré au navigateur (profil Material / Lager, 1366 × 768, deux onglets
//  sur QR-Verfolgung › Prüfung) : onglet A « ✓ Freigeben » (2 Absperrgitter
//  de Baustelle Nord) ; onglet B, pas rechargé, « × Ablehnen », Grund
//  « Gitter verbogen », « Ablehnung senden » → toast « Rückgabe abgelehnt ».
//  Le magasin garde `status: akzeptiert`, aucune ligne d'audit du refus, le
//  Grund est perdu : B croit l'homme encore débiteur, le stock dit l'inverse.
//  Cause : `if (alt.status !== "pruefung") return alt; // idempotent` rend
//  l'existant même quand la décision demandée est l'INVERSE. Attendu : le
//  même geste répété (double clic) reste muet ; la décision contraire est
//  refusée avec un message qui dit ce qui a été décidé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = "Erfunden Person";
const jetzt = new Date().toISOString();
const welt = () => ({
  inventar: [{ id: "art-gitter", name: "Absperrgitter", kategorie: "absperrung", einheit: "Stk", bestand: 50, mindest: 1, preis: 60 }],
  bewegungen: [{ id: "a1", typ: "ausgabe", artikelId: "art-gitter", name: "Absperrgitter", menge: 6, einheit: "Stk", baustelle: "BS Nord",
    empfaenger: MA, empfaengerId: "ma-x", wer: "Lager", ts: jetzt }],
  rueckgaben: [{ id: "rg-1", artikelId: "art-gitter", baustelle: "BS Nord", menge: 2, maId: "ma-x", maName: MA, fotoId: "f1", fotoName: "r.jpg",
    notiz: null, zustand: "einsatzbereit", status: "pruefung", createdAt: jetzt }],
  verbrauch: [], audit: [],
});
const entscheiden = (status, notiz = "") => materialRepository.rueckgabeEntscheiden({ id: "rg-1", status, wer: "Lager Erfunden", notiz, rolle: "material" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Lager Erfunden", rolle: "Materialwirtschaft" });
  await sSet("state:material", welt());
});

describe("P084-03 · une décision contraire sur une Rückgabe déjà décidée ne passe pas en silence", () => {
  it("Freigeben puis (onglet périmé) Ablehnen : refus explicite", async () => {
    await entscheiden("akzeptiert");
    let fehler = null;
    try { await entscheiden("abgelehnt", "Gitter verbogen"); } catch (e) { fehler = e; }
    expect(fehler).not.toBe(null);
    expect(String(fehler && fehler.message)).toMatch(/bereits freigegeben/);
    const rg = ((await sGet("state:material", null)) || {}).rueckgaben.find((r) => r.id === "rg-1");
    expect(rg.status).toBe("akzeptiert");
  });
  it("témoin : le même geste deux fois (double clic) reste muet et n'écrit qu'un mouvement", async () => {
    await entscheiden("akzeptiert");
    await entscheiden("akzeptiert");
    const S = (await sGet("state:material", null)) || {};
    expect(S.bewegungen.filter((b) => b.typ === "rueckgabe").length).toBe(1);
  });
});
