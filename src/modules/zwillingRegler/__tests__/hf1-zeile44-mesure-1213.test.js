// ============================================================
//  Z1 · HF1 · 13.12.2026 — LIGNE 44, complément du rapport MESURE (f62c7fda66) sous fix:stundenkette_wahrheit_1213 :
//   ① le pied du maillon dit « n h noch nicht erfasst » (même formule que la Kette der Stunde)
//   ② le héros premium ne dit plus « Die Kette hält » tant que des heures sont encore offen
//   ③ plus de forfait de 8 h par cas dans stundenVon (Regelkreis) ; clé AUS : d'hier
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { gliedAnzeige } from "../leitstand/kette.js";
import { heldSatz } from "../leitstandPremium/modell.js";
import { stundenVon } from "../etape4/profilRegelkreis.js";

const KEY = "fix:stundenkette_wahrheit_1213";
const an = (ja) => { const k = ja ? { [KEY]: "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });
const fmt = (x) => `${x} h`;

describe("ligne 44 — complément MESURE", () => {
  it("① « n h noch nicht erfasst » au pied du maillon", () => {
    const a = gliedAnzeige({ nr: 5, gemessen: true, wirksam: 40, ist: 30, offen: 10, verlust: 0 }, fmt);
    expect(a.fuss).toBe("kein Verlust · 10 h noch nicht erfasst");
    expect(a.wert).toBe(30);
  });
  it("② héros : « offen » tant que des heures ne sont pas erfasst ; clé AUS : « ok » d'hier", () => {
    const r = { kette: { luecke: 0, engpass: null, glieder: [{ nr: 1, gemessen: true, wirksam: 100 }, { nr: 5, gemessen: true, wirksam: 100, offen: 23 }] } };
    an(true);
    expect(heldSatz(r)).toMatchObject({ art: "offen", offen: 23 });
    an(false);
    expect(heldSatz(r).art).toBe("ok");
    expect(heldSatz(r).offen).toBeUndefined();
  });
  it("③ stundenVon : plus de 8 h par cas sous la clé ; heures portées gardées ; clé AUS : l'estimation d'hier", () => {
    an(true);
    expect(stundenVon({ regel: "schicht_problem", anzahl: 2 })).toBeNull();
    expect(stundenVon({ regel: "schicht_problem", stunden: 6 })).toEqual({ h: 6, geschaetzt: false });
    an(false);
    expect(stundenVon({ regel: "schicht_problem", anzahl: 2 })).toEqual({ h: 16, geschaetzt: true });
  });
});
