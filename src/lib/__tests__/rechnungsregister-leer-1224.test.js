// 24.12.2026 (COORD) : le Rechnungsregister est vide, 22 lignes « Rechnung fehlt » étaient ouvertes. La cause se dit une fois, avec le bouton de l'import. Noms inventés.
import { afterEach, describe, expect, it } from "vitest";
import * as F from "../../data/backendFlag.js";
import * as W from "../../modules/ln/rechnungWochen1223.js";
import { rechnungFehltQuelle } from "../c2Quellen.js";
import { rechnungFehltFuerTodo } from "../../modules/ln/rechnungFehltStand.js";
import { autoTodos } from "../../modules/todo/logic.js";
import { entscheidungen } from "../entscheidungen.js";
import { kompassFuerProfil } from "../kompass.js";
import { wasLiegtBei, zielVon } from "../../modules/zwillingNeu/kern/liste.js";
import { rechnung } from "../../modules/planspielFassung/direkt/faelle/nachlauf.js";
import { wortZu } from "../../modules/zwillingNeu/kern/worte.js";

const HEUTE = "2026-12-24", LEER = { rows: [], stand: "2026-10-02" };
const roh = [["14.12-20.12.26|0", "Abzweig", "2026-12-18"], ["14.12-20.12.26|1", "Brücke", "2026-12-17"], ["16.11-22.11.26|0", "Abzweig", "2026-11-20"], ["09.11-15.11.26|0", "Abzweig", "2026-11-13"]]
  .map(([key, baustelle, d]) => ({ key, baustelle, datum: new Date(`${d}T12:00:00`), grund: "ohne_re" }));
const quelle = (rechnreg, l = roh) => rechnungFehltQuelle(l, HEUTE, { rechnreg });
afterEach(() => F._readFromFuerBank({}));

