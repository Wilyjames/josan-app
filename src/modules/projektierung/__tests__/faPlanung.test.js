// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA FESTE ABSPERRUNG (système et matériel)
//
//  Données inventées. Chaque attendu est calculé à la main dans le
//  commentaire qui le précède.
// ============================================================
import { describe, it, expect } from "vitest";
import { festeAbsperrung, faAbschnitte, faMengen } from "../festeAbsperrung.js";
import { FA_FELDER, FA_PROFILE, FA_QUELLEN, FA_REGELN, FA_STANDARD_PROFIL, faProfilVon, faWerte } from "../faSysteme.js";
import { faAbstandSoll, faMaterial, faMaterialSumme, faPlanung } from "../faPlanung.js";
import { FA_TEXT } from "../hinweisTextFa.js";
import { regelwerk } from "../regelwerk.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FaAbschnitt } from "../components/FaAbschnitt.jsx";

const codes = (r, gleis) => r.hinweise.filter((h) => gleis === undefined || h.gleis === gleis).map((h) => h.code);

/** Un plan inventé : une voie voisine ngl1 de km 12,400 à 13,000, FA de 600 m. */
function fall({ v = 110, verfahren = "feste_absperrung", ueberstandM = 0, km = [12.4, 13] } = {}) {
  const gleis = { art: "ngl", nr: 1, name: "9999-2, von Beispielheim nach Musterstadt", kmVon: km[0], kmBis: km[1], vArbeitKmh: v };
  const werte = { ...regelwerk().werte, faUeberstandM: ueberstandM };
  const modell = { gleise: [gleis] };
  const plan = {
    festeAbsperrungen: [{ gleis: "ngl1", name: gleis.name, ...festeAbsperrung(gleis, { werte }) }],
    rechnungen: [{ gleis: "ngl1", verfahren }],
    regelwerk: { werte },
  };
  return { modell, plan };
}
const VOLL = { elementLaengeM: 3, pfostenAbstandM: 3, holmeJeFeld: 2, endstueckeJeEnde: 1, erdungAbstandM: 100 };

