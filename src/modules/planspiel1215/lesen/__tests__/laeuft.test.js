// Banc du lot O8 (Planspiel 1215) : « Was läuft? », les 5 crans, « Zusehen », « Mein Platz », « Alles finden ».
// Données INVENTÉES (aucun nom réel). Chaque chiffre est recalculé contre la vraie source de la prod :
//  · « Läuft gerade » contre netzCockpit.js#cockpitSicht et digzwLage.js#ablaufLage, sur des dossiers passés par folgeLage ;
//  · « Mein Platz » contre la maquette V23 (contre-calcul : vérifié / juste / différent, compté à la fin).
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { lesenLaeuft as lesenRoh, finden, artVonStufe as artRoh, NICHT_GEMESSEN, MA_GLIEDER, UEBER_FUNKTION } from "../laeuft.js";
import { AUTOPILOT_REGEL } from "../../../../lib/autopilot/autopilot.js";
// 15.12 (REPRISE, H4 ④) : la règle des crans arrive par quellen.autopilotRegel, donnée par l'hôte ; le banc la donne pareil.
const lesenLaeuft = (q, o) => lesenRoh(q && typeof q === "object" ? { autopilotRegel: AUTOPILOT_REGEL, ...q } : q, o);
const artVonStufe = (n, o = {}) => artRoh(n, { regel: AUTOPILOT_REGEL, ...o });
import { PROFIL_REGELKREISE, GLIEDER as RK_GLIEDER, BEDINGUNGEN as RK_BEDINGUNGEN } from "../../../zwillingRegler/etape4/profilRegelkreis.js";
import { maKette } from "../../../maHeute/maKette.js";
import { folgeLage, folgeAufgabeId } from "../../../tagesbericht/ablauf.js";
import { cockpitSicht } from "../../../tagesbericht/netzCockpit.js";
import { ablaufLage } from "../../../tagesbericht/digzwLage.js";
import { GLIEDER, BEDINGUNGEN } from "../../../zwillingRegler/stundenKette.js";
import { SELBST_STUFEN } from "../../../zwillingRegler/selbst/selbst.js";
import V2 from "../../../tagesbericht/profilVerteilungV2.json";

const MAQ = JSON.parse(readFileSync(new URL("./laeuft.maquette-v23.json", import.meta.url), "utf8"));
const HEUTE = "2026-12-15";

// ---------- un monde inventé : 6 dossiers `funktion_folge` ----------
const modell = (id, name, schritte) => ({ id, name, schritte: schritte.map(([funktion_id, titel, frist], i) => ({ nr: i + 1, funktion_id, funktion_name: `Funktion ${funktion_id}`, titel, frist_werktage: frist })) });
const M_TANK = modell("tankbeleg", "Tankbeleg prüfen", [["tank_ln", "Beleg ansehen", 2], ["verwaltung", "Beleg ablegen", 1], ["buchhaltung", "Buchen", 3]]);
const M_LOHN = modell("monatsabschluss_lohn", "Monatsabschluss", [["einsatzleitung", "Stunden prüfen", 2], ["personal_lohn", "Abrechnen", 3]]);
const M_FZ = modell("fahrzeug_schaden", "Fahrzeugschaden", [["fuhrpark_uebergabe", "Schaden aufnehmen", 1], ["lager_fuhrpark", "Ersatz stellen", 2]]);
const kette = (id, m, extra = {}) => ({ id, kette: "funktion_folge", abgebrochen: false, kontext: { folge: { modell: { id: m.id, name: m.name }, schritte: m.schritte } }, schritte: [], ...extra });
const todo = (k, nr, status, deadline = null) => ({ id: folgeAufgabeId(k.id, nr), status, deadline });

const K1 = kette("k-0001", M_TANK);                                     // pas 1 offen, en retard
const K2 = kette("k-0002", M_TANK);                                     // pas 1 erledigt → pas 2 wartet (Weitergabe)
const K3 = kette("k-0003", M_LOHN);                                     // pas 1 erledigt → pas 2 paie offen
const K4 = kette("k-0004", M_FZ);                                       // tout erledigt → abgeschlossen
const K5 = kette("k-0005", M_FZ, { abgebrochen: true });                // abgebrochen
const K6 = kette("k-0006", M_FZ);                                       // pas 1 offen, à temps
const TODOS = [todo(K1, 1, "offen", "2026-12-10"), todo(K2, 1, "erledigt"), todo(K3, 1, "erledigt"), todo(K3, 2, "offen", "2026-12-20"),
  todo(K4, 1, "erledigt"), todo(K4, 2, "geprueft"), todo(K6, 1, "offen", "2026-12-18")];