describe("Rechnungsregister ist leer", () => {
  it("gelesen und leer : une ligne, qui dit combien de Kästen attendent", () => {
    const l = quelle(LEER); expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: "register-leer", stand: "register_leer" }); expect(l[0].satz).toBe("Keine einzige Rechnung ist in der App. Zuerst die Rechnungsliste importieren. 4 Kästen mit angenommenem Leistungsnachweis ohne Rechnungsnummer: Abzweig (KW 51); Brücke (KW 51); Abzweig (2 ältere Wochen, KW 46 bis KW 47).");
    expect(quelle(LEER, roh.slice(0, 1))[0].satz).toMatch(/ Ein Kasten .* ohne Rechnungsnummer: Abzweig \(KW 51\)\.$/);
    const viele = quelle(LEER, Array.from({ length: 22 }, (_, i) => ({ ...roh[0], key: `14.12-20.12.26|${i}`, baustelle: `Baustelle ${i} am Bahnhof` })))[0].satz; expect(viele.length).toBeLessThanOrEqual(300); expect(viele).toMatch(/am Bahnhof \(KW 51\); und \d+ weitere\.$/); expect((viele.match(/am Bahnhof/g) || []).length + Number(/und (\d+) weitere/.exec(viele)[1])).toBe(22);
    const lang = quelle(LEER, [...roh, ...Array.from({ length: 6 }, (_, i) => ({ ...roh[0], key: `14.12-20.12.26|${i + 5}`, baustelle: `Baustelle ${i} am Hauptbahnhof Ost` }))])[0].satz; expect(lang).toMatch(/^.* 10 Kästen /); const da = (lang.match(/\(KW 51\)/g) || []).length; expect(Number(/und (\d+) weitere/.exec(lang)[1])).toBe(10 - da);
  });
  it("jamais quand on ne sait pas : pas lu, illisible, clé absente, sans liste ; ni avec une facture ; ni sans Kasten", () => {
    for (const r of [undefined, null, {}, { rows: null }, { rows: [], ungelesen: true }, { rows: [{ nr: "1" }] }]) expect(quelle(r).some((x) => x.id === "register-leer"), JSON.stringify(r)).toBe(false);
    expect(quelle(LEER, [])).toEqual([]); expect(quelle(LEER, null)).toBe(null);
  });
  it("la Lage : un seul fait, son propre texte, compté une fois", () => {
    F._readFromFuerBank({ "entscheidungen:rechnung_fehlt": "an", "business:rechnung_fehlt_alle_wochen_1213": "an" });
    const e = entscheidungen({ rechnungFehlt: quelle(LEER) }).filter((x) => x.regel === "rechnung_fehlt");
    expect(e).toHaveLength(1); expect(e[0]).toMatchObject({ id: "rechnung_fehlt:register-leer", text: "Rechnungsregister ist leer", anzahl: 1 }); expect(e[0].ursache).toMatch(/ 4 Kästen /);
  });
  it("la Lage ouvre l'écran où l'import se fait ; sans ce menu, le Plan comme avant", () => {
    F._readFromFuerBank({ "entscheidungen:rechnung_fehlt": "an", "business:rechnung_fehlt_alle_wochen_1213": "an" });
    const auf = (p, l) => kompassFuerProfil(p, { rechnungFehlt: l }).aufgaben.filter((a) => a.regel === "rechnung_fehlt").map((a) => a.aktion.view);
    expect(auf("lnb", quelle(LEER))).toEqual(["ln"]); expect(auf("einsatzleiter", quelle(LEER))).toEqual(["plan"]); expect(new Set(auf("lnb", quelle(null)))).toEqual(new Set(["plan"]));
  });
  it("les mots et le bouton : l'import pour qui en a le droit, l'onglet Rechnungen pour les autres", () => {
    const f = { id: "rechnung_fehlt:register-leer", regel: "rechnung_fehlt", ziel: "plan" };
    for (const id of [f.id, `kompass:${f.id}`]) expect(wortZu({ ...f, id }).was).toBe("Rechnungsregister ist leer");
    expect(zielVon(f, "lnb", HEUTE)).toMatchObject({ view: "ln", unteransicht: "rechnung" });
    F._readFromFuerBank({ "ln:offenbach_signal_1208": "an" }); expect(zielVon(f, "lnb", HEUTE).anker).toBe("lohn-rechnungsausgang"); expect(zielVon(f, "einsatzleiter", HEUTE).view).toBe("plan");   // pas de menu LN
    const karte = (profil) => wasLiegtBei({ profil, jetzt: `${HEUTE}T09:00:00Z`, teile: { FILES: { [profil]: { faelle: [{ ...f, text: "Rechnungsregister ist leer", schwere: "orange", anzahl: 1 }] } } } }).vorn[0].geste;
    expect([karte("lnb"), karte("einsatzleiter")]).toEqual(["Rechnungsliste importieren", "Wochenplan öffnen"]); F._readFromFuerBank({}); expect(karte("lnb")).toBe("Rechnungen öffnen");
    expect(wortZu({ id: "rechnung_fehlt:14.12-20.12.26|0", regel: "rechnung_fehlt" }).was).toBe("Die Rechnung für diese Woche fehlt");
  });
  it("le cas du Planspiel porte les mêmes mots et le même bouton", () => {
    F._readFromFuerBank({ "ln:offenbach_signal_1208": "an" });
    const e = wasLiegtBei({ profil: "lnb", jetzt: `${HEUTE}T09:00:00Z`, teile: { FILES: { lnb: { faelle: [] } }, DRAN: { vorgaenge: [], nichtGelesen: [] }, FAELLE: { faelle: [{ id: "rechnung-fehlt", sorte: "Rechnung fehlt", titel: "Rechnungsregister ist leer", was: "U", zustaendig: "lnb", folgen: [], gesten: [{ name: "Rechnungen öffnen", ziel: "/?ort=%2Fln" }] }], nichtGelesen: [] } } }).eintraege[0];
    expect(e).toMatchObject({ was: "Rechnungsregister ist leer", folge: "Die App sieht nicht, was schon abgerechnet ist.", geste: "Rechnungsliste importieren", ziel: { view: "ln", unteransicht: "rechnung" } });
  });
  it("les Aufgaben : une proposition ; Josan garde chaque Baustelle", () => {
    const t = autoTodos({ rechnungOffen: rechnungFehltFuerTodo(quelle(LEER)) }).filter((x) => String(x.vorschlagKey).startsWith("auto:re:"));
    expect(t.map((x) => x.titel)).toEqual(["Rechnungsregister ist leer"]);
    expect(W.kaestenVon(quelle(LEER)).map((x) => x.baustelle)).toEqual(quelle({ rows: [{ nr: "1" }] }).map((x) => x.baustelle)); expect(W.kaestenVon(null)).toBe(null);
  });
  it("le Planspiel dit la même cause, même si d'anciens faits sont encore ouverts", () => {
    const fakten = (ids) => ids.map((id) => ({ id: `kompass:rechnung_fehlt:${id}`, daten: { ursache: id === "register-leer" ? "U" : "alt", objekte: [], baustelle: "Abzweig" } }));
    const rest = (o) => new Proxy(o, { get: (t, k) => (k in t ? t[k] : () => null) });
    const fall = (ids) => rechnung({ K: { BAU: {} }, FW: rest({ fakten: () => fakten(ids), startF: () => null, WK: "KW", de: (x) => x, iso: (x) => x }), H: rest({ nachFrist: (l) => l, faktTag: () => null, gemeldet: () => null, seitWann: () => null }) });
    expect(fall(["14.12-20.12.26|0", "register-leer"])).toMatchObject({ titel: "Rechnungsregister ist leer", was: "U", eintraege: [] });
    expect(fall(["14.12-20.12.26|0"]).titel).toBe("Für 1 Baustellen-Woche fehlt die Rechnung");
  });
});
