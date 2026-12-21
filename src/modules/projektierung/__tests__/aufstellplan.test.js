// ============================================================
//  BANC · le plan de pose d'un Warnsystem (aufstellplan.js)
//  Données inventées : « Gleis 2 », km 71,440 à 71,500.
// ============================================================
import { describe, it, expect } from "vitest";
import { blaetter } from "../regeln.js";
import { PROFILE, hausProfil, stueckliste } from "../systeme.js";
import { AUFBAU_CODES, aufstellplan, aufstellplanCsv, blattAufstellplan, montagezeit, warngeberStandorte } from "../aufstellplan.js";
import { AUFBAU_TEXT, AUFBAU_WORT, aufbauText } from "../hinweisTextAufbau.js";

const gleis = (o = {}) => ({ art: "ngl", name: "Gleis 2", kmVon: "71,440", kmBis: "71,500", massnahme: 5, vArbeitKmh: 110, ...o });
/** Une feuille telle que planen() la rend : blaetter(), le compte, le système et sa Stückliste. */
function blattVon(profil = "generisch", o = {}, opt = {}, wg = { jeRichtung: 1, gesamt: 2, abstandM: 30, abdeckungM: 60 }) {
  const r = blaetter([gleis(o)]);
  if (r.fehler) throw new Error(r.fehler);
  const b = { ...r.blaetter[0], warngeber: wg, ...(opt.detektor ? { einschaltArt: "technisch" } : {}) };
  const p = typeof profil === "string" ? PROFILE[profil] : profil;
  const s = stueckliste(b, p, opt);
  if (s.fehler) throw new Error(s.fehler);
  return { ...b, system: { id: p.id, hersteller: p.hersteller, baureihe: p.baureihe }, stueckliste: s };
}
const codes = (liste) => liste.map((h) => h.code);

describe("① les km des Warngeber", () => {
  it("la chaîne couvre la zone : premier et dernier aux limites, pas égal", () => {
    const r = warngeberStandorte(71.44, 71.5, 3, 30);
    expect(r.standorteKm).toEqual([71.44, 71.47, 71.5]);
    expect(r).toMatchObject({ schrittM: 30, deckt: true, restM: 0 });
  });
  it("plus d'appareils qu'il n'en faut : le pas se resserre, les limites tiennent", () => {
    const r = warngeberStandorte(10, 10.1, 6, 30);
    expect(r.standorteKm[0]).toBe(10);
    expect(r.standorteKm[5]).toBe(10.1);
    expect(r.schrittM).toBe(20);
  });
  it("chaîne plus courte que la zone : écart du plan, et le reste est dit", () => {
    const r = warngeberStandorte(12.4, 13.0, 2, 30);
    expect(r.standorteKm).toEqual([12.4, 12.43]);
    expect(r).toMatchObject({ deckt: false, ketteM: 30, laengeM: 600, restM: 570 });
  });
  it("le compte de la maison (n × écart = longueur) : aux limites quand même, pas plus large, et c'est dit", () => {
    expect(warngeberStandorte(71.44, 71.5, 2, 30)).toMatchObject({ standorteKm: [71.44, 71.5], schrittM: 60, gestreckt: true, deckt: true });
    expect(warngeberStandorte(10, 10.378, 14, 27)).toMatchObject({ gestreckt: true, deckt: true });
    expect(warngeberStandorte(71.44, 71.5, 3, 30).gestreckt).toBe(false);
  });
  it("le début saisi déplace la chaîne ; hors zone, il est ramené à la limite", () => {
    expect(warngeberStandorte(12.4, 13.0, 2, 30, 12.7).standorteKm).toEqual([12.7, 12.73]);
    const r = warngeberStandorte(12.4, 13.0, 2, 30, 13.5);
    expect(r.standorteKm).toEqual([12.97, 13]);
    expect(r.angepasst).toBe(true);
  });
  it("km décroissants ou saisie manquante", () => {
    expect(warngeberStandorte(71.5, 71.44, 3, 30).standorteKm).toEqual([71.44, 71.47, 71.5]);
    expect(warngeberStandorte(null, 71.5, 3, 30)).toEqual({ fehler: "aufbau_warngeber_angaben_fehlen" });
    expect(warngeberStandorte(71.4, 71.5, 3, 0)).toEqual({ fehler: "aufbau_warngeber_angaben_fehlen" });
  });
});

