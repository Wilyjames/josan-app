// ============================================================
//  T51 · W3 — E4 : la SAISIE de la Menge genehmigt au pas « genehmigt », sous AN seulement.
//   ① la règle pure : préremplie avec la Menge demandée, la saisie l'emporte ; aperçu Σ preis × Menge
//   ② le bloc de saisie : une ligne par position, l'erreur (vide, négatif) dite sous le tableau
//   ③ l'écran (source exécutée) : AUS → aucune Menge transmise (le pas d'aujourd'hui) ; AN → les Mengen
//   ④ de bout en bout, sans mock : écran → commande src/lib (FAUTE posée, a/t51-w3-lib-1112) → dépôt → LV
//  Rouge sans le bloc ni le montage, vert avec.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";
import { NACHTRAG_KEY } from "../logic.js";
import { losStand } from "../lvLose.js";
import { mengenFuerEntscheid, betragGenehmigtVorschau } from "../trackerStatus.js";
import TrackerMengeGenehmigt from "../components/TrackerMengeGenehmigt.jsx";
import { LOSE, P2, P3 } from "./fixtures/t51-w3-register.js";

const ECRAN = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
const K = (nr) => String(nr).replace(/\.+$/, "");
const NT = { id: "s1", nr: "N-030", projektId: "P", status: "eingereicht", ref: "lv:los_011", betrag: 20500, verlauf: [],
  positionen: [{ nr: P2, kurztext: "[h] Einsatz Sicherungspersonal", einheit: "h", preis: 40, menge: 500 }, { nr: P3, kurztext: "[St] Sh2", einheit: "St", preis: 100, menge: 5 }] };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test GF", rolle: "chefin" }); });
afterEach(() => setDemo(false));

