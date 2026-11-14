// ============================================================
//  07.11.2026 · m-L1, OPTION (i) — les deux listes LN restent DIFFÉRENTES.
//  Sakra (`lnGrund`) : pas de LN demandé pour Ausfall / futur / non confirmé.
//  LN-Manager + facturation (management.js) : l'Ausfall reste dû (Wortlaut 55,
//  42) ; seul Storniert sort. Ce banc rougit si l'un est aligné sur l'autre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { lnGrund, lnRelevant } from "../logic.js";
import { lnManagementListe, lnBaustellenboxen } from "../management.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
const TAG = "13.07-19.07.26";
const MONTAG = new Date(2026, 6, 13);
const sd = { mitarbeiter: [{ id: "ben", name: "Ben", tel: "", email: "", sprache: "de" }] };

/** Une Baustelle, quatre jours : Ausfall unbezahlt, Ausfall bezahlt, Storniert, normal. */
function woche() {
  const b = emptyBlock();
  const st = ["Ausfallschicht unbezahlt", "Ausfallschicht bezahlt", "Storniert", ""];
  b.pers = [mkPers()];
  st.forEach((status, d) => {
    b.titles[d] = "Bau-" + d;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", status };
    b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  });
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}

describe("m-L1 (i) · Sakra : lnGrund n'exige rien pour ce qui n'a pas été travaillé", () => {
  const ok = { status: "", wirk: { zaehlt: true }, uhrzeit: "07:00-15:00" };
  it("① Ausfall bezahlt ET unbezahlt → « ausfall », aucun LN demandé au Mitarbeiter", () => {
    for (const status of ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      expect(lnGrund({ ...ok, status })).toBe("ausfall");
      expect(lnRelevant({ ...ok, status })).toBe(false);
    }
  });
  it("② futur, pas fini, non confirmé → exclus côté Sakra", () => {
    const jetzt = new Date(2026, 6, 15, 12, 0);
    expect(lnGrund(ok, { datum: new Date(2026, 6, 16), jetzt })).toBe("zukunft");
    expect(lnGrund(ok, { datum: new Date(2026, 6, 15), jetzt })).toBe("vor_schichtende");
    expect(lnGrund({ ...ok, unbestaetigt: true }, { datum: new Date(2026, 6, 14), jetzt })).toBe("nicht_bestaetigt");
    expect(lnGrund(ok, { datum: new Date(2026, 6, 14), jetzt })).toBe(null);
  });
});

describe("m-L1 (i) · LN-Manager et facturation : l'Ausfall reste dû, seul Storniert sort (Wortlaut 55, 42)", () => {
  const liste = lnManagementListe(woche(), {}, sd);
  const tag = (d) => liste.find((e) => e.d === d);
  it("③ lnManagementListe : Ausfall bezahlt et unbezahlt nachweisPflichtig, Storniert non", () => {
    expect(tag(0).nachweisPflichtig).toBe(true);
    expect(tag(1).nachweisPflichtig).toBe(true);
    expect(tag(2).nachweisPflichtig).toBe(false);
    expect(tag(3).nachweisPflichtig).toBe(true);
  });
  it("④ lnBaustellenboxen : le Leistungszeitraum garde les jours d'Ausfall (facturés)", () => {
    const [box] = lnBaustellenboxen(woche(), {}, sd);
    expect(box.vonD).toBe(0);
    expect(box.bisD).toBe(3);
  });
});

describe("m-L1 (i) · la différence est écrite dans le code", () => {
  it("⑤ logic.js et management.js nomment la décision et renvoient l'un à l'autre", () => {
    const L = lies("../logic.js"), M = lies("../management.js");
    expect(L).toMatch(/m-L1, OPTION \(i\) — DEUX LISTES, VOLONTAIREMENT DIFFÉRENTES/);
    expect(L).toMatch(/NE PAS ALIGNER/);
    expect(M.match(/m-L1 \(i\), 07\.11\.2026/g)).toHaveLength(2);
    expect(M).toContain('const nachweisPflichtig = !istStorniert(D.status);');   // attendu RÉÉCRIT DÉCLARÉ (pas retiré) : décision M4 …b7a2 point 4 + chef-39 …rblh (a3-lib A3-lib-09 × D11)
  });
});