describe("① festeAbsperrung.js : l'existant ne bouge pas, les tronçons s'ajoutent", () => {
  it("la forme de `festeAbsperrung` est celle d'avant", () => {
    const r = festeAbsperrung({ kmVon: 12.4, kmBis: 13 }, { werte: { faUeberstandM: 10, faElementLaengeM: 2, faHoeheMinM: 0.75 } });
    expect(r).toEqual({ kmVon: 12.39, kmBis: 13.01, laengeM: 600, ueberstandM: 10, gesamtM: 620, elemente: 310, pfosten: 311, hoeheMinM: 0.75, hinweise: [] });
  });

  it("sans passage : un seul tronçon, les mêmes nombres que `festeAbsperrung`", () => {
    const fa = festeAbsperrung({ kmVon: 12.4, kmBis: 13 }, { werte: { faUeberstandM: 10, faElementLaengeM: 2 } });
    const s = faAbschnitte(fa);
    expect(s).toEqual({ abschnitte: [{ vonM: 0, bisM: 620, laengeM: 620 }], durchgaenge: [], abgesperrtM: 620, hinweise: [] });
    // 620 / 2 = 310 champs ; 310 + 1 = 311 montants ; 2 extrémités
    expect(faMengen(s.abschnitte, { elementLaengeM: 2 })).toEqual({ felder: fa.elemente, pfosten: fa.pfosten, enden: 2 });
  });

  it("un passage de 2 m au km 12,700 coupe 600 m en deux tronçons de 299 m", () => {
    const fa = festeAbsperrung({ kmVon: 12.4, kmBis: 13 }, { werte: { faUeberstandM: 0 } });
    const s = faAbschnitte(fa, [{ km: "12,700", breiteM: 2 }]);
    // passage de 299 à 301 m ; tronçons 0–299 et 301–600 ; 600 − 2 = 598 m posés
    expect(s.abschnitte).toEqual([{ vonM: 0, bisM: 299, laengeM: 299 }, { vonM: 301, bisM: 600, laengeM: 299 }]);
    expect(s.abgesperrtM).toBe(598);
    expect(s.durchgaenge).toEqual([{ km: 12.7, breiteM: 2, innerhalb: true }]);
    // 299 / 3 = 99,67 → 100 champs par tronçon = 200 ; (100 + 1) × 2 = 202 montants ; 4 extrémités
    expect(faMengen(s.abschnitte, { elementLaengeM: 3 })).toEqual({ felder: 200, pfosten: 202, enden: 4 });
    // entraxe de 1,5 m : 299 / 1,5 = 199,33 → 200 + 1 = 201 par tronçon = 402
    expect(faMengen(s.abschnitte, { elementLaengeM: 3, pfostenAbstandM: 1.5 }).pfosten).toBe(402);
  });

  it("largeur manquante, passage dehors, km illisible : trois alertes, aucune supposition", () => {
    const fa = festeAbsperrung({ kmVon: 12.4, kmBis: 13 }, { werte: { faUeberstandM: 0 } });
    const s = faAbschnitte(fa, [{ km: 12.7 }, { km: 14, breiteM: 2 }, { km: "?" }]);
    // la coupe sans largeur vaut 0 m : deux tronçons de 300 m, 600 m posés
    expect(s.abschnitte.map((x) => x.laengeM)).toEqual([300, 300]);
    expect(s.abgesperrtM).toBe(600);
    expect(s.hinweise.sort()).toEqual(["fa_durchgang_ausserhalb", "fa_durchgang_breite_fehlt", "fa_durchgang_km_fehlt"]);
  });

  it("sans longueur d'élément : pas de quantité", () => {
    expect(faMengen([{ laengeM: 600 }], {})).toEqual({ felder: null, pfosten: null, enden: 2 });
  });
});

describe("② faSysteme.js : chaque nombre a sa source, l'inconnu reste vide", () => {
  it("toute valeur chiffrée des règles et des profils cite un document de FA_QUELLEN", () => {
    const alle = [...Object.values(FA_REGELN), ...Object.values(FA_PROFILE).flatMap((p) => Object.values(p.grenzen))];
    for (const x of alle) {
      if (x.wert == null) { expect(x.quelle).toBeNull(); continue; }
      expect(FA_QUELLEN[x.quelle]).toBeTruthy();
      expect(x.stelle).toBeTruthy();
      for (const a of x.auch || []) expect(FA_QUELLEN[a.quelle]).toBeTruthy();
    }
  });

  it("les valeurs lues au Lastenheft FA 1.1", () => {
    expect(FA_REGELN.holmLaengeMaxM.wert).toBe(3.2);
    expect([FA_REGELN.abstandGleisachseMinM.wert, FA_REGELN.abstandGleisachseMaxM.wert, FA_REGELN.abstandGleisachseMaxM.auch[0].wert]).toEqual([1.95, 2.35, 2.55]);
    expect([FA_REGELN.vVorbeifahrtKmh.wert, FA_REGELN.hoechsterPunktUeberSoM.wert, FA_REGELN.hoeheMinM.wert]).toEqual([160, 0.76, 0.75]);
  });

  it("aucun profil ne porte une valeur de fabricant non lue ; la Freigabe n'est pas affirmée", () => {
    for (const p of Object.values(FA_PROFILE)) {
      expect(Object.keys(p.grenzen).sort()).toEqual(Object.keys(FA_FELDER).sort());
      for (const feld of ["elementLaengeM", "pfostenAbstandM", "holmeJeFeld", "endstueckeJeEnde", "hoeheUeberSoM", "erdungAbstandM"]) expect(p.grenzen[feld].wert).toBeNull();
      expect(p.dbFreigabe).toBeNull();
    }
    expect(FA_PROFILE.goldschmidt_magnet).toMatchObject({ befestigung: "magnet", befestigungQuelle: "goldschmidt_gleissicherung" });
  });

  it("faProfilVon et l'ordre des valeurs : notice, puis profil, puis regelwerk", () => {
    expect(faProfilVon(undefined).id).toBe(FA_STANDARD_PROFIL);
    expect(faProfilVon("gibt_es_nicht")).toBeNull();
    const w = faWerte(faProfilVon("generisch"), { abstandMaxM: 2.55, elementLaengeM: -1 }, { elementLaengeM: 2.5 });
    expect(w.abstandMaxM).toMatchObject({ wert: 2.55, herkunft: "betriebsanleitung" });
    expect(w.abstandMinM).toMatchObject({ wert: 1.95, herkunft: "profil", quelle: "db_lastenheft_fa", stelle: "2.2.1.1" });
    expect(w.elementLaengeM).toMatchObject({ wert: 2.5, herkunft: "regelwerk" });
    expect(w.holmeJeFeld).toMatchObject({ wert: null, herkunft: null });
  });
});

