// PLAN 1222 · ABLÄUFE — banc des modèles purs. DONNÉES INVENTÉES ; aucune base, aucun réseau.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { KATALOG_KETTEN, katalogAktuell } from "../../../../../../lib/zwilling/katalog.js";
import { GLOCKE_TEXT } from "../../../../../tagesbericht/netzVorschlaege.js";
import { GLIEDER, BEDINGUNGEN } from "../../../../../zwillingRegler/stundenKette.js";
import { ablaeufeLesen, ereignisse, linksJe } from "../index.js";
import { ZEILEN, ABLAUF_IDS, rattachement } from "../rattachement.js";
import { ENDE_TEXT, FUNKTION_IDS, MOTIV_TEXT, endeText } from "../worte.js";
import { modellVon } from "../zuordnung.js";
import { bezugVon } from "../stunden.js";
import { werktageZwischen } from "../zeit.js";
import { ablaeufeQuellen } from "../laden.js";
import { PROBE_HEUTE, probeDossiers, probeKetten, probeMessung, probeStandKlein, probeVerlauf } from "../_probe.js";

const KONZEPT = fs.readFileSync(path.resolve(process.cwd(), "docs/planspiel-1215/konzept/1-KONZEPT.md"), "utf8");
const an = () => schalterLeserSetzen(() => ({ "zwilling:katalog_1204": "an", "netz:profil_teile_1206": "an" }));
const alles = (extra = {}, opt = {}) => ablaeufeLesen({ dossiers: probeDossiers(), netzVerlauf: probeVerlauf(), messung: probeMessung(), kettenDossiers: probeKetten(), draehte: [], ...extra }, probeStandKlein(), { heute: PROBE_HEUTE, profil: "einsatzleiter", ...opt });
const p = (r, id) => r.punkte.find((x) => x.id === id);
beforeEach(an);
afterEach(() => schalterLeserSetzen(null));

describe("(1) die 53 Modelle", () => {
  it("die Tabelle ist die des Konzepts §5, Zeile für Zeile", () => {
    const t = KONZEPT.slice(KONZEPT.indexOf("| Maillon / condition | Abläufe |")).split("\n").slice(2, 14).map((z) => z.split("|")[2].replace(/\*\([^)]*\)\*/g, "").split(",").map((x) => x.trim()));
    expect(ZEILEN.map((z) => [...z.ablaeufe])).toEqual(t);
    expect(new Set(ABLAUF_IDS).size).toBe(53);
    expect([...ABLAUF_IDS].sort()).toEqual(katalogAktuell().map((z) => z.id).sort());
  });
  it("Glieder und Bedingungen gibt es wirklich", () => {
    for (const id of ABLAUF_IDS) { const o = rattachement(id); expect(o.glied ? GLIEDER.some((g) => g.nr === o.glied) : BEDINGUNGEN.some((b) => b.key === o.bedingung), id).toBe(true); }
  });
  it("jeder Schritt trägt Funktion, Frist, Ende, Aktion, Stufe und Schutz", () => {
    const r = alles();
    expect(r.modelle).toHaveLength(53);
    const s = r.modelle.flatMap((m) => m.schritte.map((x) => ({ id: `${m.id}#${x.nr}`, ...x })));
    expect(s.length).toBeGreaterThanOrEqual(250);
    const ohne = s.filter((x) => !x.eingestuft).map((x) => x.id);
    expect(ohne.length, ohne.join()).toBeLessThanOrEqual(1);
    for (const x of s) { expect(FUNKTION_IDS, x.id).toContain(x.funktion); expect(x.frist, x.id).not.toBeNull(); expect(x.titel).toBeTruthy(); if (x.eingestuft) { expect(x.aktion.text).toBeTruthy(); expect(x.niveau.text).toBeTruthy(); expect(x.ende.text).not.toMatch(/hinterlegt/); if (x.schutz.length) expect(x.niveau.wert).toBeLessThanOrEqual(1); if (x.schutz.some((z) => z.key === "paie")) expect(x.niveau.wert).toBe(0); } }
  });
  it("eine eingestellte Stufe gilt, aber nie über dem Schutz", () => {
    const m = alles().modelle.find((x) => x.id === "nachweis_ablauf");
    for (const s of m.schritte.filter((x) => x.aktion.key === "weitergeben")) expect(s.niveau).toMatchObject({ wert: 3, quelle: "eingestellt" });
  });
  it("Server-Vorlage mit anderer Funktion bekommt keine fremden Fakten", () => {
    const m = alles({ modelle: [{ id: "nachtrag", name: "Nachtrag neu", schritte: [{ nr: 1, titel: "Ganz neu", funktion_id: "steuer", frist_werktage: 9 }] }] }).modelle.find((x) => x.id === "nachtrag");
    expect(m).toMatchObject({ name: "Nachtrag neu", quelle: "server" });
    expect(m.schritte[0]).toMatchObject({ funktion: "steuer", frist: 9, eingestuft: false, niveau: null });
  });
  it("Schlüssel zwilling:katalog_1204 aus: trotzdem 53 Modelle, die fünf fehlenden ohne erfundene Einstufung", () => {
    schalterLeserSetzen(() => ({}));
    const l = alles().modelle; expect(l).toHaveLength(53);
    expect(l.filter((m) => m.schritte.every((s) => !s.eingestuft)).map((m) => m.id).sort()).toEqual(["altfall_klaerung", "ausschreibung_angebot", "projekt_wochenstatus", "qm_jahresbewertung", "steuer_finanzamt"]);
  });
  it("jedes Ende des Katalogs hat Worte, Meldungen mit dem Text der App", () => {
    const enden = new Set(katalogAktuell().flatMap((z) => z.schritte.map((s) => s.ende)).filter(Boolean));
    for (const e of enden) expect(ENDE_TEXT[e], e).toBeTruthy();
    for (const e of enden) if (e.startsWith("glocke:")) expect(GLOCKE_TEXT[e.slice(7)], e).toBeTruthy();
    expect(endeText(null).art).toBe("mensch");
  });
});

