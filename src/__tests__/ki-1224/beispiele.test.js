// S5 · 24.12.2026 — Ce que l'IA reçoit : les phrases du profil les plus proches, chacune lue par Wily, sans aucun nom ; ce qu'il fait de sa réponse.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vorratFuer, beispieleFuer, naechsteFragen, gefuellt, KI_NAH } from "../../lib/ki/beispiele1224.js";
import { kiAnfrage, kiAntwortLesen } from "../../lib/ki/kiVertrag.js"; import { kiUmschreiben, kiZuruecksetzen } from "../../modules/assistent/ki.js"; import { kiNachdenken, auswahlAntwort, kiOffen } from "../../modules/assistent/kiFluss.js";
import { frageStellen } from "../../lib/assistent/faktenraum.js"; import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js"; import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { ALLE_FRAGEN, darfFrage } from "../../lib/assistent/wissen/fragen/index.js"; import { domaenenFuer } from "../../lib/assistent/wissen/stellen.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
const K = { "josan:wissen_voll_1213": "an", "josan:zwilling_eins_1223": "an" }, ktx = (d) => ({ drole: d, person: { name: "Muster Anna" } });
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); await fragenTuerLaden(); }); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
const mitNamen = (s) => s.replace(/⟦P1⟧/g, "Max Muster").replace(/⟦P2⟧/g, "Beispiel Ben").replace(/⟦B1⟧/g, "Bahnhof Muster").replace(/⟦K1⟧/g, "Muster AG").replace(/⟦G1⟧/g, "200 €");
/** Lues par les phrases courtes de l'app montée (unterwegs.js), pas par le Faktenraum seul. */
const UNTERWEGS = new Set(["Was kostet uns die Woche?", "Was ist heute wichtig?", "Was ist diese Woche schiefgelaufen?", "Ist mein Team vollständig?", "Was liegt im Papierkorb?"]);
describe("les phrases du catalogue", () => {
  it("chaque question donnée à l'IA est une question que Wily lit", () => {
    const W = welt(), schlecht = vorratFuer(ktx("master")).liste.filter((x) => !x.ordre && /\?$/.test(x.satz) && !UNTERWEGS.has(x.satz)).filter((x) => kiOffen(frageStellen(mitNamen(x.satz), ktx("master"), W))).map((x) => x.satz);
    expect(schlecht).toEqual([]);
  }, 120000);   // 25.12 : le catalogue a grandi, 22 s sur une machine chargée ; le délai, pas la mesure
  it("seulement les questions du profil ; le Mitarbeiter n'a que les siennes ; aucun nom, que des jetons", () => {
    for (const d of ["fuhrpark", "lohn", "teamleiter"]) { const da = new Set(vorratFuer(ktx(d)).liste.map((x) => x.satz)), frei = new Set(ALLE_FRAGEN.filter((e) => darfFrage(e.id, ktx(d))).map((e) => gefuellt(e.satz)).concat(domaenenFuer(ktx(d)).map((x) => x.beispiel))); for (const e of ALLE_FRAGEN) if (!frei.has(gefuellt(e.satz)) && !e.id.startsWith("ma-") && da.has(gefuellt(e.satz))) expect.fail(`${d}: ${e.satz}`); }
    expect(vorratFuer(null).liste.map((x) => x.satz)).toContain("Wo schlafe ich?"); expect(vorratFuer(null).liste.map((x) => x.satz)).not.toContain("Wie hoch ist der Umsatz?");
    for (const d of [null, "master"]) for (const x of vorratFuer(ktx(d)).liste) expect(x.satz).not.toMatch(/Muster\b|Hanau/);
  });
  it.each([["Wer hockt morgen in ⟦B1⟧ rum?", "Wer kommt morgen nach ⟦B1⟧?"], ["Schmeiß ⟦P1⟧ morgen raus", "Nimm ⟦P1⟧ morgen aus dem Plan."], ["Kto jutro pracuje?", "Wer arbeitet morgen?"], ["wer hat noch kein bet", "Wer hat für den Plan noch keine Unterkunft?"], ["welche leistngsnachweise feln", "Welche Leistungsnachweise fehlen diese Woche?"]])("« %s » : « %s » est dans le lot", (q, satz) => {
    const l = beispieleFuer(q, ktx("master")); expect(l).toHaveLength(KI_NAH); expect(new Set(l).size).toBe(KI_NAH); expect(l).toContain(satz);
  });
  it("personne n'a compris : au plus deux questions, sans nom à donner ; hors sujet : rien", () => { for (const q of ["bla bla xyz", "Erzähl mir einen Witz", "Haben wir genug auf der hohen Kante?"]) expect(naechsteFragen(q, ktx("master")), q).toEqual([]); const l = naechsteFragen("irgendwas mit den tankbelegen und so", ktx("master")); expect(l.length).toBeGreaterThan(0); expect(l.length).toBeLessThanOrEqual(2); expect(l.join()).not.toMatch(/⟦/); });
});
describe("l'aller et le retour", () => {
  it("sans profil : les modèles d'hier ; avec le profil : 38 phrases proches ; le nom reste à la maison", async () => {
    kiZuruecksetzen(); const raus = []; const aufruf = async (b) => { raus.push(b); return { data: { art: "auswahl", saetze: ["Ist ⟦P1⟧ morgen frei?", "Nimm ⟦P1⟧ morgen aus dem Plan."] } }; }, woerter = { personen: ["Max Muster"], baustellen: [], kunden: [] };
    const r = await kiUmschreiben("max morgen weg", { woerter, aufruf, kontext: ktx("master") }); expect(raus[0].beispiele).toHaveLength(KI_NAH); expect(JSON.stringify(raus[0])).not.toMatch(/max/i); expect(r.auswahl).toEqual(["Ist Max Muster morgen frei?", "Nimm Max Muster morgen aus dem Plan."]);
    expect(kiAnfrage({ frage: "x" }).beispiele.length).toBe(18);
  });
  it("« auswahl » avec un jeton inventé : il ne reste qu'une phrase", () => { expect(kiAntwortLesen({ art: "auswahl", saetze: ["A?", "⟦P9⟧?"] }, "x")).toEqual({ art: "umschreibung", satz: "A?" }); });
  it("deux lectures : « Meinst du … oder …? » et deux boutons, rien n'est fait", async () => {
    const f = auswahlAntwort(["Ist Max frei?", "Nimm Max aus dem Plan."], "de"); expect(f.saetze[0].text).toBe("Meinst du „Ist Max frei?“ oder „Nimm Max aus dem Plan“?"); expect(f.vorschlaege.map((v) => v.ersetzen)).toEqual(["Ist Max frei?", "Nimm Max aus dem Plan."]);
    let faden = [], gestellt = 0; const nichts = () => {}; await kiNachdenken({ ki: async () => ({ auswahl: ["A?", "B?"] }), q: "ab", w0: {}, sprache: "de", jetzt: new Date(), gross: true, zaehler: { current: 0 }, setFaden: (g) => { faden = g(faden); }, setText: nichts, setErgebnis: nichts, setReiter: nichts, stellen: () => { gestellt += 1; }, handbuchStatt: () => null });
    expect(gestellt).toBe(0); expect(faden).toHaveLength(1); expect(faden[0].f.vorschlaege).toHaveLength(2); expect(faden[0].denkt).toBe(false);
  });
});