describe("③ faPlanung : par FA, quantités, limites, matériel, alertes", () => {
  it("un plan sans Feste Absperrung : rien à faire, aucune alerte", () => {
    const modell = siplaModell(schulfall());
    const r = faPlanung(modell, planen(modell), undefined, {});
    expect(r).toMatchObject({ noetig: false, zeilen: [], material: [], hinweise: [] });
    expect(faPlanung(null, null, null).noetig).toBe(false);
  });

  it("rien de saisi : la longueur sort, les quantités restent ouvertes et le disent", () => {
    const { modell, plan } = fall();
    const r = faPlanung(modell, plan, {}, {});
    // 110 km/h → Gefahrenbereich 2,30 m, sans réduction ; plage du Lastenheft 1,95–2,35 m : réglable
    expect(r.zeilen[0]).toMatchObject({ gleis: "ngl1", gesamtM: 600, abgesperrtM: 600, felder: null, pfosten: null, enden: 2, erdungen: null,
      vKmh: 110, vImSystem: true, gefahrenbereichM: 2.3, reduzierungM: 0, abstandSollM: 2.3, abstandEinstellbar: true, abstandIstM: null, material: [] });
    expect(codes(r).sort()).toEqual(["faplan_abstand_fehlt", "faplan_element_fehlt", "faplan_erdung_klaeren", "faplan_freigabe_pruefen", "faplan_gleisabstand_fehlt"]);
    expect(r.material).toEqual([]);
  });

  it("tout saisi : 600 m, champs de 3 m, mise à la terre tous les 100 m", () => {
    const { modell, plan } = fall();
    const r = faPlanung(modell, plan, { werte: VOLL, erdung: true, betriebsanleitung: "Betriebsanleitung Muster, Stand 01/2026",
      jeGleis: { ngl1: { abstandM: 2.1, gleisabstandM: 4.5, mitReduzierung: true, gbm: true } } }, {});
    // 600 / 3 = 200 champs ; 200 + 1 = 201 montants ; 600 / 100 = 6 Bahnerdungen ; 2,30 − 0,20 = 2,10 m ; 4,50 − 2,10 = 2,40 m
    expect(r.zeilen[0]).toMatchObject({ felder: 200, pfosten: 201, enden: 2, erdungen: 6, reduzierungM: 0.2, abstandSollM: 2.1, abstandIstM: 2.1, abstandBisArbeitsgleisM: 2.4 });
    // 200 × 2 Holme = 400 ; 2 extrémités × 1
    expect(r.material).toEqual([
      { code: "holm", artikel: "Holm", menge: 400, einheit: "Stück" },
      { code: "pfosten", artikel: "Pfosten mit Halterung am Schienenfuß", menge: 201, einheit: "Stück" },
      { code: "endabschluss", artikel: "Endabschluss", menge: 2, einheit: "Stück" },
      { code: "erdung", artikel: "Erdungsgarnitur (Bahnerdung)", menge: 6, einheit: "Stück" },
    ]);
    // 4,50 m d'entraxe avec Gleisbaumaschinen : exclu ; la Freigabe reste à vérifier
    expect(codes(r).sort()).toEqual(["faplan_freigabe_pruefen", "faplan_gbm_gleisabstand_unter_5"]);
    expect(r.grenzen.find((g) => g.feld === "elementLaengeM")).toMatchObject({ wert: 3, herkunft: "betriebsanleitung", dokument: "Betriebsanleitung Muster, Stand 01/2026" });
    expect(r.grenzen.find((g) => g.feld === "vMaxKmh")).toMatchObject({ wert: 160, herkunft: "profil", stelle: "2.1.2.1", vermerk: "mindestens" });
    expect(r.grenzen.find((g) => g.feld === "vMaxKmh").url).toMatch(/^https:\/\/www\.dbinfrago\.com\//);
  });

  it("valeurs de la notice sans nom de notice : on le demande ; entraxe absent : on le dit", () => {
    const { modell, plan } = fall();
    const r = faPlanung(modell, plan, { werte: { elementLaengeM: 3 }, erdung: false }, {});
    expect(r.zeilen[0]).toMatchObject({ felder: 200, pfosten: 201, erdungen: 0 });
    expect(codes(r)).toEqual(expect.arrayContaining(["faplan_betriebsanleitung_nennen", "faplan_pfostenabstand_gleich_element", "faplan_holme_je_feld_fehlt"]));
    expect(r.material[0]).toEqual({ code: "feld", artikel: "Feld (Holme je Feld laut Betriebsanleitung)", menge: 200, einheit: "Stück" });
  });

  it("un passage : deux tronçons, quatre extrémités, une mise à la terre par tronçon au moins", () => {
    const { modell, plan } = fall();
    const r = faPlanung(modell, plan, { werte: { ...VOLL, erdungAbstandM: 500 }, erdung: true, durchgaenge: [{ gleis: "ngl1", km: 12.7, breiteM: 2 }, { gleis: "agl1", km: 12.5, breiteM: 2 }] }, {});
    // 2 × 299 m : 2 × 100 champs ; 2 × 101 montants ; 299 / 500 → 1 par tronçon = 2
    expect(r.zeilen[0]).toMatchObject({ abgesperrtM: 598, felder: 200, pfosten: 202, enden: 4, erdungen: 2 });
    expect(r.zeilen[0].durchgaenge).toHaveLength(1);
    expect(codes(r, "ngl1")).toContain("faplan_durchgang_sichern");
  });

  it("140 km/h : 2,40 m exigés, hors de la plage 1,95–2,35 m ; une notice à 2,55 m ou l'ATWS lève l'alerte", () => {
    const a = fall({ v: 140 });
    const r = faPlanung(a.modell, a.plan, {}, {});
    expect(r.zeilen[0]).toMatchObject({ gefahrenbereichM: 2.4, abstandSollM: 2.4, abstandEinstellbar: false });
    expect(codes(r)).toContain("faplan_abstand_nicht_einstellbar");
    expect(codes(faPlanung(a.modell, a.plan, { werte: { abstandMaxM: 2.55 } }, {}))).not.toContain("faplan_abstand_nicht_einstellbar");
    const b = fall({ v: 140, verfahren: "feste_absperrung_atws" });
    const mitAtws = faPlanung(b.modell, b.plan, { jeGleis: { ngl1: { abstandM: 2.2 } } }, {});
    expect(mitAtws.zeilen[0].mitAtws).toBe(true);
    expect(codes(mitAtws)).not.toContain("faplan_abstand_nicht_einstellbar");
    expect(codes(mitAtws)).not.toContain("faplan_abstand_unter_soll");
  });

  it("200 km/h : au-delà de 160 km/h, exclu, et au-delà de ce que le système prouve", () => {
    const { modell, plan } = fall({ v: 200 });
    const r = faPlanung(modell, plan, {}, {});
    expect(r.zeilen[0]).toMatchObject({ vImSystem: false, gefahrenbereichM: 3, abstandSollM: 3 });
    expect(codes(r)).toEqual(expect.arrayContaining(["faplan_v_ueber_160", "faplan_v_ueber_system", "faplan_abstand_nicht_einstellbar"]));
  });

  it("la réduction de 0,2 m ne vaut que jusqu'à 120 km/h, et jamais sous 1,90 m", () => {
    expect(faAbstandSoll(120, true)).toEqual({ gefahrenbereichM: 2.3, reduzierungM: 0.2, sollM: 2.1 });
    expect(faAbstandSoll(140, true)).toEqual({ gefahrenbereichM: 2.4, reduzierungM: 0, sollM: 2.4 });
    // 50 km/h : 2,00 − 0,20 = 1,80 → relevé à 1,90
    expect(faAbstandSoll(50, true).sollM).toBe(1.9);
    expect(faAbstandSoll(0).fehler).toBe("geschwindigkeit_fehlt");
  });

  it("distance saisie trop courte, hauteur, Holm trop long, vitesse absente", () => {
    const { modell, plan } = fall();
    const r = faPlanung(modell, plan, { werte: { elementLaengeM: 3.5, hoeheUeberSoM: 0.7 }, jeGleis: { ngl1: { abstandM: 1.8 } } }, {});
    expect(codes(r)).toEqual(expect.arrayContaining(["faplan_abstand_ausserhalb_system", "faplan_abstand_unter_soll", "faplan_holm_ueber_3_20", "faplan_hoehe_unter_0_75"]));
    expect(codes(faPlanung(modell, plan, { werte: { hoeheUeberSoM: 0.9 } }, {}))).toContain("faplan_hoehe_ueber_0_76");
    const ohneV = fall({ v: 0 });
    const s = faPlanung(ohneV.modell, ohneV.plan, {}, {});
    expect(s.zeilen[0]).toMatchObject({ vKmh: null, abstandSollM: null, vImSystem: null });
    expect(codes(s)).toContain("faplan_geschwindigkeit_fehlt");
  });

  it("système inconnu : on le dit et l'on calcule avec le Lastenheft ; aimant : l'article le nomme", () => {
    const { modell, plan } = fall();
    const r = faPlanung(modell, plan, { system: "erfunden" }, {});
    expect(r.system).toBe("generisch");
    expect(codes(r)).toContain("faplan_system_unbekannt");
    const m = faPlanung(modell, plan, { system: "goldschmidt_magnet", werte: VOLL, betriebsanleitung: "Muster" }, {});
    expect(m.profil).toMatchObject({ id: "goldschmidt_magnet", befestigung: "magnet" });
    expect(m.material.find((x) => x.code === "pfosten").artikel).toBe("Pfosten mit Magnethalterung");
  });

  it("une FA que le plan n'a pas pu calculer reste une ligne en erreur", () => {
    const { modell, plan } = fall();
    plan.festeAbsperrungen = [{ gleis: "ngl1", name: "x", fehler: "km_fehlt" }];
    const r = faPlanung(modell, plan, {}, {});
    expect(r.zeilen[0]).toMatchObject({ gleis: "ngl1", fehler: "km_fehlt", material: [] });
    expect(codes(r, "ngl1")).toEqual(["faplan_plan_fehler"]);
  });

  it("faMaterial et la somme de deux FA", () => {
    const eins = faMaterial({ felder: 10, pfosten: 11, enden: 2, erdungen: 0 }, { holmeJeFeld: 2 });
    expect(eins).toEqual([{ code: "holm", artikel: "Holm", menge: 20, einheit: "Stück" }, { code: "pfosten", artikel: "Pfosten mit Halterung am Schienenfuß", menge: 11, einheit: "Stück" }]);
    expect(faMaterial(null)).toEqual([]);
    // 20 + 20 Holme ; 11 + 11 montants
    expect(faMaterialSumme([eins, eins]).map((x) => x.menge)).toEqual([40, 22]);
  });

  it("chaque code d'alerte a sa phrase allemande", () => {
    const faelle = [fall(), fall({ v: 200 }), fall({ v: 0 })];
    const eingaben = [{}, { system: "x", werte: { elementLaengeM: 3.5, hoeheUeberSoM: 0.9 }, erdung: true, jeGleis: { ngl1: { abstandM: 1.8, gleisabstandM: 4, gbm: true } }, durchgaenge: [{ gleis: "ngl1", km: 12.7 }, { gleis: "ngl1", km: 99, breiteM: 1 }, { gleis: "ngl1" }] }];
    const gesehen = new Set();
    for (const f of faelle) for (const e of eingaben) for (const h of faPlanung(f.modell, f.plan, e, {}).hinweise) gesehen.add(h.code);
    expect(gesehen.size).toBeGreaterThan(15);
    for (const code of gesehen) expect(typeof FA_TEXT[code]).toBe("string");
  });
});

describe("④ FaAbschnitt : la section à l'écran", () => {
  const html = (props) => renderToStaticMarkup(createElement(FaAbschnitt, props));
  const { modell, plan } = fall();
  const fa = { system: "goldschmidt_magnet", werte: VOLL, erdung: true, betriebsanleitung: "Betriebsanleitung Muster", jeGleis: { ngl1: { abstandM: 2.3, gleisabstandM: 5 } }, durchgaenge: [{ gleis: "ngl1", km: 12.7, breiteM: 2 }] };

  it("sans Feste Absperrung au plan, ou sans aucune prop : rien", () => {
    expect(html({})).toBe("");
    expect(html({ plan: { festeAbsperrungen: [] }, modell: { gleise: [] }, optionen: null })).toBe("");
  });

  it("avec une FA : système, tableau, matériel, limites avec source, alertes", () => {
    const h = html({ plan, modell, optionen: { fa }, setzen: () => true });
    for (const anker of ["projektierung-fa", "projektierung-fa-system-wahl", "projektierung-fa-zeile-ngl1", "projektierung-fa-material-holm", "projektierung-fa-material-pfosten",
      "projektierung-fa-grenzen", "projektierung-fa-durchgang-dazu", "projektierung-fa-wert-elementLaengeM", "projektierung-fa-hinweis-faplan_freigabe_pruefen"]) expect(h).toContain(`data-anker="${anker}"`);
    expect(h).toContain("Pfosten mit Magnethalterung");
    expect(h).toContain("Lastenheft für Feste Absperrung (FA), Version 1.1");
    expect(h).toContain("Betriebsanleitung Muster");
    expect(h).not.toContain("style=");
  });

  it("dossier verrouillé : ni champ de saisie des valeurs, ni ajout de passage", () => {
    const h = html({ plan, modell, optionen: { fa }, setzen: () => true, nurLesen: true });
    expect(h).toContain("projektierung-fa-zeile-ngl1");
    expect(h).not.toContain("projektierung-fa-eingaben");
    expect(h).not.toContain("projektierung-fa-durchgang-dazu");
  });

  it("seulement des classes de la maison (src/styles.js)", () => {
    const css = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
    const h = html({ plan, modell, optionen: { fa }, setzen: () => true });
    const klassen = new Set([...h.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/).filter(Boolean)));
    expect(klassen.size).toBeGreaterThan(10);
    for (const k of klassen) expect(css.includes(`.${k}`), k).toBe(true);
  });
});
