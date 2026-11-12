// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : « ohne LN » ne vaut pas le même chiffre sur l'écran Leistungsnachweise et dans la Wochenbilanz pour la même semaine — à verdir par la correction dans src/lib/woche.js (computeWeek, l.969) et src/modules/ln/dossier.js (lnTagGedeckt, l.304) + leur appel src/legacy/App.jsx:12397
// ============================================================
//  PARCOURS 032 · Disposition (LN-Management) · 11.11.2026.
//
//  Geste joué (build local, monde de banc, KW 46) : Leistungsnachweise dit
//  « 2 Schicht(en) OHNE Leistungsnachweis », tuile « 2 OHNE LN » ; la
//  Wochenbilanz de la MÊME semaine dit « 5 OHNE LN » et liste Mo, Di, Do,
//  Fr, So en « 07 OHNE LEISTUNGSNACHWEIS (LN) ». Les trois jours de trop
//  portent un Leistungsnachweis dérivé du plan, « ✍ Zur Unterschrift ».
//
//  Décision du propriétaire (Wortlaut 516, src/modules/ln/logic.js:214-217,
//  `lnVorhanden`) : « « Ohne LN » ne compte plus une Schicht dont le document
//  est né ». L'écran LN l'applique (management.js:243/524). La Wochenbilanz
//  ne lit que la croix du plan (woche.js:969 `!b.ln`) et `lnTagGedeckt`
//  (dossier.js:304) ignore la Dokumentenablage.
//
//  Témoin : sans document, les deux écrans disent 1.
//  Fixtures inventées, tout en mémoire.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, computeWeek } from "../../lib/woche.js";
import { lnManagementListe, mgmtBilanz } from "../../modules/ln/management.js";
import { lnTagGedeckt } from "../../modules/ln/dossier.js";

const TAG = "09.11-15.11.26";
const MONTAG = new Date(2026, 10, 9).toISOString();
const SID = "p032-sid-0";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "P032-Baustelle";
  b.days[0] = { ...b.days[0], sid: SID, uhrzeit: "07:00-15:00", kunde: "Fwd", anr: "A-P032" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? "P-Ria Probe" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
// le Leistungsnachweis dérivé du plan, « Zur Unterschrift » (Entwurf, sans signature)
const dokumente = () => [{ id: "dok-p032", version: 1, erstelltAm: "2026-11-10T08:00:00.000Z", vorlage: "LNW-FWD",
  baustelle: "P032-Baustelle", anr: "A-P032", sids: [SID], zustand: "Entwurf", unterschriften: [] }];

const lnSeite = (dok) => mgmtBilanz(lnManagementListe(woche(), {}, null, dok)).ohneLn;
const wochenbilanzKpi = (/* la Wochenbilanz ne reçoit pas les documents */) => computeWeek(woche(), (x) => x, {}).oLN;

describe("P032-4 — « ohne LN » : un seul chiffre pour la même semaine", () => {
  it("témoin : sans document, l'écran LN et la Wochenbilanz disent 1", () => {
    expect(lnSeite(null)).toBe(1);
    expect(wochenbilanzKpi()).toBe(1);
    expect(lnTagGedeckt({}, TAG, 0, 0, { planX: false })).toBe(false);
  });

  it("LN dérivé « Zur Unterschrift » : l'écran LN dit 0 (Wortlaut 516)…", () => {
    expect(lnSeite(dokumente())).toBe(0);
  });

  it("…et la Wochenbilanz (tuile « ohne LN ») doit dire 0 aussi", () => {
    const st = computeWeek(woche(), (x) => x, { dokumente: dokumente() });
    expect(st.oLN, "Wochenbilanz « ohne LN » ≠ Leistungsnachweise « ohne LN »").toBe(lnSeite(dokumente()));
  });

  it("…et la section « 07 OHNE LEISTUNGSNACHWEIS (LN) » ne liste plus ce jour", () => {
    expect(lnTagGedeckt({}, TAG, 0, 0, { planX: false, dokumente: dokumente(), sid: SID })).toBe(true);
  });
});
