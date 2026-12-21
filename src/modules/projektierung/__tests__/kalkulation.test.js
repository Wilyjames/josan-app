// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA KALKULATION
//
//  ① sans taux : des quantités, pas un euro ;
//  ② les quantités viennent du plan, une saisie passe devant, ce qui manque
//     ressort en alerte (jamais un nombre supposé) ;
//  ③ Schichten réelles devant le nombre saisi ; jours de pose ;
//  ④ avec des taux INVENTÉS : lignes, sous-totaux, majorations, total, arrondis ;
//  ⑤ sensibilité : la vitesse change, le plan est refait ;
//  ⑥ l'export et l'écran ; ⑦ aucun taux dans les sources.
//  Tous les taux de ce banc sont inventés (nombres ronds ou absurdes).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { KALK_POSTEN, kalkulation, kalkulationTabelle, kalkulationVergleich, mengenAusPlan, schichtBasis, schichtenMitStunden, sensitivitaet, stundenAusUhrzeit, variantePlanen } from "../kalkulation.js";
import { KALKULATION_TEXT, KALK_WORT, kalkWort, kalkulationHinweisText } from "../hinweisTextKalkulation.js";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, modellMitKorrekturen, planVon } from "../dossier.js";
import { schulfall } from "./siplaFixture.js";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;

const { KalkulationAbschnitt } = await import("../components/KalkulationAbschnitt.jsx");

// Un plan inventé, réduit à ce que la Kalkulation lit.
const PLAN = {
  blaetter: [
    { blattArt: "warnsystem", einschaltArt: "handschalter", schutzgleise: ["Gleis A"],
      stueckliste: { zentralen: 1, warngeber: { gesamt: 4 }, einschaltstellen: [{ seite: "links" }, { seite: "rechts" }], handschalter: 2, detektoren: 0, sender: 0, ausschaltstellen: { anzahl: 0 }, repeater: null, kabel: { gesamtM: 300 } } },
    { blattArt: "postenplan", schutzgleise: ["Gleis B"] },
  ],
  festeAbsperrungen: [{ gleis: "ngl1", elemente: 40, pfosten: 41 }],
  weitere: {
    postenplaene: [{ anzahl: { aussenposten: 2, zwischenposten: 1, innenposten: 1, ueberwachungsposten: 0, gesamt: 4 } }],
    ueberwachung: [], absperrposten: [{ gleis: "ngl2", anzahl: 3 }],
  },
};
const zeile = (e, id) => e.zeilen.find((z) => z.id === id);
const codes = (e) => e.hinweise.map((h) => h.code);
const BASIS = { schichtenAnzahl: 5, stundenJeSchicht: 8, tageAnzahl: 12, anzahl: { sicherungsaufsicht: 1, bediener: 1 }, montageStunden: 6, demontageStunden: 4, fahrtenAnzahl: 10, kmJeFahrt: 35.5 };

describe("① sans taux : des quantités, pas un euro", () => {
  const e = kalkulation({}, PLAN, BASIS, {});
  it("aucun montant, aucune alerte de taux", () => {
    expect(e.betrag).toBeNull();
    expect(e.zuschlaege).toEqual([]);
    for (const z of e.zeilen) { expect(z.satz, z.id).toBeNull(); expect(z.betrag, z.id).toBeNull(); }
    expect(codes(e)).toEqual([]);
  });
  it("personnes × Schichten × heures, matériel × jours, déplacements", () => {
    expect(e.basis).toEqual({ quelle: "eingabe", schichten: 5, stunden: 40, tage: 12, tageHerkunft: "eingabe" });
    expect(zeile(e, "aussenposten")).toMatchObject({ anzahl: 2, herkunft: "plan", faktor: 40, menge: 80, einheit: "h" });
    expect(zeile(e, "handschalterposten").menge).toBe(80);
    expect(zeile(e, "absperrposten").menge).toBe(120);
    expect(zeile(e, "sicherungsaufsicht")).toMatchObject({ anzahl: 1, herkunft: "eingabe", menge: 40 });
    expect(zeile(e, "warngeber")).toMatchObject({ anzahl: 4, faktor: 12, menge: 48, einheit: "Tag" });
    expect(zeile(e, "kabel")).toMatchObject({ anzahl: 300, menge: 3600, einheit: "m·Tag" });
    expect(zeile(e, "fa_element").menge).toBe(480);
    expect(zeile(e, "montage")).toMatchObject({ menge: 6, herkunft: "eingabe" });
    expect(zeile(e, "fahrtkm")).toMatchObject({ anzahl: 10, faktor: 35.5, menge: 355 });
    // 1 SiAu + 2 + 1 + 1 + 0 Üb + 2 HFE + 3 Asp + 1 Bediener = 11 personnes × 40 h
    expect(e.mengen).toEqual({ personenStunden: 440, montageStunden: 10, geraeteTage: (1 + 4 + 2 + 2 + 40 + 41) * 12, fahrten: 10, km: 355 });
  });
});

