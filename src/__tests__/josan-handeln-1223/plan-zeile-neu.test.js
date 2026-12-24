// S2 24.12 — sans ligne libre, Wily en ajoute une, comme à la main ; la clé éteinte, la porte refuse comme hier. Monde inventé.
import { it, expect, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { planSchreibenTuer, planSchichtVorbereiten, wocheMitZeile } from "../../lib/assistent/planTuer.js"; import { planZuruecknehmenTuer } from "../../lib/assistent/planZurueck.js";
const K = {}; const z = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o }), sieben = (f) => Array.from({ length: 7 }, f);
const STAMM = { mitarbeiter: [{ id: "m1", name: "Enno Sandmark", funktion: "150 SA" }, { id: "m2", name: "Bruno Probe" }, { id: "m3", name: "Cleo Muster", funktionen: ["100 SI", "150 SA"] }] }, JETZT = new Date("2026-12-24T12:00:00+01:00"), ja = () => ({ erlaubt: true, gruende: [] });
const woche = (pers) => ({ tag: "2026-KW53", monday: "2026-12-28", blocks: [{ titles: sieben(() => "Testdorf"), days: sieben(() => ({ uhrzeit: "06:00-14:00", status: "" })), pers }] });
const voll = () => ({ perDay: sieben(() => z({ funktion: "150 SA", gemeldet: "Bruno Probe", maId: "m2" })) }), frei = (f) => ({ perDay: sieben(() => z({ funktion: f })) });
const host = (w, log = []) => ({ weeks: () => [w], anzeige: () => 0, stammdaten: () => STAMM, darf: ja, jetzt: () => JETZT, updateWeek: (_, mut) => mut(w), logEreignis: async (e) => { log.push(e); }, bestaetigt: async () => false });
const A = (x = {}) => ({ was: "plane", person: "Enno Sandmark", ort: "Testdorf", zeit: { iso: "2026-12-28" }, von: "Mia Master", ...x });
beforeEach(() => { K["josan:zwilling_eins_1223"] = "an"; schalterLeserSetzen(() => K); });

it("Schicht pleine : une ligne de plus, avec la fonction de la personne ; le retour vide la ligne", async () => {
  const w = woche([voll()]), log = []; const r = await planSchreibenTuer(host(w, log))(A()); expect(r.ok).toBe(true); expect(w.blocks[0].pers).toHaveLength(2); expect(w.blocks[0].pers[1].perDay[0]).toMatchObject({ gemeldet: "Enno Sandmark", maId: "m1", funktion: "150 SA" }); expect(w.blocks[0].pers[1].perDay[1].gemeldet).toBe(""); expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Bruno Probe"); expect(log[0].aktion).toBe("schicht_zugewiesen");
  const zu = await planZuruecknehmenTuer(host(w, log))({ ergebnis: r, von: "Mia Master" }); expect(zu.ok).toBe(true); expect(w.blocks[0].pers[1].perDay[0]).toEqual(z());
});
it("la fonction dite gagne ; sans fonction connue, Wily demande ; plusieurs lignes libres : celle de la personne", () => {
  const p = (args, pers) => planSchichtVorbereiten({ weeks: [woche(pers)], args: A(args), stammdaten: STAMM, darf: ja, jetzt: JETZT, zeileNeu: true });
  expect(p({ funktion: "SI" }, [voll()])).toMatchObject({ ok: true, neueZeile: true, funktion: "100 SI", pi: 1 }); expect(p({ person: "Cleo Muster" }, [voll()]).funktion).toBe("100 SI"); expect(p({ person: "Enno Sandmark" }, [frei("100 SI"), frei("150 SA")])).toMatchObject({ pi: 1, ok: true }); expect(p({ person: "Enno Sandmark" }, [frei("100 SI"), frei("325 BÜP")]).refus.code).toBe("mehrere_zeilen");
  const l = p({ person: "Enno Sandmark" }, [voll(), frei("")]); expect(l).toMatchObject({ ok: true, pi: 1, funktion: "150 SA", patch: { funktion: "150 SA", gemeldet: "Enno Sandmark" }, vorherFelder: { funktion: "" } }); expect(l.neueZeile).toBeUndefined();
  const ohne = planSchichtVorbereiten({ weeks: [woche([frei("")])], args: A({ person: "Bruno Probe" }), stammdaten: STAMM, darf: ja, jetzt: JETZT, zeileNeu: true }); expect(ohne.refus.code).toBe("funktion_fehlt");
});
it("la porte de qualification juge aussi la ligne neuve ; clé éteinte : comme hier", async () => {
  const w = woche([voll()]); await expect(planSchreibenTuer({ ...host(w), darf: () => ({ erlaubt: false, gruende: [{ code: "x", text: "Schein fehlt" }] }) })(A())).rejects.toMatchObject({ code: "x" }); expect(w.blocks[0].pers).toHaveLength(1);
  delete K["josan:zwilling_eins_1223"]; await expect(planSchreibenTuer(host(w))(A())).rejects.toMatchObject({ code: "keine_zeile" });
  const v = { neueZeile: true, bi: 0, tag: 0, funktion: "150 SA" }; expect(wocheMitZeile(w, v).blocks[0].pers).toHaveLength(2); expect(w.blocks[0].pers).toHaveLength(1);
});
it("versetzen dans une Schicht pleine : ligne neuve là-bas, et le retour remet tout ; fonction d'habitude", async () => {
  const w = woche([{ perDay: sieben(() => z({ funktion: "150 SA", gemeldet: "Bruno Probe", maId: "m2" })) }]); w.blocks.push({ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00", status: "" })), pers: [{ perDay: sieben((_, d) => z(d < 2 ? { funktion: "100 SI", gemeldet: "Enno Sandmark", maId: "m1" } : {})) }] }); const vorher = JSON.stringify(w.blocks[1]);
  const r = await planSchreibenTuer(host(w))({ was: "versetze", person: "Enno Sandmark", iso: "2026-12-28", ziel: "Testdorf", von: "Mia Master" }); expect(r.ok).toBe(true); expect(w.blocks[0].pers[1].perDay[0]).toMatchObject({ gemeldet: "Enno Sandmark", funktion: "100 SI" }); expect(w.blocks[1].pers[0].perDay[0].gemeldet).toBe("");
  const zu = await planZuruecknehmenTuer(host(w))({ ergebnis: r, von: "Mia Master" }); expect(zu.ok).toBe(true); expect(JSON.stringify(w.blocks[1])).toBe(vorher); expect(w.blocks[0].pers[1].perDay[0].gemeldet).toBe("");
  const da = planSchichtVorbereiten({ weeks: [w], args: A({ ort: "Testdorf" }), stammdaten: STAMM, darf: ja, jetzt: JETZT, zeileNeu: true }); expect(da.refus.code).toBe("doppelt"); expect(da.refus.text).toContain("Verschieb Enno Sandmark am 28.12.2026 nach Testdorf");
  expect(planSchichtVorbereiten({ weeks: [w], args: A({ person: "Bruno Probe", ort: "Hanau", zeit: { iso: "2026-12-29" } }), stammdaten: STAMM, darf: ja, jetzt: JETZT, zeileNeu: true }).refus.code).toBe("doppelt");
});
