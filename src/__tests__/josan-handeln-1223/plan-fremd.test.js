// S2 24.12 — un ordre du plan chez un profil qui ne l'écrit pas : Wily dit qui le fait et propose de le lui donner, sans ouvrir un écran sans un mot. Rien de vrai.
import { describe, it, expect, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js";
import { ansichtenVon, DROLE_LABEL } from "../../lib/roles.js"; import { darf } from "../../modules/assistent/handelnBueroHilfe.js"; import { weitergeben } from "../../modules/assistent/voll1224/werMacht.js";
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const jetzt = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }] }, weeks: [] } };
const karte = async (s, drole) => { const kontext = { drole, person: { name: "Eva Test" } }, b = bueroBefehl(s, { welt, kontext, jetzt }); return b && bueroLesen(b, { welt, kontext, jetzt }); };
const ORDRES = ["Kopiere Musterstadt Gbf Montag, den 28.12. auf Samstag, den 02.01.", "Fülle die offenen Posten der KW 53", "Kopiere die Woche 1 auf die Woche 2", "Plane Testdorf BÜ vom 28.12. bis 30.12. von 7 bis 15 Uhr mit einer SA und zwei SI"];
describe("les ordres du plan, profil par profil", () => {
  it("qui n'écrit pas le plan : « Das macht die Einsatzleitung », et un bouton qui le lui donne ; qui l'écrit : sa carte", async () => {
    let fremd = 0, eigen = 0;
    for (const drole of Object.keys(DROLE_LABEL).filter((d) => d !== "mitarbeiter")) for (const s of ORDRES) {
      const k = await karte(s, drole), schreibt = (ansichtenVon(drole) || []).includes("plan") && darf(["plan"], { drole }); expect(k, `${drole} · ${s}`).toBeTruthy();
      if (schreibt) { eigen += 1; expect(k.blockiert, drole).not.toBe(true); continue; }
      fremd += 1; expect(k.blockiert).toBe(true); const t = JSON.stringify(k.antwort); expect(t, drole).toContain("Das macht die Einsatzleitung"); expect(t, drole).toContain(drole === "qm" ? "Frag die Einsatzleitung: " : "Weise der Einsatzleitung eine Aufgabe zu: ");
    }
    expect(fremd).toBeGreaterThan(0); expect(eigen).toBeGreaterThan(0);
  });
  it("S2 25.12 : « Such einen Ersatz » sans le droit du plan dit qui le fait, aussi chez qui a les Abwesenheiten (la chaîne n'y montrait personne) ; « An den Fuhrpark », pas « An der »", () => {
    expect(bueroBefehl("Such einen Ersatz für Max Muster am 28.12.", { welt, kontext: { drole: "teamleiter" }, jetzt }).buero).toMatchObject({ id: "plan-fremd", fremd: true });
    expect(JSON.stringify(weitergeben({ ansichten: ["fzwartung"], recht: ["fuhrpark"] }, { satz: "Leg einen Termin an", kontext: { drole: "lohn" }, jetzt }))).toContain("An den Fuhrpark");
  });
  it("« Lade … zur App ein » chez qui n'en a pas le droit : qui le fait", async () => { const k = await karte("Lade Max Muster zur App ein", "teamleiter"); expect(k.blockiert).toBe(true); expect(JSON.stringify(k.antwort)).toContain("Das macht "); });
  it("Schreibrecht, Sicherung : seul l'Administrator ; jamais un service qui ne peut pas", async () => {
    for (const q of ["Gib der Rolle Fuhrpark das Schreibrecht für Material", "Spiel eine Sicherung ein."]) for (const drole of ["lnb", "teamleiter", "chefin"]) { const t = JSON.stringify((await karte(q, drole)).antwort); expect(t, `${drole} · ${q}`).toContain("Das macht der Administrator."); expect(t).toContain("An den Administrator"); expect(t).toContain("Weise dem Administrator eine Aufgabe zu: "); expect(t).not.toContain("Teamleitung"); }
  });
  it("« Soll ich es weitergeben? » : « Ja » donne la tâche, « Nein » ne fait rien ; plusieurs services : « An wen? », puis le service", async () => {
    const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), f = (g, satz) => weitergeben(g, { satz, kontext: { drole: "lnb" }, jetzt }), sagt = (q, a) => unterwegs(q, { welt, kontext: { drole: "lnb" }, faden: [{ id: "x", text: "Plane das", f: a }], jetzt });
    const eins = f({ ansichten: ["fzwartung"], recht: ["fuhrpark"] }, "Leg einen Termin an"); expect(eins.vorschlaege).toHaveLength(1);
    expect(sagt("Ja", eins)).toEqual({ satz: eins.vorschlaege[0].frage }); expect(sagt("Ja, bitte", eins).satz).toBe(eins.vorschlaege[0].frage); expect(JSON.stringify(sagt("Nein", eins))).toContain("ich mache nichts");
    const zwei = { ...eins, vorschlaege: [{ text: "An die Einsatzleitung", frage: "A" }, { text: "An die Verwaltung", frage: "B" }] }, r = sagt("Ja", zwei); expect(JSON.stringify(r.f)).toContain("An wen?"); expect(r.f.vorschlaege).toHaveLength(2); expect(sagt("Verwaltung", r.f)).toEqual({ satz: "B" });
  });
  it("QM schlägt vor, es weist nicht zu : die Frage an die Abteilung statt einer Sackgasse", async () => {
    const { NUR_VORSCHLAG_ROLLEN } = await import("../../modules/koordination/logic.js"), { NUR_FRAGEN } = await import("../../modules/assistent/voll1224/werMacht.js"); expect([...NUR_FRAGEN]).toEqual([...NUR_VORSCHLAG_ROLLEN]);
    const a = await karte("Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis 12.01.2099", "qm"), f = a.antwort.vorschlaege[0].frage; expect(f).toBe("Frag die Verwaltung: Könnt ihr das bitte übernehmen? Vertrag prüfen, bis 12.01.2099"); expect(bueroBefehl(f, { welt, kontext: { drole: "qm" }, jetzt }).buero.id).toBe("fragen");
    const b = await karte("Lade Max Muster zur App ein", "qm"); expect(JSON.stringify(b.antwort)).toContain("Frag die "); expect(JSON.stringify(b.antwort)).not.toContain("Weise ");
  });
  it("Krankmeldung : wer die Anträge nicht schreibt, gibt sie weiter, statt nach dem Ja vom Server abgelehnt zu werden", async () => {
    const { darfAbwesenheitErfassen } = await import("../../modules/abwesenheit/ohneSchirm1224.js"); for (const d of ["unterkunft", "fahrgemeinschaft", "fuhrpark", "qm"]) expect(darfAbwesenheitErfassen(d), d).toBe(false); for (const d of ["master", "chefin", "einsatzleiter", "verwaltung", "lohn"]) expect(darfAbwesenheitErfassen(d), d).toBe(true);
  });
  it("ein Schaden liegt immer in der Vergangenheit : « Panne am 22.12. » braucht kein Jahr", async () => {
    const { tagAuchVorbei } = await import("../../modules/assistent/voll1224/haus-hilfe.js"), j = new Date("2026-12-24T10:00:00Z"); expect(tagAuchVorbei("Panne am 22.12.", j, { vorbei: true })).toEqual({ tag: "2026-12-22" }); expect(tagAuchVorbei("Panne am 30.12.", j, { vorbei: true })).toEqual({ tag: "2025-12-30" });
    expect(tagAuchVorbei("am 22.12.", j)).toEqual({ tag: "2026-12-22" }); expect(tagAuchVorbei("am 05.01.", j)).toEqual({ tag: "2027-01-05" }); expect(tagAuchVorbei("am 01.08.", j)).toEqual({ unklar: true });
  });
});
