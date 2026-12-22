// PLAN 1222 · ABLÄUFE — banc des vues et de l'inscription au registre. DONNÉES INVENTÉES ; aucune base, aucun réseau.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import teil from "../teil.js";
import { ablaeufeAus, nachladen, szenenModell } from "../daten.js";
import { stadtAnbinden } from "../stadt.jsx";
import ImHaus from "../ansicht/ImHaus.jsx";
import AblaufAnsicht from "../../../../lesen/innen/ansicht/AblaufAnsicht.jsx";
import { pastillen } from "../pastillen.js";
import { gesteFuer, handVorgang } from "../gesten.js";
import { handFuer } from "../../hand/gesten.js";
import { ereignisse } from "../ereignisse.js";
import { ablaufInnenId } from "../../../../lesen/innen/ablauf.js";
import Kopf from "../ansicht/Kopf.jsx";
import Strecken from "../ansicht/Strecken.jsx";
import Fahrplan from "../ansicht/Fahrplan.jsx";
import Fiche from "../ansicht/Fiche.jsx";
import * as P from "../_probe.js";

const ORDNER = path.resolve(process.cwd(), "src/modules/planspiel1215/host/plan1222/ablaeufe");
const appNeu = async (q = {}) => { const app = { _q: { dossiers: P.probeDossiers(), netzVerlauf: P.probeVerlauf(), draehte: [], ...q }, _heute: P.PROBE_HEUTE, _profil: "einsatzleiter" };
  await new Promise((r) => nachladen(app, r, { laden: async () => ({ messung: P.probeMessung(), kettenDossiers: P.probeKetten() }) })); return app; };
const kon = (app, extra = {}) => ({ app, stand: P.probeStandKlein(), profil: "einsatzleiter", wahl: null, waehlen() {}, neu() {}, ...extra });
const html = (T, k) => renderToStaticMarkup(<T k={k} />);
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
beforeEach(() => schalterLeserSetzen(() => ({ "zwilling:katalog_1204": "an", "netz:profil_teile_1206": "an" })));
afterEach(() => schalterLeserSetzen(null));

describe("Eintrag im Register", () => {
  it("kein Platz in einer neuen Szene, sondern die Stadt; Punkte nur an Orten, die es gibt", async () => {
    expect(teil.plaetze).toBeUndefined(); expect(typeof teil.stadt).toBe("function");
    const m = teil.modell(kon(await appNeu()));
    expect(m.punkte.length).toBeGreaterThan(5);
    for (const p of m.punkte) { expect(p.an).toMatch(/^(g[1-7]|bed\.[a-z_]+)$/); expect(["gut", "achtung", "rot"]).toContain(p.zustand); expect(p.text).toBeTruthy(); }
    for (const l of m.linien) { expect(l.von).toBeTruthy(); expect(l.nach).toBeTruthy(); expect(l.von).not.toBe(l.nach); }
  });
  it("nichts gelesen: keine Punkte, kein Absturz", () => {
    expect(szenenModell(ablaeufeAus({ app: {} }))).toEqual({ punkte: [], linien: [] });
  });
  it("gleiche Lesung, gleiches Modell; neue Lesung, neues Modell", async () => {
    const app = await appNeu(), k = kon(app), a = ablaeufeAus(k);
    expect(ablaeufeAus(k)).toBe(a);
    app._q = { ...app._q }; expect(ablaeufeAus(k)).not.toBe(a);
  });
  it("die Zusatzlesung läuft höchstens einmal je Minute und je Lesung", () => {
    const app = { _q: {} }; let n = 0, t = 1000; const o = { jetzt: () => t, laden: async () => { n++; return {}; } };
    expect(nachladen({}, () => {}, o)).toBe(false);
    nachladen(app, () => {}, o); nachladen(app, () => {}, o); app._q = {}; nachladen(app, () => {}, o); expect(n).toBe(1);
    t += 60001; nachladen(app, () => {}, o); expect(n).toBe(2);
  });
});

