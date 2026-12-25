// Die falschen Zahlen vom 24.12.2026 (Prüfung Z0, Blick von COORD2) : jede einmal gerechnet, damit sie nie wiederkommt. Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { afterEach, describe, expect, it } from "vitest";
import { frag, id, mit, text } from "./hilfe-neu-1224.js"; import { welt } from "./welt.js"; import { schalterLeserSetzen } from "../../../../schalterKarte.js"; import { setBestaetigungsTor } from "../../../../woche.js";
const kopf = (d, t, w) => frag(d, t, w).antwort.kopf, zahlIn = (s) => +(/([\d.]+(?:,\d+)?) (?:Std|Stunden|h\b)/.exec(s) || [])[1].replace(".", "").replace(",", ".");
afterEach(() => schalterLeserSetzen(() => ({})));
describe("Zahlen, die einmal falsch waren", () => {
  it("eine ganz geladene Woche ist nie « mindestens », auch wenn ihr Montag ein Datum ist", () => {
    const w = welt(), d = { ...w, data: { ...w.data, weeks: w.data.weeks.map((k) => ({ ...k, monday: new Date(k.monday) })) } };
    for (const x of [w, d]) { const k = kopf("chefin", "Wie viele Schichten sind diese Woche geplant?", x); expect(k).toMatch(/^KW 51 .*: \d+ Schichten von \d Personen\.$/); expect(k).not.toContain("Mindestens"); }
    expect(kopf("chefin", "Wie viele Schichten hatten wir im letzten Quartal?", d)).not.toContain("KW 51");
  });
  it("die Stunden der Woche : zwei Leser, eine Zahl", () => { const a = zahlIn(kopf("chefin", "Wie viele Stunden sind diese Woche geplant?")), b = zahlIn(kopf("chefin", "Wie viele Stunden hat diese Woche jeder gearbeitet, zusammen?")); expect(a).toBeGreaterThan(0); expect(b).toBeLessThanOrEqual(a); });
  it("die letzte Erhöhung : der Tag, der neue und der alte Satz ; ohne das Recht nichts", () => {
    for (const d of ["lohn", "chefin", "master"]) for (const t of ["Wann war die letzte Lohnerhöhung von Max Muster?", "Wann hat Max Muster zuletzt mehr Geld bekommen?"]) expect([d, t, kopf(d, t)]).toEqual([d, t, expect.stringMatching(/^Max Muster bekommt seit 01\.10\.2026 .*16,50 €.*15,80 €/)]);
    for (const d of ["einsatzleiter", "verwaltung", "statistiker"]) expect(text(frag(d, "Wann war die letzte Lohnerhöhung von Max Muster?") || {}), d).not.toMatch(/€/);
    expect(kopf("lohn", "Ist der Lohn von Max Muster schon bezahlt?")).not.toContain("je Stunde");
  });
  it("ein Mensch zählt einmal, auch wenn sein Name zweimal anders geschrieben ist", () => {
    const w = welt(), weeks = JSON.parse(JSON.stringify(w.data.weeks)), k51 = weeks.find((k) => k.tag === "KW51"), n = +/(\d+) Person/.exec(kopf("chefin", "Wer arbeitet am Donnerstag?"))[1];
    for (const b of k51.blocks) for (const p of b.pers || []) p.perDay = (p.perDay || []).map((z, d) => (z && z.name === "Max Muster" && d === 3 && b === k51.blocks[0] ? { ...z, name: "Max  Muster" } : z));
    expect(+/(\d+) Person/.exec(kopf("chefin", "Wer arbeitet am Donnerstag?", { ...w, data: { ...w.data, weeks } }))[1]).toBe(n);
  });
  it("« Wer hat abgesagt » : ein Ja, dem eine Absage folgte, ist ein Nein", () => {
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} }); schalterLeserSetzen(() => ({ "planung:absage_im_plan_1223": "an" }));
    const conf2 = { "KW51_max muster": { schichten: { "b0:t3:p0": { st: "bestaetigt", ts: "2026-12-12T08:00:00Z" } } } }, stand = (absagen) => mit("bestStand", { conf: {}, conf2, absagen });
    const w = (a) => { const x = welt(), m = stand(a); return { ...x, fragen: new Proxy({}, { get: (_, n) => (n === "bestStand" ? { wert: { conf: {}, conf2, absagen: a }, stand: "2026-12-16T09:59:50" } : m.fragen[n]) }) }; };
    expect(kopf("chefin", "Wer hat diese Woche abgesagt?", w([]))).toContain("Niemand hat eine Schicht abgesagt");
    expect(text(frag("chefin", "Wer hat diese Woche abgesagt?", w([{ from: "ma", maId: "m1", text: "✋ ABSAGE · Bahnhof Muster · Donnerstag 17.12.26: Grund", ts: "2026-12-15T06:00:00Z" }])))).toMatch(/1 Schicht ist abgesagt[\s\S]*Max Muster: Donnerstag, 17\.12\.2026/);
  });
  it("TÜV « bis Ende Februar » ist alles ab heute", () => { const t = text(frag("fuhrpark", "Bei welchen Fahrzeugen läuft der TÜV bis Ende Februar ab?")); expect(t).toContain("MU-ST 1"); expect(t).toContain("bis 28.02.2027"); });
  it("ein Budget, das niemand eingetragen hat, ist nie « 100 Prozent übrig »", () => expect(kopf("chefin", "Wie viel ist vom Budget bei Muster-Projekt noch übrig?")).toContain("Es ist kein Budget eingetragen"));
  it("gefragt wird das Offene, nicht das Besetzte", () => { expect(id(frag("chefin", "Welche Dienste sind am Donnerstag offen?"))).toBe("plan-f6"); expect(id(frag("chefin", "Wie viele Anträge warten auf mich?"))).toBe("pers-f6"); });
  it("wie es um eine Baustelle steht : heute, Zusagen, was danach kommt", () => { const e = frag("chefin", "Wie steht es um Bahnhof Muster?"); expect(id(e)).toBe("plan-f47"); expect(text(e)).toMatch(/^Bahnhof Muster, Heute: /); });
  it("ein Name, den niemand kennt, wird gesagt", () => { for (const t of ["Ist Krause heute abwesend?", "Wie viele Stunden hat krause diesen Monat?"]) expect(kopf("chefin", t)).toMatch(/finde ich nicht/i); });
  it("ohne das Recht auf Gesundheit steht kein Name einer Untersuchung in der Liste der Nachweise", () => { for (const d of ["chefin", "verwaltung", "qm", "master"]) expect(JSON.stringify(frag(d, "Welche Nachweise laufen bald ab?"))).not.toMatch(/GEHEIM|Bahnarzt/); });
});