describe("(2) jeder Vorgang ist ein Punkt auf seinem Schritt", () => {
  it("steht auf dem Schritt, auf dem er wirklich ist ; Fertiges und Abgebrochenes fehlt", () => {
    const r = alles();
    expect(r.punkte.map((x) => x.id).sort()).toEqual(["k1", "k2", "v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8"]);
    expect([p(r, "v1"), p(r, "v2"), p(r, "v3"), p(r, "v8")].map((x) => x.schritt.nr)).toEqual([2, 2, 2, 3]);
  });
  it("Zustand und Grund", () => {
    const r = alles(), z = (id) => [p(r, id).zustand, ...p(r, id).motive.map((m) => m.key)];
    expect(z("v1")).toEqual(["orange", "verspaetet", "wartet_mensch"]);
    expect(p(r, "v1").frist).toMatchObject({ rest: -1, text: "Seit 1 Werktag in Verzug (Frist 21.12.2026)" });
    expect(z("v2")).toEqual(["gruen"]);
    expect(p(r, "v2").frist.text).toBe("Noch 1 Werktag (Frist 23.12.2026)");
    expect(z("v3")).toEqual(["rot", "wartet_mensch"]);
    expect(p(r, "v3").motive[0].text).toMatch(/^Schritt \d+ ist fertig\. .+ muss an .+ weitergeben\.$/); expect(p(r, "v3").frist.text).toMatch(/ab der Weitergabe \(3 Werktage\)/);
    expect(z("v4")).toEqual(["rot", "wartet_mensch"]);
    expect(z("v5")).toEqual(["rot", "kein_traeger"]);
    expect(z("k1")).toEqual(["rot", "wartet_mensch"]);
    expect(z("k2")).toEqual(["rot", "wartet_fakt"]);
  });
  it("orange oder rot nie ohne benannten Grund ; Arbeitsunfall steht oben", () => {
    const r = alles();
    for (const x of r.punkte) { if (x.zustand !== "gruen") { expect(x.motive.length).toBeGreaterThan(0); for (const m of x.motive) { expect(MOTIV_TEXT[m.key]).toBe(m.titel); expect(m.text).toBeTruthy(); } } else expect(x.motive).toEqual([]); }
    expect(r.punkte[0]).toMatchObject({ id: "v6", alarm: true });
  });
  it("Verzug bei einem Schritt, den ein Fakt schließt: der fehlende Fakt wird genannt", () => {
    const d = probeDossiers({ v3: [["zugewiesen", "14", "15"]] });
    expect(p(alles({ dossiers: d }), "v3").motive.map((m) => m.text)[1]).toBe("Es fehlt: Leistungsnachweis angefordert.");
  });
  it("Besetzung nicht gelesen ist nie „niemand da“ ; am Feiertag wird niemand gerufen", () => {
    const r = alles({ netzVerlauf: null });
    expect(p(r, "v5")).toMatchObject({ zustand: "gruen", traeger: { besetzt: null } });
    expect(r.nichtGelesen.map((x) => x.quelle)).toContain("Besetzung");
    const f = ablaeufeLesen({ dossiers: probeDossiers({ v5: [["zugewiesen", "24", "28"]] }), netzVerlauf: { ...probeVerlauf(), stichtag: "2026-12-25", funktionen: [{ id: "material_logistik", ohne_traeger: ["2026-12-25"], ohne_vertretung: [] }] } }, null, { heute: "2026-12-25" });
    expect(p(f, "v5").zustand).toBe("gruen");
  });
  it("Abläufe nicht gelesen: null, nie 0", () => {
    const r = ablaeufeLesen({}, null, { heute: PROBE_HEUTE });
    expect(r.punkte).toBeNull();
    expect([r.kopf.laeuft.anzahl, r.kopf.wartet.anzahl, r.kopf.probleme.anzahl, r.kopf.zwilling.anzahl, r.stunden.verzug]).toEqual([null, null, null, null, null]);
    expect(r.orte.every((o) => o.laeuft === null && o.verzugStunden === null)).toBe(true);
    expect(ablaeufeLesen({ dossiers: { ketten: [] }, kettenDossiers: [] }, probeStandKlein(), { heute: PROBE_HEUTE }).kopf.laeuft.anzahl).toBe(0);
  });
  it("neuer Katalog: dem Modell zugeordnet, wenn die Entsprechung eindeutig ist ; sonst ehrlich über das Profil", () => {
    expect(modellVon("nachtrag", 2)).toEqual({ ablauf: "nachtrag", nr: 2, art: "direkt" });
    expect(modellVon("d4_arbeitsunfall_melden", 1).ablauf).toBe("arbeitsunfall");
    expect(modellVon("d1_befehle_kosten").art).toBe("mehrdeutig");
    expect(modellVon("gibt_es_nicht", 1)).toEqual({ ablauf: null, nr: null, art: "ohne" });
    expect(p(alles(), "v7").ort).toMatchObject({ glied: 2, quelle: "profil" });
  });
});

