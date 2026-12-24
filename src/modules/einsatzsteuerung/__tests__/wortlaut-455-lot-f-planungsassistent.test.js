// ============================================================
//  BANC · Wortlaut 455, lot F (08.10.2026) — LE PLANUNGSASSISTENT, LES RESTES.
//  docs/KONZEPT-PLANUNGSASSISTENT-V2.md §4.1, §6.2, §3.3, §9 ; V5 SMART V2
//  §7.4.3 à §7.4.5.
//
//  CHAÎNE sur le monde inventé de S8, avec la VRAIE porte et le VRAI
//  classement : « Tag vorschlagen », « diese Schicht vorschlagen », « Woche
//  vorschlagen für <Baustelle> » (le même brouillon sur un périmètre plus
//  petit), et la Schicht annulée qui propose ses hommes ailleurs.
//  CÂBLAGE : le panneau porte les gestes, leurs ancres, l'onglet
//  Einstellungen complet, et le Zwilling se nomme.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { wochenVorschlag, offenePosten } from "../../../lib/planung/wochenVorschlag.js";
import { freiGeworden } from "../../../lib/planung/wochenLots.js";
import { welt, woche } from "../../../lib/assistent/__tests__/s8-welt.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
function offenerKasten(titel, tage) {
  const titles = Array(7).fill(""), days = leer7(), zeilen = [];
  for (const [d, { uhrzeit, funktionen }] of Object.entries(tage)) {
    titles[d] = titel;
    days[d] = { uhrzeit, kunde: "Musterbahn", anr: "A-9", ln: "", status: "", ap: "" };
    funktionen.forEach((f, i) => {
      if (!zeilen[i]) zeilen[i] = { perDay: leer7() };
      zeilen[i].perDay[d] = { gemeldet: "", funktion: f, abgerechnet: "", maId: "" };
    });
  }
  return { addr: `${titel}, 76870 Musterstadt`, rechnr: "", titles, days, pers: zeilen };
}
const W = welt();
function wocheMitLuecken() {
  const w = woche();
  w.blocks.push(offenerKasten("Musterstadt Ost", { 0: { uhrzeit: "07:00-15:00", funktionen: ["150 SA"] }, 4: { uhrzeit: "08:00-16:00", funktionen: ["150 SA", "150 SA"] } }));
  w.blocks.push(offenerKasten("Musterstadt Hafen", { 4: { uhrzeit: "08:00-16:00", funktionen: ["150 SA"] } }));
  return w;
}

describe("§4.1 · le même brouillon, sur un jour, une Schicht, une Baustelle", () => {
  const w = wocheMitLuecken();
  const ost = w.blocks.length - 2, hafen = w.blocks.length - 1;
  it("les postes ouverts se filtrent par Kasten et par jour", () => {
    expect(offenePosten(w).length).toBe(4);
    expect(offenePosten(w, { tage: [4] }).length).toBe(3);
    expect(offenePosten(w, { kaesten: [hafen] }).map((p) => p.bi)).toEqual([hafen]);
    expect(offenePosten(w, { tage: [4], kaesten: [ost] }).length).toBe(2);
  });
  it("« Tag vorschlagen » ne regarde que le jour, « diese Schicht » que la case, « für <Baustelle> » que la ligne", () => {
    const tag = wochenVorschlag({ week: w, ctxFuer: W.ctxFuer, tage: [4] });
    expect(tag.zeilen.every((z) => z.d === 4)).toBe(true);
    expect(tag.zahl.offen).toBe(3);
    const schicht = wochenVorschlag({ week: w, ctxFuer: W.ctxFuer, tage: [4], kaesten: [ost] });
    expect(schicht.zeilen.map((z) => `${z.bi}|${z.d}`)).toEqual([`${ost}|4`, `${ost}|4`]);
    const baustelle = wochenVorschlag({ week: w, ctxFuer: W.ctxFuer, kaesten: [ost] });
    expect(baustelle.zeilen.map((z) => z.d)).toEqual([0, 4, 4]);
  });
  it("le brouillon tient compte de ce qu'il vient de poser : jamais deux fois la même personne le même jour", () => {
    const schicht = wochenVorschlag({ week: w, ctxFuer: W.ctxFuer, tage: [4], kaesten: [ost] });
    const namen = schicht.zeilen.map((z) => z.vorschlag).filter(Boolean);
    expect(new Set(namen).size).toBe(namen.length);
  });
  it("la semaine reçue n'est jamais touchée", () => {
    const avant = JSON.stringify(w);
    wochenVorschlag({ week: w, ctxFuer: W.ctxFuer, kaesten: [ost] });
    expect(JSON.stringify(w)).toBe(avant);
  });
});