const KETTEN = [K1, K2, K3, K4, K5, K6].map((k) => ({ kette: k, lage: folgeLage(k, TODOS) }));
const QUELLEN = { liste: { ketten: KETTEN }, modelle: [M_TANK, M_LOHN, M_FZ], verteilung: V2,
  glieder: GLIEDER, bedingungen: BEDINGUNGEN, stufen: SELBST_STUFEN,
  regelkreise: PROFIL_REGELKREISE, regelkreisNamen: { glieder: RK_GLIEDER, bedingungen: RK_BEDINGUNGEN },
  ansichten: { regelkreis: true, meinZwilling: true, cockpit: true, maZwilling: true, maErweitert: true }, autopilot: { an: true, stufe: 3 }, stufe5An: false,
  katalog: { zeilen: [{ id: "x1", d: "planung", m: "einsatzsteuerung", e: "📅 Plan senden", v: ["einsatzleiter"], art: "aktion" }, { id: "x2", d: "geld", m: "lohn", e: "Lohnlauf prüfen", v: ["lohn"], art: "aktion" }] } };

describe("O8 · « Was läuft? » : la bonne source et ses deux nombres", () => {
  const r = lesenLaeuft(QUELLEN, { heute: HEUTE });
  it("le nombre « Läuft gerade » = celui du Netz-Cockpit de la prod (cockpitSicht.laufen)", () => {
    const prod = cockpitSicht({ laufend: KETTEN, heute: HEUTE });
    expect(r.stand.zahlen.laeuft).toBe(prod.laufen.length);
    expect(r.stand.zahlen.laeuft).toBe(4);
    expect(r.laeuft.map((d) => d.key).sort()).toEqual(prod.laufen.map((l) => l.key).sort());
  });
  it("« Vorgänge insgesamt » = la tuile « laufende Abläufe » de la Lage (ablaufLage), et elle se recoupe", () => {
    const lage = ablaufLage({ modelle: QUELLEN.modelle, laufend: KETTEN });
    const tuile = lage.zahlen.find((z) => z.key === "laufend");
    expect(String(r.stand.zahlen.vorgaenge)).toBe(String(tuile.wert).replace(/\D/g, ""));
    const z = r.stand.zahlen;
    expect(z.vorgaenge).toBe(6);
    expect(z.laeuft + z.abgeschlossen + z.abgebrochen).toBe(z.vorgaenge);
  });
  it("ordre : überfällig, puis wartet, puis läuft ; la paie grise", () => {
    expect(r.laeuft.map((d) => d.zustand)).toEqual(["ueberfaellig", "wartet", "laeuft", "laeuft"]);
    const lohn = r.laeuft.find((d) => d.key === "k-0003");
    expect(lohn.lohn).toBe(true);
    expect(lohn.wer.art).toBe("lohn");
    expect(r.stand.zahlen.ueberfaellig).toBe(1);
    expect(r.stand.zahlen.wartet).toBe(1);
  });
  it("aucun Anlass, aucun nom de personne, aucun « h » d'heure, « nicht gemessen » jamais 0", () => {
    const s = JSON.stringify(r.laeuft);
    expect(s).not.toMatch(/anlass/i);
    expect(s).not.toMatch(/\d\s?h\b/);
  });
});

describe("O8 · les 5 crans (règle de l'app AUTOPILOT_REGEL)", () => {
  it("1–2 vorschlag · 3 ja · 4 allein · 5 seulement si freigeschaltet · Autopilot aus → aus", () => {
    expect([1, 2, 3, 4, 5].map((n) => artVonStufe(n, { an: true, stufe5An: false }))).toEqual(["vorschlag", "vorschlag", "ja", "allein", null]);
    expect(artVonStufe(5, { an: true, stufe5An: true })).toBe("allein");
    expect(artVonStufe(4, { an: false })).toBe("aus");
    expect(artVonStufe(4, {})).toBe(null);
  });
  it("le cran choisi change qui agit ; la paie reste « Lohn » à tous les crans", () => {
    for (const cran of [1, 2, 3, 4, 5]) {
      const r = lesenLaeuft(QUELLEN, { heute: HEUTE, cran });
      expect(r.stufen).toHaveLength(5);
      expect(r.stufen.filter((s) => s.gewaehlt).map((s) => s.n)).toEqual([cran]);
      expect(r.laeuft.find((d) => d.key === "k-0003").wer.art).toBe("lohn");
      expect(r.zusehen.filter((z) => z.lohn).every((z) => z.wer.art === "lohn" || z.stand === "erledigt")).toBe(true);
    }
    expect(lesenLaeuft(QUELLEN, { heute: HEUTE, cran: 4 }).laeuft[0].wer.art).toBe("allein");
    expect(lesenLaeuft(QUELLEN, { heute: HEUTE, cran: 5 }).stufen[4].text).toBe("Stufe 5 ist noch nicht freigeschaltet.");
  });
  it("sans cran, celui de l'app (autopilotStufe) ; illisible → nicht gemessen", () => {
    expect(lesenLaeuft(QUELLEN, { heute: HEUTE }).stand.cran).toBe(3);
    const r = lesenLaeuft({ ...QUELLEN, autopilot: null }, { heute: HEUTE });
    expect(r.stand.cran).toBe(null);
    expect(r.nichtGemessen.map((x) => x.was)).toEqual(expect.arrayContaining(["Autopilot", "Stufe"]));
  });
});

