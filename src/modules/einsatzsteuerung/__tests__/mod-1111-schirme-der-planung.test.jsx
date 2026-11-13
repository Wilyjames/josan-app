// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F13 à F17 (panneaux de la Dispo).
//  F13 « Varianten vergleichen » jugeait AVANT la réponse médicale du serveur
//      (profil sans droit médical : toute la Disposition) et figeait « 0 / 2 ».
//      Le panneau voisin enveloppe déjà ses calculs dans `medizinVorab`.
//  F14 double tap : « Import bestätigen » et « Speichern » (adresses) partaient
//      deux fois pendant l'écriture de l'hôte.
//  F15 une adresse de chantier saisie restait armée quand le chantier quittait
//      la liste (autre semaine, adresse posée entre-temps) et s'écrivait sur
//      l'INDICE du bloc — donc sur un autre chantier.
//  F16 « Kein Doppel gefunden » s'affirmait sur un classeur qui n'a pas été lu.
//  F17 les poids du barème s'affichaient « -0.6 » (point) dans un champ qui se
//      saisit à la virgule.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
vi.mock("react", async (orig) => (await import("./mod-1111-mini.js")).reactMock(await orig()));
import { zeichnen, zuruecksetzen, ruhe } from "./mod-1111-mini.js";
import PlanungsVergleich from "../components/PlanungsVergleich.jsx";
import ImportVorschau from "../components/ImportVorschau.jsx";
import AdressenErfassen from "../components/AdressenErfassen.jsx";
import BaremEditor from "../components/BaremEditor.jsx";
import { planungsKontext } from "../logic.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, medizinVerdeckt, medizinAbwarten } from "../../verwaltung/medizinUrteil.js";
import { MITARBEITER, QUALIS } from "../../../lib/assistent/__tests__/s8-welt.js";

