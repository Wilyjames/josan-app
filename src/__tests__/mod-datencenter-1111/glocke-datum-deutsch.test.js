// ============================================================
//  MOD-DATENCENTER 1111 · ① — LA CLOCHE « DOKUMENT ANFORDERN » DIT SA DATE
//  EN ALLEMAND.
//
//  Le Mitarbeiter recevait « Führerschein — gültig bis 2026-10-05 » : la date
//  brute du magasin. La cloche sœur de la Verwaltung (même homme, même pièce,
//  `verwaltung/repository.js` « — gültig bis 19.11.2026 ») et la boîte de
//  contrôle du centre (S48, `berlinDatum`) l'écrivent JJ.MM.AAAA. Deux
//  cloches sur le même téléphone, deux formats pour la même date.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { datencenterRepository } from "../../modules/datencenter/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const PERMIS = {
  id: "md:banc-fs-1", dateiId: "file-banc-fs-1", name: "Führerschein Klasse B", kategorie: "ma_dokument",
  bezug: "Banc Ionut", datum: "2021-10-05", wer: "", gueltigBis: "2026-10-05", startStatus: "neu",
  herkunft: { view: "stamm", id: "banc-ionut" },
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("la cloche de la réclamation porte une date lisible", () => {
  it("« gültig bis 05.10.2026 », jamais l'ISO du magasin", async () => {
    const r = await datencenterRepository.unterlageAnfordern(PERMIS, { akteur: "Meike Sander", drole: "verwaltung" });
    expect(r && r.angefordert).toBe(true);
    expect(r.meldung.text).toBe("Führerschein Klasse B — gültig bis 05.10.2026");
    expect(r.meldung.text).not.toContain("2026-10-05");
  });

  it("le motif suit la date, et une pièce sans échéance n'en invente pas", async () => {
    const mit = await datencenterRepository.unterlageAnfordern(PERMIS, { akteur: "Meike Sander", drole: "verwaltung", notiz: " Verlängerung " });
    expect(mit.meldung.text).toBe("Führerschein Klasse B — gültig bis 05.10.2026 · Verlängerung");
    const ohne = await datencenterRepository.unterlageAnfordern({ ...PERMIS, id: "md:banc-av-1", name: "Arbeitsvertrag", gueltigBis: null },
      { akteur: "Meike Sander", drole: "verwaltung" });
    expect(ohne.meldung.text).toBe("Arbeitsvertrag");
  });

  it("la même réclamation deux fois reste UNE cloche (bord ① de S68 inchangé)", async () => {
    await datencenterRepository.unterlageAnfordern(PERMIS, { akteur: "Meike Sander", drole: "verwaltung" });
    const zwei = await datencenterRepository.unterlageAnfordern(PERMIS, { akteur: "Meike Sander", drole: "verwaltung" });
    expect(zwei.unveraendert).toBe(true);
    const alle = await notificationsRepository.meldungenVomTyp(["unterlage_angefordert"]);
    expect(alle.filter((m) => m.id === "unterlage-angefordert:" + PERMIS.id)).toHaveLength(1);
  });
});
