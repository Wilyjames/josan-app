// ============================================================
//  EXT-20 · Hotfix 3.5.2 (28.10.2026) — DER SAKRA SCHREIBT DIE ZEITERFASSUNG
//  SEINER SCHICHT, DER LOHN-MANAGER PRÜFT (ordre de le propriétaire, Wortlaut) :
//   « le mitarbeiter a le droit d'écrire son Zeiterfassung mais ce serait
//     geprüft par le Lohn-Manager qui peut le modifier à sa guise »
//   « non, le Sakra est le chef de la Baustelle, il doit écrire les entrées
//     des Mitarbeiter qui étaient au chantier avec lui »
//
//  Beobachtet (Inhaber, 28.10 12:26) : Ereignis zeitbefund.zugriff_verweigert
//  « mitarbeiter darf im Bereich „Zeiterfassung“ nicht schreiben ».
//  Quelle : Zeiterfassung.jsx fragte `rechteDienst.fehler("zeitbefund",
//  "mitarbeiter")` bei jedem Rendern — die Ist-Felder der Sakra-Sicht waren zu.
//
//   ① das Schirm der Sakra-Sicht : Ist-Felder seiner Schicht offen, kein
//     Matrix-Refus mehr (ROT auf 7b6f59890) ;
//   ② die Tür (istSetzen) : Sakra → seine Schicht ok ; andere Baustelle,
//     anderer Tag, einfacher MA für fremde → Refus ; lohn ändert frei und
//     prüft ; danach Sakra/MA → Refus ; der Verlauf nennt lohn ;
//   ③ eine Quelle : dieselben Fälle geben in maRecht.js und im SQL-Spiegel
//     (Bank ext20-zeiterfassung-sakra-pglite) dasselbe Urteil.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { rechteDienst } = await import("../../../lib/dienste.js");
const { emptyBlock, packWeek, unpackWeek } = await import("../../../lib/woche.js");
const { eKey } = await import("../adapter.js");
const { zeitbefundRepository } = await import("../repository.js");
const { maZeitFehler, pruefStempel, ZEIT_MA_FREMD, ZEIT_MA_GEPRUEFT } = await import("../maRecht.js");
const { default: Zeiterfassung } = await import("../components/Zeiterfassung.jsx");

const TAG = "KW45-E20";
const MONTAG_D = new Date(Date.UTC(2026, 10, 2)).toISOString();
const MONTAG = "2026-11-02", DIENSTAG = "2026-11-03";
const SAMI = { name: "Sami Sakra", maId: "s-1" };
const MIA = { name: "Mia Mitte", maId: "m-2" };
const OLAF = { name: "Olaf Ost", maId: "o-3" };

/** Block 0 (Nord) : Tag 0 = Sami (150 SA) + Mia ; Tag 1 = Mia allein.
 *  Block 1 (Süd) : Tag 0 = Olaf. */
function woche() {
  const zelle = (p, fn) => ({ funktion: p ? fn : "", gemeldet: p ? p.name : "", abgerechnet: "", auto: "", maId: p ? p.maId : "" });
  const b0 = emptyBlock();
  b0.titles[0] = "NORD-E20"; b0.titles[1] = "NORD-E20";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde A (erfunden)" };
  b0.days[1] = { ...b0.days[1], uhrzeit: "07:00-15:00", kunde: "Kunde A (erfunden)" };
  b0.pers = [
    { perDay: Array(7).fill(null).map((_, d) => zelle(d === 0 ? SAMI : null, "150 SA")) },
    { perDay: Array(7).fill(null).map((_, d) => zelle(d <= 1 ? MIA : null, "300")) }];
  const b1 = emptyBlock();
  b1.titles[0] = "SUED-E20";
  b1.days[0] = { ...b1.days[0], uhrzeit: "06:00-14:00", kunde: "Kunde B (erfunden)" };
  b1.pers = [{ perDay: Array(7).fill(null).map((_, d) => zelle(d === 0 ? OLAF : null, "300")) }];
  return { tag: TAG, monday: MONTAG_D, blocks: [b0, b1] };
}
const WOCHE = unpackWeek(packWeek(woche()));
const ort = (bi, d, pi) => ({ weekTag: TAG, bi, d, pi });
const sid = (bi, d) => WOCHE.blocks[bi].days[d].sid;
const FAELLE = {
  samiFuerMia: { ort: ort(0, 0, 1), person: MIA, tag: MONTAG },
  samiSelbst: { ort: ort(0, 0, 0), person: SAMI, tag: MONTAG },
  olaf: { ort: ort(1, 0, 0), person: OLAF, tag: MONTAG },
  miaTag1: { ort: ort(0, 1, 1), person: MIA, tag: DIENSTAG },
};