describe("(3) Vergleich mit dem Modell", () => {
  it("übersprungen, zu spät fertig, offen in Verzug", () => {
    const r = alles();
    for (const x of r.punkte.filter((y) => y.id !== "v8")) expect(x.vergleich.uebersprungen, x.id).toEqual([]);   // l'étape en cours, bloquée ou à approuver, n'est jamais « sautée »
    expect(p(r, "v8").vergleich.uebersprungen).toEqual([{ nr: 2, titel: "Übergabe", storniert: true }]);
    expect(p(r, "v3").vergleich.spaet).toEqual([{ nr: 1, titel: "LN beim Kunden anfordern", tage: 1, offen: false }]);
    expect(p(r, "v1").vergleich.spaet[0]).toMatchObject({ nr: 2, offen: true });
  });
  it("niemand da, ohne Vertretung, Engpass je Stelle", () => {
    const v = alles().vergleich;
    expect(v.niemand.map((x) => x.key)).toEqual(["material_logistik"]);
    expect(v.ohneVertretung.map((x) => x.key).sort()).toEqual(["material_logistik", "qm"]);
    expect(v.engpass).toMatchObject({ haengt: expect.any(Number) });
    expect(v.traeger.filter((t) => t.art === "funktion")).toHaveLength(17);
    expect(alles({ netzVerlauf: null }).vergleich.niemand).toBeNull();
  });
  it("gemessene Dauer gegen erklärte Frist ; ohne Messung keine Zahl", () => {
    const f = alles().fristen;
    expect(f.je.get("abwesenheit_ersatz#2")).toMatchObject({ erklaert: 1, gemessen: 3, anteil: 50, urteil: "langsamer" });
    expect(f.je.get("unterkunft_auszug#1")).toMatchObject({ gemessen: null, urteil: null });
    expect(f.je.get("ln_anforderung#1")).toMatchObject({ gemessen: 2, quelle: "Aufgaben der Vorgänge" });
    expect(f.anteilInFrist).toBe(70);
  });
  it("Werktage: Wochenende und Feiertage zählen nicht", () => {
    expect([werktageZwischen("2026-12-18", "2026-12-21"), werktageZwischen("2026-12-24", "2026-12-28"), werktageZwischen("2026-12-22", "2026-12-21"), werktageZwischen("2026-12-22", "2026-12-22")]).toEqual([1, 1, -1, 0]);
  });
});

