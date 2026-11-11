// ============================================================
//  P032-4 · 11.11.2026 — « ohne LN » : la Wochenbilanz (computeWeek.oLN)
//  dit le même chiffre que l'écran Leistungsnachweise (Wortlaut 516 :
//  « « Ohne LN » ne compte plus une Schicht dont le document est né »).
//  Reprise du banc .rouge de a/parcours-032-1111 pour la part de woche.js ;
//  la part de `lnTagGedeckt` (modules/ln/dossier.js) reste chez son
//  propriétaire. Fixtures inventées, tout en mémoire.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, computeWeek } from "../../lib/woche.js";
import { sidFuer } from "../../lib/schichtId.js";
import { lnManagementListe, mgmtBilanz } from "../../modules/ln/management.js";

const TAG = "09.11-15.11.26";
const MONTAG = new Date(2026, 10, 9).toISOString();
const SID = "p032-sid-0";
function woche({ sid = SID, tage = [0], status = "", ln = "" } = {}) {
  const b = emptyBlock();
  b.titles[0] = "P032-Baustelle";
  for (const d of tage) b.days[d] = { ...b.days[d], ...(d === tage[0] && sid ? { sid } : {}), uhrzeit: "07:00-15:00", kunde: "Fwd", anr: "A-P032", status, ln };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: tage.includes(d) ? "150 SA" : "", gemeldet: tage.includes(d) ? "P-Ria Probe" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const dok = (extra = {}) => ({ id: "dok-p032", version: 1, erstelltAm: "2026-11-10T08:00:00.000Z", vorlage: "LNW-FWD",
  baustelle: "P032-Baustelle", anr: "A-P032", sids: [SID], zustand: "Entwurf", unterschriften: [], ...extra });
const lnSeite = (w, d) => mgmtBilanz(lnManagementListe(w, {}, null, d)).ohneLn;
const oLN = (w, opts) => computeWeek(w, (x) => x, opts).oLN;

describe("P032-4 — « ohne LN » : un seul chiffre pour la même semaine", () => {
  it("témoin : sans document, l'écran LN et la Wochenbilanz disent 1 (opts absent, {}, null, [])", () => {
    expect(lnSeite(woche(), null)).toBe(1);
    expect(oLN(woche())).toBe(1);
    expect(oLN(woche(), {})).toBe(1);
    expect(oLN(woche(), { dokumente: null })).toBe(1);
    expect(oLN(woche(), { dokumente: [] })).toBe(1);
  });
  it("LN dérivé « Zur Unterschrift » : la Wochenbilanz dit 0, comme l'écran LN", () => {
    expect(lnSeite(woche(), [dok()])).toBe(0);
    expect(oLN(woche(), { dokumente: [dok()] })).toBe(lnSeite(woche(), [dok()]));
  });
  it("LN dérivé signé : 0 aussi", () => {
    expect(oLN(woche(), { dokumente: [dok({ zustand: "unterschrieben", unterschriften: [{ rolle: "ag" }] })] })).toBe(0);
  });
  it("seule la Schicht du document est couverte : deux jours, un document → 1", () => {
    const w = woche({ tage: [0, 2] });
    expect(oLN(w, { dokumente: [dok()] })).toBe(1);
    expect(oLN(w, { dokumente: [dok()] })).toBe(lnSeite(w, [dok()]));
  });
  it("document archivé ou d'une autre vorlage : ne couvre pas", () => {
    expect(oLN(woche(), { dokumente: [dok({ zustand: "archiviert" })] })).toBe(1);
    expect(oLN(woche(), { dokumente: [dok({ vorlage: "RAPPORT-X" })] })).toBe(1);
  });
  it("Schicht sans sid enregistré : la sid de position (sidFuer) retrouve le document", () => {
    const w = woche({ sid: "" }); w.blocks[0].days[0].sid = "";
    const s = sidFuer("", TAG, 0, 0);
    expect(oLN(w, { dokumente: [dok({ sids: [s] })] })).toBe(0);
  });
  it("les autres chiffres de la semaine ne bougent pas avec les documents", () => {
    const a = computeWeek(woche({ tage: [0, 2] }), (x) => x, {});
    const b = computeWeek(woche({ tage: [0, 2] }), (x) => x, { dokumente: [dok()] });
    expect({ ...b, oLN: a.oLN }).toEqual(a);
  });
  it("Storniert reste hors compte, croix du plan reste comptée couverte", () => {
    expect(oLN(woche({ status: "Storniert" }), { dokumente: [] })).toBe(0);
    expect(oLN(woche({ ln: "x" }), {})).toBe(0);
  });
});
