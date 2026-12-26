// La Machbarkeit à quatre réponses, sur le monde inventé de Musterstadt : le juge de l'app répond, on traduit, et chaque aide est rejouée.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { dossierMachbarkeit, schlimmste, ANTWORT } from "../dossierMachbarkeit1225.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { emptyBlock } from "../../woche.js";
import { welt } from "./_musterstadt-welt.js";

const AN = ["fix:homonyme_1222", "hotfix:abdeckung_1214", "hotfix:machbarkeit_paar_1215", "hotfix:ruhe_wochengrenze_1215"];
beforeAll(() => schalterLeserSetzen(() => Object.fromEntries(AN.map((k) => [k, "an"]))));
afterAll(() => schalterLeserSetzen(null));
const W = "12.10-18.10.26", leer = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
const FUNKTION = { "ma-anna": ["150"], "ma-bernd": ["150"], "ma-carla": ["100"], "ma-dirk": ["100"], "ma-emil": ["100"], "ma-hans": ["100"], "ma-frieda": ["325"], "ma-gustav": ["325"] };
/** posten : { tag: [[fonction, nom?, maId?], …] } → le monde avec Musterstadt posée dans le plan (Kasten 2, 3, …) */
function mit(...kaesten) {
  const w = welt(); w.dokumente.maFunktionen = FUNKTION;
  for (const [ort, posten, uhrzeit = "22:00-06:00"] of kaesten) {
    const b = emptyBlock(); b.titles = Array(7).fill(ort); b.pers = [];
    for (const [d, l] of Object.entries(posten)) { b.days[d] = { ...b.days[d], uhrzeit, kunde: "Muster AG" }; l.forEach(([funktion, gemeldet = "", maId = ""], i) => { while (b.pers.length <= i) b.pers.push(leer()); b.pers[i].perDay[d] = { funktion, gemeldet, maId }; }); }
    w.weeks[0].blocks.push(b);
  }
  return w;
}
const S = (block, tag, mehr = {}) => ({ id: `${W}|${block}|${tag}`, weekTag: W, block, tag, ...mehr });
const eine = (w, s, mehr = {}) => { const r = dossierMachbarkeit({ ...w, schichten: [s], ...mehr }); return { r, z: r.je[s.id] }; };

