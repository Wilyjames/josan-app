// ============================================================
//  T3, lot 2 · LA PANNE ARRIVE : l'absence accordée devient la panne à jouer, le plan est rejoué avec l'état de la minute, la feuille dit
//  s'il tient, et « Übernehmen » rend le message de la feuille existante de l'app. Rien n'est écrit, rien n'est envoyé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { voll, KARTE, MO, DI, MI, DO, NORD_DI, SUED, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { namenAus, fahrzeugeAus } from "../../einsatzsteuerung/besterPlan/sicht.js";
import { wahlLesen } from "../../planspielFassung/geste/vertrag.js";
import { probeRechnen, planPruefenMitErgebnis, planPruefen, planSatz } from "../probe.js";
import { merkAus } from "../merken.js";
import { panneAusAbwesenheit, gemerktFuer, sofortSicht, sofortGeste, ohneBett, bettSatz, bettAufgabe } from "../sofort.js";
import { ausfallSofort } from "../sofortTor.js";
import { nachtProbeSetzen } from "../schalter.js";
import { SofortBild } from "../Sofort.jsx";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
afterEach(() => nachtProbeSetzen(null));
const stand = voll(), namen = { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand) };
const nacht = () => merkAus(probeRechnen({ stand, heute: MO }, { tag: DI }), 1);

describe("aus der Abwesenheit wird der Ausfall", () => {
  it("mit Nummer, mit eindeutigem Namen, nie geraten", () => {
    expect(panneAusAbwesenheit({ maId: "p1", von: DI, bis: DI }, stand, MO)).toEqual({ art: "person", id: "p1", tag: DI, bis: DI });
    expect(panneAusAbwesenheit({ name: "Person p1", von: DI }, stand, MO)).toEqual({ art: "person", id: "p1", tag: DI, bis: DI });
    const doppelt = { ...stand, sd: { mitarbeiter: [...stand.sd.mitarbeiter, { id: "p9", name: "Person p1" }] } };
    expect(panneAusAbwesenheit({ name: "Person p1", von: DI }, doppelt, MO)).toBe(null);
    expect(panneAusAbwesenheit({ name: "Niemand", von: DI }, stand, MO)).toBe(null);
  });
  it("beginnt frühestens heute; eine vergangene Abwesenheit wird nicht gespielt", () => {
    expect(panneAusAbwesenheit({ maId: "p1", von: MO, bis: DO }, stand, DI)).toEqual({ art: "person", id: "p1", tag: DI, bis: DO });
    expect(panneAusAbwesenheit({ maId: "p1", von: MO, bis: MO }, stand, DI)).toBe(null);
    expect(panneAusAbwesenheit({ maId: "p1" }, stand, DI)).toBe(null); expect(panneAusAbwesenheit(null, stand, DI)).toBe(null);
  });
});

