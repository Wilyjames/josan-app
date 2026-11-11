// REV-LN 1111 · P062-6 et P062-7 (parcours 062) — l'écran LN-Management rendu.
//  P062-6 : une note de refus sans espace (lien collé) reste dans la carte
//           (`overflow-wrap: anywhere`) — avant : 4217 px pour une carte de 962.
//  P062-7 : le badge « Ausgabe · Rückgabe » compte la semaine AFFICHÉE ; les
//           Rückgaben « zu prüfen » d'autres semaines se disent à part
//           (« +N in anderen Wochen ») — avant : badge 2, vue ouverte « 0 zu prüfen ».
//  Données inventées.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { emptyBlock } from "../../lib/woche.js";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";
import { lnAusgabeRueckgabe, rueckgabeZuPruefen } from "../../modules/ln/ausgabeRueckgabe.js";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });

const SAKRA = { id: "ma-x", name: "Xaver Erfunden" };
function woche(tag, monday) {
  const b = emptyBlock();
  for (let d = 0; d < 2; d++) {
    b.titles[d] = "BÜ Erfunden";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Fwd", anr: "A-62" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 2 ? "150 SA" : "", gemeldet: d < 2 ? SAKRA.name : "", abgerechnet: "", auto: "" })) }];
  return { tag, monday, blocks: [b] };
}
const W45 = woche("02.11-08.11.26", new Date("2026-11-02T00:00:00.000Z").toISOString());
const W46 = woche("09.11-15.11.26", new Date("2026-11-09T00:00:00.000Z").toISOString());
const rendre = (weeks, week, lnState, lnZiel = null) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
  createElement(LnManagementView, { data: { weeks, stammdaten: { mitarbeiter: [SAKRA] } }, week, wi: weeks.indexOf(week), lnState,
    setLnState: () => {}, updateWeek: () => {}, msgs: [], setMsgs: () => {}, toast: () => {}, akteur: "LN-Management", drole: "lnb", lnZiel })));

const DEPOT = { st: "hochgeladen", quelle: "sakra", wer: SAKRA.name, fileId: "f1", fname: "ln.pdf", ts: "2026-11-03T08:00:00.000Z" };

describe("P062-7 · le badge dit ce que la vue ouverte montre", () => {
  it("unit : une Rückgabe « zu prüfen » de la KW 45 compte « andere » quand la KW 46 est affichée", () => {
    const ar = lnAusgabeRueckgabe([W45, W46], { "02.11-08.11.26|0|0": DEPOT });
    expect(ar.rueckgabe.filter((e) => e.status === "zurueck")).toHaveLength(1);
    expect(rueckgabeZuPruefen(ar.rueckgabe, W46.monday)).toEqual({ hier: 0, andere: 1 });
    expect(rueckgabeZuPruefen(ar.rueckgabe, W45.monday)).toEqual({ hier: 1, andere: 0 });
  });
  it("écran : semaine 46 affichée — pas de badge « 1 », mais « +1 in anderen Wochen »", () => {
    const h = rendre([W45, W46], W46, { "02.11-08.11.26|0|0": DEPOT });
    expect(h).toContain('data-anker="ln-ar-andere-wochen"');
    expect(h).toMatch(/\+1 in anderen Wochen/);
    expect(h).not.toMatch(/Rückgaben zu prüfen">1</);
  });
  it("écran : semaine 45 affichée — le badge dit 1", () => {
    const h = rendre([W45, W46], W45, { "02.11-08.11.26|0|0": DEPOT });
    expect(h).toMatch(/Rückgaben zu prüfen">1</);
    expect(h).not.toContain('data-anker="ln-ar-andere-wochen"');
  });
});

describe("P062-6 · une note de refus sans espace reste dans la carte", () => {
  it("la note porte overflow-wrap:anywhere", () => {
    const note = "https://beispiel.invalid/" + "x".repeat(600);
    const h = rendre([W45], W45, { "02.11-08.11.26|0|0": { ...DEPOT, st: "abgelehnt", grundId: "unleserlich", motiv: "Unleserlich", note, anzahlAblehnungen: 1, pruefTs: "2026-11-04T08:00:00.000Z" } },
      { key: "02.11-08.11.26|0|0", t: 1 });
    const i = h.indexOf(note);
    expect(i, "la note est rendue").toBeGreaterThan(0);
    const avant = h.slice(Math.max(0, h.lastIndexOf("<div", i)), i);
    expect(avant).toMatch(/overflow-wrap:anywhere/);
  });
});
