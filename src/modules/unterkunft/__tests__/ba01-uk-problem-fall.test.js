// ============================================================
//  M1.ba-01 · 12.11.2026 — UNTERKUNFT « Problem melden » DEVIENT UN CAS (FAUTE ba-05 …062958Z-3ahu).
//  Rouge avant : unterkunftProblemMelden n'écrivait qu'un Verlauf et trois cloches — aucun cas stocké,
//  rien à clore, rien que le MA revoie. Vert après, SOUS l'interrupteur read_from["unterkunft:meldung_status"] = "an" ;
//  éteint : exactement le geste d'aujourd'hui (pas de magasin, `true`).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

import { MEM, setDemo, sGet, sSet, setGlobalDemo } from "../../../lib/storage.js";
import * as repo from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const KEY = "state:unterkunft_probleme";
beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  SCHALTER = { "unterkunft:meldung_status": "an" };
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }] });
});
const haus = () => repo.unterkunftRepository.anlegen({ name: "Haus Linde", plaetze: 4, kostenMonat: 900 }, "Verwaltung");
const glocken = (drole) => notificationsRepository.list({ art: "dispo", drole });

describe("Unterkunft-Problem · le signalement est un cas", () => {
  it("melden STOCKE un cas ouvert (haus, text, maId, von, statut) — rouge sur la prod 33 : aucun magasin", async () => {
    const u = await haus();
    const p = await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster"); await repo._ukGlockenRuhe();
    const s = await sGet(KEY, {});
    expect(Array.isArray(s.probleme) && s.probleme.length).toBe(1);
    expect(s.probleme[0]).toMatchObject({ id: p.id, unterkunftId: u.id, haus: "Haus Linde", text: "Anna Muster: Heizung aus", status: "offen", maId: "m-1", von: "Anna Muster" });
  });

  it("sans maId (écran legacy), l'id vient de la fiche par le nom — le serveur n'accepte que SON id", async () => {
    const u = await haus();
    await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Bert Beispiel: Schlüssel fehlt" }, "Bert Beispiel"); await repo._ukGlockenRuhe();
    expect((await sGet(KEY, {})).probleme[0].maId).toBe("m-2");
  });

  it("le même cas OUVERT ne s'empile pas ; les trois cloches portent l'id du cas", async () => {
    const u = await haus();
    const a = await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster"); await repo._ukGlockenRuhe();
    const b = await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster"); await repo._ukGlockenRuhe();
    expect(b.id).toBe(a.id);
    expect((await sGet(KEY, {})).probleme).toHaveLength(1);
    for (const d of repo.UNTERKUNFT_PROBLEM_EMPFAENGER)
      expect((await glocken(d)).some((n) => n.id === `uk-problem:${a.id}:${d}`), d).toBe(true);
  });

  it("erledigen : réponse obligatoire ; statut erledigt, Verlauf, cloche au MA, les trois cloches retirées", async () => {
    const u = await haus();
    const p = await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster"); await repo._ukGlockenRuhe();
    await expect(repo.unterkunftProblemErledigen(p.id, { antwort: "  ", akteur: "Uta Unterkunft" })).rejects.toThrow(/Antwort ist Pflicht/);
    const z = await repo.unterkunftProblemErledigen(p.id, { antwort: "Techniker kommt morgen", akteur: "Uta Unterkunft", drole: "unterkunft" }); await repo._ukGlockenRuhe();
    expect(z).toMatchObject({ status: "erledigt", antwort: "Techniker kommt morgen", erledigtVon: "Uta Unterkunft" });
    expect((await sGet(KEY, {})).probleme[0].status).toBe("erledigt");
    expect((await verlaufListe()).some((e) => e.aktion === "problem_erledigt" && e.ref === p.id)).toBe(true);
    const ma = await notificationsRepository.list({ art: "ma", id: "m-1" });
    expect(ma.some((n) => n.id === `uk-problem-antwort:${p.id}`)).toBe(true);
    for (const d of repo.UNTERKUNFT_PROBLEM_EMPFAENGER)
      expect((await glocken(d)).some((n) => n.id === `uk-problem:${p.id}:${d}`), d).toBe(false);
    // idempotent : un second « erledigt » ne retrace pas
    const n = (await verlaufListe()).filter((e) => e.aktion === "problem_erledigt").length;
    await repo.unterkunftProblemErledigen(p.id, { antwort: "noch mal", akteur: "Uta Unterkunft" }); await repo._ukGlockenRuhe();
    expect((await verlaufListe()).filter((e) => e.aktion === "problem_erledigt").length).toBe(n);
  });

  it("T03 · cycle complet : offen → in Bearbeitung (commentaire) → erledigt ; une cloche au MA à chaque changement", async () => {
    const u = await haus();
    const p = await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster"); await repo._ukGlockenRuhe();
    expect(p.status).toBe("offen");
    const b = await repo.unterkunftProblemUebernehmen(p.id, { kommentar: "Wir rufen den Vermieter an", akteur: "Uta Unterkunft", drole: "unterkunft" }); await repo._ukGlockenRuhe();
    expect(b).toMatchObject({ status: "in_bearbeitung", kommentar: "Wir rufen den Vermieter an", inBearbeitungVon: "Uta Unterkunft" });
    let ma = await notificationsRepository.list({ art: "ma", id: "m-1" });
    expect(ma.some((n) => n.id === `uk-problem-status:${p.id}:in_bearbeitung`)).toBe(true);
    // encore à traiter : les trois cloches du signalement restent, un second signalement identique ne s'empile pas
    for (const d of repo.UNTERKUNFT_PROBLEM_EMPFAENGER)
      expect((await glocken(d)).some((n) => n.id === `uk-problem:${p.id}:${d}`), d).toBe(true);
    expect((await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster")).id).toBe(p.id);
    await repo.unterkunftProblemErledigen(p.id, { antwort: "Heizung läuft wieder", akteur: "Uta Unterkunft", drole: "unterkunft" }); await repo._ukGlockenRuhe();
    ma = await notificationsRepository.list({ art: "ma", id: "m-1" });
    expect(ma.some((n) => n.id === `uk-problem-antwort:${p.id}`)).toBe(true);
    const v = (await verlaufListe()).map((e) => e.aktion);
    expect(v).toEqual(expect.arrayContaining(["problem_gemeldet", "problem_in_bearbeitung", "problem_erledigt"]));
    await expect(repo.unterkunftProblemUebernehmen(p.id, { akteur: "Uta Unterkunft" })).rejects.toThrow(/schon erledigt/);
    expect(repo.ukMeineMeldungen((await sGet(KEY, {})).probleme, { maId: "m-1" })[0]).toMatchObject({ status: "erledigt", kommentar: "Wir rufen den Vermieter an", antwort: "Heizung läuft wieder" });
  });

  it("erledigen refuse un profil sans droit d'écriture Unterkunft (kraftstoff)", async () => {
    const u = await haus();
    const p = await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster"); await repo._ukGlockenRuhe();
    await expect(repo.unterkunftProblemErledigen(p.id, { antwort: "x", akteur: "K", drole: "kraftstoff" })).rejects.toThrow(/Keine Berechtigung/);
    expect((await sGet(KEY, {})).probleme[0].status).toBe("offen");
  });

  it("meine Meldungen : les siens seulement (maId d'abord, nom en repli), le plus récent d'abord", () => {
    const L = [{ id: "a", maId: "m-1", ts: "2026-11-10" }, { id: "b", maId: "m-2", von: "Anna Muster", ts: "2026-11-11" },
      { id: "c", von: "Anna Muster", ts: "2026-11-12" }, { id: "d", maId: "m-1", ts: "2026-11-09" }];
    expect(repo.ukMeineMeldungen(L, { maId: "m-1", name: "Anna Muster" }).map((p) => p.id)).toEqual(["c", "a", "d"]);
  });

  it("ÉTEINT (interrupteur absent) : aucun magasin écrit, le retour reste `true` — le geste d'aujourd'hui", async () => {
    SCHALTER = {};
    const u = await haus();
    expect(await repo.unterkunftProblemMelden({ unterkunftId: u.id, text: "Anna Muster: Heizung aus", maId: "m-1" }, "Anna Muster")).toBe(true);
    expect(await sGet(KEY, null)).toBeNull();
    expect((await verlaufListe()).some((e) => e.aktion === "problem_gemeldet")).toBe(true);
  });
});
