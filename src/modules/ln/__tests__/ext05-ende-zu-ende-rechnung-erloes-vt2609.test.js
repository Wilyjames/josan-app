// ============================================================
//  EXT-05 · 28.10.2026 — LN AKZEPTIERT → RECHNUNG ERFASSEN → ZUORDNEN →
//  « LEISTUNG OHNE RECHNUNG » VERSCHWINDET → ERLÖS IM RICHTIGEN MONAT.
//
//  Auftrag (Koordinator, PR #6), auf der VT2609-Welt durchgespielt, lokal :
//  das Ende von Akt 2 (03.12.) ist der Augenblick, in dem B05 Darmstadt
//  gearbeitet, aber noch nicht fakturiert ist (Cahier §4 T). Ab da jede
//  Geste durch ihre echte Tür : `boxAkzeptieren` (LN), das Register mit
//  seiner Vorschau (`registerVergleich`), `rechnungAbgleich` + `bestaetigen`
//  (die beiden Schritte von `useLnManagement#rechnungBestaetigen`), dann der
//  Geld-Motor (`buildGeld`, MIT Register, wie FinanzenView ihn aufruft) und
//  die Statistik (`rentabilitaetJeBaustelle`, `lueckenJeBaustelle`).
//
//  BEFUND 2, GEMESSEN IN DIESER WELT. B05 hat in der KW 23.11-29.11 ZWEI
//  Kästen (bi 0 und 1), beide « VT2609-B05 Darmstadt », beide A9001005. Die
//  Rechnung RE-VT2609-9005 trifft also zwei Kästen DERSELBEN Baustelle —
//  und `rechnungAbgleich` zählte KÄSTEN, nicht Baustellen : die Rechnung galt
//  als « Sammelrechnung (mehrere Baustellen) ». Kein Vorschlag, nur die
//  manuelle File ; und auch NACH einer manuellen Zuordnung blieb jeder
//  Kasten « manuell / multi » ohne Betrag, nie « zugeordnet ». Der Weg des
//  Auftrags endete hier. Die Regel « gleicher Name = eine Baustelle » gilt
//  im Haus schon (lib/geld.js#doppelteZuordnung) ; der Abgleich hielt sich
//  nicht daran.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { buildGeld } from "../../../lib/geld.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { rentabilitaetJeBaustelle } from "../../statistik/logic.js";
import { lueckenJeBaustelle } from "../../statistik/wirtschaft.js";
import { rechnungAbgleich } from "../rechnung.js";
import { rechnungRepository } from "../rechnungRepository.js";
import { lnManagementRepository } from "../managementRepository.js";
import { boxKey } from "../management.js";
import { registerVergleich, registerErsatzFrage } from "../registerErsatz.js";
import { sGet } from "../../../lib/storage.js";
import { tagGeplant } from "../../../lib/tagMarken.js";
import { DATENSATZ, baustelleName, baustelleVon, rechnungsregisterSchreiben,
  AKTEURE, alsAkteur } from "../../../__tests__/vt2609/welt/welt.js";
import { mondeJusqua, ANKER, E2 } from "../../../__tests__/vt2609/welt/messung.js";

const B05 = baustelleName("B05");
const RE_B05 = DATENSATZ.rechnungen.find((r) => r.baustelle === "B05");
const A1 = DATENSATZ.rechnungen.filter((r) => r.phase === "A1");
const LNB = AKTEURE.lnb;
// Der 02.12. : mitten in Akt 2, B05 gearbeitet und ohne Rechnung — und der November noch OFFEN.
// Am 03.12. schließt der Lohn den November (Welt, woche3.monatsabschluss) ; danach weist
// `boxAkzeptieren` jede November-Box zu Recht ab (BUGS-947 S159-1).
const STICHTAG = "2026-12-02";

let W = null;
const data = async () => {
  const weeks = [];
  for (const tag of (await planungRepository.listWeeks()) || []) weeks.push(await planungRepository.readWeek(tag));
  return { ...W.data, weeks };
};
const geldMit = async () => {
  const d = await data();
  return { d, geld: buildGeld(d, W.fin, { ist: W.ist, fuelwk: {}, rechnreg: await sGet("state:rechnreg", null) }) };
};
const rent = (geld, periode = "jahr", anker = ANKER) => rentabilitaetJeBaustelle({
  einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: {}, erloes: geld.erloes, lohnTeile: geld.lohnTeileBy,
  kostenPositionen: W.kostenPositionen, decisions: W.stat.zuordnungen, periode, ankerIso: anker,
  einstellungen: W.stat.einstellungen });