describe("(4) der Verzug in Stunden", () => {
  it("die Stunden kommen aus den Schichten am eigenen Glied oder an der eigenen Bedingung", () => {
    const r = alles();
    expect(p(r, "v1").stunden).toMatchObject({ wert: 15.75, schichten: ["s1", "s2"], name: "Musterprojekt Nord" });
    expect(p(r, "v4").stunden).toMatchObject({ wert: 8, schichten: ["s1"] });
    expect(p(r, "v5").stunden).toMatchObject({ wert: null, grund: expect.stringMatching(/keine Baustelle/) });
  });
  it("eine Schicht zählt im Ganzen einmal, auch wenn zwei Vorgänge an ihr hängen", () => {
    const r = alles(), einzeln = r.punkte.filter((x) => x.zustand !== "gruen").reduce((a, x) => a + (x.stunden.wert || 0), 0);
    const ids = new Set(r.punkte.filter((x) => x.zustand !== "gruen").flatMap((x) => x.stunden.schichten));
    expect(r.stunden.verzug).toBe(probeStandKlein().schichten.filter((s) => ids.has(s.id)).reduce((a, s) => a + s.stunden, 0));
    expect(r.stunden.verzug).toBeLessThan(einzeln);
    expect(r.stunden.ohne).toBeGreaterThan(0);
  });
  it("Kraftstoff zählt in Fällen ; ohne Schichten keine Stunden", () => {
    const r = ablaeufeLesen({ dossiers: probeDossiers() }, null, { heute: PROBE_HEUTE });
    expect(r.punkte.every((x) => x.stunden.wert === null)).toBe(true);
    expect(r.orte.find((o) => o.key === "kraftstoff").haengt).toBe(0);
  });
  it("Namen nur als ganzes Wort, mehrere Baustellen nie geraten", () => {
    const st = { schichten: [], projekte: [{ id: "a", name: "Nord" }, { id: "b", name: "Süd" }, { id: "c", name: "Nord Mitte" }] };
    expect(bezugVon({ anlass: "Nordhausen" }, st).schichten).toBeNull();
    expect(bezugVon({ anlass: "Nord Mitte, Nacht" }, st).name).toBe("Nord Mitte");
    expect(bezugVon({ projekt: "b", anlass: "Nord" }, st).name).toBe("Süd");
    expect(bezugVon({ anlass: "Musterprojekt Nord und Musterprojekt Süd" }, probeStandKlein()).grund).toMatch(/Mehrere/);
  });
  it("die Zeilen tragen alle Punkte, jeden genau einmal", () => {
    const r = alles();
    expect(r.orte.flatMap((o) => o.punkte.map((x) => x.id)).sort()).toEqual(r.punkte.map((x) => x.id).sort());
  });
});

describe("(5) die zehn Ketten und die Verbindungen", () => {
  it("genau die zehn des Konzepts, mit Schritten und Profilen", () => {
    const satz = /Les 10 chaînes de propagation[^:]*: (.*)\.$/m.exec(KONZEPT)[1].replace(/^[^:]*: /, "").split(", ");
    const k = alles().ketten;
    expect(k.map((x) => x.name)).toEqual(satz);
    expect(k.map((x) => x.code).sort()).toEqual(Object.keys(KATALOG_KETTEN).sort());
    for (const x of k) { expect(x.schritte.length).toBeGreaterThan(1); for (const s of x.schritte) { expect(s.titel, `${x.code}.${s.code}`).not.toBe(s.code); expect(s.ort, `${x.code}.${s.code} ${s.profil}`).not.toBeNull(); expect(s.ende.text).not.toMatch(/hinterlegt/); } }
  });
  it("startet, meldet, ergänzt ; eine abgelehnte Verbindung verschwindet", () => {
    const l = alles().links;
    expect(new Set(l.map((x) => x.art))).toEqual(new Set(["startet", "meldet", "ergaenzt"]));
    for (const x of l) { if (x.art !== "ergaenzt") expect(ABLAUF_IDS).toContain(x.nach); if (x.art === "meldet") expect(ABLAUF_IDS).toContain(x.vonAblauf); }
    expect(linksJe(l, "baustellenende").meldet.map((x) => x.nach)).toContain("unterkunft_auszug");
    const id = l.find((x) => x.art === "meldet").id;
    expect(alles({ draehte: [{ draht_id: id, entscheidung: "nein" }] }).links.some((x) => x.id === id)).toBe(false);
    expect(alles({ draehte: null }).links[0].stand).toBeNull();
  });
});

