// ============================================================
//  Z1 · Konzept Zeile 201 (13.12.2026) — BANC « WAS WÄRE WENN? » SUR CHAQUE ÉCRAN À BANDE (clé zwilling:was_waere_ueberall_1213).
//   ① la carte : chaque vue à bande a sa sorte (simulateur commun) ou une raison allemande « nicht anwendbar: … » ;
//      la paie n'a aucune simulation ; les noms des sortes sont ceux du simulateur
//   ② AUS = hier : sans la clé, la bande (zmb et premium) est la même, octet pour octet ; seule différence AN : le bouton
//   ③ AN : le bouton « Was wäre wenn? » sur chaque vue à sorte (pas ailleurs), le panneau joue `simulieren` sur une COPIE
//      (la semaine d'origine est identique avant et après), deux colonnes heute / simuliert, « Nur simuliert … »
//   ④ « Büro fehlt » : la vorschau du serveur ; refus et erreurs → « nicht gelesen » en allemand, jamais le message brut
//   ⑤ paie : aucun Betrag, aucun € ; aucun <select>, aucun champ date ; textes allemands ; aucune lecture « zwilling »
//   ⑥ faehigkeiten : la capacité 7 « Simulieren » est cochée par la bande exactement là où la carte a une sorte ET où la
//      bande rend le panneau
//  Données INVENTÉES (hotfix-regler-1213.welt.js), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import { MODUL_KARTE } from "../etape5/modulKarte.js";
import { MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER } from "../etape5/schalter.js";
import { WAS_WAERE_JE_ANSICHT, wasWaereFuer, wasWaereViews, BAND_ARTEN, ART_NAME, NUR_SIMULIERT, wocheFuer, optionenAusEinsaetzen, vorbelegung, eingabenFuer, bereit, AP, PB, VT, AA } from "../etape5/wasWaereJeAnsicht.js";
import { SIM_ARTEN, simulieren } from "../leitstand/simulator.js";
import { ketteVoll } from "../leitstand/kette.js";
import ZwillingModulBand from "../etape5/ZwillingModulBand.jsx";
import WasWaerePanel from "../etape5/WasWaerePanel.jsx";
import { vertretungRechnen, vertretungErgebnis } from "../etape5/wasWaereRechnen.js";
import { faehigkeitenJeAnsicht, QUELLE } from "../verhalten/faehigkeiten.js";
import * as W from "./hotfix-regler-1213.welt.js";

const JETZT = "2026-12-13T08:00:00.000Z";
const HEUTE = "2026-12-13";
const PREMIUM = "zwilling:premium_ueberall_1213";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const BANDE = Object.keys(MODUL_KARTE).filter((v) => !MODUL_KARTE[v].ohneBand);
const LOHN = BANDE.filter((v) => MODUL_KARTE[v].schutz === "lohn");
const fall = (id, ziel, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt", ursache: "Für die Schicht ist keine Einweisung eingetragen.",
  ziel, anker: `${ziel}.x`, anzahl: 1, beleg: {}, nichtGemessen: false, baustelle: "Baustelle Nord · Gleis 3", ...x });
const ansichtenFuer = (v) => [v, ...(MODUL_KARTE[v].simulator ? [MODUL_KARTE[v].simulator.view] : [])];
const band = (v, extra = {}) => r(h(ZwillingModulBand, { view: v, drole: "chefin", ansichten: ansichtenFuer(v), jetzt: JETZT, faelle: [fall("a", v)], ...extra }));
const NETZ = { modelle: [], funktionen: [{ id: "f-dispo", name: "Disposition" }, { id: "f-alt", name: "Alt", archiviert: true }], laufend: [], zuordnungen: [] };

beforeEach(() => { KARTE.an = new Set([MODUL_BAND_SCHALTER]); });