describe("les quatre réponses", () => {
  it("Bereit : quelqu'un de sûr est libre", () => {
    const { r, z } = eine(mit(["Musterstadt", { 0: [["150 SA"]] }]), S(2, 0));
    expect(z.antwort).toBe(ANTWORT.BEREIT); expect(z.offen).toBe(1); expect(z.satz).toMatch(/^(Anna|Bernd) Muster ist frei\.$/); expect(r.wort).toBe("Bereit"); expect(r.neuLesen).toBe(false);
  });
  it("Bereit : la place tenue ne cherche personne", () => {
    expect(eine(mit(["Musterstadt", { 0: [["150 SA", "Anna Muster", "ma-anna"]] }]), S(2, 0)).z).toMatchObject({ antwort: "bereit", offen: 0, namen: [], satz: "Alle Plätze sind besetzt." });
  });
  it("eingeteilt, aber noch keine Zusage : « Mit Bedingung », nie « Bereit » ; ab drei eine Zahl", () => {
    const w = mit(["Musterstadt", { 0: [["150 SA", "Anna Muster", "ma-anna"]] }]), A = [{ name: "Anna Muster", maId: "ma-anna" }];
    expect(eine(w, S(2, 0, { wartet: A })).z).toMatchObject({ antwort: "bedingung", satz: "Anna Muster muss noch zusagen.", offen: 0 }); expect(eine(w, S(2, 0, { wartet: [] })).z.antwort).toBe("bereit"); expect(eine(w, S(2, 0, { wartet: [{ name: "Wer Anders" }] })).z.antwort).toBe("bereit");
    const drei = ["Anna", "Bernd", "Carla"].map((n) => ["150 SA", `${n} Muster`, `ma-${n.toLowerCase()}`]), alle = drei.map(([, name, maId]) => ({ name, maId })), z = eine(mit(["Musterstadt", { 0: drei }]), S(2, 0, { wartet: alle })).z; if (z.antwort === "bedingung") expect(z.satz).toMatch(/3 Personen müssen noch zusagen/); else expect(z.antwort).not.toBe("bereit");
  });
  it("wer abwesend ist, muss nicht mehr zusagen : nur, wer für ihn kommt (JUMEAU-2)", () => {
    const w = mit(["Musterstadt", { 0: [["150 SA", "Anna Muster", "ma-anna"]] }]); w.antraege = [...(w.antraege || []), { id: "weg-anna", maId: "ma-anna", name: "Anna Muster", typ: "urlaub", von: "2026-10-12", bis: "2026-10-12", status: "genehmigt" }];
    const { z } = eine(w, S(2, 0, { wartet: [{ name: "Anna Muster", maId: "ma-anna" }] })); expect(z.offen).toBe(1); expect(z.satz).not.toMatch(/Anna/); expect(z.satz).toMatch(/Bernd Muster/);
  });
  it("Mit Bedingung : laquelle, et qui la lève", () => {
    const { z } = eine(mit(["Musterstadt", { 2: [["100 SI"], ["100 SI"]] }]), S(2, 2));
    expect(z.antwort).toBe("bedingung"); expect(z.bedingungen).toEqual([{ text: "Dirk Muster muss noch zusagen", dienst: null, wer: "Dirk Muster", name: "Dirk Muster", maId: "ma-dirk" }]); expect(z.namen).toContain("Carla Muster");
  });
  it("Gesperrt : le motif, jamais ceux qui n'ont pas la fonction, et l'aide que le juge confirme", () => {
    const { r, z } = eine(mit(["Musterstadt", { 1: [["325 BÜP"]] }]), S(2, 1));
    expect(z.antwort).toBe("gesperrt"); expect(z.fehlt).toBe(1); expect(z.satz).toMatch(/^Es fehlt 1 × 325 BÜP: /); expect(z.gruende.map((g) => g.grund)).not.toContain("schein_fehlt"); expect(r.zahlen).toEqual({ gesperrt: 1, ungeprueft: 0, bedingung: 0, bereit: 0 });
    // Frieda ne se remplace pas à Beispielhausen : la déplacer ne ferait que bouger le trou ; reste le Nachweis de Gustav
    expect(z.hilfe).toMatchObject({ art: "nachweis", name: "Gustav Beispiel", dienst: "verwaltung" });
  });
  it("Nicht geprüft : une source muette ne donne jamais « Bereit », et elle est nommée", () => {
    const w = mit(["Musterstadt", { 0: [["150 SA"]] }]); w.antraege = null; const { r, z } = eine(w, S(2, 0));
    expect(z).toMatchObject({ antwort: "ungeprueft", satz: "Nicht gelesen: Abwesenheiten.", quellen: ["Abwesenheiten"], gelesenAm: "2026-10-01T09:00:00.000Z" }); expect(r.neuLesen).toBe(true);
    const v = mit(["Musterstadt", { 0: [["150 SA"]] }]); v.verf = null; expect(eine(v, S(2, 0)).z).toMatchObject({ antwort: "ungeprueft", quellen: ["Verfügbarkeit"] });
    expect(eine({ ...welt(), weeks: null }, S(2, 0)).z.quellen).toEqual(["Wochenplan"]); expect(eine(welt(), S(9, 0)).z.satz).toBe("Diese Schicht ist hier nicht geladen.");
  });
  it("Nicht geprüft : sans fonction ou sans heure, on le dit", () => {
    expect(eine(mit(["Musterstadt", { 0: [["", "Anna Muster", "ma-anna"]] }]), S(2, 0)).z.satz).toMatch(/^Funktion fehlt/); expect(eine(mit(["Musterstadt", { 0: [["150 SA"]] }, ""]), S(2, 0)).z.satz).toMatch(/^Uhrzeit fehlt/);
  });
});

