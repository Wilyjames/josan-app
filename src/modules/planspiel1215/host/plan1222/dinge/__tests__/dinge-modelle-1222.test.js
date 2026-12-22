// PLAN 1222 · DINGE — les modèles purs : graphe, « toucher allume », zooms Projekt et Schicht, ressources partagées, carte. Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { GLIEDER as G0, BEDINGUNGEN as B0 } from "../../../../../zwillingRegler/stundenKette.js";
import { ART, ABLAEUFE_GLIED, ABLAEUFE_BEDINGUNG, BEDINGUNGEN, GLIEDER, std, minuten } from "../_form.js";
import { graphBauen, anleuchten, nachbarnVon } from "../graph.js";
import { schichtZoom } from "../schicht.js";
import { projektZoom } from "../projekt.js";
import { abhaengigkeitenVon, geteiltSicht } from "../abhaengigkeiten.js";
import { kartenModell, artenLeiste, artListe, lichtMenge, MAX_ZEILEN, MAX_KACHELN } from "../karte.js";
import { probeWelt, grosseWelt } from "../_probe.js";

const graph = (aendern = () => {}) => { const w = probeWelt(); aendern(w); return graphBauen(w); };
const schichtIn = (w, id) => w.schichten.find((s) => s.id === id);

describe("vocabulaire", () => {
  it("mêmes maillons et conditions que l'app ; chaque sorte a sa propre silhouette ; les Abläufe du concept §5 sont rattachés", () => {
    expect(GLIEDER.map((g) => g.key)).toEqual(G0.map((g) => g.key)); expect(BEDINGUNGEN.map((b) => b.key)).toEqual(B0.map((b) => b.key));
    expect(new Set(Object.values(ART).map((a) => a.pfad)).size).toBe(Object.keys(ART).length);
    const alle = new Set([...Object.values(ABLAEUFE_GLIED), ...Object.values(ABLAEUFE_BEDINGUNG)].flat());
    expect(alle.size).toBe(53);
  });
  it("jamais « Std.. »", () => { const g = graph(); const t = JSON.stringify([...g.dinge.keys()].map((id) => [abhaengigkeitenVon(g, id), schichtZoom(g, id), projektZoom(g, id)]).concat(geteiltSicht(g))); expect(t).not.toMatch(/Std\.\./); });
  it("les heures s'écrivent en « Std. »", () => { expect([std(7.5), std(8), std(1234.56), std(null)]).toEqual(["7,5 Std.", "8 Std.", "1.234,6 Std.", "nicht gelesen"]); });
});

describe("toucher un objet (concept §2)", () => {
  it("une Schicht : maillons 2 à 4, le 1 par sa position LV, le 5 par son LN ; ses conditions une par une ; ses objets ; son Ablauf en cours", () => {
    const a = anleuchten(graph(), "schicht:s2");
    expect(a.glieder.map((g) => [g.nr, g.wie])).toEqual([[1, "ueber"], [2, "selbst"], [3, "selbst"], [4, "selbst"], [5, "ueber"]]);
    expect(a.bedingungen.map((b) => [b.key, b.zustand])).toEqual([["person_regel", "ok"], ["einweisung", "ok"], ["fahrzeug", "rot"], ["fahrt", "ok"], ["unterkunft", "ok"], ["system", "unbekannt"]]);   // f1 est demandé à deux endroits : jamais « in Ordnung »
    expect(a.profile.map((p) => p.key)).toEqual(expect.arrayContaining(["einsatzleiter", "lnb", "verwaltung", "qm", "fuhrpark", "unterkunft"]));
    expect(a.ablaeufe.laufend).toEqual([{ id: "v1", ablauf: "schicht_tausch", titel: "Schichttausch", zustand: "offen" }]);
    expect(a.dinge).toEqual(expect.arrayContaining(["person:m1", "person:m2", "fahrzeug:f1", "unterkunft:u1", "ln:s2", "projekt:p1"]));
  });
  it("son véhicule est sur la condition Fahrzeug, son LN sur le maillon 5, un Nachweis sur « Person in Regel »", () => {
    const g = graph();
    expect(anleuchten(g, "fahrzeug:f1").bedingungen.filter((b) => b.wie === "selbst").map((b) => b.key)).toEqual(["fahrzeug", "fahrt", "kraftstoff"]);
    expect(anleuchten(g, "ln:s2").glieder.find((x) => x.wie === "selbst").nr).toBe(5);
    const w = anleuchten(g, "nachweis:w1");
    expect(w.bedingungen.map((b) => b.key)).toEqual(["person_regel"]); expect(w.schichten).toEqual(["schicht:s5", "schicht:s6"]);
  });
  it("Abläufe non lus : dit « nicht gelesen », jamais « aucun » ; objet inconnu → null", () => {
    const a = anleuchten(graph((w) => { w.vorgaenge = null; }), "schicht:s2");
    expect(a.ablaeufe).toMatchObject({ gelesen: false, laufend: null, text: "Laufende Abläufe: nicht gelesen" });
    expect(anleuchten(graph(), "schicht:gibtsnicht")).toBe(null);
  });
  it("chaque objet du graphe allume au moins un maillon ou une condition, et un profil", () => {
    const g = graph();
    for (const id of g.dinge.keys()) { const a = anleuchten(g, id); expect(a.glieder.length + a.bedingungen.length, id).toBeGreaterThan(0); expect(a.profile.length, id).toBeGreaterThan(0); }
  });
});

