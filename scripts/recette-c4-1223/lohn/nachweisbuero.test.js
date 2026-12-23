// Recette C4 : le Nachweis Büro dit-il le montant payé ? Mois tirés au hasard, données inventées. R_CLES : clés de production (TSV).
import { test, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { normSd } from "../../lib/lohn.js";
import { nachweisMonat, kategorienAusDaten } from "../../modules/lohn/nachweis.js";
import { bueroKategorienJeMa, bueroLohnMonat } from "../../modules/lohn/buero.js";
import { bueroNachweisEuro } from "../../modules/lohn/bueroNachweisEuro.js";
const haus = Object.fromEntries(readFileSync(process.env.R_CLES, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k)));
let s = 11; const r = (n) => ((s = (s * 1103515245 + 12345) % 2147483648) >> 8) % n; const z = (a) => a[r(a.length)];
const zwei = (x) => String(x).padStart(2, "0"); const R2 = (x) => Math.round(x * 100) / 100;
test("hasard", () => {
  const c = { n: 0, ausFalsch: 0, anFalsch: 0, linienFalsch: 0, lohnBewegt: 0, null: 0 }; const bsp = [];
  for (let i = 0; i < 1500; i++) {
    const monat = z(["2026-10", "2026-11", "2026-12", "2027-01"]); const tage = new Date(+monat.slice(0, 4), +monat.slice(5), 0).getDate();
    const ma = { id: "b1", name: "Bea Probe", einsatzbereich: "buero", eintritt: z(["2024-01-01", "2024-01-01", monat + "-05"]) };
    const vertrag = z([null, "vollzeit_168", "teilzeit_80", "minijob"]); if (vertrag) ma.vertrag = vertrag;
    const sd = normSd({ mitarbeiter: [ma], loehne: { b1: { std: z([15, 17.35, 20, 23.4]) } }, funktionsZusaetze: {} });
    const eintraege = []; for (let d = 1; d <= tage; d++) { const wt = new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5) - 1, d)).getUTCDay();
      if (wt && wt < 6 && r(3)) { const st = z([4, 6, 8]); eintraege.push({ id: "e" + d, maId: "b1", datum: `${monat}-${zwei(d)}`, stunden: st, geprueft: r(5) > 0, von: "08:00", bis: `${zwei(8 + st)}:00` }); } }
    const antraege = []; for (let k = r(3); k > 0; k--) { const a = 1 + r(tage - 6); antraege.push({ id: "a" + k, typ: z(["urlaub", "krank", "unbezahlt"]), status: "genehmigt", name: ma.name, maId: "b1", von: `${monat}-${zwei(a)}`, bis: `${monat}-${zwei(a + r(6))}` }); }
    const bkonfig = z([{}, {}, { b1: { modus: "fix", fixgehalt: 2750.5 } }, { b1: { modus: "stunden", stundenTag: 6 } }]);
    const lauf = (an) => { _readFromFuerBank({ ...haus, ...(an ? { "lohn:nachweis_buero_euro_1223": "an" } : {}) });
      const kategorien = kategorienAusDaten({ monat, ma, antraege, buero: eintraege, sd });
      const roh = nachweisMonat({ monat, name: ma.name, sd, einsaetze: [], kategorien, ohneEigenenSoll: true });
      const lk = bueroNachweisEuro(roh, { ma, sd, monat, eintraege, bkonfig, antraege, abschluesse: {} }).lohnkosten;
      const lohn = bueroLohnMonat(eintraege, sd, monat, bkonfig, bueroKategorienJeMa({ sd, monat, eintraege, antraege, konfig: bkonfig })).b1;
      return { lohn: lohn?.betrag ?? null, dok: lk?.gesamt ?? null, linien: lk ? R2((+lk.grundlohn?.summe || 0) + (lk.eigeneZeilen ? Object.values(lk.kategorien || {}).reduce((a, k) => a + (+k.summe || 0), 0) : 0)) : null, minus: (+lk?.grundlohn?.summe || 0) < 0 }; };
    const aus = lauf(false), an = lauf(true); c.n++;
    if (an.lohn == null || an.dok == null) { c.null++; continue; }
    if (aus.dok !== aus.lohn) c.ausFalsch++; if (an.lohn !== aus.lohn) c.lohnBewegt++;
    const f = an.dok !== an.lohn, l = an.linien !== an.dok; if (f) c.anFalsch++; if (l) c.linienFalsch++; if (an.minus) c.minus = (c.minus || 0) + 1;
    if ((f || l || an.minus) && bsp.length < 3) bsp.push({ monat, vertrag, ein: ma.eintritt, bkonfig, antraege: antraege.map((a) => [a.typ, a.von, a.bis]), aus, an });
  }
  if (process.env.R_AUS) writeFileSync(process.env.R_AUS, [c, ...bsp].map((x) => JSON.stringify(x)).join("\n")); expect(c.anFalsch + c.lohnBewegt).toBe(0);
});
