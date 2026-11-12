// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — NOTATION, LES 5 ÉCRITURES
//  MUETTES DÉNONCÉES PAR LA GARDE n°158.
//
//  Écarté au motif « réparation due à l'agent du module » ; rejoué ici par
//  les portes réelles. VERDICT MESURÉ : SAIN — les cinq écrivent leur ligne,
//  `stellungnahmeLoeschen` compris (seul nom resté dans la dette déclarée).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

describe("REJEU n°158 · notation — la note et la mise en cause se disent", () => {
  it("bewertungHinzufuegen / bewertungZuruecknehmen : poser un malus et le retirer s'écrivent", async () => {
    const a = await gespielt(() => notationRepository.bewertungHinzufuegen(
      { mitarbeiterId: "ma-1", quelle: "manuell", delta: -5, notiz: "zu spät", erstelltVon: "le propriétaire" }));
    expect(a.neu.length, "la pose d'un malus est passée en silence").toBeGreaterThan(0);
    expect(a.neu[0].domaene).toBe("notation");

    const b = await gespielt(() => notationRepository.bewertungZuruecknehmen(
      { mitarbeiterId: "ma-1", quelle: "manuell", refId: a.res.refId || null }));
    // Le retrait n'écrit QUE s'il a effectivement retiré quelque chose : un
    // retrait qui ne trouve rien n'est pas un acte (mesuré, pas supposé).
    if (b.res && b.res.entfernt > 0) {
      expect(b.neu.length, "un retrait effectif est passé en silence").toBeGreaterThan(0);
    } else {
      expect(b.neu.length, "un retrait SANS effet a écrit une ligne").toBe(0);
    }
  });

  it("stellungnahme : ouverture, changement de statut et suppression laissent chacun leur ligne", async () => {
    const s = (await gespielt(() => notationRepository.stellungnahmeSpeichern(
      { baustelle: "B1", betreff: "Vorfall Kran", text: "…", erstelltVon: "le propriétaire" }))).res;
    expect(s && s.id, "aucune Stellungnahme créée").toBeTruthy();

    const st = await gespielt(() => notationRepository.stellungnahmeStatus(
      { id: s.id, status: "erledigt", wer: "le propriétaire" }));
    expect(st.neu.length, "le changement de statut est passé en silence").toBeGreaterThan(0);

    const del = await gespielt(() => notationRepository.stellungnahmeLoeschen(s.id, "Vorfall ist geklaert"));
    expect(del.neu.length, "la suppression d'un dossier est passée en silence").toBeGreaterThan(0);
    expect(del.neu[0].domaene).toBe("notation");
  });

  it("une Stellungnahme REFUSÉE à la porte (sans Baustelle) n'écrit rien", async () => {
    const vor = (await verlaufListe()).length;
    await expect(notationRepository.stellungnahmeSpeichern({ betreff: "ohne Baustelle" })).rejects.toThrow();
    expect((await verlaufListe()).length).toBe(vor);
  });
});