describe("zoom Schicht", () => {
  it("couverte, confirmée, 8 conditions, remplaçants possibles tout de suite", () => {
    const z = schichtZoom(graph(), "schicht:s2");
    expect(z.gedeckt.text).toBe("Voll besetzt: 2 von 2"); expect(z.bestaetigt.text).toBe("Alle haben bestätigt");
    expect(z.bedingungen).toHaveLength(8); expect(z.stunden).toBe(15);
    // m5 est libre ; m6 demande une clarification ; m3 est inscrit ailleurs à la même heure → jamais « sofort »
    expect(z.ersatz[0]).toMatchObject({ sofort: [{ name: "Person 5" }], klaeren: [{ name: "Person 6", gruende: ["Verfügbarkeit nicht gemeldet"] }], anderswo: 1 });
  });
  it("une Schicht par personne et par jour, comme le Wochenplan : inscrit le même jour à une autre heure → pas proposé, même s'il a refusé là-bas", () => {
    for (const feld of ["person", "fehlt"]) {
      const g = graph((w) => { const s = schichtIn(w, "s2"); w.schichten.push({ ...s, id: "sx", von: s.bis, bis: s.bis + 60, posten: [{ funktion: "150 SA", person: null, [feld]: "m5", kandidaten: null }], einsaetze: [] }); });
      expect(schichtZoom(g, "schicht:s2").ersatz[0], feld).toMatchObject({ sofort: [], anderswo: 2 });
    }
    const morgen = graph((w) => { const s = schichtIn(w, "s2"); w.schichten.push({ ...s, id: "sx", datum: "2031-01-01", von: s.bis, bis: s.bis + 60, posten: [{ funktion: "150 SA", person: "m5", kandidaten: null }], einsaetze: [] }); });
    expect(schichtZoom(morgen, "schicht:s2").ersatz[0].sofort).toHaveLength(1);
  });
  it("un poste vide passe devant, est rouge et nommé", () => {
    const z = schichtZoom(graph(), "schicht:s4");
    expect(z.zustand).toBe("rot"); expect(z.gedeckt.offen).toEqual(["150 SA"]); expect(z.ersatz[0]).toMatchObject({ funktion: "150 SA", offen: true, sofort: [{ name: "Person 2" }] });
    expect(z.bestaetigt.zustand).toBe("offen");
  });
  it("candidats non lus : « Ersatz: nicht gelesen », jamais « niemand » ; Einsätze non lus : pas de 0 Std.", () => {
    const z = schichtZoom(graph((w) => { schichtIn(w, "s2").posten[0].kandidaten = null; schichtIn(w, "s2").einsaetze = []; }), "schicht:s2");
    expect(z.ersatz[0].text).toBe("Ersatz: nicht gelesen"); expect(z.stunden).toBe(null); expect(z.bestaetigt.text).toBe("Bestätigung: nicht gelesen");
  });
  it("chaque maillon : ja + offen + verloren + déjà perdu = les heures de la Schicht", () => {
    const g = graph((w) => { schichtIn(w, "s3").einsaetze[0].stufen = { 1: "ja", 2: "ja", 3: "nein", 4: null, 5: null, 6: null, 7: null }; });
    for (const x of schichtZoom(g, "schicht:s3").weg.filter((y) => y.gelesen)) expect(minuten(x.jaStunden) + minuten(x.offenStunden) + minuten(x.verlustStunden) + minuten(x.davorStunden)).toBe(minuten(15));
  });
});

