// ============================================================
//  LAUF 4 · TÉMOIN — LE ✎ REJOUÉ D'UNE FAHRGEMEINSCHAFT NE RE-SONNE PAS
//  L'ÉQUIPAGE (18.10.2026, train 4, famille Q20/K1690).
//
//  MESURÉ par la course 2 : « le geste rejoué change le monde :
//  <meldungen> 703 → 707 » — un patch identique réécrivait la FG, laissait
//  une ligne « geaendert » qui ne change rien, et re-sonnait les quatre
//  destinataires (conducteur, passagers, Einsatzleitung, Fuhrpark), sans id
//  déterministe donc en EMPILANT. La répétition se reconnaît avant
//  l'écriture, comme partout (durchfuehrung.setzen, zielSpeichern forme (a)).
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrgemeinschaftenRepository, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { sGet, sSet } from "../../lib/storage.js";

const FAHRGN_KEY = "state:fahrgemeinschaften";

async function fgPoser() {
  const S = (await sGet(FAHRGN_KEY, null)) || {};
  const fg = { id: "fg-temoin-" + Math.random().toString(36).slice(2, 8),
    datum: "2026-09-15", baustelle: "B-Témoin", status: "Geplant",
    fahrer: { maId: "m-t1", name: "Fahrer Essai" },
    mitfahrer: [{ maId: "m-t2", name: "Gast Essai" }],
    abfahrtZeit: "06:30", treffpunkt: "Tor 3" };
  await sSet(FAHRGN_KEY, { ...S, fahrgemeinschaften: [...(S.fahrgemeinschaften || []), fg] });
  return fg;
}

const cloches = async () =>
  ((await notificationsRepository.list({ art: "ma", id: "m-t2" })) || []).length;

describe("train 4 · fahrgemeinschaften.aendern — le rejeu rend la pièce, il ne re-sonne pas", () => {
  it("un patch identique : ni écriture, ni ligne, ni cloche — et il se nomme", async () => {
    const fg = await fgPoser();
    const r1 = await fahrgemeinschaftenRepository.aendern(fg.id, { treffpunkt: "Tor 5" }, "Essai"); await _fgGlockenRuhe();
    expect(r1.treffpunkt).toBe("Tor 5");
    const j1 = (await verlaufListe("fahrgemeinschaft")).length;
    const c1 = await cloches();
    const S1 = JSON.stringify(await sGet(FAHRGN_KEY, {}));
    const r2 = await fahrgemeinschaftenRepository.aendern(fg.id, { treffpunkt: "Tor 5" }, "Essai Zwei"); await _fgGlockenRuhe();
    expect(r2.unveraendert, "le no-op se nomme à l'appelant").toBe(true);
    expect(JSON.stringify(await sGet(FAHRGN_KEY, {})), "le magasin ne bouge pas").toBe(S1);
    expect((await verlaufListe("fahrgemeinschaft")).length, "pas de ligne pour un non-changement").toBe(j1);
    expect(await cloches(), "l'équipage n'est pas re-sonné").toBe(c1);
  });

  it("l'autre bout : un VRAI changement écrit, trace et sonne encore", async () => {
    const fg = await fgPoser();
    const j1 = (await verlaufListe("fahrgemeinschaft")).length;
    const c1 = await cloches();
    const r = await fahrgemeinschaftenRepository.aendern(fg.id, { treffpunkt: "Halle Nord" }, "Essai"); await _fgGlockenRuhe();
    expect(r.treffpunkt).toBe("Halle Nord");
    expect(r.unveraendert).toBeUndefined();
    expect((await verlaufListe("fahrgemeinschaft")).length).toBe(j1 + 1);
    expect(await cloches()).toBeGreaterThan(c1);
  });
});
