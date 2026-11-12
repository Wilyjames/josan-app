// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « le circuit Unterkunft qui commence du
//  plan … doit être optimisé ». MESURÉ en démo : une décision festgehalten
//  depuis le plan sonne pour TROIS profils (`UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER`
//  = unterkunft, verwaltung, einsatzleiter) — mais les trois avis portaient le
//  MÊME id (`uk-entscheidung:<id>`), et `sende` remplace l'entrée de même id.
//  Seul le DERNIER (einsatzleiter) gardait sa cloche ; le profil Unterkunft,
//  celui qui doit chercher le logement, ne recevait rien. Même motif pour la
//  reprise d'une décision.
//  LA RÈGLE : un id PAR profil, et les trois avis partent en UN lot
//  (`sendeAlle`, une seule écriture de state:notifv2).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftEntscheidungRepository as R, UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => { setDemo(true); _resetDemo(); Object.keys(MEM).forEach((k) => delete MEM[k]); });
const glocken = async (praefix) => {
  const out = {};
  for (const r of UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER) {
    const l = await notificationsRepository.list({ drole: r, art: "dispo", kind: "dispo" });
    out[r] = (l || []).filter((n) => String(n.id).startsWith(praefix)).length;
  }
  return out;
};
const ENT = { mitarbeiterName: "P-UK3-MA", baustelle: "P-UK3-BS", von: "2099-10-05", bis: "2099-10-09",
  wahl: "fahrt", entschiedenVon: "P-UK3-DISPO", signalStark: true, notiz: "fährt" };

describe("la décision Unterkunft arrive chez les TROIS profils", () => {
  it("festhalten : une cloche par profil", async () => {
    await R.entscheidungFesthalten(ENT, "P-UK3-DISPO");
    expect(await glocken("uk-entscheidung:")).toEqual({ unterkunft: 1, verwaltung: 1, einsatzleiter: 1 });
  });
  it("zurücknehmen : une cloche par profil", async () => {
    const e = await R.entscheidungFesthalten(ENT, "P-UK3-DISPO");
    await R.entscheidungZuruecknehmen({ id: e.id, grund: "doppelt", akteur: "P-UK3-DISPO" });
    expect(await glocken("uk-entscheidung-zurueck:")).toEqual({ unterkunft: 1, verwaltung: 1, einsatzleiter: 1 });
  });
});
