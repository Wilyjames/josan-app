// MA-1 (24.12.2026) — ce que le Teamleiter dit depuis le chantier : trente phrases posées au téléphone, celles qui rataient. Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
const an = vi.hoisted(() => ({ wert: true }));
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => an.wert }));
vi.mock("../../lib/assistent/wissen/fragen/schalter.js", async (o) => ({ ...(await o()), fragenAn: () => true }));
const { unterwegs, ausNebensatz } = await import("../../modules/assistent/unterwegs.js"); const { katalogOrdre } = await import("../../lib/assistent/katalogOrdre1224.js"); const { emptyBlock } = await import("../../lib/woche.js");

const JETZT = new Date("2026-12-24T05:00:00Z");   // Donnerstag
const zelle = (name, id) => ({ gemeldet: name, maId: id, funktion: "100 SI", abgerechnet: "", abMaId: "" });
const block = (titel, zeit, leute) => { const b = emptyBlock(); b.titles = Array(7).fill(titel); b.days = b.days.map((d, i) => ({ ...d, uhrzeit: i < 5 ? zeit : "" })); b.pers = leute.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i < 5 ? zelle(n, id) : zelle("", ""))) })); return b; };
const MA = [["Dario Beispiel", "m1"], ["Kira Vorlage", "m3"], ["Ida Fantasius", "m2"]].map(([name, id]) => ({ id, name }));
const WELT = { data: { weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [block("Beispielhausen Bf", "07:00-15:00", [["Dario Beispiel", "m1"], ["Ida Fantasius", "m2"]]), block("Musterstadt Gbf", "06:00-14:00", [["Kira Vorlage", "m3"]])] }], stammdaten: { mitarbeiter: MA } }, antraege: [], wissen: {} };
const u = (q, { drole = "teamleiter", faden = [], welt = WELT } = {}) => unterwegs(q, { welt, kontext: { drole, person: { name: "Emil Leitung", maId: "m9" } }, faden, jetzt: JETZT });
const texte = (r) => r.f.saetze.map((s) => s.text), chips = (r) => r.f.vorschlaege.map((v) => v.text), fragen = (r) => r.f.vorschlaege.map((v) => v.frage), nach = (q, a) => u(a, { faden: [{ id: "a", text: q, f: u(q).f }] });
beforeEach(() => { an.wert = true; });