describe("compter juste", () => {
  it("une personne libre ne sert pas deux Schichten à la même heure, et le motif dit où elle est prise", () => {
    const w = mit(["Musterstadt", { 3: [["150 SA"]] }], ["Neustadt", { 3: [["150 SA"]] }]), r = dossierMachbarkeit({ ...w, schichten: [S(2, 3), S(3, 3)] });   // jeudi : seul Bernd
    expect(r.zahlen).toMatchObject({ bereit: 1, gesperrt: 1 }); expect(r.satz).toBe("1 bereit · 1 gesperrt"); expect(Object.values(r.je).find((x) => x.antwort === "gesperrt").satz).toMatch(/wird schon gebraucht für (Musterstadt|Neustadt)/);
  });
  it("deux fonctions bloquées dans la même Schicht : une Schicht bloquée", () => {
    const { r, z } = eine(mit(["Musterstadt", { 1: [["325 BÜP"], ["150 SA"], ["150 SA"], ["150 SA"]] }]), S(2, 1)); expect(r.zahlen.gesperrt).toBe(1); expect(z.fehlt).toBe(2); expect(z.hilfe.text).toMatch(/Danach fehlt noch 1\.$/);
  });
  it("qui a refusé n'est plus compté, ni reproposé ; quelqu'un d'une autre firme tient sa place", () => {
    const w = mit(["Musterstadt", { 3: [["150 SA", "Bernd Muster", "ma-bernd"]] }]); expect(eine(w, S(2, 3)).z.antwort).toBe("bereit");
    const { z } = eine(w, S(2, 3, { weg: [{ name: "Bernd Muster", maId: "ma-bernd" }] })); expect(z).toMatchObject({ antwort: "gesperrt", offen: 1 }); expect(z.satz).toMatch(/1 abwesend/);
    expect(eine(mit(["Musterstadt", { 3: [["150 SA", "Firma Fremd"]] }]), S(2, 3)).z).toMatchObject({ antwort: "bereit", offen: 0 });
  });
  it("la solution montrée est jugée, elle, et personne d'autre n'est nommé à sa place ; hors course, le juge choisit", () => {
    const w = mit(["Musterstadt", { 2: [["100 SI"]] }]); expect(eine(w, S(2, 2)).z.namen).toEqual(["Carla Muster"]); expect(eine(w, S(2, 2, { wahl: [{ name: "Dirk Muster", maId: "ma-dirk" }] })).z).toMatchObject({ antwort: "bedingung", namen: ["Dirk Muster"] }); expect(eine(w, S(2, 2, { wahl: [{ name: "Emil Beispiel", maId: "ma-emil" }] })).z.namen).toEqual(["Carla Muster"]);
  });
  it("l'absent du plan libère sa place", () => { expect(eine(mit(["Musterstadt", { 3: [["150 SA", "Anna Muster", "ma-anna"]] }]), S(2, 3)).z).toMatchObject({ antwort: "bereit", offen: 1, namen: ["Bernd Muster"] }); });
  it("deux Kästen au même endroit : chacun compte ses propres places", () => {
    const w = mit(["Musterstadt", { 3: [["150 SA", "Bernd Muster", "ma-bernd"]] }], ["Musterstadt", { 3: [["150 SA"]] }]), r = dossierMachbarkeit({ ...w, schichten: [S(2, 3), S(3, 3)] }); expect(r.je[S(2, 3).id]).toMatchObject({ antwort: "bereit", offen: 0 }); expect(r.je[S(3, 3).id].offen).toBe(1);
  });
  it("la base refuse cette fonction à cette personne : elle n'est ni promise ni « Bereit »", () => {
    const w = mit(["Musterstadt", { 3: [["150 SA"]] }]); w.sd.mitarbeiter.find((m) => m.id === "ma-bernd").gesperrteFunktionen = ["150"]; expect(eine(w, S(2, 3)).z.antwort).toBe("bereit");
    schalterLeserSetzen(() => ({ ...Object.fromEntries(AN.map((k) => [k, "an"])), "plan.sperre_serveur": "ein" })); try { const { z } = eine(w, S(2, 3)); expect(z.antwort).toBe("gesperrt"); expect(z.satz).toMatch(/1 ohne gültigen Nachweis/); expect(z.namen).toEqual([]); } finally { schalterLeserSetzen(() => Object.fromEntries(AN.map((k) => [k, "an"]))); }
  });
  it("la plus mauvaise réponse l'emporte", () => { expect(schlimmste(["bereit", "bedingung"])).toBe("bedingung"); expect(schlimmste(["ungeprueft", "bedingung"])).toBe("ungeprueft"); expect(schlimmste(["gesperrt", "ungeprueft"])).toBe("gesperrt"); expect(schlimmste([])).toBe("ungeprueft"); });
});