const zeileB05 = (r) => r.zeilen.find((z) => z.baustelle === B05);
/** Die Einträge von B05 im Abgleich, Woche für Woche. */
const abgleichB05 = async () => {
  const d = await data();
  const reg = await sGet("state:rechnreg", null);
  const zu = (await rechnungRepository.list()) || {};
  return d.weeks.flatMap((w) => rechnungAbgleich(w, reg, zu, d, W.fin).eintraege
    .filter((e) => e.title === B05).map((e) => ({ ...e, week: w })));
};

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
  W = await mondeJusqua(STICHTAG);
  // Der Rechnungsausgang, wie die Buchhaltung ihn am Ende von Akt 2 kennt :
  // die fünf Rechnungen von Akt 1. RE-VT2609-9005 ist noch nicht gestellt.
  await rechnungsregisterSchreiben(A1);
}, 300000);
afterAll(() => vi.useRealTimers());

describe("⓪ Ende Akt 2 : B05 gearbeitet, ohne Rechnung", () => {
  it("die Welt hat B05 in zwei Wochen, davon zwei Kästen in derselben Woche", async () => {
    const d = await data();
    const kaesten = d.weeks.flatMap((w) => w.blocks.map((b, bi) => ({ tag: w.tag, bi, t: (b.titles || []).find(Boolean) })))
      .filter((k) => k.t === B05);
    expect(kaesten.map((k) => `${k.tag}|${k.bi}`)).toEqual(
      ["23.11-29.11.26|0", "23.11-29.11.26|1", "30.11-06.12.26|1", "30.11-06.12.26|13"]);
  });

  it("Erlös 0, Kosten da : « Leistung ohne Rechnung », kein falscher Verlust", async () => {
    const { geld } = await geldMit();
    const z = zeileB05(rent(geld));
    expect(z.erloes).toBe(0);
    expect(z.erloesFehlt).toBe(true);
    expect(z.defizit).toBe(false);
    expect(lueckenJeBaustelle({ zeile: z }).map((l) => l.art)).toContain("rechnung_fehlt");
    expect((await abgleichB05()).map((e) => e.klasse)).toEqual(["offen", "offen", "offen", "offen"]);
  });
});

describe("① LN akzeptiert — durch die Tür des LN-Managements", () => {
  it("jede B05-Box trägt danach ihre bestätigte Zuordnung", async () => {
    const d = await data();
    await alsAkteur(LNB, async () => {
      for (const w of d.weeks) {
        for (const [bi, b] of w.blocks.entries()) {
          if ((b.titles || []).find(Boolean) !== B05) continue;
          const tage = [0, 1, 2, 3, 4, 5, 6].filter((t) => tagGeplant(b.days[t] || {}));
          const iso = (t) => isoDay(dayDate(w.monday, t));
          await lnManagementRepository.boxAkzeptieren({ tag: w.tag, bi, tage, baustelle: B05, akteur: LNB.name,
            von: iso(tage[0]), bis: iso(tage[tage.length - 1]), vonD: tage[0], bisD: tage[tage.length - 1] });
          tage.forEach((t) => { b.days[t].ln = "X"; });   // die Haken setzt der Hook per updateWeek
        }
        await planungRepository.writeWeek(w.tag, w);
      }
    });
    const ln = await lnManagementRepository.list();
    for (const k of ["23.11-29.11.26|0", "23.11-29.11.26|1", "30.11-06.12.26|1", "30.11-06.12.26|13"]) {
      const [tag, bi] = [k.slice(0, k.lastIndexOf("|")), +k.slice(k.lastIndexOf("|") + 1)];
      expect(ln[boxKey(tag, bi)], k).toMatchObject({ bestaetigt: true, baustelle: B05 });
    }
  });
});