describe("Wily: der Teamleiter spricht von der Baustelle", () => {
  it("« Meld den Müller krank » : jamais MA Krankmeldung", () => {
    for (const q of ["Meld den Müller krank", "Melde bitte Dario Beispiel krank", "Trag Kira Vorlage morgen krank ein", "Sag allen Bescheid, dass wir später kommen", "Schick dem Team die Adresse"]) expect(katalogOrdre(q), q).toBeNull();
    expect(katalogOrdre("Melde mich krank") === null || katalogOrdre("Melde mich krank").satz).toBeTruthy();
    expect(texte(u("Meld den Müller krank"))).toEqual(["Den Namen „Müller“ finde ich nicht.", "Wer ist krank? Sag bitte Vor- und Nachnamen."]); expect(nach("Meld den Müller krank", "Dario Beispiel").f.saetze[0].text).toBe("Dario Beispiel ist heute noch nicht als abwesend eingetragen.");
    expect(texte(u("Meld Dario Beispiel krank"))[0]).toBe("Dario Beispiel ist heute noch nicht als abwesend eingetragen."); expect(u("Melde Dario Beispiel krank").satz).toBe("Dario Beispiel ist heute krank"); expect(u("Melde mich krank").satz).toMatch(/^Frag die (?:Verwaltung|Geschäftsführung): Ich bin krank\./u); expect(u("Meld mich für morgen krank").satz).toMatch(/: Ich bin morgen krank\./u);   // MA-3 25.12 : le formulaire n'existe pas au bureau, le « Ja » ne faisait rien
  });
  it("une nouvelle à tous : quelle équipe, et la phrase reste juste", () => {
    const r = u("Sag allen Bescheid, dass wir morgen eine Stunde früher anfangen"); expect(chips(r)).toEqual(["Beispielhausen Bf", "Musterstadt Gbf"]); expect(fragen(r)[0]).toBe("Schick dem Team von Beispielhausen Bf am 25.12.2026 eine Nachricht: Wir fangen morgen eine Stunde früher an.");
    const a = u("Schick dem Team die Adresse"), s = u(fragen(a)[1]); expect(s.f.saetze.at(-1).text).toBe("Was soll ich schreiben?"); expect(u("Tor Nord, Übungsweg 7", { faden: [{ id: "b", text: "x", f: s.f }] }).satz).toBe("Schick dem Team von Musterstadt Gbf am 24.12.2026 eine Nachricht: Tor Nord, Übungsweg 7.");
    expect(ausNebensatz("dass wir morgen später losfahren")).toBe("wir fahren morgen später los"); expect(ausNebensatz("dass ihre Stunden fehlen")).toBe("deine Stunden fehlen"); expect(ausNebensatz("dass sein Lohn freigegeben ist")).toBe("dein Lohn ist freigegeben"); expect(u("Schreib allen, die noch nicht bestätigt haben")).toBeNull();
  });
  it("quand et où on commence", () => {
    for (const q of ["Wann fangen wir morgen an?", "Wo müssen wir morgen hin?", "Wann geht es morgen los?"]) expect(texte(u(q)), q).toEqual(["Morgen beginnt die Arbeit je nach Baustelle.", "Musterstadt Gbf: 06:00 Uhr, 1 Person.", "Beispielhausen Bf: 07:00 Uhr, 2 Personen."]);
    expect(texte(u("Wann fangen wir am Samstag an?"))[0]).toMatch(/keine Schicht/); expect(texte(u("Wann fangen wir morgen an?", { welt: { data: { weeks: [] } } }))[0]).toMatch(/nicht gelesen/); expect(u("Wo arbeiten wir nächste Woche?").satz).toMatch(/^⇢plan-f50 /);
  });
  it("il manque quelqu'un : la Einsatzleitung est demandée ; qui planifie voit qui est libre", () => {
    const r = u("Ich brauche noch zwei Leute morgen"); expect(texte(r)[0]).toBe("Verstanden, morgen fehlen zwei Leute."); expect(fragen(r)[0]).toBe("Weise der Einsatzleitung eine Aufgabe zu: Für Beispielhausen Bf am 25.12.2026 fehlen noch zwei Leute. Bitte einteilen, bis 24.12.2026");
    expect(texte(u("Uns fehlt ein Mann"))[0]).toBe("Verstanden, heute fehlt ein Mann."); expect(fragen(u("Ich brauche noch zwei Leute morgen", { drole: "einsatzleiter" }))).toEqual(["Wer hat am 25.12.2026 frei?"]); const w = { ...WELT, data: { ...WELT.data, stammdaten: { mitarbeiter: [...MA, { id: "m7", name: "Nova Frei" }, { id: "m8", name: "Piet Weg" }, { id: "m10", name: "Alt Fort", ausgetreten: "2026-01-01" }] } }, antraege: [{ name: "Piet Weg", maId: "m8", typ: "krank", status: "eingereicht", von: "2026-12-24", bis: "2026-12-24" }] };
    expect(texte(u("Wer kann heute Nacht einspringen?", { welt: w }))).toEqual(["Heute ist 1 Person ohne Schicht.", "Nova Frei.", "Ruhezeit und Nachweise sind hier nicht geprüft."]); expect(texte(u("Wer kann heute einspringen?", { welt: { ...w, antraege: null } })).join(" ")).toMatch(/Piet Weg.*Abwesenheiten sind gerade nicht gelesen/);
     expect(u("Wer kann für ihn einspringen")).toBeNull();
  });
  it("fini, heures, matériel, carburant, congé", () => {
    expect(texte(u("Wir sind fertig um vier"))).toEqual(["Verstanden, ihr seid fertig.", "Feierabend meldet jeder selbst in seiner App.", "Welches Team soll ich an den Feierabend erinnern?"]); expect(nach("Wir sind fertig um vier", "Musterstadt").satz).toMatch(/^Schick dem Team von Musterstadt Gbf am 24\.12\.2026 eine Nachricht: Bitte meldet/);
    expect(texte(u("Trag für alle acht Stunden ein"))[0]).toBe("Die Stunden trägt jeder selbst in seiner App ein."); expect(texte(u("Die Schienenzange fehlt"))[0]).toBe("Verstanden: Schienenzange fehlt."); expect(nach("Die Schienenzange fehlt", "ja").satz).toBe("Weise der Materialwirtschaft eine Aufgabe zu: Schienenzange fehlt, bitte Ersatz bereitstellen, bis 24.12.2026");
    expect((u("Das Funkgerät ist kaputt") || { satz: "" }).satz).toMatch(/^$|^Weise der Materialwirtschaft eine Aufgabe zu: Das Funkgerät ist kaputt/);   // MA-3 25.12 : beim Teamleiter wird daraus gleich die Aufgabe ; Z1 : oder der Satz öffnet selbst die Karte « Defekt melden »
     expect(nach("Wir brauchen Diesel", "ja").satz).toMatch(/^Weise der Kraftstoffabteilung/); expect(u("Ich will nächste Woche Urlaub").satz).toBe("Melde Urlaub");
  });
  it("une question ouverte n'avale pas une nouvelle Meldung ; ce qui répond à la question reste une réponse", () => {
    expect(texte(nach("Das Auto springt nicht an", "Wir stehen im Stau"))[0]).toBe("Verstanden, ihr kommt später."); expect(texte(nach("Das Auto springt nicht an", "XX-UE 101"))).toEqual(texte(u("Kaputt ist das Fahrzeug XX-UE 101")));
  });
  it("Wie viele Leute fehlen morgen? : une question au plan, jamais une annonce", () => { const r = u("Wie viele Leute fehlen morgen?"); expect(r.f).toBeUndefined(); expect(r.satz).toMatch(/^⇢plan-f50 /); });
  it.each(["Wer fehlt heute?", "Die Rechnung fehlt", "Der Vertrag fehlt", "Mir fehlt eine Unterschrift", "Zeig mir die Stunden", "Trag die fehlenden Stundensätze ein", "Wer hat keinen Urlaub mehr?", "Der Plan ist fertig", "Die LN sind fertig", "Ich bin mit dem Bericht fertig", "Hat jemand den Tankbeleg?",
    "Wir brauchen den Tankbeleg", "Wie viel Diesel haben wir verbraucht?", "Erinnere alle, die noch nicht bestätigt haben", "Schick allen eine Nachricht: Frohe Tage", "Welches Material fehlt auf der Baustelle?", "Wann ist der nächste TÜV?", "Personal", "Danke"])("%s : le chemin d'hier", (q) => expect(u(q)).toBeNull());
  it("clé AUS : rien ne change", () => { an.wert = false; expect(u("Wir brauchen Diesel")).toBeNull(); });
});