describe("le plus petit changement, rejoué", () => {
  const nurHans = (w) => { w.verf["ma-carla"] = { ...w.verf["ma-carla"], "2026-10-12": "nein" }; w.verf["ma-dirk"] = { ...w.verf["ma-dirk"], "2026-10-12": "nein" }; return w; };
  it("l'heure : Hans commence mardi à 06:00 ; finir la Schicht de lundi 30 Min. plus tôt lui rend ses 11 heures", () => {
    const w = nurHans(mit(["Musterstadt", { 0: [["100 SI"]] }, "11:30-19:30"])), { z } = eine(w, S(2, 0)); expect(z.antwort).toBe("gesperrt"); expect(z.hilfe).toMatchObject({ art: "uhrzeit", name: "Hans Beispiel", minuten: 30, neu: "11:30-19:00" }); expect(z.hilfe.text).toBe("Ende 30 Min. früher (19:00), dann passt die Ruhezeit von Hans Beispiel.");
  });
  it("quand il faudrait couper plus de la moitié de la Schicht, demander passe avant", () => { const { z } = eine(nurHans(mit(["Musterstadt", { 0: [["100 SI"]] }, "14:00-22:00"])), S(2, 0)); expect(z.hilfe).toMatchObject({ art: "uhrzeit", minuten: 180 }); const y = eine(nurHans(mit(["Musterstadt", { 0: [["100 SI"]] }, "16:00-24:00"])), S(2, 0)).z; expect(y.hilfe.art).toBe("fragen"); });
  it("déplacer : seulement quand un autre prend vraiment la place d'origine", () => {
    const w = mit(["Musterstadt", { 3: [["150 SA"]] }], ["Nordheim", { 3: [["100 SI", "Bernd Muster", "ma-bernd"]] }]); const { z } = eine(w, S(2, 3));
        expect(z.hilfe).toMatchObject({ art: "umsetzen", name: "Bernd Muster", von: [{ ort: "Nordheim" }] }); expect(z.hilfe.text).toMatch(/^Bernd Muster von Nordheim umsetzen, dort kann .+ übernehmen\.$/);
  });
  it("sans aide possible, rien n'est inventé ; mitHilfe: false ne cherche pas", () => {
    const w = mit(["Musterstadt", { 3: [["150 SA"]] }]); w.antraege.push({ id: "a-2", typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-bernd", name: "Bernd Muster", von: "2026-10-15", bis: "2026-10-15" }); expect(eine(w, S(2, 3)).z).toMatchObject({ antwort: "gesperrt", hilfe: null });
    expect(eine(mit(["Musterstadt", { 1: [["325 BÜP"]] }]), S(2, 1), { mitHilfe: false }).z.hilfe).toBe(null);
  });
  it("ein freies Fahrzeug gibt keine Person : die Hilfe sagt, wer danach noch fehlt", () => {
    const id = S(2, 3).id, w = (n) => { const x = mit(["Musterstadt", { 3: Array(n).fill(["150 SA"]) }]); x.antraege.push({ id: "a-2", typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-bernd", name: "Bernd Muster", von: "2026-10-15", bis: "2026-10-15" }); return x; }, mittel = { [id]: { gruende: [{ grund: "fahrzeug", text: "Fahrzeug fehlt.", loesbar: false }], quellen: [] } };
    expect(eine(w(1), S(2, 3), { mittel }).z.hilfe).toMatchObject({ art: "fahrzeug", bleibt: 1, text: expect.stringMatching(/ Danach fehlt noch 1 Person\.$/) }); expect(eine(w(2), S(2, 3), { mittel }).z.hilfe.text).toMatch(/ Danach fehlen noch 2 Personen\.$/);
    const frei = eine(mit(["Musterstadt", { 3: [["150 SA"]] }]), S(2, 3), { mittel }).z.hilfe; expect(frei.text).not.toMatch(/Danach/); expect(frei.bleibt).toBeUndefined();
  });
  it("rien n'est écrit dans le plan reçu", () => { const w = mit(["Musterstadt", { 1: [["325 BÜP"]] }]), v = JSON.stringify(w); eine(w, S(2, 1)); expect(JSON.stringify(w)).toBe(v); });
});