const als = (wer, drole = "mitarbeiter") => setVerlaufAkteur({ name: wer.name, rolle: drole, drole, maId: wer.maId || null });
const ist = (fall, wer, rolle, von, bis, abgleich = null) => {
  const f = FAELLE[fall];
  return zeitbefundRepository.istSetzen({ sid: sid(f.ort.bi, f.ort.d), tag: f.tag, person: f.person, ort: f.ort,
    von, bis, abgleich, akteur: wer.name, rolle, kanal: rolle === "mitarbeiter" ? "sakra" : "lohn" });
};
const lena = { name: "Lena Lohn (erfunden)" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  await sSet("plan:week:" + TAG, packWeek(woche()));
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); vi.restoreAllMocks(); });

describe("EXT-20 · ① der Schirm der Sakra-Sicht (rot auf 7b6f59890)", () => {
  const schirm = () => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
    h(Zeiterfassung, { week: WOCHE, sicht: "sakra", heute: MONTAG, eigenesTeam: "NORD-E20",
      drole: "mitarbeiter", schreibRechte: null, anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], conf: {} })));

  it("kein Matrix-Refus « mitarbeiter darf im Bereich „Zeiterfassung“ nicht schreiben » mehr", () => {
    als(SAMI);
    const spion = vi.spyOn(rechteDienst, "fehler");
    const html = schirm();
    expect(spion.mock.calls.filter((c) => c[0] === "zeitbefund" && c[1] === "mitarbeiter")).toEqual([]);
    expect(html).not.toContain("darf im Bereich „Zeiterfassung“ nicht schreiben");
  });

  it("die Ist-Felder seiner Schicht (Sami, Mia) sind offen", () => {
    als(SAMI);
    const html = schirm();
    const felder = html.match(/<input[^>]*data-anker="ze-ist-von"[^>]*>/g) || [];
    expect(felder.length, "zwei Zeilen : Sami und Mia").toBe(2);
    for (const f of felder) expect(f, f).not.toMatch(/disabled/);
  });

  it("die anderen Gesten bleiben dem Mitarbeiter zu (Massengesten, Freigabe)", () => {
    als(SAMI);
    const html = schirm();
    const frei = html.match(/<button[^>]*data-anker="ze-ist-freigeben"[^>]*>/g) || [];
    for (const b of frei) expect(b).toMatch(/disabled/);
  });
});

describe("EXT-20 · ② die Tür istSetzen", () => {
  it("Sakra schreibt für Mia (seine Schicht) und für sich → ok", async () => {
    als(SAMI);
    await ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "16:30");
    await ist("samiSelbst", SAMI, "mitarbeiter", "07:00", "15:30");
    const I = await sGet("state:ist", {});
    expect(I[eKey(TAG, 0, 0, 1)]).toMatchObject({ von: "07:00", bis: "16:30" });
    expect(I[eKey(TAG, 0, 0, 1)].geprueft).toBeUndefined();
  });

  it("Sakra für eine andere Baustelle oder einen anderen Tag → Refus", async () => {
    als(SAMI);
    await expect(ist("olaf", SAMI, "mitarbeiter", "06:00", "15:00")).rejects.toThrow(ZEIT_MA_FREMD);
    await expect(ist("miaTag1", SAMI, "mitarbeiter", "07:00", "17:00")).rejects.toThrow(ZEIT_MA_FREMD);
  });

  it("einfacher MA : eigene ok, die des Sakra → Refus", async () => {
    als(MIA);
    await ist("samiFuerMia", MIA, "mitarbeiter", "07:00", "15:10");
    await expect(ist("samiSelbst", MIA, "mitarbeiter", "07:00", "18:00")).rejects.toThrow(ZEIT_MA_FREMD);
  });

  it("lohn ändert frei und prüft ; danach Sakra und MA → Refus ; lohn weiter frei", async () => {
    als(SAMI);
    await ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "16:30");
    als(lena, "lohn");
    await ist("samiFuerMia", lena, "lohn", "07:00", "16:00", "ok");
    const I = await sGet("state:ist", {});
    expect(I[eKey(TAG, 0, 0, 1)]).toMatchObject({ bis: "16:00", st: "ok", geprueft: { von: lena.name, rolle: "lohn" } });
    als(SAMI);
    await expect(ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "17:00")).rejects.toThrow(ZEIT_MA_GEPRUEFT);
    als(MIA);
    await expect(ist("samiFuerMia", MIA, "mitarbeiter", "07:00", "17:00")).rejects.toThrow(ZEIT_MA_GEPRUEFT);
    als(lena, "lohn");
    await ist("samiFuerMia", lena, "lohn", "07:00", "15:45", "ok");
    expect((await sGet("state:ist", {}))[eKey(TAG, 0, 0, 1)]).toMatchObject({ bis: "15:45" });
  });

  it("der Verlauf zeigt, wer was geändert hat (Sakra, dann lohn)", async () => {
    als(SAMI);
    await ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "16:30");
    als(lena, "lohn");
    await ist("samiFuerMia", lena, "lohn", "07:00", "16:00", "ok");
    const log = JSON.stringify(Object.entries(MEM).filter(([k]) => k.includes("eventlog")).map(([, v]) => v));
    const zeilen = (JSON.parse(log).flat(Infinity) || []).filter((e) => e && e.aktion === "zeitbefund_ist_gesetzt");
    expect(zeilen.map((e) => [e.akteur, e.rolle, e.nachher])).toEqual(expect.arrayContaining([
      [SAMI.name, "mitarbeiter", "07:00–16:30"], [lena.name, "lohn", "07:00–16:00"]]));
  });

  it("ein Profil ohne Abrechnungsrecht (einsatzleiter) prüft nicht — und nimmt die Prüfung mit, wenn es die Zeit ändert", async () => {
    als(lena, "lohn");
    await ist("samiFuerMia", lena, "lohn", "07:00", "16:00", "ok");
    als({ name: "Elias Einsatz (erfunden)" }, "einsatzleiter");
    await ist("samiFuerMia", { name: "Elias Einsatz (erfunden)" }, "einsatzleiter", "07:00", "16:15");
    expect((await sGet("state:ist", {}))[eKey(TAG, 0, 0, 1)].geprueft).toBeUndefined();
    expect(pruefStempel({ rolle: "einsatzleiter", akteur: "x" })).toBe(null);
    expect(pruefStempel({ rolle: "mitarbeiter", akteur: "x" })).toBe(null);
    for (const r of ["lohn", "chefin", "master"]) expect(pruefStempel({ rolle: r, akteur: "x" })).toMatchObject({ rolle: r });
  });
});

