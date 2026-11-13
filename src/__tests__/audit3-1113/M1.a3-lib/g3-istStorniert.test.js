// g3 · audit 3e tour — istStorniert : la lecture pliée n'est pas suivie par les
// lecteurs du LN-Manager. Une Schicht « storniert » (graphie d'un classeur importé,
// excel.js:181 ne plie pas le statut) ne réclame pas de LN — la paie l'annule déjà.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { istStorniert } from "../../../lib/istStorniert.js";
import { lnFehltGesamt } from "../../../modules/ln/logic.js";
import { lnManagementListe } from "../../../modules/ln/management.js";

function woche(status) {
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) {
    b.titles[d] = "BAU-FIKTIV-01";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde X", anr: "A-0001", status: d === 0 ? status : "" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "300 SAS", gemeldet: "MA-FIKTIV-1", abgerechnet: "", auto: "" })) }];
  return { tag: "02.11-08.11.26", monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), blocks: [b] };
}

describe("g3 · istStorniert — une Schicht annulée (graphie minuscule) ne réclame pas de LN", () => {
  it("prémisse : la paie et istStorniert lisent « storniert » comme annulée", () => {
    expect(istStorniert("storniert")).toBe(true);
    expect(statusWirkung("storniert").zaehlt).toBe(false);
  });
  it("bannière « ohne LN » du LN-Manager : 6 jours, le lundi annulé exclu", () => {
    const heute = new Date("2026-11-12T12:00:00");
    expect(lnFehltGesamt({ weeks: [woche("Storniert")], heute }).length, "graphie canonique").toBe(6);
    expect(lnFehltGesamt({ weeks: [woche("storniert")], heute }).length, "graphie minuscule").toBe(6);
  });
  it("liste du LN-Manager (lnManagementListe) : le lundi annulé n'est ni nachweispflichtig ni « LN fehlt »", () => {
    const tag0 = (st) => lnManagementListe(woche(st), {}).find((e) => e.d === 0);
    expect(tag0("Storniert").nachweisPflichtig, "graphie canonique").toBe(false);
    expect(tag0("storniert").nachweisPflichtig, "graphie minuscule").toBe(false);
    expect(tag0("storniert").needsLn, "graphie minuscule : pas de LN réclamé").toBe(false);
  });

});
