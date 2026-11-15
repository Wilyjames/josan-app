// Repris du parcours 083 (P083-F5), vert depuis rev-lib 11.11. Avant : ROUGE : Josan dit « eine Person eingeplant » pour une Schicht en « Ausfallschicht », la Lage dit « Heute ist niemand eingeplant » le même jour — à verdir par la correction dans src/lib/assistent/faktenraum.js:912 (et l'import l.43)
//
// Parcours 083 (Material / Lager), 11.11.2026, bureau 1366×768 : la Lage (« Heute im Einsatz ») dit « Heute ist niemand
// eingeplant. » ; /assistent, « Das Wichtigste für heute », au même instant : « Am Mittwoch, 11. November ist eine Person
// eingeplant … Arvid Brachfeld · 150 SA · Karlsruhe Gbf · 08:00 – 16:00 ». Ce jour-là, la seule ligne du plan est
// Arvid Brachfeld en statut « Ausfallschicht » (lu dans le monde de banc).
// La cause : la Lage suit la règle de la maison `geplanteSchicht` (woche.js:1089, via startTag.js:60) ; Josan
// (faktenraum.js:912, tagesAntwort) n'écarte que `status !== "Storniert"`. Deux écrans, deux chiffres pour le même jour.
//
// Le banc lit le VRAI monde de banc (PGlite, toutes les migrations, boot-bank/welt.mjs) et compare les deux lecteurs
// sur chaque jour des semaines chargées — pas une faute du monde : le lundi faussé (parcours 013 F6) n'y change rien,
// les deux lecteurs lisent la même semaine par le même `monday`.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";
import { unpackWeek, weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { isoDay, dayDate } from "../../lib/dates.js";
import { dispoHeute } from "../../lib/smart/startTag.js";
import { tagesAntwort } from "../../lib/assistent/faktenraum.js";

let db; let weeks;
beforeAll(async () => {
  ({ db } = await weltBauen({ log: () => {} }));
  const r = await db.query("select value::text v from app_state where key like 'plan:week:%'");
  weeks = r.rows.map((x) => unpackWeek(JSON.parse(x.v)));
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("P083-5 · « qui est planifié aujourd'hui » : Lage et Josan disent le même nombre", () => {
  it("témoin : le monde porte des jours dont la seule ligne est une Ausfallschicht", () => {
    const tage = weeks.flatMap((w) => [0, 1, 2, 3, 4, 5, 6].filter((d) => {
      const e = weekEinsaetze(w).filter((x) => x.tag === d && x.name);
      return e.length && e.every((x) => /ausfall/i.test(String(x.status)) && !geplanteSchicht(x));
    }));
    expect(tage.length).toBeGreaterThan(0);
  });

  it("chaque jour : les personnes de Josan = les personnes de la Lage", () => {
    const abw = [];
    for (const w of weeks) for (let d = 0; d < 7; d++) {
      const dd = dayDate(w.monday, d); if (!dd) continue;
      const tag = isoDay(dd);
      const lage = dispoHeute({ weeks, jetzt: new Date(`${tag}T12:00:00`) });
      const josan = tagesAntwort({ datum: tag }, { data: { weeks, stammdaten: null } });
      if (!lage || !lage.plan || !josan || !josan.gemessen) continue;
      const nJosan = new Set(josan.geplant.map((x) => x.name.toLowerCase())).size;
      if (nJosan !== lage.leute) abw.push(`${tag}: Lage ${lage.leute} · Josan ${nJosan}`);
    }
    expect(abw).toEqual([]);
  });
});