const tt = (s) => s;
const montag = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const leer7 = () => Array.from({ length: 7 }, () => ({}));
function welt() {
  const titles = Array(7).fill(""), days = leer7();
  titles[4] = "Musterstadt Ost"; days[4] = { uhrzeit: "08:00-16:00", kunde: "Musterbahn", anr: "A-9", ln: "", status: "", ap: "" };
  const pers = [0, 1].map(() => { const z = { perDay: leer7() }; z.perDay[4] = { gemeldet: "", funktion: "150 SA", abgerechnet: "", maId: "" }; return z; });
  const week = { tag: "KWx", monday: montag(), blocks: [{ addr: "Musterstadt Ost, 76870 Musterstadt", rechnr: "", titles, days, pers }] };
  const sd = { mitarbeiter: MITARBEITER.map((m) => ({ ...m })) };
  const tuerKontext = planungsKontext({ stammdaten: sd, qualis: QUALIS, maDokumente: [],
    dokumentTypen: [{ id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch", pflicht: true }] });
  const ctxFuer = () => ({ stammdaten: sd, sd, qualis: QUALIS, monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "", tuerKontext });
  return { week, ctxFuer };
}
beforeEach(() => { zuruecksetzen(); medizinZuruecksetzen(); });
afterEach(() => medizinZuruecksetzen());

describe("F13 — « Varianten vergleichen » attend le oui / non médical du serveur", () => {
  it("Einsatzleitung : après la réponse, les deux variantes montrent 2 / 2", async () => {
    medizinProfilSetzen("einsatzleiter");
    medizinRpcSetzen(async (fragen) => fragen.map((f) => ({ maId: f.maId, datum: f.datum, planbar: true, gruende: [] })));
    expect(medizinVerdeckt()).toBe(true);
    const W = welt();
    const el = <PlanungsVergleich week={W.week} ctxFuer={W.ctxFuer} />;
    let r = zeichnen(el);
    r.anker("planung.varianten-vergleichen")[0].props.onClick();
    await medizinAbwarten(); await ruhe(); await ruhe();
    r = zeichnen(el);
    const besetzt = r.anker("planung.variante").map((k) => r.text(k).match(/Posten besetzt(\d+ \/ \d+)/)[1]);
    expect(besetzt).toEqual(["2 / 2", "2 / 2"]);
  });
});

describe("F14 — un second tap pendant l'écriture ne renvoie rien", () => {
  it("ImportVorschau : « Import bestätigen »", async () => {
    let n = 0; let fertig; const haengt = new Promise((r) => { fertig = r; });
    const wochen = [{ tag: "KW46", week: { tag: "KW46", blocks: [] }, zellen: [{ adresse: "B4", wert: "x", roh: "x", unbekannt: false, art: "kontakt" }] }];
    const el = <ImportVorschau ergebnis={wochen} onBestaetigen={() => { n++; return haengt; }} />;
    let r = zeichnen(el);
    const k = () => r.anker("import-vorschau.fuss.bestaetigen")[0];
    expect(k().props.disabled).toBe(false);
    k().props.onClick(); r = zeichnen(el);
    expect(k().props["aria-busy"], "le bouton dit qu'il écrit").toBe("true");
    k().props.onClick();
    expect(n).toBe(1);
    fertig(); await ruhe(); r = zeichnen(el);
    expect(k().props["aria-busy"], "et se rouvre après (un refus de l'hôte se rejoue)").toBeUndefined(); k().props.onClick(); expect(n).toBe(2);
  });
  it("AdressenErfassen : « Speichern »", async () => {
    let n = 0; const haengt = new Promise(() => {});
    const el = <AdressenErfassen mitarbeiter={[{ id: "m1", name: "Anna Muster" }]} baustellen={[]} tt={tt}
      onSpeichern={() => { n++; return haengt; }} onSchliessen={() => {}} adresseSuchen={async () => null} />;
    let r = zeichnen(el);
    r.finde((x) => x.tag === "input")[0].props.onChange({ target: { value: "Hauptstr. 1, 55232 Alzey" } });
    r = zeichnen(el);
    const k = () => r.finde((x) => x.tag === "button" && r.text(x) === "Speichern")[0];
    k().props.onClick(); r = zeichnen(el);
    expect(k().props.disabled).toBe(true);
    k().props.onClick();
    expect(n).toBe(1);
  });
});

describe("F15 — une adresse de chantier ne s'écrit que sur un chantier encore listé", () => {
  it("le chantier quitte la liste : sa saisie ne part plus, et ne compte plus", () => {
    const gesehen = [];
    const mk = (baustellen) => <AdressenErfassen mitarbeiter={[]} baustellen={baustellen} tt={tt}
      onSpeichern={(ma, bau) => { gesehen.push({ ma, bau }); }} onSchliessen={() => {}} adresseSuchen={async () => null} />;
    let r = zeichnen(mk([{ bi: 0, titel: "Hanau Hbf", addr: "" }]));
    r.finde((x) => x.tag === "input")[0].props.onChange({ target: { value: "Bahnhofstr. 1, 63450 Hanau" } });
    r = zeichnen(mk([{ bi: 0, titel: "Hanau Hbf", addr: "" }]));
    expect(r.finde((x) => x.tag === "span" && /ausgefüllt/.test(r.text(x))).map((x) => r.text(x))).toEqual(["1 ausgefüllt"]);
    r = zeichnen(mk([]));   //  l'hôte recalcule la liste depuis la semaine courante
    expect(r.finde((x) => x.tag === "span" && /ausgefüllt/.test(r.text(x))).map((x) => r.text(x))).toEqual(["0 ausgefüllt"]);
    const k = r.finde((x) => x.tag === "button" && r.text(x) === "Speichern")[0];
    expect(k.props.disabled).toBe(true);
  });
  it("le chantier listé part bien avec son indice (témoin)", () => {
    const gesehen = [];
    const el = <AdressenErfassen mitarbeiter={[]} baustellen={[{ bi: 3, titel: "Hanau Hbf", addr: "" }]} tt={tt}
      onSpeichern={(ma, bau) => { gesehen.push(bau); }} onSchliessen={() => {}} adresseSuchen={async () => null} />;
    let r = zeichnen(el);
    r.finde((x) => x.tag === "input")[0].props.onChange({ target: { value: "Bahnhofstr. 1, 63450 Hanau" } });
    r = zeichnen(el);
    r.finde((x) => x.tag === "button" && r.text(x) === "Speichern")[0].props.onClick();
    expect(gesehen).toEqual([{ 3: "Bahnhofstr. 1, 63450 Hanau" }]);
  });
});

describe("F16 — pas de « Kein Doppel gefunden » sur un classeur non lu", () => {
  it("rien lu, lecture en cours, lecture en échec : la phrase se tait ; classeur lu sans doublon : elle se dit", () => {
    for (const p of [{ ergebnis: null }, { ergebnis: null, laedt: true }, { ergebnis: null, fehler: "Datei defekt" }]) {
      zuruecksetzen();
      expect(zeichnen(<ImportVorschau {...p} />).anker("import-vorschau.doppelt.leer"), JSON.stringify(p)).toHaveLength(0);
    }
    zuruecksetzen();
    const wochen = [{ tag: "KW46", week: { tag: "KW46", blocks: [] }, zellen: [{ adresse: "B4", wert: "x", roh: "x", unbekannt: false, art: "kontakt" }] }];
    expect(zeichnen(<ImportVorschau ergebnis={wochen} />).anker("import-vorschau.doppelt.leer")).toHaveLength(1);
  });
});

describe("F17 — les poids du barème se lisent à la virgule", () => {
  it("aucune valeur de départ ne porte un point décimal", () => {
    const r = zeichnen(<BaremEditor tt={tt} onSpeichern={() => {}} onAbbrechen={() => {}} />);
    const werte = r.finde((x) => x.tag === "input" && x.props.inputMode === "decimal").map((x) => x.props.value);
    expect(werte.length).toBeGreaterThan(3);
    expect(werte.filter((w) => /\d\.\d/.test(w))).toEqual([]);
    expect(werte.some((w) => /\d,\d/.test(w))).toBe(true);
  });
});