describe("§6.2 · la Schicht annulée propose ses hommes ailleurs", () => {
  it("Adel, libéré par l'annulation du lundi, est proposé là où un 150 SA manque ce jour-là", () => {
    const w = wocheMitLuecken();
    w.blocks[0].days[0].status = "Storniert";
    const r = freiGeworden({ week: w, ctxFuer: W.ctxFuer });
    expect(r.gemessen).toBe(true);
    const adel = r.personen.find((p) => p.name === "Adel Muster");
    expect(adel).toBeTruthy();
    expect(adel.von).toMatchObject({ bi: 0, d: 0, baustelle: "Musterstadt Nord" });
    expect(adel.vorschlaege.map((p) => p.baustelle)).toEqual(["Musterstadt Ost"]);
  });
  it("sans annulation, personne n'est libre ; une personne planifiée ailleurs le même jour ne l'est pas", () => {
    const w = wocheMitLuecken();
    expect(freiGeworden({ week: w, ctxFuer: W.ctxFuer }).personen).toEqual([]);
    w.blocks[0].days[0].status = "Storniert";
    w.blocks[1].titles[0] = "Musterstadt Süd";
    w.blocks[1].days[0] = { uhrzeit: "07:00-15:00", kunde: "Musterbahn", anr: "A-2", status: "", ap: "" };
    w.blocks[1].pers[0].perDay[0] = { gemeldet: "Adel Muster", funktion: "150 SA", abgerechnet: "", maId: "" };
    expect(freiGeworden({ week: w, ctxFuer: W.ctxFuer }).personen.find((p) => p.name === "Adel Muster")).toBeUndefined();
  });
  it("la porte décide : une personne que la porte refuse ce jour-là n'a aucune proposition", () => {
    const w = wocheMitLuecken();
    //  Gerda est en Urlaub du 01.10 au 05.10 : le jeudi 01.10 (d = 3), une
    //  Schicht annulée la porte encore, un 100 SI manque ailleurs.
    const gestern = offenerKasten("Beispielhof Alt", { 3: { uhrzeit: "08:00-16:00", funktionen: ["100 SI"] } });
    gestern.pers[0].perDay[3].gemeldet = "Gerda Beispiel";
    gestern.days[3].status = "Storniert";
    w.blocks.push(gestern);
    w.blocks.push(offenerKasten("Beispielhof Nord", { 3: { uhrzeit: "08:00-16:00", funktionen: ["100 SI"] } }));
    const gerda = freiGeworden({ week: w, ctxFuer: W.ctxFuer }).personen.find((p) => p.name === "Gerda Beispiel");
    expect(gerda).toBeTruthy();
    expect(gerda.vorschlaege).toEqual([]);
  });
  it("sans plan ou sans contexte, rien n'est mesuré et rien n'est inventé", () => {
    expect(freiGeworden({ week: null, ctxFuer: W.ctxFuer })).toEqual({ gemessen: false, grund: "plan_ungelesen" });
    expect(freiGeworden({ week: woche(), ctxFuer: null })).toEqual({ gemessen: false, grund: "kontext_ungelesen" });
  });
});

// ------------------------------------------------------------
//  L'onglet Einstellungen (§3.3, V5 §7.4.3 et §7.4.4).
// ------------------------------------------------------------
import { distanzLage, reparaturenNachVerantwortung, relaisFrage, VERANTWORTUNG } from "../../../lib/planung/einstellungen.js";
import { distanzSchluessel, MATRIX_ART, STRATEGIE_REIHENFOLGE } from "../logic.js";
import { satzAblegen, satzAbholen } from "../../../lib/planung/satzPost.js";