describe("② d'où viennent les quantités", () => {
  it("un plan vide ne suppose rien : tout est à saisir, et l'écran le dit", () => {
    const e = kalkulation({}, {}, undefined, {});
    expect(codes(e)).toEqual(["kalk_schichten_fehlen", "kalk_anzahl_fehlt"]);
    expect(e.hinweise[1].posten).toBe("sicherungsaufsicht");
    expect(e.mengen).toEqual({ personenStunden: 0, montageStunden: 0, geraeteTage: 0, fahrten: 0, km: 0 });
    expect(zeile(e, "sicherungsaufsicht").anzahl).toBeNull();
  });
  it("un nombre encore ouvert dans la Projektierung reste ouvert ici", () => {
    const plan = { ...PLAN, weitere: { ...PLAN.weitere, postenplaene: [{ anzahl: { aussenposten: 1, zwischenposten: null, innenposten: 1, ueberwachungsposten: 0 } }], ueberwachung: [{ gleis: "agl1", anzahl: null }] } };
    const e = kalkulation({}, plan, BASIS, {});
    expect(mengenAusPlan(plan)).toMatchObject({ zwischenposten: null, ueberwachungsposten: null, aussenposten: 1 });
    expect(e.hinweise.filter((h) => h.code === "kalk_anzahl_offen").map((h) => h.posten)).toEqual(["zwischenposten", "ueberwachungsposten"]);
    expect(zeile(e, "zwischenposten").menge).toBeNull();
    // la saisie passe devant le plan, et l'alerte tombe
    const mit = kalkulation({}, plan, { ...BASIS, anzahl: { ...BASIS.anzahl, zwischenposten: 2, ueberwachungsposten: 1 } }, {});
    expect(zeile(mit, "zwischenposten")).toMatchObject({ anzahl: 2, herkunft: "eingabe", menge: 80 });
    expect(codes(mit)).not.toContain("kalk_anzahl_offen");
  });
  it("Bediener ATWS : demandé seulement avec une feuille d'avertissement ; montage : paramètre de la maison", () => {
    const ohne = { ...BASIS, anzahl: { sicherungsaufsicht: 1 }, montageStunden: undefined, demontageStunden: undefined };
    const e = kalkulation({}, PLAN, ohne, {});
    expect(e.hinweise).toContainEqual({ code: "kalk_anzahl_fehlt", posten: "bediener" });
    expect(codes(e)).toContain("kalk_montage_fehlt");
    expect(codes(kalkulation({}, { ...PLAN, blaetter: [] }, ohne, {}))).not.toContain("kalk_anzahl_fehlt");
    const haus = kalkulation({}, PLAN, ohne, { haus: { kalkulation: { montageStunden: 5, demontageStunden: 3 } } });
    expect(zeile(haus, "montage")).toMatchObject({ menge: 5, herkunft: "haus" });
    expect(codes(haus)).not.toContain("kalk_montage_fehlt");
  });
});

