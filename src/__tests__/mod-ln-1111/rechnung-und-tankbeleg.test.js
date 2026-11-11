// ============================================================
//  MOD-LN 1111 · 12 à 19 — FACTURES, RECETTES ET TANKBELEGE DU MODULE LN.
//  Chaque cas affirme l'ATTENDU ; tous étaient rouges avant leur correction.
//   ① un Vorschlag REFUSÉ ressortait « bestätigt » quand le plan refusait l'écriture ;
//   ② une période corrigée (facture par Zeitraum, Tankbeleg par Zeitraum) n'était jamais écrite ;
//   ③ « Zuordnung aufheben » sans entrée d'audit : l'argent quittait le chantier sans trace ;
//   ④ la carte « abgelehnt » nommait une facture qui n'avait jamais été refusée ;
//   ⑤ « N Vorschläge in anderen Wochen » ne comptait pas comme la semaine elle-même ;
//   ⑥ Tankbeleg par Zeitraum / A-Nr. : le refus de la porte (mois clos) n'était pas attrapé ;
//   ⑦ « 1 bleiben / 1 kommen / 1 fallen » ;
//   ⑧ le filtre Baustelle de la Zentrale survivait au changement de semaine et vidait l'écran.
//  DONNÉES INVENTÉES : « B1 », « Jonas Weber », RE-1 … RE-9.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { sSet, sGet } from "../../lib/storage.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "../../modules/ln/rechnungRepository.js";
import { rechnungZuordnenMitPlan } from "../../modules/ln/rechnungInsPlan.js";
import { rechnungAbgleich, vorschlaegeAndereWochen } from "../../modules/ln/rechnung.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { registerVergleich, registerErsatzFrage } from "../../modules/ln/registerErsatz.js";
import { lnZentrale } from "../../modules/ln/arZentrale.js";

const lies = (p) => readFileSync(new URL("../../modules/ln/" + p, import.meta.url), "utf8");
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);
const verlauf = async () => (await lnManagementRepository.verlaufListe("ln")) || [];
function block(titel, tage, anrs = ["A1"]) {
  const b = emptyBlock();
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  tage.forEach((d, i) => { b.titles[d] = titel; b.days[d].uhrzeit = "06:00-18:00"; b.days[d].kunde = "DB"; b.days[d].anr = anrs[i % anrs.length];
    b.pers[0].perDay[d].funktion = "100"; b.pers[0].perDay[d].gemeldet = "M01 Jonas Weber"; });
  return b;
}
const K = "09.11-15.11.26|0";
const zeile = (nr, mehr = {}) => ({ nr, anr: "A1", netto: 100, brutto: 119, eingNetto: 100, status: "bez.", baustelle: "", von: null, bis: null, ...mehr });

