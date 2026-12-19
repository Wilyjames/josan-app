// ============================================================
//  fix:v2_wochen_montag_1218 (fenêtre DOSSIER, 18.12.2026) — echt.js wochenAbdeckung : le lundi d'une semaine chargée lu en
//  heure de Berlin (anschluss/echt.js montagVon). Bug réel en PROD trouvé par le compte 2 (C2-RELECTURE-C2-ECRANS B-I1) :
//  `monday` est rangé à MINUIT DE BERLIN ; slice(0, 10) lisait le dimanche UTC → la semaine courante « nicht gelesen ».
//  Mêmes 5 cas que relecture-inverse-1219 (compte 2) + la vraie absence :
//   · clé AUS : la sortie d'hier, à l'octet (copie de l'ancienne lecture) — le bug reste visible (« rouge avant ») ;
//   · clé AN : chaque semaine chargée est lue (« vert après »).
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenAbdeckung, WOCHEN_MONTAG_FIX, wochenMontagFixAn } from "../echt.js";
import { plusTage } from "../../../kern/index.js";

const AN = (k) => k === WOCHEN_MONTAG_FIX;
const AUS = () => false;
/** l'ancienne lecture (avant le correctif), copiée telle quelle */
function alt(weeks, heute, horizontTage) {
  const txt = (v) => (v == null ? "" : String(v)).trim();
  const liste = (v) => (Array.isArray(v) ? v : []);
  const bis = plusTage(heute, horizontTage);
  const montag = (iso) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d)); const w = (t.getUTCDay() + 6) % 7; return plusTage(iso, -w); };
  const soll = [];
  for (let d = montag(heute); d < bis; d = plusTage(d, 7)) soll.push(d);
  const geladen = new Set(liste(weeks).map((w) => txt(w && (w.monday || w.tag))).filter(Boolean).map((x) => (x.length >= 10 ? montag(x.slice(0, 10)) : x)));
  return { soll, gelesen: soll.filter((d) => geladen.has(d)), fehlt: soll.filter((d) => !geladen.has(d)) };
}
const FAELLE = [
  ["midi UTC (bancs)", [{ monday: "2026-12-14T11:00:00.000Z" }], "2026-12-14", false],
  ["hiver : minuit de Berlin", [{ monday: "2026-12-13T23:00:00.000Z" }], "2026-12-14", true],
  ["été : minuit de Berlin", [{ monday: "2026-06-14T22:00:00.000Z" }], "2026-06-15", true],
  ["passage à l'heure d'hiver (26.10.2026)", [{ monday: "2026-10-25T23:00:00.000Z" }], "2026-10-26", true],
  ["une Date en mémoire", [{ monday: new Date("2026-12-13T23:00:00.000Z") }], "2026-12-14", "wirft"],
];

describe("fix:v2_wochen_montag_1218 · wochenAbdeckung", () => {
  it("la clé : seulement « an »", () => {
    expect(wochenMontagFixAn(AN)).toBe(true);
    for (const a of [AUS, (k) => (k === WOCHEN_MONTAG_FIX ? "an" : false), () => { throw new Error("x"); }]) expect(wochenMontagFixAn(a)).toBe(false);
  });
  for (const [name, weeks, heute, bug] of FAELLE) {
    it(`${name} — AUS : la sortie d'hier à l'octet${bug === "wirft" ? " (bug : TypeError)" : bug ? " (bug : « fehlt »)" : ""} ; AN : lue`, () => {
      if (bug === "wirft") {                                                    // hier : une Date fait tomber le calcul (TypeError)
        expect(() => alt(weeks, heute, 7)).toThrow(TypeError);
        expect(() => wochenAbdeckung(weeks, heute, 7, AUS)).toThrow(TypeError);
      } else {
        const aus = wochenAbdeckung(weeks, heute, 7, AUS);
        expect(JSON.stringify(aus)).toBe(JSON.stringify(alt(weeks, heute, 7)));
        expect(aus.fehlt).toEqual(bug ? [heute] : []);                        // rouge avant
      }
      expect(wochenAbdeckung(weeks, heute, 7, AN)).toEqual({ soll: [heute], gelesen: [heute], fehlt: [] });   // vert après
    });
  }
  it("vraiment absente : la semaine suivante reste « fehlt » (AN comme AUS)", () => {
    const w = [{ monday: "2026-12-13T23:00:00.000Z" }];
    expect(wochenAbdeckung(w, "2026-12-14", 14, AN).fehlt).toEqual(["2026-12-21"]);
    expect(wochenAbdeckung([], "2026-12-18", 90, AN).soll.length).toBe(14);
    expect(JSON.stringify(wochenAbdeckung([{ tag: "2026-12-14" }], "2026-12-14", 7, AN))).toBe(JSON.stringify(alt([{ tag: "2026-12-14" }], "2026-12-14", 7)));
  });
});