describe("③ Schichten réelles, jours de pose", () => {
  const echte = { schichten: [{ datum: "2026-03-07", stunden: 8 }, { datum: "2026-03-08", stunden: 10 }, { datum: "2026-03-08", stunden: 6 }] };   // le 08.03.2026 est un dimanche
  it("les Schichten réelles passent devant le nombre saisi, et l'écart se dit", () => {
    const b = schichtBasis({ schichtenAnzahl: 5, stundenJeSchicht: 8 }, echte);
    expect(b).toMatchObject({ quelle: "wochenplan", anzahl: 3, stunden: 24, kalendertage: 2, sonntagStunden: 16, nachtStunden: null });
    expect(b.hinweise).toEqual([{ code: "kalk_schichten_aus_wochenplan", wochenplan: 3, eingabe: 5 }]);
    expect(schichtBasis({ schichtenQuelle: "eingabe", schichtenAnzahl: 5, stundenJeSchicht: 8 }, echte)).toMatchObject({ quelle: "eingabe", anzahl: 5, stunden: 40 });
  });
  it("schichtenZumPlan() ne rend pas d'heures : sans « Stunden je Schicht », les heures restent inconnues", () => {
    const nackt = { schichten: [{ datum: "2026-03-09" }, { datum: "2026-03-10" }] };
    expect(schichtBasis({}, nackt)).toMatchObject({ anzahl: 2, stunden: null, hinweise: [{ code: "kalk_schichtstunden_fehlen" }] });
    expect(schichtBasis({ stundenJeSchicht: 9 }, nackt)).toMatchObject({ anzahl: 2, stunden: 18, hinweise: [] });
    expect(schichtBasis({ stundenJeSchicht: 9 }, nackt.schichten).stunden).toBe(18);
  });
  it("les heures d'une Schicht se lisent dans la cellule du Wochenplan, sans pause retirée", () => {
    expect([stundenAusUhrzeit("08:00-16:00"), stundenAusUhrzeit("22:00 - 06:00"), stundenAusUhrzeit("7.30–16.00"), stundenAusUhrzeit("früh"), stundenAusUhrzeit("25:00-26:00")]).toEqual([8, 8, 8.5, null, null]);
    const weeks = [{ blocks: [{ days: [{ uhrzeit: "08:00-16:00" }, { uhrzeit: "" }] }] }];
    const mit = schichtenMitStunden(weeks, { schichten: [{ wi: 0, bi: 0, tag: 0, datum: "2026-03-09" }, { wi: 0, bi: 0, tag: 1, datum: "2026-03-10" }, { wi: 4, bi: 0, tag: 0 }] });
    expect(mit.map((s) => s.stunden)).toEqual([8, undefined, undefined]);
    expect(schichtBasis({}, mit.slice(0, 1))).toMatchObject({ anzahl: 1, stunden: 8, hinweise: [] });
  });
  it("jours de pose : saisis, sinon les jours calendaires des Schichten avec une alerte, sinon rien", () => {
    const e = kalkulation({}, PLAN, { anzahl: { sicherungsaufsicht: 1, bediener: 1 }, montageStunden: 1, demontageStunden: 1 }, { schichten: echte });
    expect(e.basis).toMatchObject({ tage: 2, tageHerkunft: "wochenplan", stunden: 24 });
    expect(e.hinweise).toContainEqual({ code: "kalk_tage_aus_schichten", tage: 2 });
    expect(zeile(e, "warngeber").menge).toBe(8);
    const ohne = kalkulation({}, PLAN, { schichtenAnzahl: 2, stundenJeSchicht: 8 }, {});
    expect(codes(ohne)).toContain("kalk_tage_fehlen");
    expect(zeile(ohne, "warngeber")).toMatchObject({ anzahl: 4, menge: null });
    expect(ohne.mengen.geraeteTage).toBe(0);
  });
});