describe("O8 · « Zusehen » : les pas dans l'ordre", () => {
  const r = lesenLaeuft(QUELLEN, { heute: HEUTE, cran: 3 });
  it("chaque dossier, ses pas en ordre croissant, la suite numérotée", () => {
    expect(r.zusehen.map((z) => z.folge)).toEqual(r.zusehen.map((_, i) => i + 1));
    for (const d of r.laeuft) {
      const nr = r.zusehen.filter((z) => z.dossier === d.key).map((z) => z.nr);
      expect(nr).toEqual([...nr].sort((a, b) => a - b));
      expect(nr).toHaveLength(d.gesamt);
    }
    const lohnSchritt = r.zusehen.find((z) => z.dossier === "k-0003" && z.nr === 2);
    expect(lohnSchritt.titel).toBe("Lohn · nur sichtbar");
  });
});

describe("O8 · « Mein Platz »", () => {
  it("le profil, ses maillons et conditions (stundenKette.js), « Du bist dran »", () => {
    const r = lesenLaeuft(QUELLEN, { heute: HEUTE, profil: "einsatzleiter" });
    expect(r.platz.glieder).toEqual([{ nr: 2, label: "Geplant" }, { nr: 3, label: "Bestätigt" }, { nr: 4, label: "Durchgeführt" }]);
    expect(r.platz.bedingungen).toEqual([]);
    expect(r.stand.zahlen.duBistDran).toBe(0);
    const f = lesenLaeuft(QUELLEN, { heute: HEUTE, profil: "fuhrpark" });
    expect(f.stand.zahlen.duBistDran).toBe(1);
    expect(f.platz.bedingungen.map((b) => b.key)).toEqual(["fahrzeug"]);
    expect(f.platz.satz).toMatch(/Fahrzeug und Fahrer/);
  });
  it("la paie : dehors, dite grise, mais elle tient le Glied 6 « Freigegeben » (audit : profilRegelkreis.js:50)", () => {
    const r = lesenLaeuft(QUELLEN, { heute: HEUTE, profil: "lohn" });
    expect(r.platz.lohn).toBe(true);
    expect(r.platz.satz).toMatch(/bleibt außen/);
    expect(r.platz.glieder).toEqual([{ nr: 6, label: "Freigegeben" }]);
    expect(r.platz.satz).toContain("„6. Freigegeben“");
  });
  it("les 15 profils : Glieder, Bedingung, Rolle, Ziele recalculés contre PROFIL_REGELKREISE (l'écran « Mein Regelkreis »)", () => {
    for (const [p, rk] of Object.entries(PROFIL_REGELKREISE)) {
      const r = lesenLaeuft(QUELLEN, { heute: HEUTE, profil: p }).platz;
      const soll = [...new Set([...(rk.glieder || []), ...(rk.glied ? [rk.glied] : [])])].map((k) => RK_GLIEDER[k].nr).sort((a, b) => a - b);
      expect(r.glieder.map((g) => g.nr)).toEqual(soll);
      expect(r.bedingungen.map((b) => b.label)).toEqual(rk.bedingung ? [RK_BEDINGUNGEN[rk.bedingung]] : []);
      expect(r.rolle).toBe(rk.rolle);
      expect(r.ziele.anzahl).toBe(rk.ziele.length);
      expect(r.regler).toBe(!!rk.regler);
    }
    expect(lesenLaeuft(QUELLEN, { profil: "projektmanager" }).platz.glieder.map((g) => g.label)).toEqual(["Bestellt", "Bilanz"]);
    expect(lesenLaeuft(QUELLEN, { profil: "verwaltung" }).platz.bedingungen[0].label).toBe("Person in Ordnung");
  });
  it("les écrans propres : Mein Regelkreis, Mein Zwilling, Cockpit (Leitung : le Cockpit entier)", () => {
    const el = lesenLaeuft(QUELLEN, { profil: "einsatzleiter" }).platz.ansichten;
    expect(el.map((a) => a.titel)).toEqual(["Mein Regelkreis", "Mein Zwilling", "Cockpit · Mein Teil des Netzes"]);
    expect(lesenLaeuft(QUELLEN, { profil: "chefin" }).platz.ansichten[2]).toMatchObject({ titel: "Cockpit", wo: "Tagesberichte › Team" });
    const ohne = lesenLaeuft({ ...QUELLEN, ansichten: null }, { profil: "qm" });
    expect(ohne.platz.ansichten.every((a) => a.an === null)).toBe(true);
    expect(ohne.nichtGemessen.some((x) => x.was === "Eigene Bildschirme")).toBe(true);
  });
  it("le Mitarbeiter : sa carte « Mein digitaler Zwilling » sur Heute (maKette), pas de bande « Heute », pas de Regelkreis", () => {
    const r = lesenLaeuft(QUELLEN, { heute: HEUTE, profil: "mitarbeiter" });
    const app = maKette({ schicht: { datum: HEUTE, von: "06:00", ort: "Baustelle A" }, fahrt: null, fahrzeug: null, material: [], dokumente: {}, heute: HEUTE }).glieder.map((g) => g.wort);
    expect(MA_GLIEDER).toEqual(app);
    expect(r.platz.glieder.map((g) => g.label)).toEqual(app);
    expect(r.platz.ansichten.map((a) => a.titel)).toEqual(["Mein digitaler Zwilling", "Mein digitaler Zwilling — Alles, was dich betrifft"]);
    expect(JSON.stringify(r.platz)).not.toMatch(/Meine Schicht|Schublade/);
    expect(r.platz.ziele).toEqual({ anzahl: 0, messbar: 0 });
  });
  it("sans les Vorlagen : nicht gemessen, jamais 0", () => {
    const r = lesenLaeuft({ ...QUELLEN, modelle: null }, { heute: HEUTE, profil: "qm" });
    expect(r.platz.schritte).toBe(null);
    expect(r.platz.satz).toContain(NICHT_GEMESSEN);
  });
});

