// ============================================================
//  Z1 · C16 + C-reste (13.12.2026) — BANC D'ÉCRAN, CLÉ ALLUMÉE (zwilling:concept_reste_1213 ; rendu serveur, monde INVENTÉ).
//   ① la bande : faits rangés par heures mesurées, « x Std. im Spiel », « Warum? » vivant, fil Schicht/Person/Projekt
//   ② le fil ouvert : personne, Schicht (vitesse Schicht), projet ; jamais un fait protégé ; un clic ouvre le module
//   ③ la « Kette der Stunde » : feux, tendance, drill-down jusqu'au profil et à l'action, temps mort
//   ④ « Mein Regelkreis » : fraîcheur et source de chaque objectif ; « veraltet »
//   ⑤ la matrice du Regler : objectifs par profil et temps mort
//   ⑥ les listes des modules : Kompass et Radar triés par heures
//   ⑦ le Netz-Cockpit : « Alles erledigt » seulement si vrai
//   ⑧ écran : allemand, aucun <select>, aucun champ date, aucun code technique, aucun « undefined » ni « NaN »
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { WEEKS, LN_STATE, DURCH_STATE, FAELLE, FAKTEN, JETZT, HEUTE } from "./fixtures/conceptReste.js";

const AN = { "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an", "zwilling:modul_band_1213": "an", "zwilling:regler_1213": "an", "zwilling:concept_reste_1213": "an" };
vi.setConfig({ testTimeout: 120000 });
async function lade(karte = AN) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const { planSchichten } = await import("../conceptReste/plan.js");
  const { _conceptPlanSetzen } = await import("../conceptReste/laden.js");
  const plan = { weeks: WEEKS, lnState: LN_STATE, durchState: DURCH_STATE, schichten: planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE }) };
  _conceptPlanSetzen(plan);
  return plan;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function sauber(html) {
  expect(html).not.toMatch(/<select|type="date"/);
  const t = text(html);
  expect(t).not.toMatch(/undefined|NaN|\[object/);
  expect(t).not.toMatch(/\b[a-z]+_[a-z_]+\b/);   // aucun code de règle visible
}

describe("① la bande", () => {
  it("rangée par heures mesurées, heures affichées, « Warum? » vivant, fils", async () => {
    await lade();
    const Band = (await import("../etape5/ZwillingModulBand.jsx")).default;
    const html = r(h(Band, { view: "plan", drole: "chefin", an: true, faelle: FAELLE.map((f) => ({ ...f, ziel: "plan" })), jetzt: JETZT, listeOffen: true }));
    const regeln = [...html.matchAll(/class="zmb-fall" data-regel="([^"]+)"/g)].map((m) => m[1]);
    expect(regeln).toEqual(["nachweis_laeuft_ab", "ln_fehlt", "einweisung_fehlt", "kraftstoff_offen"]);
    expect(text(html)).toContain("22,5 Std. im Spiel");
    expect(text(html)).toContain("45 Std. im Spiel");   // la somme des heures connues dans l'en-tête
    expect(html).toContain('data-lebendig=""');
    expect(html).toContain('data-faden="person"');
    expect(html).toContain('data-faden="schicht"');
    expect(html).toContain('data-faden="projekt"');
    sauber(html);
  });
});

describe("② le fil ouvert", () => {
  it("personne : Schichten, constats, LN, faits ; aucun fait protégé ; un clic ouvre le module", async () => {
    await lade();
    const { FadenKnoepfe } = await import("../conceptReste/BandReste.jsx");
    const { planSchichten } = await import("../conceptReste/plan.js");
    const S = planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE });
    const html = r(h(FadenKnoepfe, { e: FAELLE[1], schichten: S, faelle: FAELLE, fakten: FAKTEN.fakten, heute: HEUTE, go: () => {}, offenStart: "person" }));
    const t = text(html);
    expect(t).toContain("Person: Person A (erfunden)");
    expect(t).toContain("8 Schichten 60 Std. geplant 22,5 Std. im Spiel");   // les chiffres clés en tuiles
    expect(t).toContain("Durchführung festgestellt");
    expect(t).toContain("Leistungsnachweis eingegangen");
    expect(t).toContain("Nachweis läuft ab");
    expect(t).not.toContain("GEHEIM");
    expect(html).toContain('data-geste="faden-oeffnen"');
    sauber(html);
  });
  it("Schicht : vitesse Schicht et événement ; écran de paie : aucun fil", async () => {
    await lade();
    const { FadenKnoepfe } = await import("../conceptReste/BandReste.jsx");
    const { planSchichten } = await import("../conceptReste/plan.js");
    const S = planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE });
    const t = text(r(h(FadenKnoepfe, { e: FAELLE[0], schichten: S, faelle: FAELLE, fakten: FAKTEN.fakten, heute: HEUTE, offenStart: "schicht" })));
    expect(t).toContain("besetzt");
    expect(t).toContain("bestätigt");
    expect(t).toContain("1 Bedingung offen");
    expect(t).toContain("Plan geändert");
    expect(r(h(FadenKnoepfe, { e: FAELLE[0], schutz: "lohn", schichten: S }))).toBe("");
  });
});