describe("die Ansichten", () => {
  it("Kopf: vier Zahlen in der Reihenfolge des Konzepts, der Unfall sofort sichtbar", async () => {
    const t = text(html(Kopf, kon(await appNeu())));
    const i = ["Läuft gerade", "Wartet auf dich", "Probleme", "Der Zwilling macht gerade"].map((x) => t.indexOf(x));
    expect(i.every((x) => x >= 0)).toBe(true); expect([...i].sort((a, b) => a - b)).toEqual(i);
    expect(t).toContain("Unfall aufnehmen");
  });
  it("nicht gelesen steht da, nie eine 0", () => {
    const k = kon({ _q: { dossiers: null, netzVerlauf: null } }, { stand: null }), t = text(html(Kopf, k));
    expect(t.match(/nicht gelesen/g)).toHaveLength(4); expect(t).not.toMatch(/\b0\b/);
    expect(text(html(Strecken, k))).toContain("Nicht gelesen");
  });
  it("jeder hängende Vorgang nennt seinen Grund; Übersprungenes wird gesagt", async () => {
    const app = await appNeu(), k = kon(app), t = text(html(Strecken, k));
    for (const p of ablaeufeAus(k).punkte) { expect(t).toContain(p.schritt.titel); if (p.zustand !== "gruen") expect(t, p.id).toContain(p.motive[0].titel); }
    expect(t).toContain("Schritt 2 wurde übersprungen."); expect(t).not.toMatch(/\.\./);
  });
  it("Fahrplan: 53 Abläufe wählbar, ohne Auswahlliste; Frist gegen gemessen", async () => {
    const h = html(Fahrplan, kon(await appNeu(), { wahl: "abl.abwesenheit_ersatz" }));
    expect(h.match(/class="pab-wahl"/g)).toHaveLength(53); expect(h).not.toContain("<select");
    expect(text(h)).toMatch(/1 Werktag, gemessen 3 Werktage/); expect(text(h)).toMatch(/Am Ende meldet er/);
    expect(html(Fahrplan, kon({ _q: null }, { schmal: true, stand: null, wahl: "abl.nachtrag" }))).toContain("Anderen Ablauf wählen"); expect(text(html(Fahrplan, kon({ _q: null }, { stand: null })))).toMatch(/700 Abläufe 53 Vorlagen 10 Ketten/);
  });
  it("Fiche: kein orange oder roter Punkt ohne Knopf", async () => {
    const app = await appNeu(), k = kon(app);
    for (const p of ablaeufeAus(k).punkte) { const h = html(Fiche, { ...k, wahl: `vorgang.${p.id}` }); expect(gesteFuer(p).text).toBeTruthy(); expect(h, p.id).toMatch(/<button/); expect(text(h)).toContain(p.traeger.text); }
    expect(html(Fiche, { ...k, wahl: "g3" })).toBe(""); expect(html(Fiche, { ...k, wahl: "abl.nachtrag" })).toContain("pab-fahrplan");
  });
});

describe("die Hand am Vorgang", () => {
  const p = (stand, mehr = {}) => ({ id: "v1", name: "Krankmeldung", schritt: { nr: 2, stand }, duBistDran: false, lohn: false, kettenCode: null, ...mehr });
  const namen = (x, l = true) => { const o = handVorgang(x, l); return o ? handFuer(o).map((g) => g.name) : null; };
  it("weitergeben, wenn der Schritt wartet oder mir gehört; sonst eine Aufgabe zuweisen", () => {
    expect(namen(p("wartet"))).toEqual(["Weitergeben", "Aufgabe zuweisen"]); expect(namen(p("wartet"), false)).toEqual(["Aufgabe zuweisen"]);
    expect(namen(p("offen", { duBistDran: true }))).toEqual(["Erledigt, weitergeben", "Aufgabe zuweisen"]);
    expect(namen(p("offen"))).toEqual(["Aufgabe zuweisen"]); expect(namen(p("blockiert"))).toEqual(["Aufgabe zuweisen"]);
    expect(handFuer(handVorgang(p("wartet"), true))[0].werte).toEqual({ ketteId: "v1", nr: 2 });
  });
  it("keine Hand für Lohn und für die Ketten des Kompasses", () => { expect(namen(p("wartet", { lohn: true }))).toBe(null); expect(namen(p("zu_genehmigen", { kettenCode: "abwesenheit" }))).toBe(null); });
  it("Schlüssel an: die Fiche gibt weiter, ohne einen anderen Schirm; aus: der Knopf von vorher", async () => {
    const k = kon(await appNeu()), w = ablaeufeAus(k).punkte.find((x) => x.schritt.stand === "wartet" && !x.lohn && !x.kettenCode);
    const aus = html(Fiche, { ...k, wahl: `vorgang.${w.id}` }); expect(aus).not.toContain("data-hand-geste"); expect(aus).toContain(gesteFuer(w).text);
    schalterLeserSetzen(() => ({ "zwilling:katalog_1204": "an", "netz:profil_teile_1206": "an", "planspiel:plan_konzept_1222": "an" }));
    const e = html(Fiche, { ...k, wahl: `vorgang.${w.id}` }); expect(e).not.toContain('data-hand-geste="ablauf.weitergeben"'); expect(e).toContain("nur die Geschäftsführung"); expect(e).toContain("Aufgabe zuweisen");
    const h = html(Fiche, { ...k, profil: "chefin", wahl: `vorgang.${w.id}` }); expect(h).toContain('data-hand-geste="ablauf.weitergeben"'); expect(h).not.toContain(gesteFuer(w).text);
  });
});