describe("zoom Projekt", () => {
  it("LV : la prise de la semaine est ajoutée sans compter deux fois une heure déjà prouvée ; Nachtrag dit", () => {
    const z = projektZoom(graph(), "projekt:p1");
    const [sa, si] = z.lv.positionen;
    expect(sa).toMatchObject({ rest: 10, geplant: 7.5, danach: 2.5, zustand: "offen" }); expect(si.zustand).toBe("ok");   // s1 est prouvée : seule s2 compte
    expect(z.nachtrag).toMatchObject({ antwort: "pruefen" }); expect(z.nachtrag.text).toMatch(/Nachtrag vorbereiten: 01\.01\.0010.*N-001 \(eingereicht\)/);
  });
  it("dépassement prévu cette semaine → « Nachtrag nötig » ; LV non lu → « nicht gelesen »", () => {
    expect(projektZoom(graph((w) => { w.projekte[0].lv[0].verbraucht = 395; }), "projekt:p1").nachtrag.antwort).toBe("noetig");
    expect(projektZoom(graph(), "projekt:p3").nachtrag.text).toMatch(/^Nachtrag: nicht gelesen/);
    expect(projektZoom(graph(), "projekt:p2").nachtrag.antwort).toBe("nicht_noetig");
  });
  it("preuve à temps : sans Frist réglée on dit les jours, avec elle « zu spät »", () => {
    expect(projektZoom(graph(), "projekt:p3").beleg.zeilen[0]).toMatchObject({ zustand: "offen", text: "seit 1 Tag offen" });
    expect(projektZoom(graph((w) => { w.lnFristTage = 0; }), "projekt:p3").beleg).toMatchObject({ zustand: "rot", zuSpaet: 1 });
  });
  it("la chaîne de l'état commun n'est jamais recalculée quand elle est là", () => {
    const glieder = GLIEDER.map((x) => ({ nr: x.nr, verlustStunden: x.nr === 3 ? 4 : 0, offenStunden: 0, messung: { soll: 9, sollHerkunft: { text: "Aus dem Vertrag" }, ist: x.nr === 7 ? null : 111, istQuelle: "Q", nichtGelesen: x.nr === 7 ? "LV-Tracker" : undefined } }));
    const z = projektZoom(graph((w) => { w.projekte[0].glieder = glieder; }), "projekt:p1");
    expect(z.kette[2]).toMatchObject({ ist: 111, sollText: "Aus dem Vertrag", engpass: true }); expect(z.kette[6]).toMatchObject({ gelesen: false, ist: null, quelle: "LV-Tracker" }); expect(z.engpass.nr).toBe(3);
  });
  it("Σ Schichten = Σ Baustellen = heures du projet", () => {
    const g = graphBauen(grosseWelt(300));
    for (const d of g.dinge.values()) if (d.art === "projekt") { const z = projektZoom(g, d.id), s = (l) => l.reduce((n, x) => n + minuten(x.stunden), 0); expect(s(z.schichten)).toBe(minuten(z.stunden)); expect(s(z.baustellen)).toBe(minuten(z.stunden)); }
  });
});