describe("① la carte « Was wäre wenn? » je Schirm", () => {
  it("chaque vue à bande est dans la carte (et aucune autre) : une sorte du simulateur commun, ou une raison", () => {
    expect(Object.keys(WAS_WAERE_JE_ANSICHT).sort()).toEqual([...BANDE].sort());
    for (const v of BANDE) {
      const e = wasWaereFuer(v);
      expect(e, v).toBeTruthy();
      if (e.arten.length) {
        for (const a of e.arten) expect(BAND_ARTEN, `${v} → ${a}`).toContain(a);
        expect(new Set(e.arten).size, v).toBe(e.arten.length);
        expect(e.warum.length, v).toBeGreaterThan(30);
        expect(["diese", "naechste"], v).toContain(e.woche);
      } else expect(e.nichtAnwendbar, v).toMatch(/^nicht anwendbar: .{30,}/);
    }
    for (const v of Object.keys(MODUL_KARTE).filter((x) => MODUL_KARTE[x].ohneBand)) expect(wasWaereFuer(v), v).toBe(null);
  });
  it("les noms des sortes sont ceux de SIM_ARTEN ; chaque sorte de la bande existe dans le simulateur", () => {
    for (const a of BAND_ARTEN) expect(ART_NAME[a], a).toBe(SIM_ARTEN.find((x) => x.key === a).label);
  });
  it("56 écrans sur 63 ont une vraie simulation ; les 7 autres disent pourquoi (paie, Verlauf, Papierkorb, Notation)", () => {
    expect(BANDE.length).toBe(63);
    expect(wasWaereViews().length).toBe(56);
    expect(BANDE.filter((v) => !wasWaereViews().includes(v)).sort()).toEqual(["loehne", "lohn", "lohnauto", "lohnmonat", "notation", "speicher", "verlauf"]);
  });
  it("paie : aucune sorte, la raison nomme le Lohnschutz", () => {
    expect(LOHN.length).toBe(4);
    for (const v of LOHN) { expect(wasWaereFuer(v).arten, v).toEqual([]); expect(wasWaereFuer(v).nichtAnwendbar).toContain("Lohnschutz"); }
  });
  it("pré-remplissage : la semaine, la fonction la plus planifiée, la Baustelle du premier fait, le Büro qui regarde", () => {
    const weeks = W.planWochen(HEUTE);
    const nw = wocheFuer(weeks, HEUTE, "naechste");
    expect(nw).toBe(weeks[2]);
    expect(wocheFuer(weeks, HEUTE, "diese")).toBe(weeks[1]);
    expect(wocheFuer(null, HEUTE)).toBe(null);
    const o = optionenAusEinsaetzen(ketteVoll([nw], { vorschau: true }).einsaetze);
    expect(o.funktionen[0]).toEqual({ name: "100 SI", personen: 3 });   // les libellés de fonction de la chaîne (ketteVoll), la plus planifiée d'abord
    expect(o.funktionen.map((f) => f.name)).toContain("150 SA");
    expect(o.baustellen).toEqual(["Baustelle Nord · Gleis 3", "Baustelle Süd · Weiche 12"]);
    expect(vorbelegung(AP, { optionen: o })).toMatchObject({ funktion: "100 SI", anzahl: 1 });
    expect(vorbelegung(PB, { optionen: o, beste: { baustelle: "Baustelle Süd · Weiche 12" } }).baustelle).toBe("Baustelle Süd · Weiche 12");
    expect(vorbelegung(PB, { optionen: o, beste: { baustelle: "nicht im Plan" } }).baustelle).toBe("Baustelle Nord · Gleis 3");
    expect(vorbelegung(VT, { drole: "fuhrpark" }).abwesend).toEqual(["fuhrpark"]);
    expect(vorbelegung(VT, { drole: "mitarbeiter", eintrag: wasWaereFuer("datencenter") }).abwesend).toEqual(["verwaltung"]);
    expect(vorbelegung(AA, { funktionenNetz: NETZ.funktionen })).toMatchObject({ funktionId: "f-dispo", abTag: 0, tage: 5 });
    expect(bereit({ art: AP, funktion: "", anzahl: 1 })).toBe(false);
    expect(eingabenFuer(AP, { funktion: "gibt es nicht", anzahl: 2 }, { optionen: o })).toMatchObject({ funktion: "100 SI", anzahl: 2 });
    expect(eingabenFuer(PB, { baustelle: "Baustelle Süd · Weiche 12" }, { optionen: o }).baustelle).toBe("Baustelle Süd · Weiche 12");
  });
});