describe("② Rechnung erfassen — das neue Register, mit seiner Vorschau", () => {
  it("die Vorschau zählt : 5 bleiben, 1 neu, 0 weg — ein Klick genügt", async () => {
    const alt = (await sGet("state:rechnreg", null)).rows;
    const neu = [...A1, RE_B05].map((r) => ({ nr: r.nr, anr: baustelleVon(r.baustelle).anr,
      eingNetto: r.betrag, status: "" }));
    const v = registerVergleich(alt, neu, await data());
    expect([v.alt, v.neu, v.ersetzt, v.hinzu, v.wegfallend]).toEqual([5, 6, 5, 1, 0]);
    const f = registerErsatzFrage(v);
    expect(f.wort).toBeUndefined();
    expect(f.details).toContain("Eingegangen netto: 147.000,00 € → 168.000,00 €");
    await rechnungsregisterSchreiben([...A1, RE_B05]);
  });

  it("das Geld kommt schon per A-Nummer an — die Zuordnung ist noch offen", async () => {
    const { geld } = await geldMit();
    expect(E2(zeileB05(rent(geld)).erloes)).toBe(RE_B05.betrag);
  });
});

describe("③ zuordnen — der Vorschlag 1:1, für jeden Kasten derselben Baustelle", () => {
  it("BEFUND 2 : zwei Kästen derselben Baustelle machen keine Sammelrechnung", async () => {
    const e = await abgleichB05();
    expect(e.map((x) => [x.week.tag, x.bi, x.klasse, x.manuellGrund || null])).toEqual([
      ["23.11-29.11.26", 0, "vorschlag", null], ["23.11-29.11.26", 1, "vorschlag", null],
      ["30.11-06.12.26", 1, "vorschlag", null], ["30.11-06.12.26", 13, "vorschlag", null]]);
    expect(e.every((x) => x.vorschlag.nr === RE_B05.nr && x.vorschlag.konfidenz === "hoch")).toBe(true);
  });

  it("bestätigen : Audit + Rechnungs-Nr und RE am Kasten (die Schritte des Hooks)", async () => {
    await alsAkteur(LNB, async () => {
      for (const e of await abgleichB05()) {
        await rechnungRepository.bestaetigen({ key: e.key, nr: e.vorschlag.nr, betrag: e.vorschlag.betrag,
          akteur: LNB.name, baustelle: e.title, manuell: false });
        const w = await planungRepository.readWeek(e.week.tag);
        w.blocks[e.bi].rechnr = e.vorschlag.nr;
        e.tage.forEach((t) => { w.blocks[e.bi].days[t].re = "X"; });
        await planungRepository.writeWeek(w.tag, w);
      }
    });
    const nachher = await abgleichB05();
    expect(nachher.map((x) => [x.klasse, x.rechnr, x.betrag, x.reGesetzt, x.bestaetigt]))
      .toEqual(Array(4).fill(["zugeordnet", RE_B05.nr, RE_B05.betrag, true, true]));
  });
});

describe("④ der Erlös : in der Rentabilität der Baustelle, auf den Cent, im richtigen Monat", () => {
  it("« Leistung ohne Rechnung » ist weg, der Erlös ist die Rechnung", async () => {
    const { geld } = await geldMit();
    const z = zeileB05(rent(geld));
    expect(E2(z.erloes)).toBe(21000);
    expect(z.erloesFehlt).toBe(false);
    expect(lueckenJeBaustelle({ zeile: z }).map((l) => l.art)).not.toContain("rechnung_fehlt");
    // nichts fällt in die « nicht zugeordneten » Rechnungen
    expect(geld.unmatched.map((u) => u.nr)).not.toContain(RE_B05.nr);
  });

  it("November + Dezember = die Rechnung, und jeder Monat trägt die Leistung seiner Tage", async () => {
    const { geld } = await geldMit();
    const exakt = { "2026-11": 0, "2026-12": 0 };
    geld.all.filter((e) => e.baustelle === B05).forEach((e) => {
      const m = isoDay(e.date).slice(0, 7);
      exakt[m] += geld.erloes[e.id] || 0;
    });
    const nov = zeileB05(rent(geld, "monat", new Date(2026, 10, 15)));
    const dez = zeileB05(rent(geld, "monat", new Date(2026, 11, 15)));
    expect(E2(nov.erloes)).toBe(E2(exakt["2026-11"]));
    expect(E2(dez.erloes)).toBe(E2(exakt["2026-12"]));
    expect(nov.erloes).toBeGreaterThan(0);
    expect(dez.erloes).toBeGreaterThan(0);
    expect(E2(nov.erloes + dez.erloes)).toBe(21000);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