describe("② une feuille radio, sans marque", () => {
  const blatt = blattVon("generisch", {}, {}, { jeRichtung: 2, gesamt: 3, abstandM: 30, abdeckungM: 90 });
  const p = blattAufstellplan(blatt, { seite: "links", zentraleKm: "71,470" });

  it("chaque appareil a son numéro dans le sens des km, et son km", () => {
    expect(p.geraete.map((g) => [g.nr, g.kennung])).toEqual([[1, "ES 1"], [2, "WG 1"], [3, "WG 2"], [4, "Z"], [5, "WG 3"], [6, "ES 2"]]);
    expect(p.geraete.find((g) => g.kennung === "WG 1").km).toBe(71.44);
    expect(p.geraete.find((g) => g.kennung === "WG 3").km).toBe(71.5);
    expect(p.geraete.find((g) => g.kennung === "ES 1").km).toBe(blatt.links.beginnKm);
    expect(p.geraete.find((g) => g.kennung === "ES 2").km).toBe(blatt.rechts.beginnKm);
  });
  it("côté de la voie, distance radio à la centrale, pas de câble", () => {
    expect(p.geraete.every((g) => g.gleisseite === "links")).toBe(true);
    expect(p.geraete.find((g) => g.kennung === "WG 1").entfernungZurZentraleM).toBe(30);
    expect(p.kabel).toBeNull();
    expect(p.funk.strecken).toHaveLength(5);
    expect(p.funk.strecken.every((s) => s.status === "ungeprueft")).toBe(true);
  });
  it("le profil sans marque ne nomme aucune limite non contrôlée, et ne rend aucune alerte de limite", () => {
    expect(p.ungeprueft).toEqual([]);
    expect(p.hinweise).toEqual([]);
  });
  it("ordre de montage : centrale, Warngeber en s'éloignant, puis entrées ; démontage à l'envers", () => {
    const k = (nr) => p.geraete.find((g) => g.nr === nr).kennung;
    const auf = p.reihenfolge.aufbau.map(k);
    expect(auf[0]).toBe("Z");
    expect(auf.slice(1, 4).sort()).toEqual(["WG 1", "WG 2", "WG 3"]);
    expect(auf[1]).toBe("WG 2");
    expect(auf.slice(4).sort()).toEqual(["ES 1", "ES 2"]);
    expect(p.reihenfolge.abbau).toEqual([...p.reihenfolge.aufbau].reverse());
  });
});