describe("V5 §7.4.4 · la matrice des distances : calculées, manquantes par cause, source", () => {
  const w = woche();
  const sd = { mitarbeiter: [{ name: "A", start: "Startweg 1, Musterstadt" }, { name: "B" }] };
  const nord = w.blocks[0].addr, sued = w.blocks[1].addr;
  const matrix = {
    [distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: "Startweg 1, Musterstadt", nach: nord })]: { km: 12, lage: "berechnet", quelle: "osrm" },
    [distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: "Startweg 1, Musterstadt", nach: sued })]: { km: 0, lage: "gemessen", quelle: "hand" },
    [distanzSchluessel({ art: MATRIX_ART.BAU_BAU, von: nord, nach: sued })]: { km: null, lage: "unbekannt", endgueltig: true },
  };
  it("une paire compte une fois ; zéro mesuré est une mesure, null n'en est pas une", () => {
    const r = distanzLage({ matrix, week: w, stammdaten: sd });
    expect(r.gemessen).toBe(true);
    //  1 personne avec départ × 4 chantiers + 6 paires de chantiers = 10
    expect(r.paare.gesamt).toBe(10);
    expect(r.paare.berechnet).toBe(2);
    expect(r.paare.aufgegeben).toBe(1);
    expect(r.paare.fehlen).toBe(7);
    expect(r.quellen).toEqual([{ quelle: "osrm", anzahl: 1 }, { quelle: "hand", anzahl: 1 }].sort((a, b) => b.anzahl - a.anzahl));
    expect(r.ursachen).toEqual({ baustellenOhneAdresse: 0, mitarbeiterOhneStart: 1, mitarbeiterGesamt: 2 });
  });
  it("une matrice non lue se dit non lue, jamais « 0 / 0 »", () => {
    expect(distanzLage({ matrix: null, week: w, stammdaten: sd })).toEqual({ gemessen: false, grund: "matrix_ungelesen" });
    expect(distanzLage({ matrix, week: null })).toEqual({ gemessen: false, grund: "plan_ungelesen" });
  });
});

describe("V5 §7.4.3 · les réparations rangées par responsable", () => {
  const rep = [
    { name: "Kraftstoff", grund: "kein Preis", anzahl: 37 },
    { name: "Lohn + Zuschläge", grund: "kein Stundensatz hinterlegt", anzahl: 24 },
    { name: "Unbekannt X", grund: "", anzahl: 1 },
    { name: "Fahrzeuganteil", grund: "Kein Kostenmodell", anzahl: 37 },
  ];
  it("dans l'ordre fixe : Lohn, Fuhrpark, Kraftstoff, Unterkunft, Einsatzleitung ; l'inconnu revient à l'Einsatzleitung", () => {
    const g = reparaturenNachVerantwortung(rep);
    expect(g.map((x) => x.wer)).toEqual(["Lohn", "Fuhrpark", "Kraftstoff", "Einsatzleitung"]);
    expect(g[0]).toMatchObject({ ansicht: "loehne", geste: "Stundensatz erfassen", relais: true, anzahl: 24 });
    expect(g[3].posten[0].name).toBe("Unbekannt X");
  });
  it("la question du relais compte ce qui manque et nomme la semaine", () => {
    const q = relaisFrage(reparaturenNachVerantwortung(rep)[0], "KW40");
    expect(q.frage).toContain("KW40");
    expect(q.fakten[0]).toBe("24× Lohn + Zuschläge (kein Stundensatz hinterlegt)");
  });
  it("chaque responsable qui a un écran le nomme par une vue réelle de l'app", () => {
    const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    for (const v of Object.values(VERANTWORTUNG)) {
      if (!v.ansicht) continue;
      expect(APP.includes(`["${v.ansicht}",`) || APP.includes(`view==="${v.ansicht}"`)).toBe(true);
    }
  });
});

