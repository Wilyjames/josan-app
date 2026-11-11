// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D3 (reste de l'audit, F01).
//
//  Un Kasten inséré devant (`bloeckeVerschieben`) ou une rangée effacée
//  au-dessus (`zeileEntfernt`) renumérotait `state:conf2` seul : le retour
//  validé (`state:warueck`) gardait ses anciennes clés, et « Rückgängig »
//  répondait « übersprungen » — la décision ne se reprenait plus. Le cas
//  d'absence (`state:planungsfaelle`) nommait la Schicht du voisin.
//  Joué de bout en bout sur le magasin (démo), pas lu.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock } from "../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, RUECK_KEY, FAELLE_KEY, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const TAG = "12.10-18.10.26";
const LEER = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(namen) {
  const b = emptyBlock();
  b.titles[2] = "Bf Beispielstadt";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  for (const n of namen) { const row = { perDay: Array(7).fill(null).map(LEER) }; row.perDay[2] = { ...LEER(), funktion: "100 SI", gemeldet: n }; b.pers.push(row); }
  return b;
}
const woche = (bl) => ({ tag: TAG, monday: new Date(2030, 9, 14), blocks: bl });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

async function validiert(week, name) {
  const r = neueRueckmeldung({ tag: TAG, name, umfang: "woche", antwort: "bestaetigt", quelle: "telefon", erfasstVon: "Dispo" });
  MEM[RUECK_KEY] = [...(MEM[RUECK_KEY] || []), r];
  const v = await rueckRepository.validieren({ id: r.id, week, entschiedenVon: "Dispo" });
  expect(v.angewendet.length).toBe(1);
  return r.id;
}

describe("D3 · « Rückgängig » suit la renumérotation", () => {
  it("Kasten inséré devant : la décision se reprend encore", async () => {
    const vor = woche([kasten(["Ada Beispiel"])]);
    const id = await validiert(vor, "Ada Beispiel");
    expect(Object.keys(MEM[CONF2_KEY][wKey(TAG, "Ada Beispiel")].schichten)).toEqual(["b0:t2:p0"]);
    expect(await bestaetigungRepository.bloeckeVerschieben(TAG, 0)).toBe(1);   // un Kasten dupliqué devant
    const nach = woche([kasten([]), kasten(["Ada Beispiel"])]);
    const r = await rueckRepository.zuruecknehmen({ id, week: nach, entschiedenVon: "Dispo", grund: "Irrtum" });
    expect(r.uebersprungen).toEqual([]);
    expect(r.wiederhergestellt).toEqual(["b1:t2:p0"]);
    expect(MEM[CONF2_KEY][wKey(TAG, "Ada Beispiel")].schichten["b1:t2:p0"]).toBeUndefined();
  });

  it("rangée effacée au-dessus : la décision se reprend encore", async () => {
    const vor = woche([kasten(["Ben Muster", "Ada Beispiel"])]);
    const id = await validiert(vor, "Ada Beispiel");
    expect((await bestaetigungRepository.zeileEntfernt(TAG, 0, 0, "Doppelt eingetragen")).verschoben).toBe(1);
    const nach = woche([kasten(["Ada Beispiel"])]);
    const r = await rueckRepository.zuruecknehmen({ id, week: nach, entschiedenVon: "Dispo", grund: "Irrtum" });
    expect(r.uebersprungen).toEqual([]);
    expect(r.wiederhergestellt).toEqual(["b0:t2:p0"]);
  });

  it("rangée du retour effacée : rien n'est perdu, et « Rückgängig » ne touche pas la Schicht qui a pris la place", async () => {
    const vor = woche([kasten(["Ada Beispiel", "Ben Muster"])]);
    const id = await validiert(vor, "Ada Beispiel");
    await bestaetigungRepository.zeileEntfernt(TAG, 0, 0, "Mitarbeiter abgezogen");
    const r0 = MEM[RUECK_KEY].find((r) => r.id === id);
    expect(r0.angewendet).toEqual([]);
    expect(r0.entfallen).toEqual([{ schichtKey: "b0:t2:p0", vorher: null }]);
  });

  it("le cas d'absence suit sa Schicht ; un cas d'une autre semaine ne bouge pas", async () => {
    MEM[FAELLE_KEY] = [{ id: "f1", tag: TAG, name: "Ada Beispiel", schichtKey: "b0:t2:p1", status: "offen", quelle: "abwesenheit" },
      { id: "f2", tag: "19.10-25.10.26", name: "Ada Beispiel", schichtKey: "b0:t2:p1", status: "offen" }];
    MEM[CONF2_KEY] = { [wKey(TAG, "Ada Beispiel")]: { schichten: { "b0:t2:p1": { st: "pendeln" } } } };
    await bestaetigungRepository.zeileEntfernt(TAG, 0, 0, "Doppelt eingetragen");
    expect(MEM[FAELLE_KEY].map((f) => f.schichtKey)).toEqual(["b0:t2:p0", "b0:t2:p1"]);
    await bestaetigungRepository.bloeckeVerschieben(TAG, 0);
    expect(MEM[FAELLE_KEY].map((f) => f.schichtKey)).toEqual(["b1:t2:p0", "b0:t2:p1"]);
  });
});