describe("T51 W3 · E4 · la saisie de la Menge genehmigt (AN)", () => {
  it("① préremplie avec la Menge demandée ; la saisie l'emporte ; l'aperçu du montant accordé", () => {
    expect(mengenFuerEntscheid(NT)).toEqual({ [P2]: "500", [P3]: "5" });
    expect(mengenFuerEntscheid(NT, { [P2]: "400" })).toEqual({ [P2]: "400", [P3]: "5" });
    expect(mengenFuerEntscheid({ ...NT, positionen: [] }), "sans positions : le pas d'aujourd'hui").toBeNull();
    expect(betragGenehmigtVorschau(NT, mengenFuerEntscheid(NT, { [P2]: "400" }))).toBe(16500);
    expect(betragGenehmigtVorschau(NT, { [P2]: "-1", [P3]: "5" })).toBeNull();
  });
  it("② le bloc : une ligne par position, préremplie ; l'erreur sous le tableau", () => {
    const html = renderToStaticMarkup(<TrackerMengeGenehmigt n={NT} />);
    expect((html.match(/data-position="/g) || []).length).toBe(2);
    expect(html).toContain('value="500"');
    expect(html).toContain("20.500,00 €");
    const leer = renderToStaticMarkup(<TrackerMengeGenehmigt n={NT} value={{ [P3]: "" }} />);
    expect(leer).toContain('data-menge-fehler="1"');
    expect(leer).toContain(`Menge genehmigt fehlt für Position ${P3}`);
    expect(renderToStaticMarkup(<TrackerMengeGenehmigt n={{ ...NT, positionen: [] }} />)).not.toContain("data-position");
  });
  it("③ l'écran : AUS → aucune Menge (appel d'aujourd'hui) ; AN → les Mengen ; le bloc n'est monté que sous AN", () => {
    const m = ECRAN.match(/const mengenGenehmigt = (status === "genehmigt" && schalterAn\(NACHTRAG_TRACKER_SCHALTER\) \? mengenFuerEntscheid\(n, mengenEntwurf\[n\.id\]\) : null);/);
    expect(m, "le calcul de statusSetzen").toBeTruthy();
    const f = (an, status) => new Function("status", "schalterAn", "NACHTRAG_TRACKER_SCHALTER", "mengenFuerEntscheid", "n", "mengenEntwurf", `return (${m[1]});`)(
      status, () => an, "projekte:nachtrag_tracker", mengenFuerEntscheid, NT, { s1: { [P2]: "400" } });
    expect(f(false, "genehmigt"), "AUS").toBeNull();
    expect(f(true, "abgelehnt"), "AN, autre pas").toBeNull();
    expect(f(true, "genehmigt")).toEqual({ [P2]: "400", [P3]: "5" });
    const w = ECRAN.match(/const nachtragEinreichen = (mengenGenehmigt \? \(a\) => befehlNachtragEinreichen\(\{ \.\.\.a, mengenGenehmigt \}\) : befehlNachtragEinreichen);/);
    expect(w, "la commande, avec les Mengen sous AN seulement").toBeTruthy();
    const rufe = [], befehl = (a) => rufe.push(a);
    const weg = (mg) => new Function("mengenGenehmigt", "befehlNachtragEinreichen", `return (${w[1]});`)(mg, befehl);
    expect(weg(null), "AUS : la commande elle-même").toBe(befehl);
    weg({ [P2]: "400" })({ nachtrag: NT, status: "genehmigt" });
    expect(rufe).toEqual([{ nachtrag: NT, status: "genehmigt", mengenGenehmigt: { [P2]: "400" } }]);
    expect(ECRAN, "l'appel reste mot pour mot (audit 10.11 ln M4 ③)").toContain("nachtragEinreichen({ nachtrag: n, status, akteur, drole, notiz, rechnungNr })");
    expect(ECRAN).toMatch(/\{darfSchreiben && schalterAn\(NACHTRAG_TRACKER_SCHALTER\) && naechste\.includes\("genehmigt"\) && \(n\.positionen \|\| \[\]\)\.length > 0 && <TrackerMengeGenehmigt /);
  });
  it("③ la boîte « Bist du sicher? » : AN → le montant ACCORDÉ ; AUS → la boîte d'aujourd'hui", () => {
    const m = ECRAN.match(/details: (\(mengenGenehmigt \? `[^`]*` : ""\) \+ wirkung)/);
    expect(m, "la ligne details de la boîte").toBeTruthy();
    const euro = (x) => (+x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
    const details = (mg) => new Function("mengenGenehmigt", "tt", "euro", "betragGenehmigtVorschau", "n", "wirkung", `return (${m[1]});`)(mg, (x) => x, euro, betragGenehmigtVorschau, NT, "WIRKUNG");
    expect(details(null), "AUS").toBe("WIRKUNG");
    expect(details(mengenFuerEntscheid(NT, { [P2]: "400" }))).toBe("Betrag genehmigt netto: 16.500,00 € (beantragt: 20.500,00 €)\n\nWIRKUNG");
  });
  it("④ de bout en bout : la commande pose la Menge accordée ; le LV la compte sous AN, la Menge demandée sous AUS", async () => {
    await sSet(NACHTRAG_KEY, [NT]);
    const { auswirkungen } = await nachtragEinreichen({ nachtrag: NT, status: "genehmigt", akteur: "Test GF", drole: "chefin", notiz: "",
      mengenGenehmigt: mengenFuerEntscheid(NT, { [P2]: "400", [P3]: "0" }) });
    expect(auswirkungen.find((a) => a.was === "erloes").betrag).toBe(16000);
    const n = (await sGet(NACHTRAG_KEY, []))[0];
    expect(n.status).toBe("genehmigt");
    expect(n.positionen.map((p) => p.mengeGenehmigt)).toEqual([400, 0]);
    const pos = (s, nr) => s.positionen.find((p) => p.nr === K(nr));
    expect(pos(losStand(LOSE[1], { nachtraege: [n], trackerAn: true }), P2).soll, "AN : l'accordée").toBe(2400);
    expect(pos(losStand(LOSE[1], { nachtraege: [n] }), P2).soll, "AUS : la demandée, comme aujourd'hui").toBe(2500);
  });
  it("④ AUS, appel d'aujourd'hui (sans Mengen) : rien n'est posé", async () => {
    await sSet(NACHTRAG_KEY, [NT]);
    await nachtragEinreichen({ nachtrag: NT, status: "genehmigt", akteur: "Test GF", drole: "chefin", notiz: "" });
    const n = (await sGet(NACHTRAG_KEY, []))[0];
    expect(n.positionen.every((p) => !("mengeGenehmigt" in p))).toBe(true);
  });
});
