// ============================================================
//  Z1 · ÉTAPE 5b (13.12.2026) — BANC « APERÇU D'IMPACT » ET RACCORDEMENTS 3 · 6 · 7 (clé zwilling:modul_band_1213).
//   ① AUS = hier : l'aperçu et la voix ne rendent RIEN ; les trois formulaires gardent leur geste, l'aperçu est gardé
//   ② les heures : seulement celles que le plan porte ; inconnu = null, jamais zéro
//   ③ la file avant / après, sans publication : le Tausch ferme « Schichttausch wartet », profil par profil
//   ④ raccordement 3 : les options rangées par effet ; destinataires = profils de l'app, jamais une Funktion
//   ⑤ Plan senden : Personen, Schichten, Bestätigungen ; Problem-Schichten passent en rouge
//   ⑥ raccordement 6 : la leçon d'Erfahrung qui vaut ici, au plus deux
//   ⑦ raccordement 7 : le tiroir de Josan dit la bande déposée — aucune seconde bande calculée
//   ⑧ le rendu : aucun <select>, aucun champ date, aucun texte technique ; Vorschuss jamais
//  Données INVENTÉES, aucune personne réelle.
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

import { schichtStunden, stundenSumme, impaktDiff, freigabeImpakt, bestaetigungImpakt, tauschImpakt, planSendenImpakt, nachWirkung, beruehrteFaelle, IMPAKT_FORMULARE, PROFILE } from "../etape5/impakt.js";
import ImpaktVorschau, { impaktSatz } from "../etape5/ImpaktVorschau.jsx";
import ZwillingStimme from "../etape5/ZwillingStimme.jsx";
import { zwillingMelden, zwillingStandJetzt } from "../etape5/zwillingStand.js";
import { MODUL_BAND_SCHALTER } from "../etape5/schalter.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import * as F from "../../../data/backendFlag.js";

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const FREIGABE = { antragId: "a1", maName: "Testperson A", von: "2026-12-14", bis: "2026-12-16",
  schichten: [{ baustelle: "Baustelle Nord", datum: "2026-12-14", uhrzeit: "07:00-15:30", sid: "s1" }, { baustelle: "Baustelle Nord", datum: "2026-12-15", von: "22:00", bis: "06:00" }] };
const TAUSCH = { id: "t1", typ: "tausch", status: "beantragt", schichtRef: { weekTag: "2026-12-14", block: 0, tag: 1, baustelle: "Baustelle Süd" } };

beforeEach(() => { KARTE.an = new Set(); zwillingMelden(null); });

