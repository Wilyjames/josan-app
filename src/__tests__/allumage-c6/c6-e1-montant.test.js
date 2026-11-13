// ============================================================
//  13.11.2026 · C6 #209 `lohn:bestaetigt_ein_richter` — le geste É1 (porte du planning, src/lib/woche.js),
//  chiffré en euros (M2.s-lohn04, ordre M1). Le geste É4 (paie, statusMapAlle) est chiffré dans
//  c6-preuve-avant-apres.test.js. Fiche : docs/schalter/lohn-bestaetigt-ein-richter.md.
//  É1 : une confirmation dont `aktuelleVersion` ≠ `v` n'est plus comptée par la porte (AN).
//   ① Konditionen « nur bestätigt » = aus : la paie suit la porte → AN retire la Schicht (montant baisse) ;
//   ② Konditionen « nur bestätigt » = an (défaut) : la paie la refusait déjà → même montant ;
//   ③ témoin : `aktuelleVersion` = `v` → même montant.
//  Données INVENTÉES (« Fiktiv E1 », 15 €/h). Aucun producteur d'aktuelleVersion aujourd'hui (seul
//  bestaetigung/logic.js la RELIT) : en données réelles, l'effet attendu est nul — à compter avant d'allumer.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { normSd } from "../../lib/lohn.js";
import { setBestaetigungsTor, weekEinsaetze, schnappschuss, fingerprint } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { wKey, sKey } from "../../modules/bestaetigung/logic.js";
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { berechneLohnMonat, statusMapAlle } from "../../modules/lohn/logic.js";
import { bestaetigtEinRichterSetzen } from "../../modules/lohn/bestaetigtRichter.js";

const NAME = "Fiktiv E1", KW = "KW33", MONTAG = new Date(2026, 7, 10).toISOString();
const sd = normSd({ mitarbeiter: [{ id: "c6-e1", name: NAME, vertrag: "vollzeit_168" }], loehne: { "c6-e1": { std: 15 } }, funktionsZusaetze: {} });
const woche = () => ({ tag: KW, monday: MONTAG, blocks: [{ addr: "", rechnr: "", titles: ["BS-C6", "", "", "", "", "", ""],
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 0 ? { uhrzeit: "07:00-16:00", kunde: "OT", anr: "A-1", pnr: "P-1", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" } : {})),
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 0 ? { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" } : {})) }], mat: [] }] });
// une vraie autre version : autre jour, autre chantier (une heure changée seule ne périme pas la confirmation, R34 B5)
const ANDERE = "2026-08-11|07:00-16:00|Autre|OT|150 SA";
const conf2Mit = (aktuell) => {
  const w = woche(); setBestaetigungsTor(null); const e = weekEinsaetze(w)[0]; const snap = schnappschuss(e, MONTAG); const v = fingerprint(snap);
  return { [wKey(KW, NAME)]: { schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-08-08T10:00:00Z", v, snap, aktuelleVersion: aktuell === "gleich" ? v : ANDERE } } } };
};
const brutto = (conf2, nurBestaetigt) => {
  const w = woche();
  setBestaetigungsTor({ conf: {}, conf2: schluesselKarteNormalisieren(conf2), ab: "2026-08-04" });
  const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag) }));
  const statusMap = statusMapAlle({ weeks: [w] }, {}, conf2);
  const r = berechneLohnMonat({ einsaetze, sd, konfig: { nurBestaetigt }, monat: "2026-08", statusMap }).rows[0];
  return Math.round(((r && r.brutto) || 0) * 100) / 100;
};
const beide = (aktuell, nur) => { bestaetigtEinRichterSetzen(false); const aus = brutto(conf2Mit(aktuell), nur); bestaetigtEinRichterSetzen(true); const ein = brutto(conf2Mit(aktuell), nur); return [aus, ein]; };
afterEach(() => { setBestaetigungsTor(null); bestaetigtEinRichterSetzen(null); });

describe("C6 #209 · geste É1 en euros (aktuelleVersion ≠ v)", () => {
  it("① Konditionen « nur bestätigt » = aus : AUS 123,75 € → AN 0,00 € (−123,75 €)", () => {
    expect(beide("anders", false)).toEqual([123.75, 0]);
  });
  it("② Konditionen « nur bestätigt » = an (défaut) : 0,00 € → 0,00 € (la paie la refusait déjà)", () => {
    expect(beide("anders", true)).toEqual([0, 0]);
  });
  it("③ témoin : aktuelleVersion = v → 123,75 € dans les deux positions et les deux réglages", () => {
    expect(beide("gleich", false)).toEqual([123.75, 123.75]);
    expect(beide("gleich", true)).toEqual([123.75, 123.75]);
  });
});
