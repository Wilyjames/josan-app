// ============================================================
//  30.10.2026 · K4-GLOCKE-AUSNAHME (#43 6511094666, K4-AUDIT-29) — DIE
//  GLOCKEN-WÄCHTER SENDEN BEIM START, WAS HEUTE FÄLLIG GEWORDEN IST.
//
//  `glocken_waechter` deckte nur den Rückzug (glocke_zurueckziehen). Beim
//  Start rufen aber zehn Stellen der Dispo-Hülle `glocke_senden`, sobald eine
//  Glocke an DIESEM Tag fällig wird und der Server sie noch nicht hat
//  (serverHatSchon) : App.jsx ablaufAmBootMelden (Dokument-Ablauf) und die neun
//  `sendeAlle` der Wächter (Material, Fuhrpark, Kraftstoff, Abwesenheit,
//  Unterkunft ×4, Koordination). Die Bank sieht nur `rpc/glocke_senden` — die
//  Herkunft liest sie an den Glocken-Ids des Lots (`glockenWaechterQuelle`).
//   (a) ein Start mit fälliger Glocke : gedeckt (`glocken_waechter_senden`) ;
//   (b) mehr als 2 je Wächter und Seitenladung, eine fremde Familie, ein
//       gemischtes Lot, außerhalb des Starts, ein anderer Schlüssel : Versuch ;
//   (c) glocke_zurueckziehen : unverändert (`glocken_waechter`, 5, auch nach Start).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as L from "../../lib/leseAufrufe.js";

const S = "rpc/glocke_senden";
const lot = (...ids) => JSON.stringify({ p_liste: ids.map((id) => ({ id, an: "dispo:x", typ: "t" })) });
const boot = (z, body) => L.benannteAusnahme(S, { boot: true, zaehler: z, detail: L.glockenWaechterQuelle(body) });

const JE_WAECHTER = {
  ablauf: lot("dok-ablauf:d1:2026-11-30:30", "dok-ablauf-ma:d1:2026-11-30:30"),
  material: lot("material-rg-faellig:a1:B1:m1", "material-bestand:a2"),
  fuhrpark: lot("fz-tuev:f1:2026-12-30:60:dispo:fuhrpark", "fz-tuev:f1:2026-12-30:60:dispo:chefin"),
  kraftstoff: lot("ks-beleg-mahnung:b1:7", "ks-beleg-mahnung:b1:7:kf"),
  abwesenheit: lot("au-fehlt:a1:3"),
  "unterkunft-pruefung": lot("uk-pruefung:m1|B1"),
  "unterkunft-leerstand": lot("uk-leerstand:u1"),
  "unterkunft-bedarf": lot("uk-bedarf:B1:2026-11-02"),
  "unterkunft-freigabe": lot("uk-freigabe:e1"),
  koordination: lot("aufgabe-eskal:t1"),
};

