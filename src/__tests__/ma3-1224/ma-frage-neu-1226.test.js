// MA-3 · 26.12.2026 (Ordre von COORD) : Fragen des Mitarbeiters, die keine Antwort hatten. Erfundene Sätze (neue-klassen-1226.tsv, ohne Blick in die Prüfung geschrieben) und erfundene Daten.
import { readFileSync } from "node:fs"; import { describe, it, expect } from "vitest";
import { maFrageNeu, teamStundenFrage, MA_OHNE } from "../../lib/assistent/maFrageNeu1226.js"; import { maErinnern } from "../../modules/assistent/voll1224/maErinnern1226.js";
import { gehoertRichten } from "../../lib/assistent/gehoert1225.js"; import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js"; import { id, text, mit } from "../../lib/assistent/wissen/fragen/__tests__/hilfe-neu-1224.js"; import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const L = readFileSync(new URL("./neue-klassen-1226.tsv", import.meta.url), "utf8").split("\n").filter(Boolean).map((z) => z.split("\t")), g = (s) => gehoertRichten(s, { draussen: true });
const was = (k, s) => (k === "plan-f73" ? (teamStundenFrage(s) ? k : null) : maFrageNeu(s)), soll = (k) => (k === "nix" ? null : k === "ma-f90" ? null : k);
describe("was gefragt ist", () => {
  it("die Sätze daneben (Vorschuss beantragen, krank melden, Überstunden zählen) bleiben, wo sie sind", () => { for (const [k, s] of L.filter(([k]) => k === "nix")) { expect(was(k, g(s)), s).toBe(null); expect(teamStundenFrage(g(s)), s).toBe(false); } });
  it("keine Klasse nimmt die Sätze einer anderen, und der grösste Teil trifft", () => {
    const je = {}; for (const [k0, s] of L) { const k = k0.replace("ma_w:", ""); if (k === "nix" || k === "josan-wache") continue; const r = was(k, g(s)); je[k] = (je[k] || 0) + (r === k ? 1 : 0); expect([k, null], `${s} → ${r}`).toContain(r); }
    expect(Object.keys(je).length).toBe(13); for (const [k, n] of Object.entries(je)) expect(n, k).toBeGreaterThan(39);
  });
  it("im Büro und als Auftrag ist es keine solche Frage", () => { for (const s of ["Ich möchte 200 Euro Vorschuss", "Schreib dem Büro: darf ich den Sprinter fahren", "Ich hatte gerade einen Unfall", "Schick meinen Leistungsnachweis", "Mein Kollege ist gestürzt und blutet", "Erinner mich jeden Abend an die Schicht"]) expect(maFrageNeu(s), s).toBe(null); });
  it("jeder Schlüssel hat seinen ehrlichen Satz", () => { for (const k of new Set(L.map(([k]) => k).filter((k) => k.startsWith("ma_w:")))) expect(MA_OHNE[k.slice(5)], k).toHaveLength(2); });
});
describe("Erinnern", () => {
  const jetzt = new Date("2026-12-24T09:00:00+01:00");
  it.each([["erinner mich um 14 uhr an den schlüssel", "Erinnere mich am 24.12.2026 um 14:00 Uhr: Schlüssel"], ["erinnere mich morgen um 6 an die stiefel", "Erinnere mich am 25.12.2026 um 06:00 Uhr: Stiefel"], ["erinner mich um 8 an den schlüssel", "Erinnere mich am 25.12.2026 um 08:00 Uhr: Schlüssel"], ["erinner mich montag um halb sieben an den helm", "Erinnere mich am 28.12.2026 um 06:30 Uhr: Helm"], ["erinner mich in 20 minuten an den anruf", "Erinnere mich in 20 Minuten: Anruf"], ["erinner mich am zweiten januar um fünf an den bus", "Erinnere mich am 02.01.2027 um 05:00 Uhr: Bus"], ["erinner mich heute abend ans handy laden", "Erinnere mich am 24.12.2026 um 19:00 Uhr: Handy laden"], ["setz mir einen alarm für zwanzig uhr dreißig", "Erinnere mich am 24.12.2026 um 20:30 Uhr: Die Zeit ist um"]])("%s", (s, e) => expect(maErinnern(s, { jetzt })).toBe(e));
  it("ohne Zeit fragt Wily nach, er rät keine", () => expect(maErinnern("erinnere mich nach feierabend an die wäsche", { jetzt })).toBe(null));
});
const ich = { drole: null, person: { name: "Max Muster", maId: "m1" } }, frag = (t, w = welt(), k = ich) => fragenStellen(t, k, { ...w, maWochen: (w.data || welt().data).weeks }, { roh: t.replace(/^⇢\S+\s/u, "") });
describe("was die App weiss (heute ist Mittwoch, der 16.12.2026)", () => {
  it("eingecheckt : ja mit Uhrzeit, nein, kein fremder Eintrag", () => {
    const F = "⇢ma-f44 bin ich heute eingecheckt"; const a = frag(F, mit("maVorOrt", { checkins: [], anwesen: {} })); expect(id(a)).toBe("ma-f44"); expect(text(a)).toMatch(/noch nicht eingecheckt|keine Schicht von dir/); expect(frag(F, mit("maVorOrt", null)).antwort.gemessen).toBe(false);
    expect(text(a)).toContain("Nein, für Bahnhof Muster bist du noch nicht eingecheckt."); expect(text(frag(F, mit("maVorOrt", { checkins: [{ zuweisungRef: "KW51:0:2:m1", am: "2026-12-16T04:52:00Z" }], anwesen: {} })))).toContain("Ja, du bist eingecheckt: Bahnhof Muster, Vor Ort seit 05:52 Uhr.");
  });
  it("letzter freier Tag, Sonntag, Tage am Stück", () => {
    const a = frag("⇢ma-f45 wann hatte ich zuletzt frei"); expect(id(a)).toBe("ma-f45"); expect(text(a)).toContain("Zuletzt hattest du am Sonntag, 13.12.2026 frei."); expect(text(a)).not.toContain("kann ich hier nicht ordnen");
    expect(text(frag("⇢ma-f45 wann war mein letzter freier sonntag"))).toMatch(/Sonntag/); expect(text(frag("⇢ma-f45 wie lange arbeite ich schon am stück"))).toContain("Du arbeitest 3 Tage am Stück, heute mitgezählt."); expect(text(frag("⇢ma-f45 wann hatte ich das letzte wochenende frei"))).toContain("12.12.2026 und 13.12.2026");
  });
  it("Meldung : der Stand und die Antwort des Büros ; keine da : gesagt", () => {
    const F = "⇢ma-f46 was ist aus meiner meldung geworden", l = [{ id: "a", status: "beantragt", am: "2026-12-10T08:00:00Z", text: "Neue Schuhe", antwort: "" }, { id: "b", status: "genehmigt", am: "2026-12-14T08:00:00Z", text: "Weste zu klein", antwort: "Liegt im Lager." }];
    const a = text(frag(F, mit("maMeldungen", l))); expect(a).toContain("Deine letzte Meldung (vom 14.12.2026, „Weste zu klein“) ist erledigt."); expect(a).toContain("Antwort vom Büro: Liegt im Lager."); expect(a).toContain("Neue Schuhe"); expect(text(frag(F, mit("maMeldungen", [])))).toContain("kein Anliegen eingetragen"); expect(frag(F, mit("maMeldungen", null)).antwort.gemessen).toBe(false);
  });
  it("Teamleiter : die eingetragenen Stunden seines Teams, nie die geplanten aller Baustellen", () => {
    const tl = { drole: "teamleiter", person: { name: "Max Muster", maId: "m1" }, akte: { id: "m1", name: "Max Muster" } }, z = (ist) => mit("teamZeiten", { zeit: () => ({ netto: 480, ist, weg: false }) }), F = "⇢plan-f73 wie viele stunden hat mein team gestern gearbeitet";
    expect(text(frag(F, z(true), tl))).toContain("Dienstag, 15.12.2026: Dein Team hat 8 h gearbeitet."); expect(text(frag(F, z(false), tl))).toContain("noch keine Ist-Zeit eingetragen. Geplant sind 8 h."); expect(text(frag("⇢plan-f73 stunden team am donnerstag", z(true), tl))).toContain("kommt erst noch"); expect(frag(F, mit("teamZeiten", null), tl).antwort.gemessen).toBe(false);
  });
  it("Unfall : eingetragen, Berufsgenossenschaft, noch auf dem Handy, keiner da", () => {
    const F = "⇢ma-f47 Ist mein Unfall eingetragen?", u = { am: "2026-12-10T09:00:00Z", baustelle: "Beispielhausen Bf", bg: "", bgAm: "" };
    expect(text(frag(F, mit("maUnfaelle", { liste: [u], wartet: 0 })))).toMatch(/Ja, dein Unfall vom 10\.12\.2026, Beispielhausen Bf ist eingetragen\.[\s\S]*noch nicht eingetragen/); expect(text(frag(F, mit("maUnfaelle", { liste: [{ ...u, bg: "erstattet", bgAm: "2026-12-12" }], wartet: 0 })))).toContain("gemeldet am 12.12.2026");
    expect(text(frag(F, mit("maUnfaelle", { liste: [], wartet: 1 })))).toContain("noch auf deinem Handy"); expect(text(frag(F, mit("maUnfaelle", { liste: [], wartet: 0 })))).toContain("kein Unfall eingetragen"); expect(frag(F, mit("maUnfaelle", null)).antwort.gemessen).toBe(false);
  });
});
