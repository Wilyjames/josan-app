// ============================================================
//  RETEST 3.5.2 (c) · Zeiterfassung — Ersatzweg PGlite/Schirm (Koordinator PR #20 6474343483) :
//  Weg (c) gegen Staging scheitert an der gestellten Uhr (Sitzung « abgelaufen »). Diese Bank fährt
//  den Ablauf (1)–(3) am SCHIRM, mit derselben Welt wie ext20-sakra-schreibt-fuer-seine-schicht :
//   (1) Sami (heute Sakra NORD) trägt Mias Ist-Zeit ein → gespeichert ;
//   (2) Sami für Olaf (SUED) → Refus ;
//   (3) lohn korrigiert → gespeichert, Stempel « geprüft » ; am Sakra-Schirm ist Mias Zeile danach
//       NUR LESEN (Feld gesperrt), seine eigene bleibt offen ; Lohn-Sicht : Soll · Ist (Sakra) · Ist (Lohn).
//  Kopf (Welt, Hilfen) wörtlich aus der EXT-20-Bank übernommen. DONNÉES INVENTÉES.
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
const { emptyBlock, packWeek, unpackWeek } = await import("../../../lib/woche.js");
const { eKey } = await import("../adapter.js");
const { zeitbefundRepository } = await import("../repository.js");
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


const schirm = async (sicht, drole) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
  h(Zeiterfassung, { week: WOCHE, sicht, heute: MONTAG, ...(sicht === "sakra" ? { eigenesTeam: "NORD-E20" } : {}),
    drole, schreibRechte: null, anwesen: {}, ist: await sGet("state:ist", {}), durchfuehrung: {}, antraege: [], conf: {} })));
const feld = (html, name) => { const z = html.slice(html.indexOf(name)); return (z.match(/<input[^>]*data-anker="ze-ist-von"[^>]*>/) || [""])[0]; };

describe("RETEST 3.5.2 · (1)–(3) am Schirm", () => {
  it("(1) Sakra trägt die Ist-Zeit des Kollegen derselben Schicht ein → gespeichert", async () => {
    als(SAMI);
    await ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "16:30");
    const e = (await sGet("state:ist", {}))[eKey(TAG, 0, 0, 1)];
    expect(e && (e.meldung || e)).toMatchObject({ von: "07:00", bis: "16:30" });
  });
  it("(2) Sakra für einen MA einer anderen Baustelle → abgelehnt, nichts gespeichert", async () => {
    als(SAMI);
    await expect(ist("olaf", SAMI, "mitarbeiter", "06:00", "15:00")).rejects.toBeTruthy();
    expect((await sGet("state:ist", {}))[eKey(TAG, 1, 0, 0)]).toBeUndefined();
  });
  it("(3) lohn korrigiert → gespeichert, « geprüft » ; Sakra-Schirm danach nur lesend ; Lohn-Sicht drei Werte", async () => {
    als(SAMI); await ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "16:30");
    als(lena, "lohn"); await ist("samiFuerMia", lena, "lohn", "07:00", "16:00", "ok");
    const e = (await sGet("state:ist", {}))[eKey(TAG, 0, 0, 1)];
    expect(e).toMatchObject({ bis: "16:00", geprueft: { rolle: "lohn" } });
    als(SAMI);
    await expect(ist("samiFuerMia", SAMI, "mitarbeiter", "07:00", "17:00")).rejects.toBeTruthy();
    const sakra = await schirm("sakra", "mitarbeiter");
    expect(feld(sakra, "Mia Mitte"), "Mias Feld ist da").toMatch(/^<input/); expect(feld(sakra, "Sami Sakra"), "Samis Feld ist da").toMatch(/^<input/);
    expect(feld(sakra, "Mia Mitte"), "Mias Zeile nach der Prüfung").toMatch(/disabled/);
    expect(feld(sakra, "Sami Sakra"), "Samis eigene Zeile bleibt offen").not.toMatch(/disabled/);
    als(lena, "lohn");
    const lohn = await schirm("lohn", "lohn");
    for (const k of ["Plan", "Ist (Sakra/Team)", "Ist (Lohn-Manager)"]) expect(lohn).toContain(k);
    expect(lohn.slice(lohn.indexOf("Mia Mitte"))).toContain('data-anker="ze-ist-geprueft"');
  });
});