describe("(a) ein Wächter-Start mit fälliger Glocke ist gedeckt", () => {
  it("jede der zehn Start-Stellen, je einmal in derselben Seitenladung", () => {
    const z = new Map();
    for (const [quelle, body] of Object.entries(JE_WAECHTER)) {
      expect(L.glockenWaechterQuelle(body)).toBe(quelle);
      expect(boot(z, body)).toBe("glocken_waechter_senden");
    }
  });
  it("auch als Objekt (p_liste) und beim Neustart mit frischem Zähler", () => {
    expect(L.glockenWaechterQuelle(JSON.parse(JE_WAECHTER.fuhrpark))).toBe("fuhrpark");
    expect(boot(new Map(), JE_WAECHTER.fuhrpark)).toBe("glocken_waechter_senden");
  });
  it("die Boot-Bank reicht die Herkunft als `detail` weiter", () => {
    const bank = readFileSync(new URL("../../../scripts/r33/boot-bank/bank.mjs", import.meta.url), "utf8");
    expect(bank).toMatch(/glockenWaechterQuelle\(/);
  });
});

describe("(b) darüber hinaus bleibt es ein Schreibversuch", () => {
  it("höchstens 2 je Wächter und Seitenladung (ein Fehlversuch, ein sofortiger Rejeu)", () => {
    const z = new Map();
    expect(boot(z, JE_WAECHTER.material)).toBe("glocken_waechter_senden");
    expect(boot(z, JE_WAECHTER.material)).toBe("glocken_waechter_senden");
    expect(boot(z, JE_WAECHTER.material)).toBe(null);
    expect(boot(z, JE_WAECHTER.fuhrpark)).toBe("glocken_waechter_senden");   // ein anderer Wächter zählt für sich
  });
  it("fremde Familie, gemischtes Lot, leeres Lot, Glocke ohne Id : nicht gedeckt", () => {
    const z = new Map();
    expect(boot(z, lot("chat:k1:m1"))).toBe(null);
    expect(boot(z, lot("fz-tuev:f1:2026-12-30:60:dispo:fuhrpark", "chat:k1:m1"))).toBe(null);
    expect(boot(z, lot("fz-tuev:f1:x:60:dispo:fuhrpark", "material-bestand:a2"))).toBe(null);   // zwei Wächter in einem Lot gibt es nicht
    expect(boot(z, lot())).toBe(null);
    expect(boot(z, JSON.stringify({ p_liste: [{ an: "dispo:x", typ: "fz_tuev" }] }))).toBe(null);
    expect(boot(z, "kein json")).toBe(null);
    expect(boot(z, lot("xfz-tuev:f1"))).toBe(null);
  });
  it("außerhalb des Starts, ohne Herkunft, anderer Schlüssel, andere RPC, Folge-Schreibung : nicht gedeckt", () => {
    const d = L.glockenWaechterQuelle(JE_WAECHTER.fuhrpark);
    expect(L.benannteAusnahme(S, { boot: false, zaehler: new Map(), detail: d })).toBe(null);
    expect(L.benannteAusnahme(S, { boot: true, zaehler: new Map() })).toBe(null);
    expect(L.benannteAusnahme(S + "[state:notifv2]", { boot: true, zaehler: new Map(), detail: d })).toBe(null);
    expect(L.benannteAusnahme("rpc/glocke_meldungen", { boot: true, zaehler: new Map(), detail: d })).toBe(null);
    const z = new Map();
    expect(L.benannteAusnahme(S, { boot: true, zaehler: z, detail: d })).toBe("glocken_waechter_senden");
    expect(L.benannteAusnahme("state:notifv2", { boot: true, zaehler: z })).toBe(null);
    expect(L.benannteAusnahme("state:eventlog", { boot: true, zaehler: z })).toBe(null);
  });
  it("der Vorlauf bleibt erststart", () => {
    expect(L.benannteAusnahme(S, { boot: true, vorlauf: true, zaehler: new Map(), detail: "fuhrpark" })).toBe("erststart");
  });
});

describe("(c) glocke_zurueckziehen bleibt, wie es war", () => {
  it("glocken_waechter, Obergrenze 5, mit und ohne Start, neben gezählten Sendungen", () => {
    for (const b of [false, true]) {
      const z = new Map();
      expect(boot(z, JE_WAECHTER.material)).toBe("glocken_waechter_senden");
      for (let i = 0; i < 5; i++) expect(L.benannteAusnahme("rpc/glocke_zurueckziehen", { boot: b, zaehler: z })).toBe("glocken_waechter");
      expect(L.benannteAusnahme("rpc/glocke_zurueckziehen", { boot: b, zaehler: z })).toBe(null);
    }
    const alt = L.BENANNTE_AUSNAHMEN.find((a) => a.name === "glocken_waechter");
    expect(alt).toMatchObject({ jeSchluessel: 5, nurBoot: false });
    expect(String(alt.schluessel)).toBe(String(/^rpc\/glocke_zurueckziehen$/));
  });
});
