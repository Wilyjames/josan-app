// ============================================================
//  LOT 20 (compte 3, 20.12.2026) — concept:v2_lv_ursache_1220, concept §4.2 [T12] : les alarmes LV d'une même cause.
//  Cloches RÉELLES (projekte/lvLose.js lvAlarme + lvVerbrauch1213.js mitVerbrauch, même projet que lv-lose.test.js L4) :
//   ① la clé (seul « an » allume) et sa ligne dans pilot/plan.js ;
//   ② AUS : la file reçoit lvAlarmQuelle d'hier, à l'octet (toEqual), et le hook garde ce chemin ;
//   ③ AN : Abrechnung + Verbrauch du Los A + Gesamtsumme = UN fait, portée « 1 von 2 Losen » ; sans projets « nicht gelesen » ;
//      total seul ; id inconnu gardé ; destinataires dédoublonnés ; undefined / null comme hier ;
//   ④ les préfixes recopiés = ceux de projekte/ ;
//   ⑤ pur (aucun import), aucun montant dans un fait.
//  Le moteur vit dans src/lib (et non dans v2/propagation) : un fichier hors de v2/ (le hook) ne doit pas importer v2/
//  (bancs lot6-konvergenz-1218 et v2/zeit). Données inventées. Aucune paie lue.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lvUrsacheAn, lvUrsachen, lvAlarmZerlegen, LV_URSACHE_SCHALTER, LV_QUELLEN } from "../lvUrsache1220.js";
import { lvAlarmQuelle } from "../c2Quellen.js";
import { lvAlarme, LV_ALARM_PRAEFIX } from "../../modules/projekte/lvLose.js";
import { mitVerbrauch, LV_VERBRAUCH_PRAEFIX } from "../../modules/projekte/lvVerbrauch1213.js";
import { SCHLUESSEL } from "../../modules/v2/pilot/plan.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");

const los = (over = {}) => ({
  id: "los_A", projektNr: "P-100", titel: "Los A", zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [
    { nr: "01.01.0010", kurztext: "[h] Einsatz Aufsicht", preis: 20, mengeLV: 1000, mengeNT: 0 },
    { nr: "03.01.0010", kurztext: "[St] Signal aufbauen", preis: 10, mengeLV: 40, mengeNT: 0 },
  ],
  abrufe: [], rechnungsSchluessel: [], ...over,
});
const projekt = (a, b) => ({ id: "pj", titel: "Muster", lose: [
  los({ id: "los_A", projektNr: "P-100", abrufe: [{ rechnungNr: "RE-1", mengen: { "01.01.0010": a } }] }),
  los({ id: "los_B", projektNr: "P-101", abrufe: [{ rechnungNr: "RE-7", mengen: { "01.01.0010": b } }] })] });
const reg = (a, b) => [{ nr: "RE-1", anr: "P-100", netto: a * 20, von: "2027-01-01" }, { nr: "RE-7", anr: "P-101", netto: b * 20, von: "2027-01-01" }];
const zuo = { a: { nr: "RE-1", bestaetigt: true }, b: { nr: "RE-7", bestaetigt: true } };
const P = [projekt(900, 700)];
const basis = lvAlarme(P, { reg: reg(900, 700), zuordnung: zuo });
const meldungen = mitVerbrauch(basis, P, {}).meldungen;   // comme le hook sous business:lv_verbrauch_alarm_1213 (AN en prod)
const ohneBetrag = (o) => !/€|EUR|\d+,\d{2}\b/.test(JSON.stringify(o));
// le chemin du hook, recopié tel qu'il est écrit dans src/hooks/useC2Quellen.js (② vérifie le texte)
const hookWeg = (karte, m, projekte) => (lvUrsacheAn(karte) ? lvUrsachen(m, projekte) : lvAlarmQuelle(m));