describe("(6) die Kopfzeile und was sich wirklich bewegt", () => {
  it("vier Zahlen, die zu den Punkten passen", () => {
    const r = alles(), k = r.kopf;
    expect(k.laeuft.anzahl).toBe(r.punkte.length);
    expect(k.probleme.anzahl).toBe(r.punkte.filter((x) => x.zustand !== "gruen").length);
    expect(Object.values(k.probleme.motive).reduce((a, b) => a + b, 0)).toBe(k.probleme.anzahl);
    expect(k.probleme.alarm.map((x) => x.id)).toEqual(["v6"]);
    expect(k.wartet.liste.map((x) => x.id)).toContain("v7");
  });
  it("„Wartet auf dich“ ist die Liste des Servers, wenn sie gelesen ist", () => {
    const k = alles({ meinZwilling: { schritte: [{ kette_id: "v2", name: "x", nr: 2, titel: "y" }] } }).kopf.wartet;
    expect(k).toMatchObject({ anzahl: 1, quelle: "Mein Überblick" }); expect(k.liste[0].punkt.id).toBe("v2");
  });
  it("der Zwilling: nur Echtes von heute, kein Probelauf, kein Mensch, kein Gestern", () => {
    const z = alles().kopf.zwilling;
    expect(z.heute.map((x) => x.id)).toEqual(["a1"]); expect(z.jetzt.map((x) => x.id)).toEqual(["a2"]); expect(z).toMatchObject({ anzahl: 2, vorschlaege: 1 });
  });
  it("keine Bewegung ohne Ereignis", () => {
    const a = alles().punkte;
    expect(ereignisse(null, a)).toEqual([]); expect(ereignisse(a, null)).toEqual([]); expect(ereignisse(a, alles().punkte)).toEqual([]);
    const b = alles({ dossiers: probeDossiers({ v1: [["erledigt", "21", "22", "21"], ["erledigt", "21", "21", "22"], ["zugewiesen", "22", "23"]], v2: [["erledigt", "18", "21", "18"], ["erledigt", "18", "23", "22"], ["erledigt", "22", "23", "22"]] }) }).punkte;
    const e = ereignisse(a, b);
    expect(e.map((x) => [x.id, x.art])).toEqual(expect.arrayContaining([["v1", "weiter"], ["v1", "frei"], ["v2", "fertig"]])); expect(e).toHaveLength(3);
    expect(e.find((x) => x.art === "weiter")).toMatchObject({ von: 2, nach: 3, text: expect.stringMatching(/Schritt 2 fertig, weiter an Einsatzleitung/) });
  });
  it("eine Lesung, die scheitert, ist null", async () => {
    expect(await ablaeufeQuellen({ leser: { messung: () => { throw new Error("x"); }, kettenDossiers: () => ({ fehler: "y" }) } })).toEqual({ messung: null, kettenDossiers: null });
  });
});
describe("eine vorbereitete Kette wartet auf das Ja (jaHaengt)", () => {
  const K = (schritt) => ({ kettenDossiers: [{ id: "n", kette: "neuer_auftrag", kontext: {}, schritte: schritt ? [schritt] : [] }], dossiers: { ketten: [] } }), p = (schritt, jaHaengt) => ablaeufeLesen(K(schritt), null, { heute: PROBE_HEUTE, jaHaengt }).punkte[0];
  it("AUS : wie heute, sie läuft ; AN : sie hängt, bis jemand Ja sagt", () => {
    expect(p(null, false).zustand).toBe("gruen"); expect(p(null, true)).toMatchObject({ zustand: "rot", motive: [{ text: "Der Schritt wartet auf das Ja." }] });
    const code = p(null, true).schritte[0].code; expect(p({ code, stand: "offen", freigabe: { am: `${PROBE_HEUTE}T08:00:00.000Z` } }, true).zustand).toBe("gruen");
  });
});
