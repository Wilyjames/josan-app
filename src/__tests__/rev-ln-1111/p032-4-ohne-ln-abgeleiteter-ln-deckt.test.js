// REV-LN 1111 · P032-4, part ln (parcours 032, MAJEUR) — « 07 OHNE LEISTUNGSNACHWEIS (LN) » de la Wochenbilanz
// listait un jour dont le Leistungsnachweis dérivé du plan est né (« ✍ Zur Unterschrift »), alors que l'écran
// Leistungsnachweise ne le compte plus (Wortlaut 516, ln/logic.js `lnVorhanden`). `lnTagGedeckt` lit désormais
// la Dokumentenablage quand on la lui donne (`dokumente`, `sid`) ; sans elle, RIEN ne change (Mappe d'audit
// G19 : elle ne passe pas `dokumente` et garde sa règle plus stricte « unterschrieben »).
// Les parts woche.js:969 (tuile `oLN`) et App.jsx:12397 (appel) sont des FAUTES rendues à A.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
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
const dokumente = () => [{ id: "dok-p032", version: 1, erstelltAm: "2026-11-10T08:00:00.000Z", vorlage: "LNW-FWD",
  baustelle: "P032-Baustelle", anr: "A-P032", sids: [SID], zustand: "Entwurf", unterschriften: [] }];
const lnSeite = (dok) => mgmtBilanz(lnManagementListe(woche(), {}, null, dok)).ohneLn;

describe("P032-4 (ln) — un LN dérivé du plan couvre son jour, comme sur l'écran LN", () => {
  it("témoin : sans document, l'écran LN dit 1 et le jour n'est pas couvert", () => {
    expect(lnSeite(null)).toBe(1);
    expect(lnTagGedeckt({}, TAG, 0, 0, { planX: false })).toBe(false);
    expect(lnTagGedeckt({}, TAG, 0, 0, { planX: false, dokumente: [], sid: SID })).toBe(false);
  });
  it("LN dérivé « Zur Unterschrift » : l'écran LN dit 0, et lnTagGedeckt dit couvert", () => {
    expect(lnSeite(dokumente())).toBe(0);
    expect(lnTagGedeckt({}, TAG, 0, 0, { planX: false, dokumente: dokumente(), sid: SID })).toBe(true);
  });
  it("le document d'une AUTRE Schicht ne couvre pas ce jour ; sans sid, rien n'est deviné", () => {
    expect(lnTagGedeckt({}, TAG, 0, 0, { dokumente: dokumente(), sid: "autre-sid" })).toBe(false);
    expect(lnTagGedeckt({}, TAG, 0, 0, { dokumente: dokumente() })).toBe(false);
  });
  it("sans `dokumente` (Mappe d'audit, appel d'hier) : la règle d'hier, à l'identique", () => {
    expect(lnTagGedeckt({}, TAG, 0, 0, { planX: true })).toBe(true);
    expect(lnTagGedeckt({}, TAG, 0, 0, { sid: SID })).toBe(false);
    expect(lnTagGedeckt({}, TAG, 0, 0)).toBe(false);
  });
});