describe("④ avec des taux inventés", () => {
  const saetze = { sicherungsaufsicht: 100, aussenposten: 10, zwischenposten: 10, innenposten: 10, handschalterposten: 20, absperrposten: 10, bediener: 50, montage: 30, demontage: 30,
    zentrale: 7, warngeber: 1.5, einschaltstelle: 2, handschalter: 1, kabel: 0.01, fa_element: 0.25, fa_pfosten: 0.1, anfahrt: 15, fahrtkm: 0.333 };
  const k = { ...BASIS, saetze, nachtSchichten: 2, nachtProzent: 25, sonntagSchichten: 1, sonntagProzent: 50 };
  const e = kalkulation({}, PLAN, k, {});
  it("lignes, sous-totaux, total", () => {
    expect(zeile(e, "sicherungsaufsicht").betrag).toBe(4000);
    expect(zeile(e, "warngeber").betrag).toBe(72);
    expect(zeile(e, "kabel").betrag).toBe(36);
    expect(zeile(e, "fahrtkm").betrag).toBe(118.22);   // 355 × 0,333 = 118,215 → 118,22 (le demi vers le haut)
    expect(e.betrag.personal).toBe(4000 + 800 + 400 + 400 + 1600 + 1200 + 2000);
    expect(e.betrag.montage).toBe(300);
    expect(e.betrag.material).toBe(84 + 72 + 48 + 24 + 36 + 120 + 49.2);
    expect(e.betrag.fahrten).toBe(268.22);
    expect(e.betrag.zwischensumme).toBe(10400 + 300 + 433.2 + 268.22);
    expect(e.betrag.vollstaendig).toBe(true);
    expect(codes(e)).toEqual([]);
  });
  it("majorations : part des Schichten touchées × pour-cent, sur le personnel seul", () => {
    expect(e.zuschlaege).toEqual([
      { art: "nacht", prozent: 25, stunden: 16, anteil: 0.4, herkunft: "eingabe", betrag: 1040 },
      { art: "sonntag", prozent: 50, stunden: 8, anteil: 0.2, herkunft: "eingabe", betrag: 1040 },
    ]);
    expect(e.betrag.gesamt).toBe(11401.42 + 2080);
  });
  it("le dimanche se lit dans la date d'une Schicht réelle ; trop de Schichten saisies : borné et dit", () => {
    const echte = [{ datum: "2026-03-07", stunden: 8 }, { datum: "2026-03-08", stunden: 8 }];
    const r = kalkulation({}, { weitere: {} }, { anzahl: { sicherungsaufsicht: 1 }, saetze: { sicherungsaufsicht: 100 }, sonntagProzent: 50, nachtSchichten: 5, nachtProzent: 10 }, { schichten: echte });
    expect(r.betrag.personal).toBe(1600);
    expect(r.zuschlaege.find((z) => z.art === "sonntag")).toMatchObject({ stunden: 8, anteil: 0.5, herkunft: "wochenplan", betrag: 400 });
    expect(r.hinweise).toContainEqual({ code: "kalk_zuschlag_schichten_zu_viele", art: "nacht", schichten: 5, von: 2 });
    expect(r.zuschlaege.find((z) => z.art === "nacht").betrag).toBe(160);
    expect(r.betrag.gesamt).toBe(2160);
  });
  it("un taux manquant : somme partielle, dite ; un taux absurde : écarté, dit ; pour-cent manquant : dit", () => {
    const r = kalkulation({}, PLAN, { ...BASIS, saetze: { aussenposten: 10, innenposten: -3 }, nachtSchichten: 1 }, {});
    expect(r.betrag.gesamt).toBe(800);
    expect(r.betrag.vollstaendig).toBe(false);
    expect(r.hinweise).toContainEqual({ code: "kalk_satz_ungueltig", posten: "innenposten" });
    expect(r.hinweise.find((h) => h.code === "kalk_satz_fehlt").posten).toContain("sicherungsaufsicht");
    expect(r.hinweise).toContainEqual({ code: "kalk_zuschlag_prozent_fehlt", art: "nacht" });
  });
  it("arrondi au centime par ligne, somme des lignes arrondies", () => {
    const r = kalkulation({}, { weitere: {} }, { schichtenAnzahl: 1, stundenJeSchicht: 1.005, anzahl: { sicherungsaufsicht: 1, absperrposten: 1 }, saetze: { sicherungsaufsicht: 0.5, absperrposten: 0.5 } }, {});
    expect(zeile(r, "sicherungsaufsicht")).toMatchObject({ menge: 1.01, betrag: 0.51 });
    expect(r.betrag.personal).toBe(1.02);
  });
});