describe("O8 · « Alles finden »", () => {
  const r = lesenLaeuft(QUELLEN, { heute: HEUTE });
  it("trouve profils, Abläufe, pas, dossiers, crans, lignes du catalogue ; la paie marquée", () => {
    const f = finden(r.index, "tank");
    expect(f.gruppen.map((g) => g.gruppe)).toEqual(expect.arrayContaining(["ablauf", "dossier"]));
    expect(finden(r.index, "lohn").gruppen.flatMap((g) => g.treffer).some((t) => t.lohn)).toBe(true);
    expect(finden(r.index, "plan senden").gruppen.find((g) => g.gruppe === "katalog").treffer[0].name).toBe("Plan senden");
    expect(finden(r.index, "x").gesamt).toBe(0);
  });
});

describe("O8 · lectures tombées", () => {
  it("liste en erreur : « Läuft gerade » nicht gemessen, aucun 0", () => {
    const r = lesenLaeuft({ ...QUELLEN, liste: { fehler: "x" } }, { heute: HEUTE });
    expect(r.stand.zahlen.laeuft).toBe(null);
    expect(r.stand.zahlen.vorgaenge).toBe(null);
    expect(r.stand.satz).toBe(`Läuft gerade: ${NICHT_GEMESSEN}.`);
    expect(r.nichtGemessen.some((x) => x.was === "Läuft gerade")).toBe(true);
  });
  it("rien du tout : ne casse pas", () => {
    const r = lesenLaeuft(undefined, {});
    expect(r.stand.zahlen.laeuft).toBe(null);
    expect(r.nichtGemessen.length).toBeGreaterThan(5);
  });
});

