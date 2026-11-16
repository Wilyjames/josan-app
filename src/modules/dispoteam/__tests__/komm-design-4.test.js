// 08.11.2026 · KOMM-DESIGN-4 — fils de chantier dans la liste Team, en-tête des Anträge tiré des droits, box-sizing de la palette.
import { describe, it, expect } from "vitest";
import { chatZeilen } from "../komm/kommAnsicht.js";
import { antragRegeln, antragZeile } from "../komm/kommRubriken.js";
import { TEAM_KOLLISION_CSS } from "../../../styles/team-kollision.js";
import { teamSombre, regeln } from "../../../styles/team-sombre.js";

const JETZT = new Date(2026, 10, 12, 10, 0).getTime();
const iso = (h, m) => new Date(2026, 10, 12, h, m).toISOString();

describe("komm-design-4", () => {
  it("un fil de chantier (wochenFaeden) devient une ligne : titre, dernier message, non-lus ; l'archivé tombe sous Archiviert", () => {
    const z = chatZeilen({ jetzt: JETZT, archiv: false, baustellen: [
      { faden: { id: "k1", baustelle: "BS-014 Nordring" }, letzte: { ts: iso(6, 58), wer: "MA-17", text: "Signalhorn fehlt." }, u: 1 },
      { faden: { id: "k2", baustelle: "Alt", archiviert: true }, letzte: null, u: 0 }] });
    const bs = z.find((x) => x.id === "bs:k1");
    expect(bs).toMatchObject({ titel: "BS-014 Nordring", wer: "MA-17: ", pv: "Signalhorn fehlt.", tm: "06:58", u: 1, konvId: "k1", ikone: "site" });
    expect(z.some((x) => x.id === "bs:k2")).toBe(false);
  });
  it("Anträge : « Du entscheidest » et qui décide chaque type viennent des droits injectés, groupés", () => {
    const r = antragRegeln("chefin", { entscheidet: (d, t) => t !== "tausch", entscheider: (t) => (t === "krank" ? ["einsatzleiter", "chefin"] : ["chefin"]),
      label: (d) => ({ chefin: "Geschäftsführung", einsatzleiter: "Einsatzleitung" }[d]) });
    expect(r.meine).toEqual(["Urlaub / Abwesenheit", "Krankmeldung (AU)", "Vorschuss", "Mitarbeitergespräch", "Sonstiger Antrag"]);
    expect(r.regeln[0]).toMatch(/^Urlaub, Vorschuss, .* und Sonstiges: Geschäftsführung$/);
    expect(r.regeln).toContain("Krankmeldung: Einsatzleitung oder Geschäftsführung");
    expect(r.regeln.some((x) => x.startsWith("Schicht-Tausch: Geschäftsführung, nachdem der Kollege zugesagt hat"))).toBe(true);   // KOMM-DESIGN-6 : à part, comme la palette
  });
  it("KOMM-DESIGN-6 · Anträge : la ligne des règles de l'image, mot pour mot, sur la matrice du monde komm", () => {
    const R = { urlaub: ["chefin", "master"], krank: ["einsatzleiter", "chefin"], tausch: ["einsatzleiter"], vorschuss: ["lohn", "chefin", "master"], gespraech: ["chefin", "master"], sonstige: ["master", "chefin"] };
    const L = { chefin: "Geschäftsführung", master: "Administrator", einsatzleiter: "Einsatzleitung", lohn: "Lohnbuchhaltung", teamleiter: "Teamleiter" };
    const r = antragRegeln("chefin", { entscheidet: (d, k) => (R[k] || []).includes(d), entscheider: (k) => R[k] || [], label: (d) => L[d] });
    expect(r.regeln.join(" · ")).toBe("Urlaub, Mitarbeitergespräch und Sonstiges: Geschäftsführung oder Administrator · Krankmeldung: Einsatzleitung oder Geschäftsführung · "
      + "Schicht-Tausch: Einsatzleitung, nachdem der Kollege zugesagt hat · Vorschuss: Lohnbuchhaltung, Geschäftsführung oder Administrator. Der Teamleiter entscheidet keine Anträge.");
  });
  it("sombre : chaque texte --tm-nacht/--grund de la palette reçoit sa jumelle [data-theme=dark] sur --tinte, @media gardé ; le reste non", () => {
    const css = ".teamapp .a{color:var(--tm-nacht);margin:0}\n@media (min-width:0px){.teamapp.teamapp .m.me .bub{background:var(--tm-nacht);color:var(--grund)}}\n.teamapp .b{background-color:var(--tm-nacht)}";
    expect(regeln(css)).toHaveLength(3);
    expect(teamSombre(css).split("\n")).toEqual(["[data-theme=dark] .teamapp .a{color:var(--tinte)}",
      "@media (min-width:0px){[data-theme=dark] .teamapp.teamapp .m.me .bub{color:var(--tinte)}}"]);
    expect(TEAM_KOLLISION_CSS).toContain("[data-theme=dark] .teamapp .row .nm{color:var(--tinte)}");
  });
  it("Antrag : le jour ET l'heure, comme la palette (Heute 06:58 · Gestern 18:40 · Mo. 17:20)", () => {
    const tm = (d) => antragZeile({ id: "a", typ: "urlaub", erstellt: d.toISOString() }, JETZT).tm;
    expect([tm(new Date(2026, 10, 12, 6, 58)), tm(new Date(2026, 10, 11, 18, 40)), tm(new Date(2026, 10, 9, 17, 20))]).toEqual(["Heute 06:58", "Gestern 18:40", "Mo. 17:20"]);
  });
  it("la remise à zéro des collisions rend le border-box de la palette (all:revert le perdait)", () => {
    expect(TEAM_KOLLISION_CSS).toMatch(/\{all:revert;box-sizing:border-box\}/);
  });
});