describe("③ ce qui n'est pas saisi sort en Hinweis, jamais en supposition", () => {
  it("sans côté ni km de centrale", () => {
    const p = blattAufstellplan(blattVon(), {});
    expect(codes(p.hinweise)).toEqual(expect.arrayContaining(["aufbau_gleisseite_fehlt", "aufbau_zentrale_km_fehlt"]));
    expect(p.geraete.find((g) => g.rolle === "zentrale").km).toBeNull();
    expect(p.geraete.every((g) => g.gleisseite === null)).toBe(true);
    expect(p.geraete[p.geraete.length - 1].rolle).toBe("zentrale");
    expect(p.funk.strecken.every((s) => s.status === "unbekannt")).toBe(true);
  });
  it("Ausschaltstellen : le nombre vient du plan, le km se saisit", () => {
    const blatt = blattVon("zoellner_mfw", {}, { detektor: "F500-SEN", ausschaltstellen: 2 });
    const p = blattAufstellplan(blatt, { seite: "rechts", zentraleKm: 71.47, ausschaltKm: ["71,520"] });
    const aus = p.geraete.filter((g) => g.rolle === "ausschaltstelle");
    expect(aus.map((g) => g.km)).toEqual([71.52, null]);
    expect(p.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_ausschaltstelle_km_fehlt", anzahl: 1 }));
    // Un capteur inductif se pose dans la voie ; le Warngeber, du côté saisi.
    expect(aus[0].gleisseite).toBe("gleis");
    expect(p.geraete.find((g) => g.rolle === "einschaltstelle").gleisseite).toBe("gleis");
    expect(p.geraete.find((g) => g.rolle === "warngeber").gleisseite).toBe("rechts");
  });
  it("plus de km de sortie que de sorties planifiées", () => {
    const p = blattAufstellplan(blattVon(), { seite: "links", zentraleKm: 71.47, ausschaltKm: [71.6] });
    expect(p.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_ausschaltstellen_mehr_als_geplant", angegeben: 1, geplant: 0 }));
  });
  it("chantier mobile : 1 + 1 sur 600 m, la chaîne ne couvre pas la zone", () => {
    const p = blattAufstellplan(blattVon("generisch", { kmVon: "12,400", kmBis: "13,000" }), { seite: "links", zentraleKm: 12.4 });
    expect(p.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_kette_kuerzer_als_warnbereich", restM: 570 }));
  });
  it("sans Stückliste : pas de plan", () => {
    const p = blattAufstellplan({ blattArt: "warnsystem", schutzgleise: ["Gleis 2"] }, {});
    expect(p.fehler).toBe("aufbau_ohne_stueckliste");
    expect(p.geraete).toEqual([]);
  });
});

describe("④ le câble", () => {
  const blatt = blattVon("zoellner_autoprowa_kabel", {}, { detektor: "F500-SEN" }, { jeRichtung: 2, gesamt: 3, abstandM: 30, abdeckungM: 90 });
  it("longueur entre voisins et totale, sans réserve", () => {
    const p = blattAufstellplan(blatt, { seite: "links", zentraleKm: 71.47 });
    const gesamt = Math.round((blatt.rechts.beginnKm - blatt.links.beginnKm) * 1000);
    expect(p.funk).toBeNull();
    expect(p.kabel.gesamtM).toBe(gesamt);
    expect(p.kabel.abschnitte.reduce((a, x) => a + x.laengeM, 0)).toBe(gesamt);
    expect(p.kabel.abschnitte).toContainEqual({ von: "WG 1", nach: "WG 2", laengeM: 30, kette: 1 });
    expect(p.kabel).toMatchObject({ vollstaendig: true, ohneReserve: true });
    expect(p.geraete[0].kabelZumVorgaengerM).toBeNull();
    expect(p.geraete[1].kabelZumVorgaengerM).toBe(Math.round((71.44 - blatt.links.beginnKm) * 1000));
    // La limite n'est pas publique : elle est nommée comme non contrôlée.
    expect(p.ungeprueft).toContain("kabelMaxM");
  });
  it("sans km de centrale : la longueur est dite incomplète", () => {
    const p = blattAufstellplan(blatt, { seite: "links" });
    expect(p.kabel.vollstaendig).toBe(false);
    expect(codes(p.hinweise)).toContain("aufbau_kabel_unvollstaendig");
  });
  it("la limite de la maison est contrôlée", () => {
    const eigen = hausProfil("haus_kabel", "zoellner_autoprowa_kabel", { kabelMaxM: { wert: 500, quelle: { dokument: "Betriebsanleitung (Banc)", stand: "01/2026" } }, warngeberMaxJeKette: { wert: 2, quelle: { dokument: "Betriebsanleitung (Banc)", stand: "01/2026" } } });
    expect(eigen.fehler).toBeUndefined();
    const b = { ...blatt, system: { id: "haus_kabel" } };
    const p = blattAufstellplan(b, { seite: "links", zentraleKm: 71.47 }, { haus: { systemProfile: { haus_kabel: eigen.profil } } });
    expect(p.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_kabel_ueber_systemgrenze", maxM: 500 }));
    expect(p.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_kette_ueber_systemgrenze", anzahl: 3, max: 2 }));
    expect(p.ungeprueft).not.toContain("kabelMaxM");
  });
});

describe("⑤ la radio contre la portée du profil", () => {
  it("portée de 1000 m, pas de relais dans le profil : hors portée", () => {
    const blatt = blattVon("zoellner_funk_unidirektional", { vArbeitKmh: 160 }, { detektor: "F500-SEN" });
    const p = blattAufstellplan(blatt, { seite: "links", zentraleKm: 71.5 });
    const weit = p.funk.strecken.filter((s) => s.status === "ueberschritten");
    expect(weit.length).toBeGreaterThan(0);
    expect(p.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_funkreichweite_ueberschritten", reichweiteM: 1000 }));
    expect(p.funk.strecken.find((s) => s.geraet === "WG 1").status).toBe("direkt");
  });
  it("un relais double la portée (profil de la maison)", () => {
    const q = { dokument: "Betriebsanleitung (Banc)", stand: "01/2026" };
    const eigen = hausProfil("haus_funk", "zoellner_funk_unidirektional", { funkreichweiteM: { wert: 800, quelle: q }, repeaterFaktor: { wert: 2, quelle: q } });
    const blatt = { ...blattVon("zoellner_funk_unidirektional", {}, { detektor: "F500-SEN" }), system: { id: "haus_funk" } };
    const es = Math.round((71.5 - blatt.links.beginnKm) * 1000);
    expect(es).toBeGreaterThan(800);
    expect(es).toBeLessThanOrEqual(1600);
    const p = blattAufstellplan(blatt, { seite: "links", zentraleKm: 71.5 }, { haus: { systemProfile: { haus_funk: eigen.profil } } });
    expect(p.funk.repeater).toBeGreaterThanOrEqual(1);
    expect(p.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_repeater_noetig", geraet: "ES 1", entfernungM: es }));
  });
  it("nombre d'appareils : MFW, 17 Teilnehmer", () => {
    const viele = blattVon("zoellner_mfw", { kmVon: "71,000", kmBis: "71,540" }, { detektor: "F500-SEN" }, { jeRichtung: 9, gesamt: 18, abstandM: 30, abdeckungM: 540 });
    expect(blattAufstellplan(viele, { seite: "links", zentraleKm: 71.2 }).hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_geraete_ueber_systemgrenze", anzahl: 18, max: 17 }));
    const knapp = blattVon("zoellner_mfw", { kmVon: "71,000", kmBis: "71,480" }, { detektor: "F500-SEN" }, { jeRichtung: 8, gesamt: 16, abstandM: 30, abdeckungM: 480 });
    // 16 Warngeber tiennent ; avec centrale et deux émetteurs : 19, à vérifier dans la notice.
    expect(blattAufstellplan(knapp, { seite: "links", zentraleKm: 71.2 }).hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_teilnehmer_zaehlung_pruefen", anzahl: 19, max: 17 }));
  });
  it("tête radio et suite au câble (MINIMEL Lynx)", () => {
    const blatt = blattVon("se_minimel_lynx", { kmVon: "71,000", kmBis: "71,090" }, { detektor: "RSK123", kette: "kabel" }, { jeRichtung: 2, gesamt: 4, abstandM: 30, abdeckungM: 120 });
    const p = blattAufstellplan(blatt, { seite: "links", zentraleKm: 71.0 });
    const wg = p.geraete.filter((g) => g.rolle === "warngeber");
    expect(wg.map((g) => g.anbindung)).toEqual(["funk", "kabel", "kabel", "kabel"]);
    expect(p.kabel.gesamtM).toBe(90);
    expect(p.funk.strecken.map((s) => s.geraet)).toEqual(expect.arrayContaining(["WG 1", "ES 1", "ES 2"]));
  });
});

describe("⑥ le temps de montage : seulement avec les minutes de la maison", () => {
  const blatt = blattVon();
  it("sans paramètre : rien", () => {
    expect(blattAufstellplan(blatt, { seite: "links", zentraleKm: 71.47 }).montagezeit).toBeNull();
    expect(montagezeit([{ rolle: "warngeber" }], { aufbau: { montageMinuten: { zentrale: 10 } } })).toBeNull();
  });
  it("avec les minutes de chaque rôle posé : la somme", () => {
    const haus = { aufbau: { montageMinuten: { zentrale: 15, warngeber: 5, einschaltstelle: 10 } } };
    const p = blattAufstellplan(blatt, { seite: "links", zentraleKm: 71.47 }, { haus });
    expect(p.montagezeit).toEqual({ minuten: 45, jeRolle: { zentrale: 15, warngeber: 10, einschaltstelle: 20 }, quelle: "haus" });
  });
});

describe("⑦ la fonction principale, le CSV, les phrases", () => {
  const blatt = blattVon();
  const plan = { blaetter: [{ blattArt: "posten", schutzgleise: ["Gleis 9"] }, blatt] };
  it("ne traite que les feuilles d'avertissement, garde leur numéro, lit le km de centrale du dossier", () => {
    const r = aufstellplan({}, plan, { seite: "rechts" }, { optionen: { zentraleKm: 71.45 } });
    expect(r.blaetter).toHaveLength(1);
    expect(r.blaetter[0].blatt).toBe(2);
    expect(r.blaetter[0].zentraleKm).toBe(71.45);
    // 1 + 1 de la maison sur 60 m : posés aux limites, le pas (60 m) dépasse l'écart du plan (30 m).
    expect(r.hinweise).toContainEqual(expect.objectContaining({ code: "aufbau_abstand_weiter_als_plan", schrittM: 60, abstandM: 30, noetig: 3 }));
    expect(r.blaetter[0].geraete.filter((g) => g.rolle === "warngeber").map((g) => g.km)).toEqual([71.44, 71.5]);
    expect(codes(r.hinweise)).toEqual(["aufbau_abstand_weiter_als_plan", "aufbau_reihenfolge_vorschlag"]);
  });
  it("une saisie par feuille l'emporte", () => {
    const r = aufstellplan({}, plan, { seite: "rechts", blaetter: { 2: { seite: "links" } } }, { optionen: { zentraleKm: 71.45 } });
    expect(r.blaetter[0].gleisseite).toBe("links");
  });
  it("sans option ni plan : rien ne casse", () => {
    expect(aufstellplan(null, null, undefined)).toEqual({ blaetter: [], hinweise: [] });
    expect(aufstellplan({}, plan, undefined).blaetter[0].geraete.length).toBe(5);
  });
  it("CSV : point-virgule, virgule décimale, une ligne par appareil", () => {
    const b = aufstellplan({}, plan, { seite: "rechts" }, { optionen: { zentraleKm: 71.45 } }).blaetter[0];
    const zeilen = aufstellplanCsv(b, AUFBAU_WORT).split("\r\n");
    expect(zeilen).toHaveLength(b.geraete.length + 1);
    expect(zeilen[0].split(";")).toHaveLength(11);
    expect(zeilen.find((z) => z.includes("WG 1"))).toContain(";71,440;rechts der Gleisachse;");
    expect(zeilen.every((z) => z.split(";").length === 11)).toBe(true);
  });
  it("chaque code a sa phrase allemande", () => {
    for (const c of AUFBAU_CODES) expect(AUFBAU_TEXT[c], c).toBeTruthy();
    expect(aufbauText({ code: "aufbau_ausschaltstelle_km_fehlt", anzahl: 2 })).toContain("2 Ausschaltstelle");
    expect(aufbauText({ code: "aufbau_kabel_ueber_systemgrenze", kabelM: 612.5, maxM: 500 })).toContain("612,5 m");
    expect(aufbauText({ code: "inconnu" })).toBe("inconnu");
  });
});