describe("⑤ sensibilité sur un plan lu (fixture inventé)", () => {
  const dossier = dossierAnlegen({ id: "d-k", modell: siplaModell(schulfall({ tabellen: { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } } })), datei: { name: "plan.pdf" }, akteur: { id: "u-1", name: "Planer" }, zeit: "2026-03-01T10:00:00.000Z" }).dossier;
  const modell = modellMitKorrekturen(dossier.modell, dossier.korrekturen);
  const plan = planVon(dossier, { haus: {} });
  const k = { schichtenAnzahl: 2, stundenJeSchicht: 8, tageAnzahl: 3, saetze: { warngeber: 2 } };
  it("le plan réel donne des quantités sans chute", () => {
    const e = kalkulation(modell, plan, k, { haus: {} });
    expect(e.zeilen).toHaveLength(KALK_POSTEN.length);
    expect(e.basis.stunden).toBe(16);
    for (const h of e.hinweise) expect(KALKULATION_TEXT[h.code], h.code).toBeDefined();
  });
  it("la vitesse change : le modèle d'origine est intact, le plan est refait, l'écart sort", () => {
    const vorher = JSON.stringify(modell);
    const v = variantePlanen(modell, dossier.optionen, { vDeltaKmh: 40, gleise: { ngl2: { raeumzeitS: 99 } } }, { haus: {} });
    expect(JSON.stringify(modell)).toBe(vorher);
    expect(v.modell.gleise.find((g) => g.art === "ngl" && g.nr === 1).vArbeitKmh).toBe(150);
    expect(v.modell.gleise.find((g) => g.art === "agl").vArbeitKmh).toBe(modell.gleise.find((g) => g.art === "agl").vArbeitKmh);   // 0 reste 0 : pas de circulation
    expect(v.modell.gleise.find((g) => g.art === "ngl" && g.nr === 2).raeumzeitS).toBe(99);
    const s = sensitivitaet(modell, plan, { ...dossier.optionen, kalkulation: k }, { vDeltaKmh: 0 }, { haus: {} });
    expect(s.vergleich).toEqual({ zeilen: [], deltaPersonenStunden: 0, deltaGeraeteTage: 0, deltaGesamt: s.basis.betrag ? 0 : null });
  });
  it("l'écart entre deux Kalkulationen, poste par poste", () => {
    const a = kalkulation({}, PLAN, { ...BASIS, saetze: { warngeber: 2 } }, {});
    const mehr = { ...PLAN, blaetter: [{ ...PLAN.blaetter[0], stueckliste: { ...PLAN.blaetter[0].stueckliste, warngeber: { gesamt: 6 } } }] };
    const d = kalkulationVergleich(a, kalkulation({}, mehr, { ...BASIS, saetze: { warngeber: 2 } }, {}));
    expect(d.zeilen).toEqual([{ id: "warngeber", gruppe: "material", einheit: "Tag", anzahl: [4, 6], menge: [48, 72], deltaAnzahl: 2, deltaMenge: 24, deltaBetrag: 48 }]);
    expect(d).toMatchObject({ deltaPersonenStunden: 0, deltaGeraeteTage: 24, deltaGesamt: 48 });
  });
});