describe("§9 · « Plane … » passe du Wily au Planungsassistent, une seule fois", () => {
  it("déposée, retirée une fois, puis vide", () => {
    expect(satzAblegen("  ")).toBe(false);
    expect(satzAblegen("Plane Hanau am Montag, 22 bis 6, eine SA")).toBe(true);
    expect(satzAbholen()).toBe("Plane Hanau am Montag, 22 bis 6, eine SA");
    expect(satzAbholen()).toBe("");
  });
});

describe("CÂBLAGE · le panneau, l'assistant et l'hôte", () => {
  const lis = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
  const P = lis("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx");
  const A = lis("src/modules/assistent/components/AssistentFrage.jsx");
  const APP = lis("src/legacy/App.jsx");
  it("Tag, Schicht et Baustelle vorschlagen portent leurs ancres et passent par le même brouillon", () => {
    for (const a of ["planung.tag-vorschlagen", "planung.schicht-vorschlagen", "planung.baustelle-vorschlagen", "planung.vorschlag-umfang"]) expect(P).toContain(`"${a}"`);
    expect(P).toContain("wochenVorschlag({ week, ctxFuer, gewichte, tage: u.tage || null, kaesten: u.kaesten || null })");
    expect(P).toContain('{tt("Woche vorschlagen für")} {z.baustelle || tt("ohne Titel")}');
  });
  it("la Schicht annulée : ses hommes nommés, les postes par la porte de l'écran", () => {
    expect(P).toContain('data-anker="planung.frei-geworden"');
    expect(P).toContain("onClick={() => uebernehmen({ ...v, art: ZU_TUN.OFFEN }, f.name)}");
  });
  it("Einstellungen : plus de renvoi nu, trois blocs avec leurs ancres", () => {
    expect(P).not.toContain("Die Reihenfolge der Vorschläge, die Entfernungs-Matrix und die Simulation stehen unter dem Plan.");
    for (const a of ["planung.reihenfolge", "planung.matrix", "planung.verantwortung", "planung.verantwortung-schicken", "planung.verantwortung-oeffnen"]) expect(P).toContain(`"${a}"`);
    expect(P).toContain("STRATEGIE_REIHENFOLGE.map");
    expect(STRATEGIE_REIHENFOLGE.length).toBe(7);   // A1 24.12 : « kurze Wege »
  });
  it("le relais part par le livre des ordres (refus dit, trace)", () => {
    expect(P).toContain("auftragAusfuehren(relaisAlsAuftrag(v)");
  });
  it("l'hôte passe la matrice lue, la porte du barème, les réparations et le relais", () => {
    expect(APP).toContain("einstellungen={{matrix:distQ.data||null,strategie,");
    expect(APP).toContain("onStrategie:nurLesen?null:strategieWaehlen,");
    expect(APP).toContain("reparaturen:()=>reparaturenListe(optimierbareSchichten(optimierSchichten()).nichtBewertbar)");
    expect(APP).toContain("onChange={e=>strategieWaehlen(e.target.value)}");
    expect(APP).toContain("const schichten=optimierSchichten();");
  });
  it("le Zwilling se nomme, dit sa fin et ses cinq interdits", () => {
    expect(APP).toContain('<b>{tt("Zwilling")}</b>');
    expect(APP).toContain('{tt("Zwilling starten")}');
    expect(APP).toContain('data-anker="planung.zwilling-verbote"');
    expect(APP).toContain("Im Zwilling: keine Benachrichtigung, keine Bestätigung zurückgesetzt, keine Unterkunft reserviert, kein Planungsfall, nichts beim Kraftstoff.");
  });
  it("l'assistant reconnaît « Plane … » et dépose la phrase avant d'ouvrir le plan", () => {
    expect(A).toContain('data-anker="assistent.plan-satz"');
    expect(A).toContain('if (satzAblegen(x.text)) tueren.gehZu({ view: "plan" });');
    expect(P).toContain("const [post0] = useState(() => satzAbholenMitJa()), post = post0.text");   // 24.12 : la phrase et sa marque « Ja déjà donné »
  });
});