describe("② AUS = hier", () => {
  const ohneKnopf = (html, v) => {
    const s = MODUL_KARTE[v].simulator;
    const neu = '<button type="button" class="zmb-k" aria-expanded="false" data-geste="was-waere-inline">Was wäre wenn?</button>';
    const alt = s && s.view !== v ? `<button type="button" class="zmb-k" data-geste="was-waere-wenn">${s.text}</button>` : "";
    return html.replace(neu, alt);
  };
  it("sans la clé : aucun bouton inline, aucun panneau, sur chaque vue (même avec wasWaereOffen)", () => {
    for (const v of BANDE) {
      const html = band(v, { wasWaereOffen: true, listeOffen: true });
      expect(html, v).not.toContain("was-waere-inline");
      expect(html, v).not.toContain("zww");
      expect(html, v).toBe(band(v, { listeOffen: true }));
    }
  });
  it("AN : la seule différence de la bande fermée est le bouton (l'ancien lien du module, s'il existait)", () => {
    const aus = Object.fromEntries(BANDE.map((v) => [v, band(v, { listeOffen: true })]));
    KARTE.an.add(WAS_WAERE_SCHALTER);
    for (const v of BANDE) {
      const an = band(v, { listeOffen: true });
      if (wasWaereViews().includes(v)) { expect(an, v).toContain('data-geste="was-waere-inline"'); expect(ohneKnopf(an, v), v).toBe(aus[v]); }
      else expect(an, v).toBe(aus[v]);
    }
  });
  it("bande premium : sans la clé, identique ; avec, le bouton inline seul en plus", () => {
    KARTE.an.add(PREMIUM);
    for (const v of ["plan", "koord", "datencenter", "lohnmonat", "verlauf"]) {
      const aus = band(v, { wasWaereOffen: true });
      expect(aus, v).not.toContain("was-waere-inline");
      KARTE.an.add(WAS_WAERE_SCHALTER);
      const an = band(v);
      expect(an.includes('data-geste="was-waere-inline"'), v).toBe(wasWaereViews().includes(v));
      KARTE.an.delete(WAS_WAERE_SCHALTER);
    }
  });
  it("App.jsx n'est pas touché par ce lot (aucune mention de la clé ni du panneau)", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).not.toContain("was_waere_ueberall");
    expect(app).not.toContain("WasWaerePanel");
  });
});

