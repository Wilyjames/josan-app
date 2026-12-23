import { describe, it, expect } from "vitest";
import { modell, QUELLEN } from "../wochenplan.js";
import { opt, ohne, vertragPruefen, obj, bed, gesten, ohneQuelle, GELESEN } from "./_welt.js";
const M = modell(opt()), S = (bi, d) => obj(M, `schicht:2026-12-14:${bi}-${d}`);

describe("Wochenplan : « Steht die Woche? »", () => {
  it("tient le contrat, chaque Schicht à son jour", () => {
    vertragPruefen(M); expect(M.objekte).toHaveLength(10);   // 8 Schichten, 2 absences approuvées
   
    expect(S(0, 2)).toMatchObject({ stufe: "bestaetigung", name: "Gleis Nord", unter: "16.12.2026, 07:00–15:30", kurz: "Mi · Zusage fehlt", bild: { nacht: false, steht: false, leute: ["da", "offen"] } }); expect(M.achse.stufen[2].name).toBe("Bestätigung");
    expect(M.antwort).toMatch(/^Nein: \d+ Schichten können/);
  });
  it("une Schicht vide : bloquée, sa cause, son responsable, son délai, ses heures, les personnes libres, et la geste pour la remplir", () => {
    const o = S(1, 3);
    expect(o).toMatchObject({ zustand: "blockiert", grund: "Besetzt: niemand eingeteilt.", verantwortlich: "Einsatzleitung", frist: "17.12.2026", stunden: null });   // 20:00–04:00 passe minuit
    expect(gesten(o)).toEqual(["besetzen"]);
    expect(bed(o, "ersatz").name).toBe("Ersatz: 2 Personen an diesem Tag frei (Nachweise hier nicht geprüft)");   // Dora, Emil ; Cem est absent
  });
  it("absent, refus, deux Schichten en même temps : dits un par un, sans motif", () => {
    const o = S(2, 3);
    expect(bed(o, "anwesend")).toMatchObject({ zustand: "blockiert", name: "Abwesend: Cem Celik" });
    expect(bed(o, "bestaetigt").name).toBe("Bestätigt: Cem Celik hat abgelehnt");
    expect(bed(o, "doppelt").name).toBe("Doppelt eingeteilt: Bert Beispiel, gleichzeitig auf Gleis Nord");
    expect(gesten(o)).toEqual(["ersatz"]);
  });
  it("à confirmer de nouveau, Einweisung prévue : offen, et la geste nachfassen", () => {
    const o = S(0, 2);
    expect(o.zustand).toBe("offen"); expect(bed(o, "bestaetigt").name).toBe("Bestätigt: 1 von 2, 1 nach einer Änderung neu zu bestätigen");
    expect(bed(o, "einweisung")).toMatchObject({ zustand: "offen", name: "Einweisung: geplant" }); expect(bed(o, "fahrt").name).toBe("Fahrt: 1 Person mit Auto");
    expect(gesten(o)).toEqual(["bestaetigung", "einweisung"]);
  });
  it("passée : durchgeführt et Nachweis comptent ; rien ne propose de la remplir", () => {
    const mo = S(0, 0), di = S(0, 1);
    expect(bed(mo, "durchgefuehrt").zustand).toBe("ok"); expect(bed(mo, "nachweis").name).toBe("Leistungsnachweis: eingereicht, noch nicht geprüft"); expect(mo.verantwortlich).toBe("LN-Management"); expect(gesten(mo)).toEqual(["ln_pruefen"]);
    expect(gesten(di)).toEqual(["feststellen", "ln_anfordern"]); expect(di.frist).toBeNull();
  });
  it("storniert : aucun geste, aucune heure ; complète et confirmée : ok", () => {
    expect(S(3, 4)).toMatchObject({ zustand: "ohne", stunden: null, gesten: [], grund: "Storniert: die Schicht findet nicht statt." });
    expect(S(3, 5)).toMatchObject({ zustand: "ok", grund: null, verantwortlich: null }); expect(gesten(S(3, 5))).toEqual(["oeffnen"]);
  });
  it("un Leistungsnachweis refusé n'empêche aucune Schicht d'avoir lieu : il est dit à part", () => {
    const zahl = (m) => Number((/^Nein: (\d+)/.exec(m.antwort) || [])[1]), g = { ...GELESEN, lnStaende: [...GELESEN.lnStaende, { montag: "2026-12-14", bi: 3, d: 5, st: "abgelehnt", motiv: "Übung", am: "2026-12-16" }] }, N = modell(opt({ gelesen: g }));
    expect(obj(N, "schicht:2026-12-14:3-5")).toMatchObject({ zustand: "blockiert", stufe: "nachweis" });
    expect(zahl(N)).toBe(zahl(M)); expect(N.antwort).toMatch(/ 1 Leistungsnachweis ist abgelehnt\.$/);
  });
  it("Sollbesetzung : ce qui manque est nommé et compté en heures", () => {
    const weeks = structuredClone(GELESEN.weeks); weeks[1].blocks[3].soll = [{ funktion: "150 SA", anzahl: 1 }, { funktion: "100 SI", anzahl: 2 }];
    const o = obj(modell(opt({ gelesen: { ...GELESEN, weeks } })), "schicht:2026-12-14:3-5");
    expect(o.zustand).toBe("blockiert"); expect(o.grund).toMatch(/es fehlt 2 × 100 SI/); expect(o.stunden).toBe(8); expect(o.fuenf.geplant).toContain("2 Posten offen (16 Std.)");   // « geplant » = les personnes nommées, comme l'écran ; les places vides à part
     expect(gesten(o)).toEqual(["besetzen"]);
  });
  it("une lecture tombée n'est jamais « ok »", () => {
    ohneQuelle(modell, ["bestaetigungen", "sperren", "durchfuehrung", "lnStaende", "lnDigital", "mitarbeiter"]);
    for (const q of ["bestaetigungen", "sperren"]) expect(obj(modell(opt({ gelesen: ohne(q) })), "schicht:2026-12-14:3-5").zustand).toBe("ohne");
    expect(QUELLEN).toContain("bestaetigungen");
  });
  it("les droits : sans écran, pas de geste ; sans droit d'écrire, on regarde seulement ; un autre profil ne voit aucun nom", () => {
    expect(gesten(obj(modell(opt({ gelesen: { ...GELESEN, darfSchreiben: [] } })), "schicht:2026-12-14:1-3"))).toEqual(["oeffnen"]);
    expect(JSON.stringify(modell(opt({ profil: null })))).not.toMatch(/Anna|Bert|Cem/);
  });
  it("une semaine sans plan le dit", () => { const L = modell(opt({ kw: "2027-W05" })); expect(L.objekte).toEqual([]); expect(L.leer).toBe("In der KW 5 ist keine Schicht geplant."); });
});