describe("① AUS = hier", () => {
  it("l'aperçu et la voix ne rendent rien sans la clé", () => {
    expect(r(h(ImpaktVorschau, { geste: "freigabe", f: FREIGABE, lektionen: [] }))).toBe("");
    expect(r(h(ZwillingStimme, { stand: { view: "plan", band: { anzahl: 1, beste: null, modul: "Planung", satz: "x" } } }))).toBe("");
    expect(r(h(ImpaktVorschau, {}))).toBe("");
  });
  it("les trois formulaires gardent leur geste ; l'aperçu y est posé sous condition, rien d'autre ne change", () => {
    // AbwesenheitenView est sous la garde d'invariance de la paie : l'aperçu n'y est PAS posé
    expect(lies("src/modules/abwesenheit/components/AbwesenheitenView.jsx")).not.toMatch(/ImpaktVorschau|zwillingRegler/);
    const a = lies("src/modules/bestaetigung/components/UnbestaetigtBoard.jsx");
    expect(a).toMatch(/<\/div><ImpaktVorschau geste="bestaetigung" einsaetze=\{alleVon\(z\.name, z\.maId\)\.filter\(/);
    expect(a).toMatch(/onClick=\{\(\) => erfasse\(z\.name, "woche", "bestaetigt", null, z\.maId\)\}/);
    const t = lies("src/modules/antraege/components/SonstigeAntraegeBereich.jsx");
    expect(t).toMatch(/\{a\.typ === "tausch" && \["beantragt", "pruefung", "rueckfrage"\]\.includes\(a\.status\) && kannBearbeiten\(drole, a\.typ\) && <ImpaktVorschau geste="tausch" antrag=\{a\} \/>\}/);
    // aucune ligne ajoutée aux formulaires : les bancs qui citent une ligne par son numéro restent justes
    for (const [d, n] of [["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", a], ["src/modules/antraege/components/SonstigeAntraegeBereich.jsx", t]])
      expect(n.split("\n").filter((l) => /ImpaktVorschau/.test(l)).length, d).toBe(2);
    const p = lies("src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx");
    expect(p).toMatch(/\{n > 0 && <ImpaktVorschau geste="plan_senden" lage=\{lage\} \/>\}/);
    expect(lies("src/modules/smart/components/JosanTiroir.jsx")).toMatch(/<ZwillingStimme onGehZu=\{onGehZu\} \/>/);
    // Z1 R7 (13.12) : App.jsx porte l'aperçu sur les seules lignes de sa couche Z1R7 (docs/tagesbericht/Z1R7-APP-PATCH.md), sous zwilling:raccord_7_1213
    expect(lies("src/legacy/App.jsx").split("\n").map((z, i) => (/ImpaktVorschau|ZwillingStimme|zwillingStand/.test(z) ? i + 1 : null)).filter(Boolean)).toEqual([266, 10947, 13596]);
  });
});

describe("② les heures du plan, jamais inventées", () => {
  it("uhrzeit, von/bis (nuit comprise), stunden ; inconnu = null", () => {
    expect(schichtStunden({ uhrzeit: "07:00-15:30" })).toBe(8.5);
    expect(schichtStunden({ von: "22:00", bis: "06:00" })).toBe(8);
    expect(schichtStunden({ stunden: 6 })).toBe(6);
    expect(schichtStunden({ baustelle: "x" })).toBeNull();
    expect(schichtStunden({ uhrzeit: "früh" })).toBeNull();
    expect(stundenSumme([{ baustelle: "x" }])).toEqual({ stunden: null, bekannt: 0, gesamt: 1 });
    expect(stundenSumme(FREIGABE.schichten)).toEqual({ stunden: 16.5, bekannt: 2, gesamt: 2 });
  });
});

describe("③ la file avant / après, sans publication", () => {
  it("décider un Tausch ferme « Schichttausch wartet auf Entscheidung » chez les profils qui le portent", () => {
    F._readFromFuerBank({ "entscheidungen:tausch_offen": "an" });
    const welt = { jetzt: "2026-12-13T08:00:00.000Z", tauschOffen: [{ id: "t1", tag: "2026-12-12" }, { id: "t2", tag: "2026-12-12" }] };
    const i = tauschImpakt({ antrag: TAUSCH, welt });
    expect(i.schliesst.length).toBe(1);
    expect(i.schliesst[0].regel).toBe("tausch_offen");
    expect(i.schliesst[0].profile.length).toBeGreaterThan(0);
    for (const p of i.schliesst[0].profile) expect(PROFILE).toContain(p);
    expect(i.oeffnet).toEqual([]);
    expect(welt.tauschOffen.length).toBe(2);   // le monde réel n'est pas touché
    F._readFromFuerBank({});
  });
  it("mondes identiques ou absents : rien ne s'ouvre ni ne se ferme", () => {
    const w = { jetzt: "2026-12-13T08:00:00.000Z" };
    expect(impaktDiff({ vorher: w, nachher: w })).toEqual({ oeffnet: [], schliesst: [], rot: 0, profile: [] });
    expect(impaktDiff({ vorher: null, nachher: w }).oeffnet).toEqual([]);
  });
  it("le module ne publie rien au serveur : il n'appelle que la file sans publication", () => {
    const src = lies("src/modules/zwillingRegler/etape5/impakt.js") + lies("src/modules/zwillingRegler/etape5/ImpaktVorschau.jsx");
    expect(src).not.toMatch(/entscheidungenFuer\(/);
    expect(src).not.toMatch(/zustandBeobachten|supabase|\.rpc\(/);
  });
  it("les faits déjà ouverts sur les Schichten touchées (sid ou chantier)", () => {
    const f = [{ id: "x1", sid: "s1", text: "Einweisung fehlt", schwere: "orange" }, { id: "x2", baustelle: "Andere", text: "LN fehlt", schwere: "rot" },
      { id: "x3", baustelle: "baustelle nord", text: "Material fehlt", schwere: "rot" }];
    expect(beruehrteFaelle(f, { sids: ["s1"], baustellen: ["Baustelle Nord"] }).map((e) => e.id).sort()).toEqual(["x1", "x3"]);
    expect(beruehrteFaelle(f, {})).toEqual([]);
  });
});

describe("④ raccordement 3 — un seul classement ; les profils de l'app", () => {
  it("Freigabe : l'option qui laisse le moins d'heures sans couverture d'abord", () => {
    const i = freigabeImpakt({ f: FREIGABE });
    expect(i.optionen.map((o) => o.key)).toEqual(["abgelehnt", "freigegeben"]);
    expect(i.optionen.map((o) => o.rang)).toEqual([1, 2]);
    expect(i.optionen[1].offeneStunden).toBe(16.5);
    expect(i.stunden).toBe(16.5);
    expect(i.schichten).toBe(2);
  });
  it("inconnu passe après zéro, jamais avant ; à égalité l'ordre donné", () => {
    expect(nachWirkung([{ key: "a", offeneStunden: null }, { key: "b", offeneStunden: 4 }, { key: "c", offeneStunden: 0 }]).map((o) => o.key)).toEqual(["c", "b", "a"]);
    expect(nachWirkung([{ key: "a", offeneStunden: 0 }, { key: "b", offeneStunden: 0 }]).map((o) => o.key)).toEqual(["a", "b"]);
  });
  it("chaque destinataire est un profil de l'app (jamais une des 17 Funktionen du Tagesbericht)", () => {
    const alle = [freigabeImpakt({ f: FREIGABE }), tauschImpakt({ antrag: TAUSCH }), planSendenImpakt({ lage: { zuSenden: ["A"], einsaetze: [{ name: "A" }] } })]
      .flatMap((i) => i.optionen.flatMap((o) => o.betroffen));
    expect(alle.length).toBeGreaterThan(0);
    for (const b of alle) { expect(Object.keys(DROLE_LABEL)).toContain(b.profil); expect(b.label).toBe(DROLE_LABEL[b.profil]); }
  });
  it("Vorschuss : aucun aperçu (paie) ; demande sans Schicht : aucune Schicht comptée", () => {
    expect(tauschImpakt({ antrag: { id: "v", typ: "vorschuss", betrag: 100 } })).toBeNull();
    expect(freigabeImpakt({ f: { antragId: "a", schichten: [] } }).optionen.find((o) => o.key === "freigegeben").betroffen).toEqual([]);
  });
});

describe("⑤b Bestätigung · Rückmeldung erfassen", () => {
  it("confirmer ferme les Schichten du compte ; refuser laisse ses heures sans personne ; aucun nom ne sort", () => {
    const eins = [{ id: "e1", name: "Testperson A", von: "07:00", bis: "15:00", baustelle: "Nord" }, { id: "e2", name: "Testperson A", von: "07:00", bis: "15:00", baustelle: "Nord" }];
    const i = bestaetigungImpakt({ einsaetze: eins, welt: { jetzt: "2026-12-13T08:00:00.000Z", bestaetigungOffen: 2 } });
    expect(i.optionen.map((o) => o.key)).toEqual(["bestaetigt", "abgelehnt"]);
    expect(i.optionen[1].offeneStunden).toBe(16);
    expect(i.optionen[0].punkte.map((p) => `${p.zahl} ${p.text}`)).toEqual(["2 Schicht(en) gelten als bestätigt", "1 Punkt schließt sich"]);
    expect(JSON.stringify(i)).not.toContain("Testperson");
    expect(bestaetigungImpakt({ einsaetze: [] })).toBeNull();
  });
});

describe("⑤ Plan senden", () => {
  it("Personen, Schichten (sans Storniert), heures du plan, Bestätigungen ouvertes, Problem-Schichten en rouge", () => {
    const lage = { zuSenden: ["A", "B"], einsaetze: [{ name: "A", von: "07:00", bis: "15:00", baustelle: "Nord" }, { name: "B", von: "06:00", bis: "14:00", baustelle: "Nord" },
      { name: "B", status: "Storniert", von: "06:00", bis: "14:00" }, { name: "C", von: "06:00", bis: "14:00" }] };
    const i = planSendenImpakt({ lage, welt: { jetzt: "2026-12-13T08:00:00.000Z", bestaetigungOffen: 0, problemSchichten: [{ block: 0 }] } });
    expect(i.schichten).toBe(2);
    expect(i.stunden).toBe(16);
    const p = i.optionen[0].punkte.map((x) => `${x.zahl} ${x.text}`);
    expect(p).toContain("2 Personen erhalten ihren Plan");
    expect(p).toContain("2 Schicht(en) warten danach auf Bestätigung");
    expect(p).toContain("1 Schicht(en) auf Problem-Status gehen mit hinaus");
    expect(i.oeffnet.some((e) => e.regel === "schicht_unbestaetigt")).toBe(true);
    expect(planSendenImpakt({ lage: { zuSenden: [], einsaetze: [] } })).toBeNull();
    expect(i.rot).toBe(0);   // « nicht bestätigt » est orange : rien ne passe au rouge par l'envoi lui-même
    expect(impaktSatz(i)).toBe("2 Schichten · 16 Std. laut Plan mit Pause · 5 Profile betroffen · 1 Punkt öffnet sich");
  });
});

describe("⑥ raccordement 6 — une seule mémoire", () => {
  it("la leçon qui vaut ici entre dans l'aperçu, au plus deux, les certaines d'abord comme la Lage", () => {
    KARTE.an = new Set([MODUL_BAND_SCHALTER]);
    const lek = [{ id: "l1", stand: "treffen", baustelle: "Baustelle Nord", text: "Zufahrt nur über das Nordtor." },
      { id: "l2", stand: "unklar", baustelle: "Baustelle Nord", text: "Einweisung dauert länger." }, { id: "l3", stand: "treffen", text: "Dritte" }];
    const html = r(h(ImpaktVorschau, { geste: "freigabe", f: FREIGABE, welt: {}, profil: "einsatzleiter", lektionen: lek }));
    expect(html).toContain("Aus der Erfahrung");
    expect(html).toContain("Zufahrt nur über das Nordtor.");
    expect(html).toContain("Einweisung dauert länger.");
    expect(html).not.toContain("Dritte");
  });
});

describe("⑦ raccordement 7 — une seule voix", () => {
  it("la bande dépose son stand ; le tiroir de Josan le dit tel quel, sans recalcul", () => {
    KARTE.an = new Set([MODUL_BAND_SCHALTER]);
    const band = { anzahl: 2, stunden: null, ungemessen: 0, modul: "Wochenplan", satz: "Schichten der Woche", schutz: null,
      beste: { id: "e1", text: "Einweisung fehlt", ursache: "Für die Schicht ist keine Einweisung eingetragen.", anker: "plan.x", beleg: {} } };
    zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: {}, band });
    expect(zwillingStandJetzt().band).toBe(band);
    const html = r(h(ZwillingStimme, { onGehZu: () => {} }));
    expect(html).toContain("Zwilling auf diesem Schirm");
    expect(html).toContain("2 Punkte warten hier");
    expect(html).toContain("Zuerst: Einweisung fehlt");
    expect(html).toContain("keine Einweisung eingetragen");
    const quelle = lies("src/modules/zwillingRegler/etape5/ZwillingStimme.jsx");
    expect(quelle).not.toMatch(/bandStand|entscheidungenFuer/);
    expect(lies("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx")).toMatch(/zwillingMelden\(\{ profil: drole, view, welt, ansichten, band: s \}\)/);
  });
  it("écran sans bande (vue du Zwilling) : la voix se tait", () => {
    KARTE.an = new Set([MODUL_BAND_SCHALTER]);
    zwillingMelden({ profil: "chefin", view: "lage", welt: {}, band: null });
    expect(r(h(ZwillingStimme, {}))).toBe("");
  });
});

describe("⑧ le rendu", () => {
  it("ligne repliée et volet : allemand, aucun <select>, aucun champ date, aucun code technique", () => {
    KARTE.an = new Set([MODUL_BAND_SCHALTER]);
    const html = r(h(ImpaktVorschau, { geste: "freigabe", f: FREIGABE, welt: {}, profil: "einsatzleiter", lektionen: [] }));
    expect(html).toContain('data-anker="zwilling.impakt"');
    expect(html).toContain("2 Schichten · 16,5 Std. laut Plan mit Pause · 4 Profile betroffen");
    expect(html).toContain("nach Wirkung geordnet");
    expect(html).toContain("16,5 Std. ohne Besetzung");
    expect(html).not.toMatch(/<select|type="date"|undefined|null|NaN|_[a-z]+_/);
    const tausch = r(h(ImpaktVorschau, { geste: "tausch", antrag: TAUSCH, welt: {}, profil: "einsatzleiter", lektionen: [] }));
    expect(tausch).not.toContain("nach Wirkung geordnet");   // deux options d'effet égal ne se classent pas
    expect(tausch).not.toContain(`class="ziv-rang"`);
    expect(impaktSatz(freigabeImpakt({ f: { antragId: "x", schichten: [{ baustelle: "b" }] } }))).toBe("1 Schicht · Stunden nicht im Plan · 4 Profile betroffen");
  });
  it("la liste des formulaires : trois raccordés, les autres nommés", () => {
    expect(IMPAKT_FORMULARE.filter((x) => x.stand === "angebunden" && !x.schalter).length).toBe(3);   // + deux sous zwilling:raccord_7_1213 (Z1 R7)
    // J2 13.12 (tableau C l. 201) : trois formulaires de plus sous zwilling:impakt_mehr_1213 ; restent ouverts, nommés, les deux
    // qui touchent la paie (AbwesenheitenView, sous la garde d'invariance ; la Präsenz, qui mène au Lohn).
    expect(IMPAKT_FORMULARE.filter((x) => x.schalter === "zwilling:impakt_mehr_1213").map((x) => x.datei).sort()).toEqual([
      "src/modules/einsatzsteuerung/components/SchichtDetail.jsx", "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx",
      "src/modules/unterkunft/components/UnterkunftBedarf.jsx"]);
    expect(IMPAKT_FORMULARE.filter((x) => x.stand === "offen").map((x) => x.modul).sort()).toEqual(["abwesenheiten", "durchfuehrung"]);
    for (const x of IMPAKT_FORMULARE) expect(fs.existsSync(path.join(WURZEL, x.datei))).toBe(true);
  });
});
