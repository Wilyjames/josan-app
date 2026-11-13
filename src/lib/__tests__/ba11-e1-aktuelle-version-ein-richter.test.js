// ============================================================
//  12.11.2026 · TRAIN 34 — M1.ba-11 DÉFAUT 1 · É1 (part src/lib, A.chef-lib).
//  Deux juges de « bestätigt » : une entrée bestätigt dont `aktuelleVersion` ≠ `v`
//  était COMPTÉE par la porte du planning (woche.js torBestaetigt) et « geaendert »
//  pour la paie (bestaetigung/logic.js#statusFuer l.214). La porte suit désormais
//  la même règle, DERRIÈRE l'interrupteur AUS `lohn:bestaetigt_ein_richter`
//  (app_config read_from, lu au calcul). Aucun producteur d'aktuelleVersion
//  aujourd'hui : en AUS comme en AN, la prod ne bouge pas.
//   ① AUS (défaut) : comptée, comme aujourd'hui ;
//   ② AN : pas comptée ;
//   ③ aktuelleVersion = v, ou absente : comptée dans les deux positions ;
//   ④ l'interrupteur est lu dans la carte, jamais une variable de build ;
//   ⑤ sans source branchée, ou carte illisible : AUS.
//  DONNÉES INVENTÉES (personas de démo).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor, bestaetigtEinRichterSetzen, bestaetigtEinRichterQuelleSetzen, BESTAETIGT_EIN_RICHTER_SCHALTER } from "../woche.js";
const KARTE = { werte: {} };   // la carte app_config read_from, telle que schalterAn la lit
import { namensSchluessel } from "../format.js";

const MONTAG = new Date(2026, 9, 6);
const NAME = "VT2609 Mitarbeiter (Demo)";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Bf Demo";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Demo", anr: "A-1", status: "" };
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[0] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers = [{ perDay }];
  return { tag: "06.10-12.10.26", monday: MONTAG.toISOString(), blocks: [b] };
}
function zaehlt(eintrag) {
  const w = woche();
  setBestaetigungsTor({ conf: {}, conf2: { [`${w.tag}_${namensSchluessel(NAME)}`]: { schichten: { "b0:t0": eintrag } } }, ab: "2026-08-04" });
  try { const l = weekEinsaetze(w); expect(l.length).toBe(1); return l[0].wirk.zaehlt; }
  finally { setBestaetigungsTor(null); }
}
const ABWEICHEND = { st: "bestaetigt", ts: "2026-10-05T08:00:00Z", v: "fp-a", snap: null, aktuelleVersion: "fp-b" };
afterEach(() => { bestaetigtEinRichterSetzen(null); bestaetigtEinRichterQuelleSetzen((k) => KARTE.werte[k] === "an"); KARTE.werte = {}; vi.unstubAllEnvs(); });
bestaetigtEinRichterQuelleSetzen((k) => KARTE.werte[k] === "an");

describe("M1.ba-11 · É1 : bestätigt d'une version dépassée", () => {
  it("le nom de l'interrupteur", () => { expect(BESTAETIGT_EIN_RICHTER_SCHALTER).toBe("lohn:bestaetigt_ein_richter"); });
  it("① AUS (défaut, carte vide) : comptée, comme aujourd'hui", () => { expect(zaehlt(ABWEICHEND)).toBe(true); });
  it("② AN (carte « an ») : pas comptée — même verdict que statusFuer (geaendert)", () => {
    KARTE.werte = { [BESTAETIGT_EIN_RICHTER_SCHALTER]: "an" };
    expect(zaehlt(ABWEICHEND)).toBe(false);
  });
  it("③ aktuelleVersion = v, ou absente : comptée dans les deux positions", () => {
    for (const an of [false, true]) {
      bestaetigtEinRichterSetzen(an);
      expect(zaehlt({ ...ABWEICHEND, aktuelleVersion: "fp-a" }), `an=${an}`).toBe(true);
      expect(zaehlt({ ...ABWEICHEND, aktuelleVersion: undefined }), `an=${an}`).toBe(true);
    }
  });
  it("⑤ sans source branchée (module lohn pas chargé), ou source qui lève : AUS", () => {
    KARTE.werte = { [BESTAETIGT_EIN_RICHTER_SCHALTER]: "an" };
    bestaetigtEinRichterQuelleSetzen(null);
    expect(zaehlt(ABWEICHEND)).toBe(true);
    bestaetigtEinRichterQuelleSetzen(() => { throw new Error("carte illisible"); });
    expect(zaehlt(ABWEICHEND)).toBe(true);
  });
  it("④ une valeur autre que « an », ou une variable de build : AUS", () => {
    KARTE.werte = { [BESTAETIGT_EIN_RICHTER_SCHALTER]: "ein" };
    vi.stubEnv("VITE_LOHN_BESTAETIGT_EIN_RICHTER", "an");
    expect(zaehlt(ABWEICHEND)).toBe(true);
  });
});
