// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « corrige tous les autres modules ».
//  BALAYAGE DE FAMILLE (le défaut mesuré le même jour dans
//  unterkunft/repository.js#entscheidungFesthalten) : une boucle de
//  destinataires qui pose des avis au MÊME id. La cloche remplace l'entrée de
//  même id : seul le DERNIER destinataire la garde.
//  ICI : « LN anfordern » sur une box à plusieurs Sakras (ou « ganzes Team »)
//  posait `ln-anfrage:<id>` pour chacun — un seul Sakra apprenait que le
//  Leistungsnachweis était réclamé, et la relance (Mahnung) suivait le même
//  sort. L'id porte désormais le destinataire : une relance remplace encore
//  l'ancienne, mais chez CHACUN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { lnAnfrageRepository } from "../anfrageRepository.js";

const BOX = {
  key: "02.11-08.11.26|1|2", tag: "02.11-08.11.26", bi: 1, titel: "P-LN-ZWEI Box", anr: "P-LN-A1",
  von: "2026-11-04", bis: "2026-11-04", ganzesTeam: false,
  empfaenger: [{ id: "m21", name: "M21 Sakra Eins" }, { id: "m22", name: "M22 Sakra Zwei" }],
};
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); });
// La lecture de l'émetteur, comme be-2409 : les avis posés de ce type, par destinataire.
const glocken = async (maId) => ((await notificationsRepository.meldungenVomTyp(["ln_angefordert"])) || [])
  .filter((n) => n.an === "ma:" + maId);
const warte = () => new Promise((r) => setTimeout(r, 60));   // `melde` n'est pas attendu par la porte

describe("LN anfordern : chaque Sakra de la box reçoit sa cloche", () => {
  it("deux Sakras, deux cloches", async () => {
    await lnAnfrageRepository.anfordern({ ...BOX, wer: "TL Tanja" });
    await warte();
    expect((await glocken("m21")).length, "le premier Sakra").toBe(1);
    expect((await glocken("m22")).length, "le second Sakra").toBe(1);
  });
  it("la relance remplace la cloche chez CHACUN, sans doublon", async () => {
    await lnAnfrageRepository.anfordern({ ...BOX, wer: "TL Tanja" });
    await warte();
    await lnAnfrageRepository.anfordern({ ...BOX, wer: "TL Tanja" });
    await warte();
    for (const m of ["m21", "m22"]) {
      const l = await glocken(m);
      expect(l.length, m).toBe(1);
      expect(l[0].titel, m).toMatch(/Erinnerung/);
    }
  });
});