describe("③ AN : le panneau joue le simulateur commun sur une copie", () => {
  beforeEach(() => { KARTE.an = new Set([MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER]); });
  it("plan : deux colonnes heute / simuliert, l'écart, « Nur simuliert », la semaine d'origine intacte", () => {
    const weeks = W.planWochen(HEUTE);
    const vorher = JSON.parse(JSON.stringify(weeks));
    const html = band("plan", { wasWaereOffen: true, wasWaereQuellen: { start: { weeks } } });
    expect(weeks).toEqual(vorher);
    expect(html).toContain('data-geste="was-waere-panel"');
    expect(html).toContain(NUR_SIMULIERT);
    expect(html).toContain('data-anker="zwilling.was-waere.ergebnis" data-art="ausfall_personal"');
    for (const x of ["Heute", "Simuliert", "Geplant", "Bestätigt", "Schichten ohne Person"]) expect(html, x).toContain(x);
    // les chiffres du simulateur commun, pour la même entrée pré-remplie (fonction « 100 SI », une personne, semaine suivante)
    const erw = simulieren(AP, { funktion: "100 SI", anzahl: 1 }, { week: weeks[2] });
    const offen = erw.zeilen.find((z) => z.key === "offen");
    expect(offen.simuliert).toBeGreaterThan(0);
    expect(html).toContain(`>+${offen.simuliert}<`);
    expect(html).toContain("Betroffen: Baustelle Nord · Gleis 3");
    expect(html).not.toContain('data-geste="was-waere-wenn"');   // l'écran plan n'a pas de lien vers lui-même
  });
  it("le lien vers le simulateur du module reste, en second, dans le panneau (unterkunft → Planungsassistent)", () => {
    const html = band("unterkunft", { drole: "unterkunft", wasWaereOffen: true, wasWaereQuellen: { start: { weeks: W.planWochen(HEUTE) } } });
    expect(html).toContain('class="zww-link" data-geste="was-waere-wenn">Was wäre wenn? — im Planungsassistenten<');
    expect(html).toContain('data-art="plan_baustelle"');
    expect(html).toContain("Baustelle ruht");
  });
  it("chaque vue à sorte rend le panneau avec sa première sorte et un résultat (plan lu)", () => {
    const weeks = W.planWochen(HEUTE);
    const vorher = JSON.parse(JSON.stringify(weeks));
    for (const v of wasWaereViews()) {
      const art = wasWaereFuer(v).arten[0];
      const start = { weeks, netz: NETZ, vorschau: W.vorschau(VT, { abwesend: ["fuhrpark"] }) };
      const html = band(v, { wasWaereOffen: true, wasWaereQuellen: { start } });
      expect(html, v).toContain('data-geste="was-waere-panel"');
      expect(html, v).toContain(`data-anker="zwilling.was-waere.ergebnis" data-art="${art}"`);
      expect(html, v).toContain('role="table"');
      expect(html, v).not.toMatch(/<select|type="date"/);
    }
    expect(weeks).toEqual(vorher);
  });
  it("les vues sans sorte n'ont ni bouton ni panneau", () => {
    for (const v of BANDE.filter((x) => !wasWaereViews().includes(x))) {
      const html = band(v, { wasWaereOffen: true, wasWaereQuellen: { start: { weeks: W.planWochen(HEUTE) } } });
      expect(html, v).not.toContain("was-waere-inline");
      expect(html, v).not.toContain("was-waere-panel");
    }
  });
  it("Ablauf : « Funktion im Ablauf fehlt » sur une copie du Netz, avec des pas (− / +), sans liste déroulante", () => {
    const netz = JSON.parse(JSON.stringify(NETZ));
    const html = r(h(WasWaerePanel, { view: "koord", drole: "chefin", jetzt: JETZT, quellen: { start: { netz } } }));
    expect(netz).toEqual(NETZ);
    expect(html).toContain('data-art="ablauf_ausfall"');
    expect(html).toContain("Disposition");
    expect(html).not.toContain(">Alt<");
    expect(html).toContain("ab heute");
    expect(html).toContain("5 Tage");
    expect(html).toContain("bleibt in den laufenden Abläufen nichts liegen");
  });
  it("lectures tombées : « nicht gelesen », jamais un zéro", () => {
    expect(r(h(WasWaerePanel, { view: "plan", jetzt: JETZT, quellen: { start: { weeks: null } } }))).toContain("Der Wochenplan ist nicht gelesen — nichts simuliert.");
    expect(r(h(WasWaerePanel, { view: "plan", jetzt: JETZT, quellen: { start: { weeks: [] } } }))).toContain("Für die nächste Woche ist kein Plan angelegt.");
    expect(r(h(WasWaerePanel, { view: "koord", jetzt: JETZT, quellen: { start: { netz: null } } }))).toContain("Die Abläufe sind nicht gelesen — nichts simuliert.");
    expect(r(h(WasWaerePanel, { view: "koord", jetzt: JETZT, quellen: { start: { netz: { ...NETZ, funktionen: null } } } }))).toContain("Die Funktionen des Netzes sind nicht gelesen");
    expect(r(h(WasWaerePanel, { view: "plan", jetzt: JETZT }))).toContain("Der Wochenplan wird gelesen …");
  });
});

describe("④ « Büro fehlt » : la vorschau du serveur, lecture seule", () => {
  it("les deux colonnes et les profils qui changent", async () => {
    const e = await vertretungRechnen(async (art, ein) => W.vorschau(art, ein), ["fuhrpark"]);
    expect(e.fehler).toBeUndefined();
    expect(e.zeilen[0]).toMatchObject({ key: "ohne", label: "Zeilen ohne Empfänger" });
    expect(e.zeilen.some((z) => z.key === "p:einsatzleiter")).toBe(true);
    const html = r(h(WasWaerePanel, { view: "datencenter", drole: "verwaltung", jetzt: JETZT, quellen: { start: { vorschau: W.vorschau(VT, { abwesend: ["verwaltung"] }) } } }));
    expect(html).toContain("Zeilen ohne Empfänger");
    expect(html).toContain("Fehlt: Verwaltung");
    expect(html).toContain('data-geste="was-waere-rechnen"');
  });
  it("refus et erreurs : allemand, jamais le message brut", async () => {
    const roh = "permission denied for function zwilling_szenario_vorschau";
    const a = await vertretungRechnen(async () => ({ fehler: true, code: "42501", message: roh }), ["lohn"]);
    expect(a.grund).toBe("Nicht gelesen: diese Vorschau ist dem Büro vorbehalten.");
    const b = await vertretungRechnen(async () => { throw new Error(roh); }, ["lohn"]);
    expect(b.grund).toBe("Nicht gelesen — bitte später erneut versuchen.");
    expect(vertretungErgebnis({ fehler: true, code: "55000" }).grund).toContain("ausgeschaltet");
    const html = r(h(WasWaerePanel, { view: "datencenter", jetzt: JETZT, quellen: { start: { vorschau: { fehler: true, code: "42501", message: roh } } } }));
    expect(html).toContain("dem Büro vorbehalten");
    expect(html).not.toContain(roh);
    expect(html).not.toContain("42501");
  });
});

