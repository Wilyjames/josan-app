// C2-KONZEPT-RESTE P6d (22.12.2026, concept 4.1) — une Aufgabe réattribuée : l'ancien porteur perd son rappel d'échéance. Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { _resetDemo, notificationsRepository as N } from "../../notifications/repository.js";
import { erinnerungsId } from "../../todo/aufgabe.js";
import { koordinationRepository as K } from "../repository.js";

const KEY = "concept:v2_erinnerung_antwort_1222";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ drole: "chefin", name: "Chefin (erfunden)" }); });
afterEach(() => { setVerlaufAkteur(null); _readFromFuerBank(null); });

async function lauf(an, aenderung) {
  _readFromFuerBank(an ? { [KEY]: "an" } : {});
  const t = await K.todoSpeichern({ besitzerRolle: "lohn", titel: "Prüfen (erfunden)", prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: "chefin" });
  const weg = [];
  const echt = N.zurueckziehen;
  N.zurueckziehen = async (id) => { weg.push(id); return { entfernt: 0 }; };
  try { await K.todoSpeichern({ ...t, ...aenderung }); } finally { N.zurueckziehen = echt; }
  return weg.includes(erinnerungsId(t.id));
}

describe("Aufgabe neu zugewiesen", () => {
  it("AN : le rappel de l'ancien porteur est retiré", async () => { expect(await lauf(true, { besitzerRolle: "fuhrpark" })).toBe(true); });
  it("AN, même porteur : le rappel reste", async () => { expect(await lauf(true, { titel: "Neu (erfunden)" })).toBe(false); });
  it("AUS : comme hier", async () => { expect(await lauf(false, { besitzerRolle: "fuhrpark" })).toBe(false); });
});