describe("⑥ l'export et l'écran", () => {
  it("sans taux : pas de colonne Satz ni Betrag ; avec : sommes au pied, décimale virgule", () => {
    const ohne = kalkulationTabelle(kalkulation({}, PLAN, BASIS, {}), kalkWort);
    expect(ohne[0]).toEqual(["Gruppe", "Posten", "Anzahl", "Faktor", "Menge", "Einheit"]);
    expect(ohne).toContainEqual(["Personal", "Sicherungsposten (Außenposten)", "2", "40", "80,00", "h"]);
    expect(ohne).toContainEqual(["Auf- und Abbau", "Aufbau (Monteur ATWS)", "", "", "6,00", "h"]);
    const mit = kalkulationTabelle(kalkulation({}, PLAN, { ...BASIS, saetze: { fahrtkm: 0.333 } }, {}), kalkWort);
    expect(mit).toContainEqual(["Fahrten", "Fahrtkilometer", "10", "35,5", "355,00", "km", "0,33", "118,22"]);
    expect(mit[mit.length - 1]).toEqual(["", "Teilsumme (Sätze fehlen)", "", "", "", "", "", "118,22"]);
  });
  it("chaque poste et chaque code a sa phrase allemande", () => {
    for (const p of KALK_POSTEN) expect(kalkWort(p.id, true), p.id).not.toBe(p.id);
    for (const s of ["summe_personal", "summe_montage", "summe_material", "summe_fahrten", "zwischensumme", "zuschlag_nacht", "zuschlag_sonntag", "gesamt", "teilsumme"]) expect(KALK_WORT[s], s).toBeTruthy();
    expect(kalkulationHinweisText({ code: "kalk_satz_fehlt", posten: ["montage", "kabel"] })).toBe("Ohne Satz, im Betrag nicht enthalten: Aufbau (Monteur ATWS), Kabel.");
    expect(kalkulationHinweisText({ code: "kalk_tage_fehlen" })).toContain("Vorhaltetage");
    expect(kalkulationHinweisText({ code: "inconnu" })).toBe("inconnu");
  });
  it("l'écran : la mention des taux, des quantités sans euro ; avec taux, le total ; verrouillé, tout est grisé", () => {
    const html = (props) => renderToStaticMarkup(createElement(KalkulationAbschnitt, props));
    expect(html({})).toBe("");
    const ohne = html({ plan: PLAN, optionen: { kalkulation: BASIS }, setzen: () => true });
    expect(ohne).toContain("Sätze werden nur in diesem Dossier gespeichert.");
    expect(ohne).toContain('data-anker="projektierung-kalkulation-tabelle"');
    expect(ohne).not.toContain("€</");
    expect(ohne).not.toContain('data-anker="projektierung-kalkulation-gesamt"');
    const mit = html({ plan: PLAN, optionen: { kalkulation: { ...BASIS, saetze: { aussenposten: 10 } } }, setzen: () => true, schichten: { schichten: [{ datum: "2026-03-09" }] } });
    expect(mit).toContain('data-anker="projektierung-kalkulation-gesamt"');
    expect(mit).toContain('data-anker="projektierung-kalkulation-quelle"');
    expect(mit).toContain("Teilsumme (Sätze fehlen)");
    const zu = html({ plan: PLAN, optionen: { kalkulation: BASIS }, setzen: () => true, nurLesen: true });
    expect(zu.match(/<input /g).length).toBe(zu.match(/<input [^>]*disabled=""/g).length);
  });
});

describe("⑦ règle du propriétaire : aucun taux, aucune paie dans les sources", () => {
  const lire = (nom) => readFileSync(new URL(nom, import.meta.url), "utf8");
  it("ni import de lohn, ni clé de stockage, ni taux par défaut", () => {
    for (const nom of ["../kalkulation.js", "../hinweisTextKalkulation.js", "../components/KalkulationAbschnitt.jsx"]) {
      const quelle = lire(nom);
      expect(/from\s+"[^"]*lohn[^"]*"/i.test(quelle), nom).toBe(false);
      expect(/["'`]state:/.test(quelle), nom).toBe(false);
      expect(/sGet|sSet|localStorage/.test(quelle), nom).toBe(false);
    }
    // Aucun poste ne porte de taux : sans saisie, le taux de chaque ligne est null.
    for (const p of KALK_POSTEN) expect(Object.keys(p).sort(), p.id).toEqual(["einheit", "gruppe", "id"]);
  });
});
