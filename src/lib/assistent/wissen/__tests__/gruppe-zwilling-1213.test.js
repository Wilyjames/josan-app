// JOSAN VOLL (Z1, 13.12.2026) — groupe « zwilling » : Josan est la voix du Zwilling.
// Pour chaque domaine : reconnaissance (de, fr), réponse lue, « nicht gelesen » sans source, refus sans la vue, aperçu.
// Noms inventés seulement (« Muster »). Aucune source réseau : welt.wissen est posé à la main.
import { describe, it, expect, vi, beforeEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));

let karte = {};
vi.mock("../../../schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
const ALLE = ["lage", "gfcockpit", "koord", "plan", "ln", "entscheidungen"];
vi.mock("../../../roles.js", async (orig) => ({ ...(await orig()), ansichtenVon: (d) => (d === "chefin" ? ALLE : d === "einsatzleiter" ? ["lage", "plan"] : ["plan"]) }));
vi.mock("../../../entscheidungen.js", async (orig) => ({ ...(await orig()), entscheidungenFuer: (p, w) => (w && w.__liste) || [] }));

const { wissenStellen, domainErkennen } = await import("../stellen.js");
const { DOMAENEN, istGeschuetzt } = await import("../gruppe-zwilling.js");
const { QUELLEN } = await import("../../../../modules/assistent/wissen/quellen-zwilling.js");
const { wissenLaden } = await import("../../../../modules/assistent/wissen/useWissenQuellen.js");
const { TAGESBERICHT_SCHALTER } = await import("../../../../modules/tagesbericht/konstanten.js");
const { leererTag } = await import("../../../woche.js");

const JETZT = "2026-12-10T10:00:00Z";
const CHEFIN = { drole: "chefin" };

function woche() {
  const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`sid-${i}`) }));
  tage[0].uhrzeit = "06:00-14:00"; tage[0].kunde = "Kunde Muster";
  const pers = ["Muster A", "Muster B", "Muster C"].map((n) => ({ perDay: [{ gemeldet: n, funktion: "150" }, {}, {}, {}, {}, {}, {}] }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle Muster", "", "", "", "", "", ""], days: tage, pers }] };
}

const WISSEN = {
  zwillingSoll: { soll: [], stand: "2026-12-10T09:00:00Z" },
  zwillingAblaufKontrolle: { gelesen: true, befunde: [{ art: "verspaetet", kette_id: "k1", name: "Ersatz-Ablauf", nr: 2, anzahl: 4, titel: "Ersatz bestätigen", tage: 3,
    traeger: { art: "profil", profil: "einsatzleiter" }, ursachen: [{ art: "frist", am: "2026-12-07" }] }], stand: "2026-12-10T09:00:00Z" },
  zwillingZustand: { fakten: [], ich: ["chefin"], gelesenAm: "2026-12-10T09:58:00Z" },
  zwillingKatalog: { zeilen: [], vertreten: [{ profil: "lnb", durch: "chefin" }], gelesenAm: "2026-12-10T09:58:00Z" },
  zwillingMeineAblaeufe: { gelesen: true, schritte: [{ kette_id: "k9", nr: 1, anzahl: 3, name: "Neuer Auftrag", titel: "Material planen", frist: "2026-12-09" }] },
  zwillingRegler: { ziele: [{ modell: "m1", name: "Ersatz-Ablauf", ist: { quote: 70 }, soll: null }], szenarien: [{ id: "s1", titel: "Übung", modus: "entwurf" }], darf_regeln: true },
  zwillingAutonomie: { zeilen: [{ id: "a1", e: "Ersatz bestätigen", b: "Plan", m: "Einsatzsteuerung", stufe: 2, grenze: 4, verlauf: { ausgefuehrt: 3, korrigiert: 1, fehler: 0 } },
    { id: "a2", e: "LN versenden", b: "LN", m: "LN", stufe: 1, grenze: 4, verlauf: { ausgefuehrt: 0, korrigiert: 0, fehler: 0 } }] },
  zwillingMeinZwilling: { heute: "2026-12-10", funktionen: [{ name: "Disposition" }], schritte: [], signale: [{ typ: "ln_fehlt", funktion: "Disposition" }],
    auftraege: [{ id: "t1", titel: "Rückruf Kunde", funktion: "Disposition", frist: "2026-12-11" }], vertretung: { ich_vertrete: [{ funktion: "Lager", datum: "2026-12-10", titular: "Muster Z" }], mich_vertreten: [{ name: "Muster Y", funktion: "Disposition", rang: 1 }] } },
  zwillingLehren: [{ id: "l1", bereich: "ln", text: "Zugang erst ab 7 Uhr", geltung: { kunde: "Kunde Muster" } }],
  zwillingKetten: [{ id: "k1", kette: "baustellenende", kontext: { baustelle: "Baustelle Muster" }, schritte: [], stand: "laeuft" }],
  zwillingBilanzWochen: [{ woche: "2026-W50", kw: 50, montag: "2026-12-07", zeit: "2026-12-07T08:00:00Z", file: [{ id: "x_regel:1", regel: "x_regel", text: "Fall Muster" }] }],
};
const LISTE = [
  { id: "ln_fehlt:baustelle-muster", regel: "ln_fehlt", text: "Leistungsnachweis fehlt · Baustelle Muster", ziel: "ln", schwere: "orange", frist: "2026-12-12" },
  { id: "lohn_ist_abweichung:gesamt", regel: "lohn_ist_abweichung", text: "GEHEIM-LOHN Muster", ziel: "lage", schwere: "rot" },
];
const welt = (extra = {}) => ({ jetzt: JETZT, data: { weeks: [woche()], stammdaten: { mitarbeiter: [] } }, lnState: {}, file: { __liste: LISTE }, wissen: WISSEN, ...extra });
const ohne = (name) => { const w = { ...WISSEN }; delete w[name]; return welt({ wissen: w }); };

const SCHLUESSEL = ["josan:wissen_voll_1213", "zwilling:stundenkette_1213", "zwilling:ablauf_kontrolle_1213", "zwilling:ein_zustand_1213",
  "zwilling:katalog_verteilung_1213", "zwilling:regler_1213", "zwilling:mein_zwilling_1205", TAGESBERICHT_SCHALTER];
beforeEach(() => { karte = Object.fromEntries(SCHLUESSEL.map((k) => [k, "an"])); });

const FAELLE = [
  { id: "zwilling_stundenkette", de: "Wo verlieren wir diese Woche Stunden?", fr: "Où perdons-nous des heures cette semaine ?", quelle: "zwillingSoll", refus: "einsatzleiter" },
  { id: "zwilling_vorausblick", de: "Was droht?", fr: "Qu'est-ce qui menace ?", quelle: "zwillingAblaufKontrolle", ohneData: true },
  { id: "zwilling_mein_offen", de: "Was ist für mich offen?", fr: "Qu'est-ce qui est ouvert pour moi ?", quelle: null },
  { id: "zwilling_regler", de: "Welche Stufe der Selbstständigkeit gilt?", fr: "Quel niveau d'autonomie ?", quelle: ["zwillingRegler", "zwillingAutonomie"] },
  { id: "zwilling_erfahrung", de: "Welche Lehren gelten diese Woche?", fr: "Quelles leçons pour cette semaine ?", quelle: "zwillingLehren" },
  { id: "zwilling_ketten", de: "Welche Ketten laufen?", fr: "Quelles chaînes sont en cours ?", quelle: "zwillingKetten" },
  { id: "zwilling_netz", de: "Welche Signale bekomme ich?", fr: "Quels signaux je reçois ?", quelle: "zwillingMeinZwilling" },
  { id: "zwilling_bilanz", de: "Wie ist die Wochenbilanz?", fr: "Le bilan de la semaine ?", quelle: "zwillingBilanzWochen", refus: "einsatzleiter" },
  { id: "zwilling_diagnose", de: "Wie aktuell ist der digitale Zwilling?", fr: "Le jumeau numérique est-il à jour ?", quelle: null },
];

describe("groupe zwilling — la forme", () => {
  it("neuf domaines, ids uniques, six langues, vue réelle", () => {
    expect(DOMAENEN.map((d) => d.id)).toEqual(FAELLE.map((f) => f.id));
    for (const d of DOMAENEN) {
      expect(Object.keys(d.objekte).sort()).toEqual(["de", "en", "fr", "pl", "ro", "tr"]);
      expect(typeof d.leser).toBe("function");
      expect(["lage", "gfcockpit", "koord"]).toContain(d.ansicht);
    }
  });
});

describe.each(FAELLE)("domaine $id", (f) => {
  it("reconnu en allemand et en français", () => {
    expect(domainErkennen(f.de).id).toBe(f.id);
    expect(domainErkennen(f.fr).id).toBe(f.id);
  });
  it("répond lu, en allemand, avec un écran réel", () => {
    const e = wissenStellen(f.de, CHEFIN, welt());
    expect(e.frage).toBe(`wissen:${f.id}`);
    expect(e.antwort.gemessen).toBe(true);
    expect(e.antwort.kopf.length).toBeGreaterThan(5);
    for (const z of e.antwort.zeilen) if (z.ziel) expect(typeof z.ziel.view).toBe("string");
    expect(JSON.stringify(e.antwort)).not.toMatch(/GEHEIM-LOHN|Muster Z|Muster Y|€/);
  });
  it("« nicht gelesen » quand la source manque ou que la clé est éteinte", () => {
    let w;
    if (f.id === "zwilling_mein_offen") w = welt({ file: null, wissen: {} });
    else if (f.id === "zwilling_diagnose") { for (const k of SCHLUESSEL.slice(1)) delete karte[k]; w = welt({ wissen: {} }); }
    else if (Array.isArray(f.quelle)) w = welt({ wissen: {} });
    else w = f.ohneData ? welt({ data: null, wissen: { ...WISSEN, [f.quelle]: null } }) : ohne(f.quelle);
    const a = wissenStellen(f.de, CHEFIN, w).antwort;
    if (f.id === "zwilling_diagnose") { expect(a.kopf).toMatch(/0 von \d+ Teilen eingeschaltet/); return; }
    expect(a.gemessen).toBe(false);
    expect(a.kopf).toMatch(/nicht gelesen/);
  });
  it("refus sans la vue (Relais)", () => {
    const e = wissenStellen(f.de, { drole: f.refus || "lnb" }, welt());
    expect(e.refus.code).toBe("kein_recht");
    expect(e.antwort).toBeUndefined();
  });
  it("mode aperçu : un kopf court, au plus trois lignes", () => {
    const d = DOMAENEN.find((x) => x.id === f.id);
    const a = d.leser({ text: "", absichten: ["ueberblick"], drole: "chefin", ueberblick: true }, welt());
    expect(a.gemessen).toBe(true);
    expect(a.zeilen.length).toBeLessThanOrEqual(3);
    expect(a.kopf).not.toMatch(/\n/);
  });
});

describe("groupe zwilling — le contenu", () => {
  it("la chaîne de l'heure : la perte, le maillon et son titulaire", () => {
    const a = wissenStellen("Wo verlieren wir diese Woche Stunden?", CHEFIN, welt()).antwort;
    expect(a.kopf).toMatch(/22,5 Std\. beauftragt, 22,5 Std\. verloren\. Engpass: Nachgewiesen \(LN-Management\)/);
    expect(a.zeilen[0].text).toMatch(/^Nachgewiesen: 22,5 Std\. verloren · zuständig: LN-Management/);
    expect(a.grenze).toMatch(/Nicht gemessen: Durchgeführt, Freigegeben, Bilanz/);
  });
  it("was droht : le Schritt en retard avec son profil et « Warum »", () => {
    const a = wissenStellen("Was droht?", CHEFIN, welt()).antwort;
    expect(a.zeilen[0].text).toMatch(/Schritt in Verzug: Ersatz-Ablauf · Schritt 2\/4 · 3 Tage über der Frist · Träger: Profil Einsatzleitung · Warum: Frist überschritten \(07\.12\.\)/);
  });
  it("für mich offen : étapes, Kompass, Vertretung — jamais un fait protégé", () => {
    const a = wissenStellen("Was ist für mich offen?", CHEFIN, welt()).antwort;
    expect(a.kopf).toMatch(/1 Entscheidung und 2 Ablauf-Schritte und Aufträge, davon 1 überfällig/);
    expect(a.zeilen.map((z) => z.text).join("|")).toMatch(/Heute vertrittst du: LN-Management/);
    expect(a.zeilen.map((z) => z.text).join("|")).not.toMatch(/GEHEIM/);
    expect(istGeschuetzt(LISTE[1])).toBe(true);
    expect(istGeschuetzt({ id: "kompass:krankmeldung:x" })).toBe(true);
  });
  it("Regler : la ligne nommée et sa Stufe ; « Was wäre wenn » renvoie au simulateur", () => {
    const a = wissenStellen("Welche Stufe hat Ersatz bestätigen im Regler?", CHEFIN, welt()).antwort;
    expect(a.zeilen[0].text).toMatch(/^Ersatz bestätigen: Stufe 2 \(Vorschlagen\)/);
    expect(a.grenze).toMatch(/Was wäre, wenn/);
  });
  it("Erfahrung : la leçon du client de la semaine", () => {
    const a = wissenStellen("Welche Lehren gelten diese Woche?", CHEFIN, welt()).antwort;
    expect(a.zeilen[0].text).toMatch(/Zugang erst ab 7 Uhr · Baustelle Muster/);
  });
  it("Bilanz : des cas, et « gerettete Stunden » dit non mesuré", () => {
    const a = wissenStellen("Wie ist die Wochenbilanz?", CHEFIN, welt()).antwort;
    expect(a.kopf).toMatch(/^Bilanz der Woche \(KW 50\)/);
    expect(a.grenze).toMatch(/Gerettete Stunden misst die Bilanz noch nicht/);
  });
  it("Netz : Signale et Aufträge, sans aucun nom de remplaçant", () => {
    const a = wissenStellen("Welche Signale bekomme ich?", CHEFIN, welt()).antwort;
    expect(a.kopf).toMatch(/Funktionen: Disposition/);
    expect(a.zeilen.map((z) => z.text).join("|")).toMatch(/Du vertrittst: Lager · heute/);
  });
});

describe("groupe zwilling — les sources", () => {
  it("clés éteintes : chaque source rend null, sans exception ni réseau", async () => {
    karte = {};
    const r = await wissenLaden({ drole: "chefin" }, QUELLEN);
    expect(Object.keys(r).sort()).toEqual(Object.keys(QUELLEN).sort());
    for (const k of ["zwillingSoll", "zwillingAblaufKontrolle", "zwillingZustand", "zwillingKatalog", "zwillingMeineAblaeufe", "zwillingRegler", "zwillingAutonomie", "zwillingMeinZwilling"]) expect(r[k]).toBeNull();
  });
  it("sans la vue, la source ne lit rien", async () => {
    expect(await QUELLEN.zwillingSoll({ drole: "lnb" })).toBeNull();
    expect(await QUELLEN.zwillingBilanzWochen({ drole: "lnb" })).toBeNull();
    expect(await QUELLEN.zwillingKetten({ drole: "lnb" })).toBeNull();
  });
});
