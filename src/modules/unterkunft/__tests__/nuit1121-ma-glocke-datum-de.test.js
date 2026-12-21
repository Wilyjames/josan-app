// NUIT-1121 (M8.projektierung) — les cloches Unterkunft que lit le MITARBEITER
// écrivent les dates « 07.12.2026 », pas l'ISO « 2026-12-07 ». Même règle que
// P027-2 (avis de la Disposition, 11.11) et que le profil du salarié
// (AUD-D12-012 : TT.MM.JJJJ côté salarié). Les données (magasin, Verlauf,
// identifiants de cloche) restent en ISO.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U } from "../repository.js";
import { aufenthaltRepository } from "../aufenthaltEntfernen.js";
import { freigabeHinweis } from "../planFreigabe.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { _ukGlockenRuhe } from "../glockenReihe.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });
const ISO = /\d{4}-\d{2}-\d{2}/;
// M13, 04.12 : depuis 29bb76fe23 (nuit 21.11, n°158), les cloches Unterkunft partent EN TÂCHE DE FOND,
// dans une file ordonnée (glockenReihe.js) ; ce banc lisait sans attendre la file — ④ lisait encore
// « Aufenthalt beendet » quand « läuft weiter » était en route. On lit quand la file est vide.
const glocken = async () => (await _ukGlockenRuhe(), await notificationsRepository.list({ art: "ma", id: "ma-n21" }))
  .filter((n) => String(n.id).startsWith("uk-belegt:")).map((n) => `${n.titel} | ${n.text}`);
const haus = () => U.anlegen({ name: "Beispielheim", adresse: "Musterweg 1, Musterstadt", plaetze: 4 }, "Banc");
const belegung = async (u) => (await U.liste()).find((x) => x.id === u.id).belegungen[0];

describe("NUIT-1121 · cloche du Mitarbeiter : dates allemandes", () => {
  it("① « Unterkunft zugewiesen » : 07.12.2026 → 11.12.2026 ; la donnée reste ISO", async () => {
    const u = await haus();
    await U.belegen(u.id, { maId: "ma-n21", name: "Banc Monteur", von: "2026-12-07", bis: "2026-12-11" }, "Banc");
    expect(await glocken()).toEqual(["Unterkunft zugewiesen | Beispielheim · Musterweg 1, Musterstadt — 07.12.2026 → 11.12.2026."]);
    expect((await belegung(u)).von).toBe("2026-12-07");
  });
  it("② séjour ouvert : « 07.12.2026 → offen. »", async () => {
    const u = await haus();
    await U.belegen(u.id, { maId: "ma-n21", name: "Banc Monteur", von: "2026-12-07" }, "Banc");
    expect(await glocken()).toEqual(["Unterkunft zugewiesen | Beispielheim · Musterweg 1, Musterstadt — 07.12.2026 → offen."]);
  });
  it("③ « Unterkunft geändert » (✎) : la nouvelle date, en allemand", async () => {
    const u = await haus();
    await U.belegen(u.id, { maId: "ma-n21", name: "Banc Monteur", von: "2026-12-07", bis: "2026-12-11" }, "Banc");
    await U.belegungAendern(u.id, (await belegung(u)).id, { von: "2026-12-08" }, "Banc");
    expect(await glocken()).toEqual(["Unterkunft geändert | Beispielheim · Musterweg 1, Musterstadt — 08.12.2026 → 11.12.2026."]);
  });
  it("④ « Aufenthalt beendet » (Auszug) et « Aufenthalt läuft weiter » (retour)", async () => {
    const u = await haus();
    await U.belegen(u.id, { maId: "ma-n21", name: "Banc Monteur", von: "2026-12-07" }, "Banc");
    const b = await belegung(u);
    await U.freigeben(u.id, b.id, "2026-12-10", "Banc");
    expect(await glocken()).toEqual(["Aufenthalt beendet | Beispielheim · Musterweg 1, Musterstadt — 07.12.2026 → 10.12.2026."]);
    await U.belegungWiederOeffnen(u.id, b.id, "Banc: bleibt länger", "Banc");
    expect(await glocken()).toEqual(["Aufenthalt läuft weiter | Beispielheim · Musterweg 1, Musterstadt — 07.12.2026 → offen."]);
  });
  it("⑤ « Aufenthalt entfernt » (séjour à venir retiré)", async () => {
    const u = await haus();
    await U.belegen(u.id, { maId: "ma-n21", name: "Banc Monteur", von: "2099-12-07", bis: "2099-12-11" }, "Banc");
    await aufenthaltRepository.aufenthaltEntfernen(u.id, (await belegung(u)).id, "Banc: Einsatz entfällt", "Banc");
    expect(await glocken()).toEqual(["Aufenthalt entfernt | Beispielheim — 07.12.2099 → 11.12.2099 entfällt."]);
  });
  it("⑥ « Unterkunft freigegeben » (décision prise au plan) : 23.11.2026 – 27.11.2026", () => {
    const h = freigabeHinweis({ id: "e-n21", wahl: "unterkunft", mitarbeiterId: "ma-n21", mitarbeiterName: "Banc Monteur",
      baustelle: "Musterstadt Bf", von: "2026-11-23", bis: "2026-11-27", naechte: 4, angebotName: "Beispielheim" });
    expect(h.text).toBe("23.11.2026 – 27.11.2026 · 4 Nächte · Beispielheim");
    expect(h.id).toBe("uk-freigabe:e-n21");
  });
  it("⑦ aucune cloche du Mitarbeiter ne porte une date ISO", async () => {
    const u = await haus();
    await U.belegen(u.id, { maId: "ma-n21", name: "Banc Monteur", von: "2026-12-07", bis: "2026-12-11" }, "Banc");
    const alle = await notificationsRepository.list({ art: "ma", id: "ma-n21" });
    expect(alle.length).toBeGreaterThan(0);
    for (const n of alle) expect(`${n.titel} ${n.text}`).not.toMatch(ISO);
  });
});