describe("ressources partagées et Abhängigkeiten", () => {
  it("la personne et le véhicule demandés à deux Baustellen en même temps se voient, sur la ressource ET sur les deux Schichten", () => {
    const g = graph(), v = geteiltSicht(g);
    expect(v.konflikte.map((k) => k.ding).sort()).toEqual(["fahrzeug:f1", "material:a1", "person:m1"]);
    expect(v.konflikte.find((k) => k.ding === "person:m1").text).toMatch(/Person 1 wird zur selben Zeit zweimal verlangt: Musterbaustelle 1 .* und Musterbaustelle 2/);
    for (const s of ["schicht:s2", "schicht:s3"]) expect(g.dinge.get(s).zustand).toBe("rot");
    expect(v.schichten).toBe(2); expect(v.stunden).toBe(30);   // deux conflits sur les mêmes Schichten : les heures une seule fois
  });
  it("même Baustelle, même véhicule = roulent ensemble ; bout à bout = pas de conflit ; heure non lue = jamais accusée", () => {
    expect(graph((w) => { schichtIn(w, "s3").baustelle = "Musterbaustelle 1"; }).geteilt.find((k) => k.ding === "fahrzeug:f1").konflikt).toBe(false);
    expect(graph((w) => { const a = schichtIn(w, "s2"), b = schichtIn(w, "s3"); b.von = a.bis; b.bis = a.bis + 480; }).geteilt.some((k) => k.ding === "person:m1" && k.konflikt)).toBe(false);
    expect(graph((w) => { schichtIn(w, "s3").von = null; }).geteilt.some((k) => k.ding === "person:m1" && k.konflikt)).toBe(false);
  });
  it("logement : plus de personnes que de places la même nuit ; places non lues : dit, jamais rouge", () => {
    expect(graph((w) => { w.unterkuenfte[0].plaetze = 1; }).geteilt.find((k) => k.ding === "unterkunft:u1")).toMatchObject({ konflikt: true, kurz: "zu wenige Betten" });
    expect(graph((w) => { w.unterkuenfte[0].plaetze = null; }).geteilt.some((k) => k.ding === "unterkunft:u1" && k.konflikt)).toBe(false);
  });
  it("ce qui dépend d'un véhicule : ses Schichten et leurs heures, réparties par projet, exactement", () => {
    const a = abhaengigkeitenVon(graph(), "fahrzeug:f2");
    expect(a.text).toBe("An XX-F 2 hängen 2 Schichten mit 15 Std.");
    expect(minuten(a.ohneProjektStunden) + a.projekte.reduce((n, p) => n + minuten(p.stunden), 0)).toBe(minuten(a.stunden));
  });
});

describe("la carte", () => {
  it("Unternehmen puis Projekt ; les Schichten sans projet ont leur ligne ; toucher éclaire et éteint le reste", () => {
    const g = graph(), licht = lichtMenge(anleuchten(g, "fahrzeug:f2")), k = kartenModell(g, { licht });
    expect(k.zeilen.map((z) => z.name)).toContain("Ohne Projekt"); expect(k.summe.text).toBe("6 Schichten mit 9 Einsätzen · 67,5 Std.");
    const hell = k.zeilen.flatMap((z) => z.zellen).flatMap((z) => z.kacheln).filter((x) => x.licht);
    expect(hell.map((x) => x.id).sort()).toEqual(["schicht:s5", "schicht:s6"]);
    expect(kartenModell(g, { zoom: "projekt", projekt: "projekt:" }).summe.schichten).toBe(1);
  });
  it("une sorte non lue dit « nicht gelesen » : jamais 0", () => {
    const l = artenLeiste(graph((w) => { w.gelesen.fahrzeuge = false; w.fahrzeuge = []; }));
    expect(l.find((x) => x.art === "fahrzeug")).toMatchObject({ gelesen: false, zahl: null, zustand: "unbekannt" });
  });
  it("600 Schichten : la carte reste bornée, rien n'est perdu, et tout est calculé vite", () => {
    const w = grosseWelt(600); graphBauen(grosseWelt(50));
    const t0 = performance.now(), g = graphBauen(w), t1 = performance.now(), k = kartenModell(g), a = anleuchten(g, "schicht:g7"), t2 = performance.now();
    expect(k.zeilen.length).toBeLessThanOrEqual(MAX_ZEILEN); expect(k.zeilen.flatMap((z) => z.zellen).every((z) => z.kacheln.length <= 1)).toBe(true);
    expect(k.zeilen.reduce((n, z) => n + z.schichten, 0) + k.weitere.schichten).toBe(600);
    for (const z of k.zeilen) for (const c of kartenModell(g, { zoom: "projekt", projekt: z.id }).zeilen.flatMap((x) => x.zellen)) expect(c.kacheln.length).toBeLessThanOrEqual(MAX_KACHELN);
    expect(artListe(g, "person").eintraege).toHaveLength(40); expect(a.dinge.length).toBeLessThan(40);
    expect(t1 - t0).toBeLessThan(1500); expect(t2 - t1).toBeLessThan(500);
    if (process.env.ZEIGEN) console.log("graph", (t1 - t0).toFixed(1), "carte+clic", (t2 - t1).toFixed(1));
  });
});