describe("EXT-20 · ④ der Lohnbuchhalter sieht drei Werte (Inhaber 28.10) : Soll, Ist Sakra/Team, Ist Lohn", () => {
  it("die Meldung des Sakra liegt neben der Korrektur des Lohn-Managers, der Mitarbeiterin zugeordnet", async () => {
    als(SAMI);
    await ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "16:30");
    als(lena, "lohn");
    await ist("samiFuerMia", lena, "lohn", "07:00", "16:00", "ok");
    const e = (await sGet("state:ist", {}))[eKey(TAG, 0, 0, 1)];
    expect(e).toMatchObject({ von: "07:00", bis: "16:00", meldung: { von: "07:00", bis: "16:30", wer: SAMI.name } });
  });

  it("die Lohn-Sicht zeigt Plan 07:00–15:00, gemeldet 07:00–16:30 durch Sami, Lohn 07:00–16:00", async () => {
    als(SAMI);
    await ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "16:30");
    als(lena, "lohn");
    await ist("samiFuerMia", lena, "lohn", "07:00", "16:00", "ok");
    const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
      h(Zeiterfassung, { week: WOCHE, sicht: "lohn", heute: MONTAG, drole: "lohn", schreibRechte: null,
        anwesen: {}, ist: await sGet("state:ist", {}), durchfuehrung: {}, antraege: [], conf: {} })));
    expect(html).toContain("Ist (Sakra/Team)");
    expect(html).toContain("Ist (Lohn-Manager)");
    const zeile = html.slice(html.indexOf("Mia Mitte"));
    const plan = zeile.indexOf("07:00–15:00"), gemeldet = zeile.indexOf("07:00–16:30");
    expect(plan, "Soll").toBeGreaterThan(-1);
    expect(gemeldet, "Ist Sakra/Team").toBeGreaterThan(plan);
    expect(zeile.slice(gemeldet, gemeldet + 300)).toContain(SAMI.name);
    expect(zeile).toMatch(/value="16:00"/);
    expect(zeile).toContain('data-anker="ze-ist-korrigiert"');
    expect(zeile).toContain('data-anker="ze-ist-geprueft"');
  });
});

describe("EXT-20 · ③ eine Quelle — die Fälle der Server-Bank, dasselbe Urteil", () => {
  // [wer, Fall, geprüft?, erlaubt] — wörtlich die Fälle von
  // src/__tests__/ext20/ext20-zeiterfassung-sakra-pglite.test.js ①–④.
  const TABELLE = [
    [SAMI, ort(0, 0, 1), false, true], [SAMI, ort(0, 0, 0), false, true],
    [SAMI, ort(1, 0, 0), false, false], [SAMI, ort(0, 1, 1), false, false],
    [MIA, ort(0, 0, 1), false, true], [MIA, ort(0, 0, 0), false, false], [MIA, ort(1, 0, 0), false, false],
    [SAMI, ort(0, 0, 1), true, false], [MIA, ort(0, 0, 1), true, false],
    [OLAF, ort(1, 0, 0), false, true], [OLAF, ort(0, 0, 1), false, false],
  ];
  for (const [wer, o, geprueft, erlaubt] of TABELLE) {
    it(`${wer.name} → ${o.bi}/${o.d}/${o.pi}${geprueft ? " (geprüft)" : ""} : ${erlaubt ? "ok" : "Refus"}`, () => {
      const vorher = geprueft ? { von: "07:00", bis: "16:00", geprueft: { von: "Lena", rolle: "lohn" } } : null;
      expect(maZeitFehler({ week: WOCHE, ort: o, wer, vorher }) === "").toBe(erlaubt);
      // und nur über den Namen (ältere Zellen ohne maId)
      expect(maZeitFehler({ week: WOCHE, ort: o, wer: { name: wer.name }, vorher }) === "").toBe(erlaubt);
    });
  }
});