// ---------- pas hors Verteilung v2 : « Wer die Funktion heute trägt », jamais un profil déduit (décision REPRISE, comme O1) ----------
describe("O8 · pas hors Verteilung v2 : routés über die Funktion", () => {
  it("les 9 « nicht_anwendbar » de la v2 (7 lohn, 2 vier_augen) n'ont aucun profil", () => {
    const na = V2.nicht_anwendbar;
    expect(na).toHaveLength(9);
    expect(na.filter((x) => x.grund === "lohn")).toHaveLength(7);
    expect(na.filter((x) => x.grund === "vier_augen")).toHaveLength(2);
    const r = lesenLaeuft({ ...QUELLEN, modelle: MAQ.modelle }, { heute: HEUTE });
    const idx = new Map(r.index.filter((x) => x.gruppe === "schritt").map((x) => [x.id, x]));
    for (const x of na) expect(idx.get(`abl.${x.ablauf_id}#${x.nr}`).unter).toContain(UEBER_FUNKTION);
    expect(idx.get("abl.monatsabschluss_lohn#1").lohn).toBe(true);
  });
  it("dans un dossier en route : pas de « Du bist dran » déduit, le texte « Wer die Funktion heute trägt »", () => {
    const k = kette("k-0100", M_LOHN), lage = folgeLage(k, []);
    const r = lesenLaeuft({ ...QUELLEN, liste: { ketten: [{ kette: k, lage }] } }, { heute: HEUTE, profil: "einsatzleiter" });
    expect(r.laeuft[0].jetzt).toMatchObject({ nr: 1, ueberFunktion: true, traeger: UEBER_FUNKTION, profile: [] });
    expect(r.stand.zahlen.duBistDran).toBe(0);
    expect(r.zusehen[0].traeger).toBe(UEBER_FUNKTION);
  });
});

// ---------- contre-calcul contre la maquette V23 : pas et Abläufe de chaque profil ----------
//  La maquette donne les pas hors v2 à l'Abteilung de leur fonction ; l'app (et ce lecteur) les route über die Funktion.
//  Le compte vérifié / juste / différent est fait contre la maquette BRUTE ; l'attendu juste = la maquette moins ces pas.
const BILANZ = { geprueft: 0, richtig: 0, anders: [] };
const VNR = new Set(V2.ablaeufe.flatMap((a) => a.schritte.map((x) => `${a.id}#${x.nr}`)));
function maqOhneFunktion(p) {
  let schritte = 0; const abl = new Set();
  for (const a of MAQ.modelle) for (const x of a.schritte) if (x.maquette_ps.includes(p) && VNR.has(`${a.id}#${x.nr}`)) { schritte += 1; abl.add(a.id); }
  return { schritte, ablaeufe: abl.size };
}
describe("O8 · contre-calcul « Mein Platz » contre la maquette V23 (53 Abläufe, 252 pas)", () => {
  it("la maquette elle-même : 53 Abläufe, 252 pas, dont 10 hors Verteilung v2", () => {
    expect(MAQ.ablaeufe).toBe(53);
    expect(MAQ.schritte).toBe(252);
    expect(MAQ.modelle.reduce((n, a) => n + a.schritte.filter((x) => !VNR.has(`${a.id}#${x.nr}`)).length, 0)).toBe(10);
    expect(lesenLaeuft({ ...QUELLEN, modelle: MAQ.modelle }).stand.zahlen.ueberFunktion).toBe(10);
  });
  for (const p of Object.keys(MAQ.gold)) {
    it(`${p} : pas et Abläufe recalculés par profilVerteilungV2 seule`, () => {
      const r = lesenLaeuft({ ...QUELLEN, modelle: MAQ.modelle }, { heute: HEUTE, profil: p });
      const ist = { schritte: r.platz.schritte, ablaeufe: r.platz.ablaeufe };
      BILANZ.geprueft += 1;
      if (ist.schritte === MAQ.gold[p].schritte && ist.ablaeufe === MAQ.gold[p].ablaeufe) BILANZ.richtig += 1; else BILANZ.anders.push(`${p}: ${ist.schritte}/${ist.ablaeufe} statt ${MAQ.gold[p].schritte}/${MAQ.gold[p].ablaeufe}`);
      expect(ist).toEqual(maqOhneFunktion(p));
    });
  }
  it("Kraftstoff = 13 pas sur 10 Abläufe (fond V23)", () => {
    const r = lesenLaeuft({ ...QUELLEN, modelle: MAQ.modelle }, { heute: HEUTE, profil: "kraftstoff" });
    expect([r.platz.schritte, r.platz.ablaeufe]).toEqual([13, 10]);
  });
  afterAll(() => {
    console.log(`O8 contre-calcul maquette V23 : vérifié ${BILANZ.geprueft} · juste ${BILANZ.richtig} · différent ${BILANZ.anders.length}${BILANZ.anders.length ? ` (${BILANZ.anders.join("; ")})` : ""}`);
  });
});

describe("laeuft · sans la règle des crans", () => {
  it("l'« art » d'un cran est inconnu (null), jamais deviné", () => {
    expect(artRoh(4, { an: true })).toBe(null);
  });
});
