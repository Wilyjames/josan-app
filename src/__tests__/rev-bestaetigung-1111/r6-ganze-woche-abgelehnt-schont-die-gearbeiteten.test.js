// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D2 — POUR LE PROPRIÉTAIRE (interrupteur AUS).
//
//  « Ganze Woche abgelehnt », dit mercredi par WhatsApp et validé par la
//  Dispo, écrivait « abgelehnt » aussi sur lundi et mardi DÉJÀ TRAVAILLÉS :
//  une Schicht refusée ne produit pas d'heures (porte de confirmation) — les
//  heures de paie de deux jours travaillés disparaissaient.
//  Interrupteur `read_from["bestaetigung:woche_ablehnung_kommend"] = "an"` :
//  la semaine refusée ne touche que les Schichten pas encore terminées au
//  moment où le Mitarbeiter a parlé. AUS (Standard, Prod) : comme hier.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { rueckRepository, RUECK_KEY, CONF2_KEY, WOCHE_ABLEHNUNG_KOMMEND } from "../../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const LEER = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche() {   // lundi, mardi, jeudi — 07:00-15:00
  const b = emptyBlock();
  const row = { perDay: Array(7).fill(null).map(LEER) };
  for (const d of [0, 1, 3]) {
    b.titles[d] = "Bf Beispielstadt";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde" };
    row.perDay[d] = { ...LEER(), funktion: "100 SI", gemeldet: "Ada Beispiel" };
  }
  b.pers.push(row);
  return { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9), blocks: [b] };
}

async function wocheAbgelehnt() {
  const w = woche();
  const r = neueRueckmeldung({ tag: w.tag, name: "Ada Beispiel", umfang: "woche", antwort: "abgelehnt",
    grund: "kann ab Mittwoch nicht", quelle: "whatsapp", erfasstVon: "Dispo",
    empfangenAm: new Date(2026, 10, 11, 9, 0).toISOString() });       // mercredi 09:00 : lundi et mardi sont travaillés
  MEM[RUECK_KEY] = [r];
  const v = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Dispo" });
  return { v, schichten: MEM[CONF2_KEY][wKey(w.tag, "Ada Beispiel")].schichten };
}

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });
afterEach(() => _readFromFuerBank(null));

describe("D2 · « Ganze Woche abgelehnt » et les Schichten déjà travaillées", () => {
  it("interrupteur AN : seules les Schichten à venir sont refusées ; lundi et mardi gardent leurs heures", async () => {
    _readFromFuerBank({ [WOCHE_ABLEHNUNG_KOMMEND]: "an" });
    const { v, schichten } = await wocheAbgelehnt();
    expect(Object.keys(schichten)).toEqual(["b0:t3:p0"]);
    expect(schichten["b0:t3:p0"].st).toBe("abgelehnt");
    expect(v.vorbeiAusgelassen).toEqual(["b0:t0:p0", "b0:t1:p0"]);
    expect(MEM[RUECK_KEY][0].vorbei_ausgelassen).toEqual(["b0:t0:p0", "b0:t1:p0"]);
  });

  it("GARDE · interrupteur AUS (Standard) : comme hier, les trois Schichten sont refusées", async () => {
    _readFromFuerBank({});
    const { v, schichten } = await wocheAbgelehnt();
    expect(Object.keys(schichten).sort()).toEqual(["b0:t0:p0", "b0:t1:p0", "b0:t3:p0"]);
    expect(v.vorbeiAusgelassen).toEqual([]);
    expect(MEM[RUECK_KEY][0].vorbei_ausgelassen).toBeUndefined();
  });
});
