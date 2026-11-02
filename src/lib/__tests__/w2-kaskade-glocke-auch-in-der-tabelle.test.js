// ============================================================
//  26.10.2026 · audit W2 (plan KV, constat) — LA CASCADE D'UN CHANTIER
//  SUPPRIMÉ RETIRE SES AVIS AUSSI DE LA TABLE `notifications`.
//
//  MESURÉ dans le code : `baustelleSidecarsLoeschen` purgeait les avis du
//  chantier dans `state:notifv2` seulement. En Production, la cloche lit la
//  table (read_from.notifications = tables) : ces lignes restaient ouvertes,
//  pour tous leurs destinataires, après la suppression du chantier.
//
//  ① les ids purgés du magasin partent au retrait de la façade
//    (`zurueckziehenAlle`, qui en mode `tables` appelle glocke_zurueckziehen) ;
//  ② le voisin n'est pas retiré ;
//  ③ rien à purger → aucun retrait (la cascade ne sonne pas pour rien).
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

const RUECKZUG = vi.hoisted(() => ({ aufrufe: [] }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    zurueckziehenAlle: async (ids) => { RUECKZUG.aufrufe.push([...ids]); return { entfernt: ids.length }; },
    sende: async (n) => n } };
});

const { MEM, sGet, sSet, setDemo } = await import("../storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../baustelleCascade.js");

const ZIEL = "P-4102";
const NACHBAR = "P-4101";
const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const plan = () => baustellenLoeschplan([{ tag: "KW38", blocks: [block(NACHBAR), block(ZIEL)] }],
  { weekTag: "KW38", bi: 1, baustelle: ZIEL });

describe("W2 · la cascade retire les avis du chantier dans la table aussi", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); RUECKZUG.aufrufe = []; });

  it("① les avis purgés du magasin sont retirés par la façade, ② le voisin reste", async () => {
    await sSet("state:notifv2", [
      { id: "alt-ziel", typ: "schicht_storniert", an: "dispo:einsatzleiter", titel: "Einsatz storniert", text: `${ZIEL} — 12.09.` },
      { id: "alt-nachbar", typ: "schicht_storniert", an: "dispo:einsatzleiter", titel: "Einsatz storniert", text: `${NACHBAR} — 12.09.` },
    ]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "Baustelle vom Kunden storniert" });
    expect((await sGet("state:notifv2", [])).map((n) => n.id)).toEqual(["alt-nachbar"]);
    expect(RUECKZUG.aufrufe).toEqual([["alt-ziel"]]);
  });

  it("③ rien à purger → aucun retrait", async () => {
    await sSet("state:notifv2", [
      { id: "alt-nachbar", typ: "schicht_storniert", an: "dispo:einsatzleiter", titel: "Einsatz storniert", text: `${NACHBAR} — 12.09.` }]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "Baustelle vom Kunden storniert" });
    expect(RUECKZUG.aufrufe).toEqual([]);
  });
});