describe("lot 20 · concept:v2_lv_ursache_1220 · alarmes LV d'une même cause (§4.2 [T12])", () => {
  it("① la clé : seul « an » allume ; une ligne dans pilot/plan.js ; la fiche existe", () => {
    expect(LV_URSACHE_SCHALTER).toBe("concept:v2_lv_ursache_1220");
    expect(lvUrsacheAn({ [LV_URSACHE_SCHALTER]: "an" })).toBe(true);
    for (const k of [undefined, null, {}, "an", { [LV_URSACHE_SCHALTER]: "aus" }, { [LV_URSACHE_SCHALTER]: "AN" }, { [LV_URSACHE_SCHALTER]: true }, { [LV_URSACHE_SCHALTER]: "ein" }])
      expect(lvUrsacheAn(k)).toBe(false);
    expect(SCHLUESSEL.filter((z) => z.key === LV_URSACHE_SCHALTER)).toHaveLength(1);
    expect(fs.existsSync(path.join(WURZEL, "docs/schalter/concept-v2-lv-ursache-1220.md"))).toBe(true);
  });

  it("② AUS : la file reçoit exactement lvAlarmQuelle d'hier (toEqual), pour toute carte qui n'est pas « an »", () => {
    expect(meldungen.length).toBeGreaterThan(4);   // le scénario sonne vraiment (Abrechnung, Verbrauch, Gesamtsumme, ×2 destinataires)
    const gestern = lvAlarmQuelle(meldungen);
    for (const k of [{}, { [LV_URSACHE_SCHALTER]: "aus" }, null]) {
      expect(hookWeg(k, meldungen, P)).toEqual(gestern);
      expect(hookWeg(k, undefined, P)).toEqual(lvAlarmQuelle(undefined));
      expect(hookWeg(k, "kaputt", P)).toEqual(lvAlarmQuelle("kaputt"));
    }
    const hook = lies("src/hooks/useC2Quellen.js");
    expect(hook).toContain("w.lvAlarm = lvUrsacheAn(lvKarte()) ? lvUrsachen(lvM, lvD.projekte) : lvAlarmQuelle(lvM);");
    expect(hook.match(/lvAlarmQuelle\(/g)).toHaveLength(1);
    // lvAlarmQuelle n'est pas touchée : son texte est celui de la prod
    expect(lies("src/lib/c2Quellen.js")).not.toMatch(/lvUrsache/);
  });

  it("③ AN : Abrechnung + Verbrauch du Los A et la Gesamtsumme du projet → UN fait, avec sa portée", () => {
    const gestern = lvAlarmQuelle(meldungen);
    expect(gestern.map((x) => x.id)).toEqual(["lv-alarm:pj:los_A:nachtrag", "lv-alarm:pj:gesamt:nachtrag", "lv-verbrauch:pj:los_A"]);
    const an = hookWeg({ [LV_URSACHE_SCHALTER]: "an" }, meldungen, P);
    expect(an).toEqual([{
      id: "lv-ursache:pj:los_A", name: "Muster · Los P-100",
      grund: "Eine Ursache: das LV dieses Loses · 3 Alarme zusammengeführt (Abrechnung, Verbrauch, Gesamtsumme) · 1 von 2 Losen des Projekts im Alarm",
      betroffen: ["Muster · Los P-100", "Muster: Gesamtsumme"],
    }]);
    expect(ohneBetrag(an)).toBe(true);
    // projets non lus : la portée le dit, jamais 0
    expect(lvUrsachen(meldungen)[0].grund).toMatch(/· Lose des Projekts: nicht gelesen$/);
    expect(lvUrsachen(meldungen, [])[0].grund).toMatch(/nicht gelesen$/);
  });

  it("③ deux Lose en alarme : deux causes, chacune porte la Gesamtsumme et « 2 von 2 Losen »", () => {
    const P2 = [projekt(900, 900)];
    const m = mitVerbrauch(lvAlarme(P2, { reg: reg(900, 900), zuordnung: zuo }), P2, {}).meldungen;
    const an = lvUrsachen(m, P2);
    expect(an.map((x) => x.id)).toEqual(["lv-ursache:pj:los_A", "lv-ursache:pj:los_B"]);
    for (const f of an) { expect(f.grund).toMatch(/2 von 2 Losen des Projekts im Alarm$/); expect(f.betroffen).toContain("Muster: Gesamtsumme"); }
    expect(lvAlarmQuelle(m).length).toBeGreaterThan(an.length);   // hier : plus de faits pour les mêmes causes
  });

  it("③ total seul, forme inconnue, destinataires, undefined / null", () => {
    const g = [{ id: "lv-alarm:p9:gesamt:ueber:projektmanager", an: "dispo:projektmanager", titel: "Nord: Gesamtsumme überschritten" },
      { id: "lv-alarm:p9:gesamt:ueber:chefin", an: "dispo:chefin", titel: "Nord: Gesamtsumme überschritten" }];
    expect(lvUrsachen(g, [])).toEqual([{ id: "lv-ursache:p9:gesamt", name: "Nord",
      grund: "Eine Ursache: die Gesamtsumme des Projekts · 1 Alarm (Gesamtsumme) · kein einzelnes Los im Alarm", betroffen: ["Nord: Gesamtsumme"] }]);
    const fremd = [{ id: "lv-alarm:p1:l1:prognose:x:projektmanager", an: "dispo:projektmanager", titel: "A · Los 1: Prognose" },
      { id: "anders:1:chefin", an: "dispo:chefin", titel: "B: etwas" }];
    expect(lvUrsachen(fremd)).toEqual([{ id: "lv-alarm:p1:l1:prognose:x", name: "A · Los 1" }, { id: "anders:1", name: "B" }]);
    expect(lvUrsachen(undefined)).toBeUndefined();
    expect(lvUrsachen(null)).toBeNull();
    expect(lvUrsachen("x")).toBeNull();
    expect(lvUrsachen([])).toEqual([]);
    expect(lvUrsachen([null, {}, { id: "lv-alarm:a:b:c:pm" }])).toEqual([]);   // sans destinataire : ignorée, comme lvAlarmQuelle
    expect(lvAlarmZerlegen({ id: "lv-verbrauch:pj:los_A:chefin", an: "dispo:chefin", titel: "Muster · Los P-100: x" }))
      .toEqual({ schluessel: "lv-verbrauch:pj:los_A", projekt: "pj", los: "los_A", art: "verbrauch", kopf: "Muster · Los P-100", projektTitel: "Muster" });
  });

  it("③ le Tracker (lvAlarmeTracker, étages jetzt / laeuft) a la même forme d'id : même cause", () => {
    const m = ["jetzt", "laeuft"].map((e) => ({ id: `lv-alarm:pq:lz:${e}:projektmanager`, an: "dispo:projektmanager", titel: "Süd · Los 7: Alarm" }));
    const an = lvUrsachen(m, [{ id: "pq", lose: [{ id: "lz" }] }]);
    expect(an).toHaveLength(1);
    expect(an[0].grund).toBe("Eine Ursache: das LV dieses Loses · 2 Alarme zusammengeführt (Abrechnung) · 1 von 1 Los des Projekts im Alarm");
  });

  it("④ les préfixes recopiés sont ceux de projekte/", () => {
    expect(Object.keys(LV_QUELLEN)).toEqual([LV_ALARM_PRAEFIX, LV_VERBRAUCH_PRAEFIX]);
  });

  it("⑤ module pur : aucun import, aucune horloge, aucun réseau", () => {
    const src = lies("src/lib/lvUrsache1220.js");
    expect(src).not.toMatch(/^\s*import\s/m);
    expect(src).not.toMatch(/Date\.now|new Date|fetch\(|localStorage|supabase/);
  });
});
