// 11.11 — vise la prod c600df34a1 : la section 07 de la prod est verte (u-app1 p032-4-bilanz-ln-abgeleitet) ; la TUILE « ohne LN » (S.oLN) ne compte pas le LN dérivé → ROUGE, FAUTE P032-4 (tuile) à A.u-app1.
// P032-4 (MAJEUR) — même semaine : l'écran Leistungsnachweise dit « 0 ohne LN » (le Leistungsnachweis dérivé du
// plan compte, Wortlaut 516), la Wochenbilanz dit « 1 ohne LN » et liste le jour en « 07 OHNE LEISTUNGSNACHWEIS ».
// Le banc EXÉCUTE les vraies lignes de la Wochenbilanz (tuile et section 07) trouvées par leur contenu.
import { describe, it, expect } from "vitest";
import { APP, zeile, zeileNr, ausfuehren, klammerAb } from "./_app.js";
import { emptyBlock, computeWeek, blockDays } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { lnManagementListe, mgmtBilanz } from "../../modules/ln/management.js";
import { lnTagGedeckt } from "../../modules/ln/dossier.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js";
import { sidFuer } from "../../lib/schichtId.js";
import { tagZaehltAlsBaustellentag } from "../../lib/tagMarken.js";

const TAG = "09.11-15.11.26", SID = "p032-sid-0";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Baustelle A";
  b.days[0] = { ...b.days[0], sid: SID, uhrzeit: "07:00-15:00", kunde: "Kunde A", anr: "A-1" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? "MA 1" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}
const dokumente = () => [{ id: "dok-1", version: 1, erstelltAm: "2026-11-10T08:00:00.000Z", vorlage: "LNW-FWD", baustelle: "Baustelle A", anr: "A-1", sids: [SID], zustand: "Entwurf", unterschriften: [] }];
const lnSeite = (dok) => mgmtBilanz(lnManagementListe(woche(), {}, null, dok)).ohneLn;

// --- la Wochenbilanz d'App.jsx : ses lignes, exécutées ---
function bilanz(dok) {
  const week = woche(), lnState = {};
  const S = computeWeek(week, (e) => e.ab || e.gm, { basis: "geplant" });
  const bdZ = APP[zeileNr('const BD=useMemo(()=>blockDays(week).filter(x=>clean(x.status)!=="Storniert"),[week]);')];
  const namen = { week, lnState, S, blockDays, clean, lnTagGedeckt, abgeleiteteLnIndex, abgeleiteterLn, sidFuer, tagZaehltAlsBaustellentag,
    useMemo: (f) => f(), useQuery: () => ({ data: dok }), dokumenteListeAbfrage: () => ({}), showSec: () => true };
  // la ligne « const BD=… » entière (ce qu'elle déclare d'autre vaut pour la tuile et la section)
  const erklaert = [...bdZ.matchAll(/(?:^|;)\s*const (\w+)=/g)].map((m) => m[1]);
  const welt = ausfuehren(`${bdZ}\nreturn {${erklaert.join(",")}};`, namen);
  const kpiZ = zeile('<Kpi l="ohne LN" v={');
  const kpi = klammerAb(kpiZ, kpiZ.indexOf('<Kpi l="ohne LN" v={') + '<Kpi l="ohne LN" v='.length).slice(1, -1);
  const secZ = zeile('<Sec n="07" t="OHNE LEISTUNGSNACHWEIS (LN)">');
  const items = klammerAb(secZ, secZ.indexOf("<Missing items={") + "<Missing items=".length).slice(1, -1);
  const alle = { ...namen, ...welt };
  return { kpi: ausfuehren(`return (${kpi});`, alle), liste: ausfuehren(`return (${items});`, alle) };
}

describe("LOT C · P032-4 — « ohne LN » : un seul chiffre pour la même semaine", () => {
  it("témoin : sans document, l'écran LN dit 1, la tuile dit 1, la section 07 liste le jour", () => {
    expect(lnSeite(null)).toBe(1);
    for (const dok of [null, undefined, []]) {
      const b = bilanz(dok);
      expect(b.kpi).toBe(1);
      expect(b.liste.map((x) => x.tag)).toEqual([0]);
    }
  });
  it("LN dérivé du plan « Zur Unterschrift » : l'écran LN dit 0 — la tuile de la Wochenbilanz aussi", () => {
    expect(lnSeite(dokumente())).toBe(0);
    expect(bilanz(dokumente()).kpi, "tuile « ohne LN » de la Wochenbilanz").toBe(0);
  });
  it("…et la section « 07 OHNE LEISTUNGSNACHWEIS (LN) » ne liste plus ce jour", () => {
    expect(bilanz(dokumente()).liste).toEqual([]);
  });
  it("le document d'une AUTRE Schicht ne couvre rien", () => {
    const b = bilanz([{ ...dokumente()[0], sids: ["autre-sid"] }]);
    expect(b.kpi).toBe(1);
    expect(b.liste.length).toBe(1);
  });
});
