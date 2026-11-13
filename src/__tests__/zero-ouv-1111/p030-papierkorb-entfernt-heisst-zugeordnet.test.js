// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : dans « 🗑 Papierkorb » du Datencenter, la pièce qu'on vient de retirer porte « Zugeordnet von
// <celui qui l'a retirée> · date » — à verdir par la correction dans src/modules/datencenter/logic.js (l. 885 :
// la provenance d'une pièce retirée est un RETRAIT, `entferntHerkunft`, pas une Zuordnung) et
// src/modules/datencenter/components/DatencenterView.jsx (l. 681 : « Entfernt von … » pour `entferntHerkunft`).
//
// PARCOURS 030 (Einsatzleitung, bureau 1366×768, 11.11.2026), monde de banc local (compte p-rolle-einsatzleiter) :
// Datencenter › Ganzes Haus › 🗑 sur « ln_wiesloch.jpg » › « OK, löschen » → toast « Aus dem Datencenter entfernt —
// Daten der App unverändert. » ; « 🗑 Papierkorb (1) » → la ligne dit « Zugeordnet von P-Rolle-Einsatzleiter ·
// 11.11.26 » alors que ce compte n'a rien zugeordnet : il a retiré la pièce. La Zuordnung réelle (Baustelle,
// Zeitraum) est celle de la colonne « Zuordnung » à côté — deux « Zuordnung » contradictoires sur la même ligne.
// (`dokumentSetzen`, repository.js:142, pose `zugeordnetVon/Am` à CHAQUE écriture de la couche, retrait compris.)
import { describe, it, expect } from "vitest";
import { wendeOverlayAn } from "../../modules/datencenter/logic.js";

const dok = { id: "d1", name: "ln_test.jpg", kategorie: "ln", datum: "2026-11-11" };
const entfernt = { geloescht: true, zugeordnetVon: "Testa Entferner", zugeordnetAm: "2026-11-11T09:00:00.000Z" };
const umbenannt = { name: "LN Testdorf.jpg", zugeordnetVon: "Testa Ordner", zugeordnetAm: "2026-11-10T09:00:00.000Z" };

describe("PARCOURS 030 · le Papierkorb dit qui a RETIRÉ, pas qui a « zugeordnet »", () => {
  it("pièce retirée : aucune « Zuordnung » à son nom ; le retrait porte son auteur et sa date", () => {
    const [d] = wendeOverlayAn([dok], { d1: entfernt }, { papierkorb: true });
    expect(d && d.geloescht).toBe(true);
    // Obtenu avant correction : zuordnungHerkunft = « Testa Entferner · 11.11.26 » → l'écran écrit « Zugeordnet von … ».
    expect(d.zuordnungHerkunft || null).toBe(null);
    expect(d.entferntHerkunft).toMatch(/^Testa Entferner · 11\.11\.\d{2,4}$/);
  });
  it("pièce renommée PUIS retirée : au Papierkorb, la dernière main est celle du retrait", () => {
    const [d] = wendeOverlayAn([dok], { d1: { ...umbenannt, ...entfernt } }, { papierkorb: true });
    expect(d.zuordnungHerkunft || null).toBe(null);
    expect(d.entferntHerkunft).toMatch(/^Testa Entferner/);
  });
  it("témoin : une pièce renommée dans la liste active garde « Zugeordnet von »", () => {
    const [d] = wendeOverlayAn([dok], { d1: umbenannt });
    expect(d.zuordnungHerkunft).toMatch(/^Testa Ordner · 10\.11\.\d{2,4}$/);
  });
});