describe("in den Fiches von heute", () => {
  it("ohne Stadt: nichts; im Haus eines Ablaufs: sein Weg und was gerade läuft, der Rest bleibt", async () => {
    expect(html(ImHaus, null)).toBe("");
    const app = await appNeu(); app._q.dossiers.ketten.push({ ...app._q.dossiers.ketten.find((x) => x.kette.id === "v7"), kette: { ...app._q.dossiers.ketten.find((x) => x.kette.id === "v7").kette, id: "v7b" } });
    expect(stadtAnbinden(app)).toBe(false);   // keine Stadt da: kein Fehler, der Kontext steht
    const t = text(renderToStaticMarkup(<ImHaus ablaufId={ablaufInnenId("d1_app_woche_anlegen")} />));
    expect(t).toContain("Gerade unterwegs"); expect(t.match(/Woche anlegen/g).length).toBeGreaterThan(1);
  });
  it("AblaufAnsicht: Schlüssel AUS ohne neue Teile", () => {
    const innen = { domaene: "ablauf", ablaufId: "d1_app_woche_anlegen", titel: "Woche anlegen", objekte: [], links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [], woche: null };
    expect(renderToStaticMarkup(<AblaufAnsicht innen={innen} />)).not.toContain("pab-");
  });
});

describe("Pastillen der Stadt", () => {
  const hat = (o) => ["prof.einsatzleiter", "prof.disponentin"].includes(o);
  it("nicht gelesen: die Stadt bleibt, wie sie ist", () => { const alt = { gelesen: true, zuege: [] }; expect(pastillen(alt, null, hat)).toBe(alt); expect(pastillen(null, [], hat)).toBe(null); });
  it("Farbe und Wort kommen aus dem Modell; Lohn und unbekannte Häuser fehlen", async () => {
    const P0 = ablaeufeAus(kon(await appNeu())).punkte, v7 = P0.find((p) => p.id === "v7"), v1 = { ...P0.find((p) => p.id === "v1") };
    v1.schritt = { ...v1.schritt, profile: ["disponentin"] };
    const alt = { gelesen: true, autopilot: true, zuege: [{ key: "v7", nr: 1, seit: "x", von: "einsatzleiter", nach: null, zustand: "eng", text: "überfällig", name: "Woche anlegen" }] };
    const r = pastillen(alt, [v1, v7, { ...v7, id: "l", lohn: true }, { ...v7, id: "u", schritt: { ...v7.schritt, profile: ["nirgends"] } }], hat);
    expect(r.autopilot).toBe(true);
    expect(r.zuege.map((z) => [z.id, z.ort, z.zustand, z.text])).toEqual([["vorgang.v1", "prof.disponentin", "zb", "In Verzug"], ["vorgang.v7", "prof.einsatzleiter", "ok", "läuft"]]);
    expect(r.zuege[1].seit).toBe("x");
  });
});

describe("Bewegung und Stil", () => {
  it("fertig, aber nicht weitergegeben: der Satz behauptet keine Weitergabe", () => {
    const lesen = (h) => ablaeufeAus(kon({ _q: { dossiers: P.probeDossiers(h) }, _heute: P.PROBE_HEUTE })).punkte;
    const e = ereignisse(lesen(), lesen({ v2: [["erledigt", "18", "21", "18"], ["erledigt", "18", "23", "22"]] }));
    expect(e.map((x) => x.text)).toEqual(["Wochenplan bestätigen: Schritt 2 fertig, wartet auf die Weitergabe an Einsatzleitung"]);
  });
  it("CSS: kein px außer 1px, reduzierte Bewegung, keine feste Farbe", () => {
    const css = fs.readFileSync(path.join(ORDNER, "ansicht/ablaeufe.css"), "utf8");
    expect((css.match(/[\d.]+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(css).toMatch(/prefers-reduced-motion:reduce/); expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });
  it("dieser Ordner schreibt nichts", () => {
    const dateien = fs.readdirSync(ORDNER, { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f) && !f.includes("__tests__"));
    for (const f of dateien) expect(fs.readFileSync(path.join(ORDNER, f), "utf8"), f).not.toMatch(/\.(insert|upsert|update|delete|rpc)\(|speichern\(/);
  });
});