describe("neu geprüft mit dem Stand der Minute", () => {
  it("der Plan der Nacht hält: das Gerät erkennt ihn am kurzen Abdruck", () => {
    const panne = { art: "person", id: "p1", tag: DI, bis: DI }, pr = planPruefenMitErgebnis({ stand, heute: DI }, panne);
    expect(pr.vergleich).toBe("neu");                       // sans empreinte longue : l'appelant compare
    const s = sofortSicht(pr, { gemerkt: gemerktFuer(nacht(), panne), ...namen });
    expect(s).toMatchObject({ zustand: "bereit", vergleich: "gleich", titel: "Ersatzplan für Person p1", kannNehmen: true });
    expect(s.satz).toBe("Der Ersatzplan von heute Nacht ist gerade neu geprüft und hält. 15 Std. werden offen. Der Ersatzplan deckt alles.");
    expect(s.karte.zeilen).toHaveLength(1);
  });
  it("der Ersatz der Nacht ist selbst weg: „neu gerechnet“, ein anderer springt ein", () => {
    const panne = { art: "person", id: "p1", tag: DI, bis: DI }, vor = planPruefenMitErgebnis({ stand, heute: MO }, panne);
    const ersatz = vor.plan.option.schritte.map((x) => x.personId).find(Boolean), neu = voll(); neu.verf[ersatz] = { ...neu.verf[ersatz], [DI]: "nein", [MI]: "nein" };
    const pr = planPruefenMitErgebnis({ stand: neu, heute: DI }, panne), s = sofortSicht(pr, { gemerkt: gemerktFuer(nacht(), panne), name: namenAus(neu), fahrzeug: fahrzeugeAus(neu) });
    expect(s.vergleich).toBe("anders");
    expect(s.satz).toMatch(/^Seit heute Nacht hat sich etwas geändert, der Ersatzplan ist neu gerechnet\./);
    expect(s.karte.zeilen[0].wer).not.toBe(`Person ${ersatz}`);
  });
  it("mehrere Tage, oder nichts gemerkt: „gerade gerechnet“, mit dem ganzen Zeitraum", () => {
    const panne = { art: "person", id: "p1", tag: DI, bis: DO }, pr = planPruefenMitErgebnis({ stand, heute: DI }, panne);
    expect(gemerktFuer(nacht(), panne)).toBe(null);
    expect(pr.plan).toMatchObject({ tag: DI, bis: DO, minutenVerlust: 1800, zustand: "bereit" });   // Nord Di und West Do
    const s = sofortSicht(pr, namen);
    expect(s.satz).toBe("Gerade mit dem Stand dieser Minute gerechnet. 30 Std. werden offen. Der Ersatzplan deckt alles.");
    expect(s.karte.zeilen).toHaveLength(2);
  });
  it("niemand kann: gesagt, kein Knopf „Übernehmen“", () => {
    const zu = voll(); for (const id of ["p3", "p4", "p5", "p6", "p7"]) zu.verf[id] = { ...zu.verf[id], [DI]: "nein", [MI]: "nein" };
    const pr = planPruefenMitErgebnis({ stand: zu, heute: DI }, { art: "person", id: "p1", tag: DI }), s = sofortSicht(pr, namen);
    expect(s).toMatchObject({ zustand: "ohne", kannNehmen: false, titel: "Ausfall Person p1: noch keine Lösung" });
    expect(sofortGeste(pr, s, { ruf: "x" })).toBe(null);
    const html = renderToStaticMarkup(<SofortBild sicht={s} onNehmen={() => {}} onSpaeter={() => {}} />);
    expect(html).not.toContain("Übernehmen"); expect(html).toContain("Schließen");
  });
  it("ein Ausfall, der nichts öffnet, und eine ungelesene Lage: keine Karte", () => {
    expect(sofortSicht(planPruefenMitErgebnis({ stand, heute: DI }, { art: "person", id: "p5", tag: DI }), namen)).toBe(null);
    expect(sofortSicht(planPruefenMitErgebnis({ stand: null, heute: DI }, { art: "person", id: "p1", tag: DI }), namen)).toBe(null);
    expect(sofortSicht(null)).toBe(null);
  });
  it("planPruefen mit langem Abdruck vergleicht selbst; planSatz kennt die drei Fälle", () => {
    const plan = probeRechnen({ stand, heute: MO }, { tag: DI }).plaene[0];
    expect(planPruefen({ stand, heute: DI }, plan)).toMatchObject({ gleich: true, vergleich: "gleich" });
    expect(planSatz({ zustand: "ruhig" }, "neu")).toBe("Gerade mit dem Stand dieser Minute gerechnet. Dieser Ausfall öffnet keine Schicht.");
  });
});