describe("pureté", () => {
  const dir = resolve("src/modules/planspiel1215/host/plan1222/dinge");
  it("aucun identifiant dans un texte montré ; aucune horloge, aucun réseau dans les modèles", () => {
    const g = graph(), texte = JSON.stringify([...g.dinge.values()].map((d) => [d.name, d.gruende.map((x) => x.text)]).concat(g.geteilt.map((k) => k.text)));
    expect(texte).not.toMatch(/\b(person|schicht|fahrzeug|unterkunft|material|projekt):/);
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".js"))) expect(readFileSync(resolve(dir, f), "utf8"), f).not.toMatch(/Date\.now|new Date\(\)|fetch\(|supabase/);
  });
  it("une personne sans nom transmis est « eine Person »", () => { const g = graph((w) => { w.personen = []; }); expect(g.dinge.get("person:m1").name).toBe("eine Person"); expect(nachbarnVon(g, "person:m1").length).toBe(3); });
});

describe("des nombres qui se comparent (essai d'ABNAHME, 22.12)", () => {
  const e = (id, stufen, stunden = 7.5) => ({ id, person: id, funktion: "100 SI", stunden, stufen });
  const s = (id, datum, einsaetze, x = {}) => ({ id, baustelle: "Nord", projekt: "p", datum, von: null, bis: null, zeit: "07:00–15:00", einsaetze, posten: [], bedingungen: { fahrzeug: { zustand: "rot", text: "fehlt" } }, fahrzeuge: [], unterkuenfte: [], material: [], ln: null, ...x });
  const M = (soll, ist, key) => ({ soll, ist, istQuelle: ist == null ? null : "Plan", sollHerkunft: { key, text: "Aus dem Vertrag" }, nichtGelesen: null });
  const welt = () => ({ von: "2026-12-21", bis: "2026-12-27", heute: "2026-12-22", istBis: "2026-12-21", istText: "bis gestern", gelesen: {}, projekte: [{ id: "p", name: "P", baustellen: ["Nord"], lv: [], glieder: [{ nr: 1, messung: M(209, 7.5, "vertrag") }, { nr: 2, messung: M(7.5, 7.5, "gesamt") }, { nr: 5, messung: M(7, null, "leitung") }] }],
    schichten: [s("a", "2026-12-21", [e("m1", { 2: "ja", 3: "ja", 4: "ja", 5: "offen" })]), s("b", "2026-12-23", [e("m2", { 2: "ja", 3: "ja", 4: "offen", 5: null }), e("m3", { 2: "nein" })])] });
  it("Schichten et Einsätze nommés, ce qui tombe est dit à part", () => {
    const m = kartenModell(graphBauen(welt())); expect(m.summe).toMatchObject({ schichten: 2, einsaetze: 2, stunden: 15, ausfall: 1 }); expect(m.summe.text).toBe("2 Schichten mit 2 Einsätzen · 15 Std. · dazu 1 Einsatz fällt aus (7,5 Std.)"); expect(m.zeilen[0].stunden).toBe(15);
  });
  it("l'enveloppe de la semaine n'est jamais en face d'heures « bis gestern » ; preuve non lue par l'état commun : la chaîne et la preuve le disent toutes les deux", () => {
    const z = projektZoom(graphBauen(welt()), "projekt:p"); expect(z.zeitraum).toBe("bis gestern"); expect(z.kette[0]).toMatchObject({ ist: 7.5, soll: null }); expect(z.kette[1].soll).toBe(7.5);
    
    const w = welt(); w.schichten[0].einsaetze[0].stufen[5] = null; const y = projektZoom(graphBauen(w), "projekt:p"); expect(y.kette[4].gelesen).toBe(false); expect(y.beleg.text).toBe("Leistungsnachweise: nicht gelesen");
  });
  it("une Schicht qui a eu lieu n'est plus bloquée par une condition ; une à venir, si", () => {
    const g = graphBauen(welt()); expect(g.dinge.get("schicht:a").zustand).toBe("ok"); expect(g.dinge.get("schicht:b").zustand).toBe("rot");
  });
});