describe("MOD-LN 1111 · factures, recettes, Tankbelege", () => {
  beforeEach(async () => { await sSet(RECHNUNG_ZUORDNUNG_KEY, {}); als("lnb"); });
  afterAll(() => als(null));

  it("① le plan refuse : le Vorschlag refusé REVIENT refusé, avec son motif", async () => {
    const box = { key: "16.11-22.11.26|0", bi: 0, title: "B1", tage: [0] };   // semaine absente du magasin : le plan refuse
    await rechnungRepository.ablehnen({ key: box.key, nr: "RE-1", betrag: 100, akteur: "LN", baustelle: "B1", grund: "falscher Kunde" });
    await expect(rechnungZuordnenMitPlan({ e: box, nr: "RE-9", betrag: 55, akteur: "LN", manuell: true })).rejects.toThrow(/Plan/);
    const rec = (await rechnungRepository.list())[box.key];
    expect(rec.abgelehnt, JSON.stringify(rec)).toBe(true);
    expect(rec.bestaetigt).toBe(false);
    expect(rec.nr).toBe("RE-1");
    expect(rec.abgelehnt_grund).toBe("falscher Kunde");
  });

  it("② facture par Zeitraum : la période corrigée s'écrit ; le rejeu identique n'écrit rien", async () => {
    const lot = { keys: [K], nr: "RE-1", betrag: 100, akteur: "LN", baustellen: ["B1"] };
    await rechnungRepository.zeitraumZuordnen({ ...lot, von: "2026-11-09", bis: "2026-11-11" });
    await rechnungRepository.zeitraumZuordnen({ ...lot, von: "2026-11-09", bis: "2026-11-13" });
    expect((await rechnungRepository.list())[K].zr_bis).toBe("2026-11-13");
    const n = (await verlauf()).length;
    await rechnungRepository.zeitraumZuordnen({ ...lot, von: "2026-11-09", bis: "2026-11-13" });
    expect((await verlauf()).length, "double clic : pas de seconde ligne").toBe(n);
  });

  it("③ « Zuordnung aufheben » d'une Nr. posée au plan sans entrée d'audit laisse sa trace et son motif", async () => {
    const n0 = (await verlauf()).length;
    await rechnungRepository.aufheben({ key: K, akteur: "LN", baustelle: "B1", grund: "falsche Baustelle", nr: "RE-7" });
    const neu = (await verlauf()).filter((e) => e.aktion === "rechnung_zuordnung_aufgehoben");
    expect((await verlauf()).length - n0).toBe(1);
    expect(neu[neu.length - 1] || neu[0]).toMatchObject({ grund: "falsche Baustelle" });
    expect(lies("hooks.js"), "le hook passe la Nr. du Kasten").toContain("nr: e.rechnr, tage: e.tage });");
    // Témoin : sans Nr. et sans entrée, il n'y a rien à détacher — aucune ligne (Gate Sweep ⑦).
    const n1 = (await verlauf()).length;
    await rechnungRepository.aufheben({ key: "02.11-08.11.26|3", akteur: "LN", baustelle: "B", grund: "x" });
    expect((await verlauf()).length).toBe(n1);
  });

  it("④ la carte « abgelehnt » nomme la facture refusée", () => {
    const w = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [block("B1", [0, 1])] };
    const z = { [K]: { nr: "RE-1", betrag: 100, bestaetigt: false, abgelehnt: true, abgelehnt_grund: "falsch", abgelehnt_von: "LN" } };
    const reg = { stand: "x", rows: [zeile("RE-1", { status: "storniert", eingNetto: 0 }), zeile("RE-2", { netto: 250, eingNetto: 250 })] };
    const e = rechnungAbgleich(w, reg, z).eintraege[0];
    expect(e.klasse).toBe("abgelehnt");
    expect(e.vorschlag.nr).toBe("RE-1");
  });

  it("⑤ les Vorschläge des autres semaines se comptent comme la semaine elle-même (période saisie à la main)", () => {
    const w1 = { tag: "02.11-08.11.26", monday: "2026-11-02", blocks: [block("B1", [0, 1])] };
    const w2 = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [block("B1", [0, 1])] };
    const reg = { stand: "x", rows: [zeile("RE-1")] };
    const fin = { regZeit: { "RE-1": { von: "2026-11-09", bis: "2026-11-15" } } };
    const data = { weeks: [w1, w2], stammdaten: { mitarbeiter: [] } };
    expect(rechnungAbgleich(w1, reg, {}, data, fin).eintraege[0].klasse).toBe("offen");
    expect(vorschlaegeAndereWochen(data.weeks, w2.tag, reg, {}, fin)).toEqual([]);
    expect(lies("hooks.js")).toContain("rechnreg, zuordnungQ.data || {}, finQ.data),");
  });

  it("② bis + ⑥ Tankbeleg par Zeitraum : la période corrigée s'écrit ; le mois clos jette, et le hook l'attrape", async () => {
    await sSet(FUELREQ_KEY, { belege: [{ id: "b1", direkt: true, von: "2026-09-10", datum: "2026-09-10", createdAt: "2026-09-10T08:00:00.000Z", betrag: 50 }] });
    const ziel = { belegId: "b1", ziele: [{ baustelleKey: "07.09-13.09.26|0", baustelle: "B" }], note: "n", modus: "zeitraum", akteur: "LN" };
    await lnManagementRepository.tankbelegMehrfachZuordnen({ ...ziel, zrVon: "2026-09-07", zrBis: "2026-09-09" });
    const n = (await verlauf()).length;
    await lnManagementRepository.tankbelegMehrfachZuordnen({ ...ziel, zrVon: "2026-09-07", zrBis: "2026-09-09" });
    expect((await verlauf()).length, "rejeu identique : rien").toBe(n);
    await lnManagementRepository.tankbelegMehrfachZuordnen({ ...ziel, zrVon: "2026-09-07", zrBis: "2026-09-08" });
    expect((await sGet("state:tankbelegzuordnung", {})).b1.zr_bis).toBe("2026-09-08");
    als("chefin"); await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Chefin", rolle: "chefin", notiz: "banc" }); als("lnb");
    await expect(lnManagementRepository.tankbelegMehrfachZuordnen({ ...ziel, note: "autre", zrVon: "2026-09-07", zrBis: "2026-09-09" }))
      .rejects.toThrow(/abgeschlossen/);
    // Le hook : les deux gestes Zeitraum / A-Nr. attrapent ce refus et rendent 0 (l'écran garde alors le panneau).
    const hook = lies("hooks.js");
    expect(hook.match(/try \{ await lnManagementRepository\.tankbelegMehrfachZuordnen\(\{/g)).toHaveLength(2);
    expect(hook.match(/\}\); \} catch \(err\) \{ toast && toast\(String\(\(err && err\.message\) \|\| err\), "err"\); return 0; \}/g)).toHaveLength(2);
    expect(lies("components/LnManagementView.jsx")).toContain("if (await mgmt.tankbelegZuordnen(b, pickKey, kastenTitel(pickKey), note.trim()) === null) return;");
  });

  it("⑦ le singulier s'accorde : « 1 bleibt », « 1 kommt neu hinzu », « 1 fällt weg »", () => {
    const f = registerErsatzFrage(registerVergleich([zeile("1"), zeile("2")], [zeile("1"), zeile("3")], { weeks: [] }));
    expect(f.details).toContain("1 bleibt (");
    expect(f.details).toContain("1 kommt neu hinzu");
    expect(f.details).toContain("1 fällt weg: 2");
    const g = registerErsatzFrage(registerVergleich([zeile("1"), zeile("2"), zeile("3"), zeile("4")], [zeile("1"), zeile("2"), zeile("5"), zeile("6")], { weeks: [] }));
    expect(g.details).toContain("2 bleiben (");
    expect(g.details).toContain("2 kommen neu hinzu");
    expect(g.details).toContain("2 fallen weg:");
  });

  it("⑧ Zentrale : un filtre Baustelle qui n'existe plus dans la semaine ne vide pas l'écran", () => {
    const boxen = [{ key: "a", title: "B-Neu", nachweisPflichtig: true, tage: [], needsLn: true }];
    const z = lnZentrale(boxen, {}, { baustelle: "B-Alt" });
    expect(z.baustellen).toEqual(["B-Neu"]);
    expect(z.zahlen["ausgabe-alle"]).toBe(1);
    expect(lnZentrale([...boxen, { ...boxen[0], key: "b", title: "B-Zwei" }], {}, { baustelle: "B-Zwei" }).zahlen["ausgabe-alle"], "témoin : un filtre valide filtre toujours").toBe(1);
  });
});