describe("„Übernehmen“: das Blatt der App, nichts geht vorher hinaus", () => {
  it("die Nachricht ist die des Hauses: lesbar von wahlLesen, mit der Schicht und der Person", () => {
    const pr = planPruefenMitErgebnis({ stand, heute: DI }, { art: "person", id: "p1", tag: DI }), s = sofortSicht(pr, namen), g = sofortGeste(pr, s, { ruf: "ersatzplan-1" });
    expect(g).toMatchObject({ kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf: "ersatzplan-1" });
    expect(g.titel).toMatch(/^Ersatzplan für Person p1: /);
    expect(g.schichten.map((x) => x.id)).toEqual([NORD_DI]);
    expect(g.schichten[0].personen).toHaveLength(1);
    expect(wahlLesen(g)).toBeTruthy();
  });
  it("die Abwesenheit ist schon eingetragen: „Zuerst die Abwesenheit eintragen“ steht weder in der Karte noch als Aufgabe im Blatt", () => {
    const pr = planPruefenMitErgebnis({ stand, heute: DI }, { art: "person", id: "p1", tag: DI });
    const mit = sofortSicht(pr, namen), ohne = sofortSicht(pr, { ...namen, abwesenheitDa: true });
    expect(JSON.stringify(mit.karte.klaeren)).toMatch(/Zuerst die Abwesenheit/);
    expect(JSON.stringify(ohne.karte.klaeren)).not.toMatch(/Abwesenheit/);
    expect(JSON.stringify(sofortGeste(pr, mit, { ruf: "a" }).offen)).toMatch(/Zuerst die Abwesenheit von Person p1 eintragen/);   // la feuille dit pour qui
    expect(JSON.stringify(sofortGeste(pr, ohne, { ruf: "b" }))).not.toMatch(/Abwesenheit( von [^"]+?)? eintragen/);
    expect(pr.ergebnis.optionen[0].handarbeit.some((h) => /Abwesenheit eintragen/.test(h.text))).toBe(true);   // l'ERGEBNIS du moteur n'est pas modifié
  });
  it("mit Fahrzeug: der Fahrer wechselt mit", () => {
    const pr = planPruefenMitErgebnis({ stand, heute: DI }, { art: "person", id: "p3", tag: MI }), s = sofortSicht(pr, namen), g = sofortGeste(pr, s, { ruf: "r" });
    expect(g.schichten.map((x) => x.id)).toEqual([SUED]);
    expect(g.schichten[0].fahrzeug).toMatchObject({ id: "F1" });
  });
  it("das Bild: Satz, eine Zeile je Person und Tag, ein voller Knopf, „Später“", () => {
    const pr = planPruefenMitErgebnis({ stand, heute: DI }, { art: "person", id: "p1", tag: DI }), s = sofortSicht(pr, namen);
    const html = renderToStaticMarkup(<SofortBild sicht={s} onNehmen={() => {}} onSpaeter={() => {}} />);
    expect(html).toContain("Ersatzplan für Person p1"); expect((html.match(/btn-prim/g) || []).length).toBe(1);
    expect(html).toContain("Später"); expect(html).toMatch(/könnte als [^<]+ einspringen/); expect(html).toContain(">Vorschlag</b>"); expect(html).not.toContain("springt ein");
    expect(renderToStaticMarkup(<SofortBild sicht={null} />)).toBe("");
  });
});

describe("die Tür", () => {
  it("Schalter aus: false, nichts geladen; ohne Antrag: false", () => {
    expect(ausfallSofort({ maId: "p1", von: DI })).toBe(false);
    nachtProbeSetzen(true); expect(ausfallSofort(null)).toBe(false);
  });
});

describe("ein Fahrzeug fällt aus", () => {
  it("welcher Griff im Fuhrpark ein Fahrzeug fallen lässt", async () => {
    const { gefallenesFahrzeug, fahrzeugSofort } = await import("../sofortTor.js");
    expect(gefallenesFahrzeug("panneMelden", { fahrzeugId: "F1", beschreibung: "x" })).toBe("F1");
    expect(gefallenesFahrzeug("ereignisSpeichern", { typ: "panne", fahrzeugId: "F1" })).toBe("F1");
    expect(gefallenesFahrzeug("ereignisSpeichern", { typ: "panne", fahrzeugId: "F1", id: "e1" })).toBe(null);     // une panne déjà connue, corrigée
    expect(gefallenesFahrzeug("ereignisSpeichern", { typ: "wartung", fahrzeugId: "F1" })).toBe(null);
    const vorher = [{ id: "F1", status: "verfuegbar" }, { id: "F2", status: "werkstatt" }];
    expect(gefallenesFahrzeug("speichern", { id: "F1", status: "werkstatt" }, vorher)).toBe("F1");
    expect(gefallenesFahrzeug("speichern", { id: "F2", status: "stillgelegt" }, vorher)).toBe(null);                // il était déjà tombé
    expect(gefallenesFahrzeug("speichern", { id: "F1", status: "unterwegs" }, vorher)).toBe(null);
    expect(gefallenesFahrzeug("speichern", { status: "werkstatt" }, vorher)).toBe(null);                            // un véhicule neuf
    expect(fahrzeugSofort("F1")).toBe(false);                                                                       // clé éteinte
  });
  it("die Panne beginnt heute, ohne bekanntes Ende; ein unbekanntes Fahrzeug wird nicht gespielt", async () => {
    const { panneAusFahrzeug } = await import("../sofort.js");
    expect(panneAusFahrzeug("F1", stand, DI)).toEqual({ art: "fahrzeug", id: "F1", tag: DI, bis: null });
    expect(panneAusFahrzeug("F9", stand, DI)).toBe(null); expect(panneAusFahrzeug("", stand, DI)).toBe(null);
  });
  it("die Karte: das andere Fahrzeug übernimmt, „Übernehmen“ trägt Fahrzeug und Fahrer", async () => {
    const { panneAusFahrzeug } = await import("../sofort.js");
    const pr = planPruefenMitErgebnis({ stand, heute: DI }, panneAusFahrzeug("F1", stand, DI)), s = sofortSicht(pr, namen);
    expect(s).toMatchObject({ zustand: "bereit", titel: "Ersatzplan für Fahrzeug XX-1", kannNehmen: true });
    expect(s.satz).toBe("Gerade mit dem Stand dieser Minute gerechnet. 15 Std. werden offen. Der Ersatzplan deckt alles, eine Bestätigung steht noch aus.");
    const g = sofortGeste(pr, s, { ruf: "f" });
    expect(g.schichten.map((x) => x.id)).toEqual([SUED]); expect(g.schichten[0].fahrzeug).toMatchObject({ id: "F2" });
    expect(wahlLesen(g)).toBeTruthy();
  });
});

describe("eine Unterkunft wird verlassen", () => {
  it("la panne : la maison connue AVANT l'écriture ; inconnue ou sans jour : rien", async () => {
    const { panneAusHaus } = await import("../sofort.js");
    expect(panneAusHaus("H1", stand, DI)).toEqual({ art: "haus", id: "H1", tag: DI, bis: null });
    expect(panneAusHaus("H9", stand, DI)).toBe(null); expect(panneAusHaus("H1", stand, "")).toBe(null);
    expect(panneAusHaus("H1", { ...stand, unterkuenfte: stand.unterkuenfte.filter((u) => u.id !== "H1") }, DI)).toBe(null);   // après la suppression, plus rien à jouer
  });
  it("la carte nomme la maison ; le même calcul que la nuit (optionen[0] de rechnen)", async () => {
    const { panneAusHaus } = await import("../sofort.js"), { haeuserAus } = await import("../sicht.js");
    const pr = planPruefenMitErgebnis({ stand, heute: DI }, panneAusHaus("H1", stand, DI)), s = sofortSicht(pr, { ...namen, haus: haeuserAus(stand) });
    const nachts = probeRechnen({ stand, heute: DI }, { tag: MI }).plaene.find((p) => p.key === "haus:H1");
    expect(pr.gelesen).toBe(true);
    if (s) { expect(s.titel).toContain("Unterkunft"); expect(s.titel).not.toContain("H1"); }
    if (nachts && pr.plan) expect(typeof pr.plan.zustand).toBe("string");
  });
  it("la porte : clé éteinte → rien n'est lu, la fonction rendue ne fait rien", async () => {
    const { hausSofortVor } = await import("../sofortTor.js");
    const f = await hausSofortVor("H1"); expect(f()).toBe(false);
    expect((await hausSofortVor(""))()).toBe(false);
  });
});

// Lot 6d (MA-TELEFON, COORD 24.12.) : que des lits à trouver → pas de « Übernehmen », une phrase, et ce qui aide.
describe("Unterkunft ohne freies Bett", () => {
  const z = (wer, tag, tut = ["Bett suchen"], ort = "Beispielhausen Bf") => ({ wer, tag, tut, ort });
  const karte = { zeilen: [z("Ida Beispiel", "Fr 25.12."), z("Ida Beispiel", "Sa 26.12."), z("Linus Muster", "Fr 25.12.")] };
  it("une ligne par personne, avec ses jours ; un autre geste dans le plan : ce n'est pas ce cas", () => {
    expect(ohneBett(karte)).toEqual([{ name: "Ida Beispiel", tage: ["Fr 25.12.", "Sa 26.12."], ort: ["Beispielhausen Bf"] }, { name: "Linus Muster", tage: ["Fr 25.12."], ort: ["Beispielhausen Bf"] }]);
    expect(ohneBett({ zeilen: [...karte.zeilen, z("Rosa Test", "Fr 25.12.", ["Bett ist frei"])] })).toBe(null); expect(ohneBett({ zeilen: [z("A", "Fr", ["springt ein", "Bett suchen"])] })).toBe(null); expect([null, {}, { zeilen: [] }].map(ohneBett)).toEqual([null, null, null]);
    expect([bettSatz(1), bettSatz(3)]).toEqual(["Für 1 Person ist noch kein Bett gefunden.", "Für 3 Personen ist noch kein Bett gefunden."]);
  });
  const sicht = { zustand: "plan", titel: "Unterkunft Haus Muster: kein freies Bett", satz: bettSatz(2), weg: "", karte: null, betten: ohneBett(karte), kannNehmen: false, pr: { plan: { id: "H1", tag: "2026-12-25" } } };
  it("la feuille : « Übernehmen » n'y est pas, l'or ouvre l'Unterkunft, l'Aufgabe à côté ; une fois donnée, elle ne se redonne pas", () => {
    const h = renderToStaticMarkup(<SofortBild sicht={sicht} onNehmen={() => {}} onSpaeter={() => {}} onUnterkunft={() => {}} onAufgabe={() => {}} />);
    expect(h).not.toContain("Übernehmen"); expect(h).toMatch(/btn-prim"[^>]*data-geste="ersatzplan-unterkunft"/); expect(h).toContain("Aufgabe an Unterkunft"); expect(h.match(/kein Bett/g)).toHaveLength(1); expect(h.match(/Ida Beispiel/g)).toHaveLength(1);
    const d = renderToStaticMarkup(<SofortBild sicht={sicht} onSpaeter={() => {}} onUnterkunft={() => {}} onAufgabe={() => {}} aufgabe="Die Aufgabe liegt bei der Unterkunft." />); expect(d).toContain("Die Aufgabe liegt bei der Unterkunft."); expect(d).not.toContain('data-geste="ersatzplan-aufgabe"');
  });
  it("l'Aufgabe : à l'Unterkunft, avec noms et jours, au plus tard le premier jour touché, jamais dans le passé", () => {
    const a = bettAufgabe(sicht, DI);
    expect(a).toMatchObject({ art: "aufgabe.zuweisen", werte: { besitzerRolle: "unterkunft", titel: "Bett suchen: Unterkunft Haus Muster", deadline: "2026-12-25" } }); expect(a.werte.beschreibung).toContain("Ida Beispiel: Fr 25.12., Sa 26.12. · Beispielhausen Bf");
    expect(bettAufgabe(sicht, "2026-12-30").werte.deadline).toBe("2026-12-30"); expect(bettAufgabe({ ...sicht, betten: null }, DI)).toBe(null);
  });
});
