// ============================================================
//  NUIT 30.11 · L3 vague 2 · (2) La croix LN du plan sans document compte
//  « zu prüfen » dans la liste du LN-Management (ln:planx_zu_pruefen_1130).
//  Rouge sur la base : le jour coché sans rec se lisait « akzeptiert ».
//  Monde démo. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { demoData } from "../../lib/demoData.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lnManagementListe, lnBaustellenboxen, mgmtBilanz } from "../../modules/ln/management.js";
import { mapStatus } from "../../modules/ln/logic.js";

const SCHALTER = "ln:planx_zu_pruefen_1130";
afterEach(() => _readFromFuerBank(null));

/** Une semaine démo, avec la croix LN posée sur TOUS les jours d'un Kasten, sans aucun rec. */
function welt() {
  const data = JSON.parse(JSON.stringify(demoData()));
  for (const week of data.weeks) {
    const liste = lnManagementListe(week, {}, data.stammdaten).filter((e) => e.nachweisPflichtig);
    if (!liste.length) continue;
    const bi = liste[0].bi;
    for (const D of week.blocks[bi].days) if (D) D.ln = "X";
    return { data, week, bi, key: liste[0].key };
  }
  throw new Error("aucun Kasten démo");
}
const tag = (w) => lnManagementListe(w.week, {}, w.data.stammdaten).find((e) => e.key === w.key);
const box = (w) => lnBaustellenboxen(w.week, {}, w.data.stammdaten).find((b) => b.bi === w.bi);

describe("(2) AUS : la liste d'hier", () => {
  it("le jour coché sans document est « akzeptiert », la box aussi", () => {
    _readFromFuerBank({});
    const w = welt();
    expect(tag(w).lnStatus).toBe("akzeptiert");
    expect(box(w).lnStatus).toBe("akzeptiert");
  });
});

describe("(2) AN : la croix sans document attend le contrôle du lnb", () => {
  it("le jour coché sans rec est « eingereicht » (zu prüfen), pas « ohne LN », et compté à prüfen", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const w = welt();
    const e = tag(w);
    expect(e.lnStatus).toBe("eingereicht");
    expect(e.needsLn).toBe(false);
    expect(mgmtBilanz([e]).zuPruefen).toBe(1);
  });
  it("la box toute cochée sans aucun rec accepté est « eingereicht »", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    expect(box(welt()).lnStatus).toBe("eingereicht");
  });
  it("un rec accepté garde « akzeptiert » ; mapStatus (les autres lecteurs) ne change pas", () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const w = welt();
    const ls = { [w.key]: { st: "geprueft", quelle: "sakra", fileId: "f", ts: "2026-11-20T08:00:00.000Z", pruefTs: "2026-11-20T09:00:00.000Z" } };
    expect(lnManagementListe(w.week, ls, w.data.stammdaten).find((e) => e.key === w.key).lnStatus).toBe("akzeptiert");
    expect(mapStatus(null, true)).toBe("akzeptiert");
  });
});