describe("③ la Kette der Stunde", () => {
  it("feux, temps mort ; drill-down maillon → projet → profil → action", async () => {
    await lade();
    const KetteReste = (await import("../conceptReste/KetteReste.jsx")).default;
    const daten = { weeks: WEEKS, lnState: LN_STATE, soll: { soll: [] }, stand: JETZT };
    const { sollJeGlieder } = await import("../components/StundenKette.jsx");
    const ohne = r(h(KetteReste, { daten, faelle: FAELLE, heute: HEUTE, jetzt: new Date(JETZT), offen: 4, soll: sollJeGlieder([]), durchState: DURCH_STATE, projektStart: "Baustelle Nord (erfunden)" }));
    expect(ohne).not.toContain('data-anker="zwilling.kette.drill"');   // maillon 4 non mesuré par la chaîne : pas de drill-down
    const { setDurchfuehrung } = await import("../../../lib/woche.js");
    setDurchfuehrung(DURCH_STATE);   // l'état des constats, tel que l'app le charge
    const html = r(h(KetteReste, { daten, faelle: FAELLE, heute: HEUTE, jetzt: new Date(JETZT), offen: 4, soll: sollJeGlieder([]), durchState: DURCH_STATE, projektStart: "Baustelle Nord (erfunden)", onGehZu: () => {} }));
    expect(html.match(/class="zkr-feu"/g)).toHaveLength(4);   // un feu par maillon mesuré (2 à 5)
    expect(text(html)).toContain("Nicht gemessen: 6. Freigegeben, 7. Bilanz");   // les autres en une ligne, pas répétés
    expect(html).toContain('data-anker="zwilling.kette.drill"');
    const t = text(html);
    expect(t).toContain("60 Std. 8 Schichten verloren");
    expect(t).toContain("Einsatzleitung");
    expect(t).toContain("Durchführung feststellen");
    expect(t).toContain("Leistungsnachweis fehlt");
    expect(t).toContain("Totzeit je Regelkreis");
    expect(t).toContain("11 Std.");                       // Schicht → Durchführung, médiane
    expect(t).toContain("über Grenze");
    expect(t.match(/trägt die Schätzung die Schleife/g)).toHaveLength(1);   // une seule fois, pas trois
    expect(t).toContain("Schwächstes Glied gegen Soll");
    sauber(html);
  });
  it("dans l'écran monté : la chaîne porte le bloc sous la clé", async () => {
    await lade();
    const { StundenKetteAnsicht } = await import("../components/StundenKette.jsx");
    const html = r(h(StundenKetteAnsicht, { daten: { weeks: WEEKS, lnState: LN_STATE, soll: { soll: [] }, stand: "2026-12-12T06:00:00.000Z" }, faelle: FAELLE, heute: HEUTE, jetzt: new Date(JETZT), darf: true, durchState: DURCH_STATE }));
    expect(html).toContain('data-anker="zwilling.kette.reste"');
    expect(html).toContain('data-anker="zwilling.kette.veraltet"');   // mesure de la veille : « veraltet »
    expect(html.match(/data-bedingung="/g)).toHaveLength(3);          // seulement les conditions ouvertes en cartes
    expect(text(html).match(/in Ordnung/gi)).toHaveLength(1);         // les autres en une ligne, jamais « in Ordnung » ×5
    sauber(html);
  });
});

describe("④ Mein Regelkreis", () => {
  it("fraîcheur, source, veraltet, source muette", async () => {
    await lade();
    const RF = (await import("../conceptReste/RegelkreisFrische.jsx")).default;
    const kompass = { gelesen: true, aufgaben: [], stumm: [{ regel: "schicht_unbestaetigt" }] };
    const { kompassStand } = await import("../conceptReste/RegelkreisFrische.jsx");
    kompassStand(kompass, new Date("2026-12-13T07:55:00Z"));
    const t = text(r(h(RF, { drole: "einsatzleiter", kompass, jetzt: JETZT, serverStand: "2026-12-13T07:20:00Z" })));
    expect(t).toContain("veraltet · vor 40 Min.");
    expect(t).toContain("Quelle antwortet nicht");
    expect(t).toContain("Quellen: Einsatzsteuerung");
    expect(t.match(/0 unbesetzte Schichten/g)).toBeNull();   // les objectifs ne sont pas répétés ; seules les exceptions
    const PR = (await import("../etape4/ProfilRegelkreis.jsx")).default;
    const html = r(h(PR, { drole: "einsatzleiter", kompass: { gelesen: true, aufgaben: FAELLE, stumm: [] } }));
    expect(html).toContain('data-anker="zwilling.regelkreis.frische"');
    sauber(html);
  });
});

describe("⑤ la matrice du Regler", () => {
  it("objectifs par profil, source, temps mort", async () => {
    await lade();
    const { ReglerPanel } = await import("../etape7/ReglerSeite.jsx");
    const html = r(h(ReglerPanel, { porten: {}, tabStart: "uebersicht", start: { ziele: [], matrix: [{ profil: "lnb", konten: 2, abwesend: false, vertretung: null, fristen: 0, zeilen: 111, stufen: null }, { profil: "lohn", konten: 1, abwesend: false, vertretung: null, fristen: 0, zeilen: 190, stufen: null }], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true } }));
    expect(html.match(/data-anker="zwilling.regler.ziele"/g)).toHaveLength(2);
    const t = text(html);
    expect(t).toContain("LN der Woche spätestens 3 Werktage danach versendet");
    expect(t.match(/Startwerte, solange die Leitung nichts festgelegt hat/g)).toHaveLength(2);   // une fois par carte, pas par objectif — ULTRA HOTFIX 14.12 : texte sans « Kap. 11 » (jargon du concept)
    expect(t).not.toMatch(/Kap\. ?11|Kapitel 11|Fiche/);
    expect(t).toContain("Keine fehlende AU nach 3 Tagen");
    expect(t).toContain("noch nicht messbar");
    expect(t).toContain("Totzeit · Schicht → Leistungsnachweis eingegangen: 43 Std.");
    sauber(html);
  });
});

describe("⑥ les listes des modules", () => {
  it("Kompass et Radar rangés par heures en jeu", async () => {
    const plan = await lade();
    const { kompassNachEffekt, radarNachEffekt } = await import("../conceptReste/listen.js");
    const k = kompassNachEffekt({ gelesen: true, aufgaben: FAELLE, stumm: [] }, plan, { heute: HEUTE });
    expect(k.aufgaben.map((a) => a.id)).toEqual(["f-nachw", "f-ln", "f-einw", "f-ohne"]);
    const rd = radarNachEffekt({ gelesen: true, fakten: FAELLE, stumm: [], gesamt: 4 }, plan, { heute: HEUTE });
    expect(rd.fakten[0].imSpiel).toEqual({ h: 22.5, quelle: "plan", schichten: 3 });
    const nicht = { gelesen: false, aufgaben: [], stumm: [] };
    expect(kompassNachEffekt(nicht, plan)).toBe(nicht);
  });
});

describe("⑦ le Netz-Cockpit", () => {
  it("rien n'attend mais un problème : plus de « Alles erledigt »", async () => {
    await lade();
    const NetzCockpit = (await import("../../tagesbericht/components/NetzCockpit.jsx")).default;
    const { M, F, LAUFEND, LEITUNG, VERSIONEN, ECHT, JETZT: J } = await import("../../tagesbericht/__tests__/_netz-cockpit-daten.js");
    const { cockpitSicht } = await import("../../tagesbericht/netzCockpit.js");
    const start = { vorschlaege: [], leitung: { ...LEITUNG, offen: [] }, echt: ECHT, versionen: VERSIONEN, laufend: LAUFEND };
    const sicht = cockpitSicht({ laufend: LAUFEND, leitung: start.leitung, modelle: M, funktionen: F, heute: String(J).slice(0, 10) });
    const html = r(h(NetzCockpit, { modelle: M, funktionen: F, an: { netz: true, leitung: true, steuerung: true, echt: true }, jetzt: J, start }));
    expect(sicht.zahlen).toMatchObject({ warten: 0, probleme: 2 });
    expect(html).toContain("data-cockpit-leer");
    expect(html).toContain("Nichts wartet auf dich — aber nicht alles ist erledigt.");
    expect(html).not.toContain("Alles erledigt");
    const { netzAllesErledigtWahr } = await import("../conceptReste/wahrheit.js");
    expect(netzAllesErledigtWahr(sicht)).toBe(sicht.zahlen.warten === 0 && sicht.zahlen.probleme === 0);
  });
});