describe("⑤ paie, formulaires, langue, données", () => {
  beforeEach(() => { KARTE.an = new Set([MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER]); });
  it("paie : ni panneau, ni Betrag, ni € — bande ouverte et premium", () => {
    for (const v of LOHN) for (const prem of [false, true]) {
      if (prem) KARTE.an.add(PREMIUM); else KARTE.an.delete(PREMIUM);
      const html = band(v, { drole: "lohn", wasWaereOffen: true, listeOffen: true, wasWaereQuellen: { start: { weeks: W.planWochen(HEUTE) } } });
      expect(html, v).not.toMatch(/€|Betrag|EUR\b/);
      expect(html, v).not.toContain("zww");
    }
  });
  it("aucun montant dans aucun panneau ouvert", () => {
    for (const v of wasWaereViews()) {
      const html = band(v, { wasWaereOffen: true, wasWaereQuellen: { start: { weeks: W.planWochen(HEUTE), netz: NETZ } } });
      const panel = html.slice(html.indexOf('data-geste="was-waere-panel"'));
      expect(panel, v).not.toMatch(/€|EUR\b/);
    }
  });
  it("sources : aucun <select>, aucun champ date ; aucune lecture de cache, aucune racine « zwilling »", () => {
    for (const f of ["src/modules/zwillingRegler/etape5/WasWaerePanel.jsx", "src/modules/zwillingRegler/etape5/wasWaereJeAnsicht.js", "src/modules/zwillingRegler/etape5/wasWaereRechnen.js"]) {
      const s = lies(f);
      expect(s, f).not.toMatch(/<select|type=["']date/);
      expect(s, f).not.toMatch(/useQuery|queryKey/);
    }
  });
  it("textes allemands : le panneau ne contient aucun mot français ni code technique", () => {
    const html = band("cockpit", { wasWaereOffen: true, wasWaereQuellen: { start: { weeks: W.planWochen(HEUTE) } } });
    const text = html.replace(/<style>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/\b(semaine|aucun|écran|personne|chantier|le|les|une)\b/);
    expect(text).not.toMatch(/ausfall_personal|plan_baustelle|ablauf_ausfall|undefined|null|NaN/);
    for (const v of BANDE) { const e = wasWaereFuer(v); expect(e.warum || e.nichtAnwendbar, v).not.toMatch(/\b(le|la|les|une|écran|semaine)\b/); }
  });
});

describe("⑥ faehigkeiten : capacité 7 « Simulieren »", () => {
  const M = faehigkeitenJeAnsicht();
  beforeEach(() => { KARTE.an = new Set([MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER]); });
  it("le belege « was_waere » est sur exactement les vues à sorte, et la bande y rend bouton et panneau", () => {
    for (const v of Object.keys(MODUL_KARTE)) {
      const e = M[v].simulieren;
      const ww = e.da ? e.belege.filter((b) => b.art === "was_waere") : [];
      expect(ww.length, v).toBe(wasWaereViews().includes(v) ? 1 : 0);
      if (!ww.length) continue;
      expect(ww[0].quelle).toBe(QUELLE.wasWaere);
      for (const a of wasWaereFuer(v).arten) expect(ww[0].wie, v).toContain(ART_NAME[a]);
      expect(band(v), v).toContain('data-geste="was-waere-inline"');
      expect(band(v, { wasWaereOffen: true }), v).toContain('data-geste="was-waere-panel"');
    }
  });
  it("Simulieren est coché sur chaque vue à sorte ; jamais sur la paie ; les autres preuves restent", () => {
    for (const v of wasWaereViews()) expect(M[v].simulieren.da, v).toBe(true);
    for (const v of LOHN) expect(M[v].simulieren.da, v).toBe(false);
    for (const v of Object.keys(MODUL_KARTE).filter((x) => MODUL_KARTE[x].simulator && !MODUL_KARTE[x].ohneBand)) expect(M[v].simulieren.belege.some((b) => b.art === "simulator"), v).toBe(true);
    expect(lies(QUELLE.band)).toContain("<WasWaerePanel ");
    expect(lies(QUELLE.band)).toContain('data-geste="was-waere-inline"');
  });
});
