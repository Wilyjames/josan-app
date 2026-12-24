// A6 (24.12.2026) — Zeiterfassung : le motif sous 8 heures se juge sur ce que la paie paie ce jour-là. Monde inventé.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey, zeitbefundAus } from "../../zeitbefund/adapter.js";
import { zeilenAus } from "../../zeitbefund/zeiterfassung.js";
import { mindestGrundPflicht } from "../mindestGrund.js";
import { normLohnKonfig } from "../logic.js";
import { andereMinutenBezahlt } from "../tagBezahlt1224.js";

const TAG = "16.11-22.11.26", D = 1;   // mardi 17.11.2026
const block = (zeit, status = "") => { const b = emptyBlock(); b.titles[D] = "Probe"; b.days[D] = { ...b.days[D], uhrzeit: zeit, status };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === D ? "100 SI" : "", gemeldet: d === D ? "Nora Erfunden" : "", maId: d === D ? "m0" : "", abgerechnet: "", auto: "" })) }]; return b; };
const erste = eKey(TAG, 0, D, 0), zweite = eKey(TAG, 1, D, 0), ist = { [erste]: { von: "09:15", bis: "12:00", st: "ok" } };   // 2:45
const bestaetigt = (...ids) => new Map(ids.map((id) => [id, { st: "bestaetigt" }]));
const lauf = (statusMap, status = "") => {
  const weeks = [{ tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [block("08:00-12:00"), block("13:00-19:00", status)] }], magazine = { anwesen: {}, ist, durchfuehrung: {}, antraege: [], conf: {}, zusatz: {} };
  const vorher = zeilenAus({ zeitbefunde: zeitbefundAus({ ...magazine, week: weeks[0] }), sicht: "lohn", heute: "2026-12-01" });
  const nachher = andereMinutenBezahlt(vorher, { weeks, magazine, konfig: normLohnKonfig({}), statusMap });
  const z = (l) => l.find((r) => r.ort.bi === 0), fragt = (r) => mindestGrundPflicht({ tag: r.tag, minuten: 165, funktion: "100 SI", name: "Nora Erfunden", andereMinuten: r.andereMinutenTag });
  return { vorher: fragt(z(vorher)), nachher: fragt(z(nachher)), andere: z(nachher).andereMinutenTag, gleich: vorher === nachher };
};

describe("2:45 décomptées à côté d'une Schicht de 6 heures", () => {
  it("l'autre Schicht est payée : le jour passe 8 heures, pas de motif, les lignes restent les mêmes objets", () => {
    const r = lauf(bestaetigt(erste, zweite)); expect(r).toMatchObject({ vorher: false, nachher: false, gleich: true }); expect(r.andere).toBeGreaterThan(315);
  });
  it("l'autre Schicht n'est pas confirmée : la paie ne la paie pas, le motif est demandé", () => {
    expect(lauf(bestaetigt(erste))).toMatchObject({ vorher: false, nachher: true, andere: 0 });
  });
  it("l'autre Schicht est storniert : pareil, même confirmée", () => {
    expect(lauf(bestaetigt(erste, zweite), "Storniert")).toMatchObject({ nachher: true, andere: 0 });
  });
  it("« nur bestätigt » éteint : la Schicht pas confirmée est payée, donc pas de motif", () => {
    expect(lauf(null)).toMatchObject({ nachher: false });
  });
  it("l'écran ne le fait que pour qui décompte", () => {
    const Z = readFileSync(new URL("../../zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(Z).toContain("useAndereMinutenBezahlt(useMemo(() => zeilenAus("); expect(Z).toContain("{ an: darfAbrechnen, weeks: wochenListe,");
  });
});
