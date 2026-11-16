// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DES SYSTÈMES D'AVERTISSEMENT
//
//  Ce banc tient quatre promesses de systeme.js :
//  ① rien n'est deviné — chaque nombre porte une source connue, chaque
//     valeur sans source vaut `null` ;
//  ② la recopie des deux listes de la DB (04.08.2026 et 21.08.2025) a le
//     compte de lignes relevé sur les documents ;
//  ③ la liste de matériel et les alertes suivent les limites du profil ;
//  ④ l'extinction de chaînes (2.12 → 3.6) n'écrit jamais une phrase que
//     personne n'a écrite.
//  Les feuilles viennent de blaetter() : la forme réelle, pas une maquette.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { blaetter } from "../regeln.js";
import {
  ABDECKUNG, AUFSTELLREGELN, DIAGRAMM_30M, GRENZEN_FELDER, PROFILE, QUELLEN, STANDARD_PROFIL, SYSTEM_CODES,
  aktiveKetten, ausschaltungArt, hausProfil, kettenAusschaltung, kettenTeilen, profilPruefen, profilVon,
  stueckliste, systemPlanung, systemPruefen, warngeberNachAufstellregel,
} from "../systeme.js";

const gleis = (o = {}) => ({ art: "ngl", name: "Gleis 2", kmVon: "71,440", kmBis: "71,500", massnahme: 5, vArbeitKmh: 110, ...o });
/** Une feuille telle que planen() la rend : blaetter(), plus le compte de la maison. */
const blattVon = (o = {}, mehr = {}) => {
  const r = blaetter([gleis(o)]);
  if (r.fehler) throw new Error(r.fehler);
  return { ...r.blaetter[0], warngeber: { jeRichtung: 1, gesamt: 2, abstandM: 30, abdeckungM: 60 }, ...mehr };
};
const codes = (liste) => liste.map((h) => h.code);

/** Toutes les valeurs sourcées d'un objet, où qu'elles soient. */
function werteIn(objekt, pfad = "") {
  if (!objekt || typeof objekt !== "object") return [];
  if ("wert" in objekt && "quelle" in objekt) return [[pfad, objekt], ...(objekt.auch || []).map((a, i) => [`${pfad}.auch.${i}`, a])];
  return Object.entries(objekt).flatMap(([k, v]) => werteIn(v, pfad ? `${pfad}.${k}` : k));
}

describe("① rien n'est deviné : chaque nombre a sa source", () => {
  const alle = [...werteIn(AUFSTELLREGELN, "regeln"), ...Object.values(PROFILE).flatMap((p) => werteIn(p, p.id))];

  it("le balayage trouve bien des valeurs", () => {
    expect(alle.length).toBeGreaterThan(300);
    expect(alle.filter(([, x]) => x.wert != null).length).toBeGreaterThan(60);
  });

  it("une valeur chiffrée nomme une source de QUELLEN ; une valeur sans source vaut null", () => {
    const fautes = alle.filter(([, f]) => (f.wert == null ? f.quelle != null && !QUELLEN[f.quelle] : !QUELLEN[f.quelle])).map(([p]) => p);
    expect(fautes).toEqual([]);
    const sansSource = alle.filter(([, f]) => f.quelle == null);
    expect(sansSource.every(([, f]) => f.wert === null)).toBe(true);
  });

  it("chaque source porte un document, un état et sa nature ; l'adresse est en https", () => {
    for (const [id, q] of Object.entries(QUELLEN)) {
      expect(q.dokument, id).toBeTruthy();
      expect(q.stand, id).toBeTruthy();
      expect(["regel", "freigabe", "hersteller", "haus"], id).toContain(q.art);
      if (q.url != null) expect(q.url, id).toMatch(/^https:\/\//);
    }
    // Seules la règle DGUV (copie locale) et la maison n'ont pas d'adresse.
    expect(Object.entries(QUELLEN).filter(([, q]) => q.url == null).map(([id]) => id)).toEqual(["haus"]);
  });

  it("le profil générique existe, sans marque et sans aucune limite", () => {
    const p = PROFILE[STANDARD_PROFIL];
    expect(p.hersteller).toBeNull();
    expect(Object.keys(p.grenzen)).toEqual(Object.keys(GRENZEN_FELDER));
    expect(Object.values(p.grenzen).every((f) => f.wert === null)).toBe(true);
    expect(p.aufstellabstaendeM).toMatchObject({ wert: [30], quelle: "haus" });
    expect(profilVon(null)).toBe(p);
    expect(profilVon("gibt_es_nicht")).toBeNull();
  });

  it("ce qui n'est pas public reste null : chaîne filaire, câble, portée du MFW", () => {
    const kabel = PROFILE.zoellner_autoprowa_kabel.grenzen;
    expect([kabel.warnbereichMaxM.wert, kabel.warngeberMaxJeZentrale.wert, kabel.kabelMaxM.wert]).toEqual([null, null, null]);
    expect(PROFILE.zoellner_mfw.grenzen.funkreichweiteM.wert).toBeNull();
    expect(PROFILE.se_minimel_95.grenzen.warngeberMaxJeZentrale.wert).toBeNull();
    expect(Object.values(PROFILE.se_maschinenwarnsystem.grenzen).every((x) => x.wert === null)).toBe(true);
    expect(PROFILE.zoellner_mfw.detektoren.every((d) => d.vMaxKmh.wert === null)).toBe(true);
  });

  it("deux sources qui se contredisent sont gardées toutes les deux", () => {
    const mfw = PROFILE.zoellner_mfw.widersprueche[0];
    expect(mfw.feld).toBe("warngruppenMax");
    expect(mfw.werte.map((x) => [x.wert, x.quelle])).toEqual([[25, "db_atws_liste"], [null, "zoellner_mfw_broschuere"]]);
    const lynx = PROFILE.se_minimel_lynx.widersprueche[0];
    expect(lynx.werte.map((x) => [x.wert, x.quelle])).toEqual([[170, "se_web"], [425, "bp_2010_11"]]);
  });

  it("les règles de pose : 3 dB(A), 15° ± 10°, 0,8 m ± 0,4 m, 30 m, 150 m", () => {
    const r = AUFSTELLREGELN;
    expect([r.pegelUeberStoerschallDb.wert, r.ausrichtungGrad.wert, r.ausrichtungToleranzGrad.wert]).toEqual([3, 15, 10]);
    expect([r.aufstellhoeheM.wert, r.aufstellhoeheToleranzM.wert]).toEqual([0.8, 0.4]);
    expect([r.abstandKetteFeldseiteM.wert, r.abstandKetteDrittesGleisM.wert, r.abstandKetteMittelkernM.wert]).toEqual([6.5, 10.5, 2]);
    expect([r.wsgAbstandUeblichM.wert, r.verlaengerungHandschalterAglM.wert, r.stoerschallSpitzeFeldketteDbA.wert]).toEqual([30, 150, 97]);
  });

  it("le diagramme lu à l'œil se recoupe : son premier point est écrit, ses pas sont ceux des niveaux", () => {
    expect(ABDECKUNG[0]).toMatchObject({ pegelDbA: 126, abstandM: 30, stoerschallDbA: 97 });
    expect(DIAGRAMM_30M.stoerschallDbA[0]).toBe(ABDECKUNG[0].stoerschallDbA);
    const pas = (liste) => liste.slice(1).map((x, i) => liste[i] - x);
    // Un décibel de moins au Warngeber, un décibel de moins de bruit couvert.
    expect(pas(DIAGRAMM_30M.stoerschallDbA)).toEqual(pas(DIAGRAMM_30M.pegelDbA));
  });
});

describe("② la recopie des listes de la DB", () => {
  // Nombre de lignes relevé sur chaque section des deux listes.
  const zeilen = {
    se_minimel_lynx: 20, se_minimel_95: 16, se_maschinenwarnsystem: 3, se_minimel_95_mkw: 11,
    zoellner_autoprowa_kabel: 35, zoellner_falkon: 3, zoellner_funk_unidirektional: 8, zoellner_mfw: 24,
    zoellner_maschinenwarnung: 11, zoellner_zvw: 3, zoellner_einzelhorn: 1,
    se_nws_flex_mobil: 1, upz_nws: 2, zoellner_nws_lexos: 1, generisch: 0, asa_aka_l90: 0,
  };

  it("chaque gamme a son compte de composants, et aucune gamme n'est oubliée", () => {
    expect(Object.fromEntries(Object.values(PROFILE).map((p) => [p.id, p.komponenten.length]))).toEqual(zeilen);
    // 135 lignes sur la liste des ATWS, 4 sur celle des Nachwarnsysteme.
    const summe = (q) => Object.values(PROFILE).filter((p) => p.freigabeQuelle === q).reduce((s, p) => s + p.komponenten.length, 0);
    expect([summe("db_atws_liste"), summe("db_nws_liste")]).toEqual([135, 4]);
  });

  it("chaque composant a une désignation et un rôle connu", () => {
    const rollen = ["detektor", "zentrale", "sender", "empfaenger", "handschalter", "warngeber", "leuchte", "versorgung", "zubehoer", "schnittstelle", "funktion"];
    for (const p of Object.values(PROFILE)) for (const k of p.komponenten) {
      expect(k.bezeichnung, p.id).toBeTruthy();
      expect(rollen, `${p.id} ${k.bezeichnung}`).toContain(k.rolle);
      expect(k.quelle).toBe(p.freigabeQuelle);
    }
  });

  it("les mentions d'admission sont celles de la liste", () => {
    const k = (id, name) => PROFILE[id].komponenten.find((x) => x.bezeichnung === name);
    expect(k("se_minimel_lynx", "EZE-MWA Release 1.0.1").freigabe).toBe("DB InfraGO AG, V.IWL 132 03.08.2026");
    expect(k("zoellner_mfw", "ZPW126-10").freigabe).toBe("DB Netz AG, I.NVZ 211 21.09.2020");
    expect(k("zoellner_autoprowa_kabel", "F500-SEN Var. D mit MH001").freigabe).toBe("DB InfraGO AG, I.ITL 32 07.07.2025");
    expect(k("zoellner_autoprowa_kabel", "HFE")).toMatchObject({ rolle: "handschalter", freigabe: null });
    expect(k("upz_nws", "SKI 3000").rolle).toBe("detektor");
  });

  it("tous les profils de la maison passent leur propre contrôle", () => {
    for (const p of Object.values(PROFILE)) expect(profilPruefen(p), p.id).toEqual({ ok: true, fehler: [] });
  });
});

describe("③ valider un profil saisi par la maison", () => {
  it("un nombre sans source est refusé, un nombre négatif aussi", () => {
    const basis = PROFILE.generisch;
    const ohne = { ...basis, id: "haus_kabel", grenzen: { ...basis.grenzen, kabelMaxM: { wert: 1200, quelle: null } } };
    expect(profilPruefen(ohne).fehler).toEqual([{ code: "profil_wert_ohne_quelle", feld: "kabelMaxM" }]);
    const negativ = { ...basis, id: "haus_kabel", grenzen: { ...basis.grenzen, kabelMaxM: { wert: -5, quelle: "haus" } } };
    expect(profilPruefen(negativ).fehler).toEqual([{ code: "profil_wert_ungueltig", feld: "kabelMaxM" }]);
    const fremd = { ...basis, id: "haus_kabel", grenzen: { ...basis.grenzen, reichweiteMeter: { wert: 5, quelle: "haus" } } };
    expect(profilPruefen(fremd).fehler).toEqual([{ code: "profil_wert_ungueltig", feld: "reichweiteMeter" }]);
  });

  it("clé, type, liaison et déclenchement sont contrôlés", () => {
    expect(codes(profilPruefen({ id: "X", typ: "atws", verbindung: "funk", einschaltung: [] }).fehler)).toEqual(["profil_kennung_fehlt"]);
    expect(codes(profilPruefen({ id: "haus_a", typ: "sirene", verbindung: "wlan", einschaltung: ["zufall"] }).fehler))
      .toEqual(["profil_typ_unbekannt", "profil_verbindung_unbekannt", "profil_einschaltung_unbekannt"]);
    expect(profilPruefen(null).ok).toBe(false);
  });

  it("hausProfil : la maison complète un profil avec SA notice, source comprise", () => {
    const notiz = { dokument: "Betriebsanleitung des Herstellers, Exemplar des Hauses", stand: "2025" };
    const r = hausProfil("haus_autoprowa", "zoellner_autoprowa_kabel", { kabelMaxM: { wert: 2000, quelle: notiz }, warngeberMaxJeZentrale: { wert: 60, quelle: notiz } });
    expect(r.profil.grenzen.kabelMaxM).toMatchObject({ wert: 2000, einheit: "m", quelle: notiz });
    expect(r.profil.basis).toBe("zoellner_autoprowa_kabel");
    expect(r.profil.komponenten).toHaveLength(35);
    expect(hausProfil("haus_autoprowa", "zoellner_autoprowa_kabel", { kabelMaxM: { wert: 2000 } }).fehler).toEqual([{ code: "profil_wert_ohne_quelle", feld: "kabelMaxM" }]);
    expect(hausProfil("haus_x", "gibt_es_nicht").fehler).toEqual([{ code: "system_profil_unbekannt" }]);
  });
});

describe("④ la liste de matériel", () => {
  it("la feuille du corpus (Handschalter, 60 m, 30 m) : 1 centrale, 1 + 1 Warngeber, 2 Handschalter, aucun capteur", () => {
    const b = blattVon();
    const l = stueckliste(b, "generisch");
    expect(l).toMatchObject({ zentralen: 1, handschalter: 2, sender: 0, detektoren: 0, repeater: 0, kabel: null });
    expect(l.warngeber).toMatchObject({ gesamt: 2, jeRichtung: 1, abstandM: 30, funk: 2, kabel: 0 });
    // Un point par côté, au Beginn der Annäherungsstrecke (110 km/h → 840 m).
    expect(l.einschaltstellen.map((e) => [e.seite, e.km, e.art, e.handschalter])).toEqual([["links", 70.6, "handschalter", 1], ["rechts", 72.34, "handschalter", 1]]);
    expect(l.einschaltstellen[0].entfernungZurZentraleM).toBe(840 + 60);
    expect(l.hinweise).toEqual([]);
  });

  it("détection technique : le nombre de capteurs suit le capteur choisi", () => {
    const b = blattVon({ massnahme: 4 });
    expect(b.einschaltArt).toBe("technisch");
    const mit = (profilId, detektor, mehr = {}) => stueckliste(b, profilId, { detektor, ...mehr });
    // RSK 89 : 2 à l'entrée, 1 à la sortie ; RSR123 : 1 et 1 (site du fabricant).
    expect(mit("se_minimel_lynx", "RSK 89")).toMatchObject({ detektoren: 4, sender: 2, handschalter: 0 });
    expect(mit("se_minimel_lynx", "RSK123").detektoren).toBe(2);
    expect(mit("se_minimel_lynx", "RSK 89", { ausschaltstellen: 1 })).toMatchObject({ detektoren: 5, sender: 3, ausschaltstellen: { anzahl: 1, detektoren: 1 } });
    // F300 sur la Endbox ZE : 2 à l'entrée (liste de la DB) ; F500 : un seul.
    expect(mit("zoellner_mfw", "F300").detektoren).toBe(4);
    expect(mit("zoellner_mfw", "F500-SEN").detektoren).toBe(2);
  });

  it("capteur non choisi, ou nombre inconnu : null et une alerte, jamais un nombre", () => {
    const b = blattVon({ massnahme: 4 });
    const ohne = stueckliste(b, "se_minimel_lynx");
    expect(ohne.detektoren).toBeNull();
    expect(codes(ohne.hinweise)).toContain("detektor_waehlen");
    const radar = stueckliste(b, "se_minimel_lynx", { detektor: "RSK-R" });
    expect(radar.detektoren).toBeNull();
    expect(radar.hinweise).toContainEqual({ code: "systemgrenze_nicht_belegt", feld: "detektoren.jeEinschaltstelle" });
  });

  it("la longueur à couvrir commande le nombre : règle de la maison, et figure officielle à côté", () => {
    const l = stueckliste(blattVon(), "generisch", { warnlaengeM: 400, abstandM: 27 });
    expect(l.warngeber).toMatchObject({ gesamt: 14, jeRichtung: 7, nachAufstellregel: 16 });
    expect(l.hinweise).toContainEqual({ code: "warngeber_aufstellregel_mehr", gesamt: 14, nachAufstellregel: 16 });
    expect(warngeberNachAufstellregel(60, 30)).toBe(3);
    expect(warngeberNachAufstellregel(0, 30)).toBe(1);
    expect(warngeberNachAufstellregel(60, 0)).toBeNull();
  });

  it("MINIMEL Lynx en chaîne : une tête radio EWK-L pour 16 AW126-L au câble", () => {
    const l = stueckliste(blattVon(), "se_minimel_lynx", { warnlaengeM: 600, abstandM: 30, kette: "kabel" });
    expect(l.warngeber).toMatchObject({ gesamt: 20, funk: 2, kabel: 18 });
    expect(l.kabel).toMatchObject({ ketteM: 540, ohneReserve: true });
  });

  it("portée radio : un relais quand il suffit, une alerte quand il ne suffit plus", () => {
    // 6 200 m annoncés, doublés par un relais (site du fabricant).
    const weit = blattVon({ kmVon: "70,000", kmBis: "76,000" });
    const l = stueckliste(weit, "se_minimel_lynx");
    expect(l.einschaltstellen[0].entfernungZurZentraleM).toBe(6840);
    expect(l.repeater).toBe(2);
    expect(codes(l.hinweise)).toEqual(["repeater_noetig", "repeater_noetig"]);
    expect(stueckliste(weit, "se_minimel_lynx", { zentraleKm: "73,000" }).repeater).toBe(0);
    const zuWeit = stueckliste(blattVon({ kmVon: "70,000", kmBis: "82,000" }), "se_minimel_lynx");
    expect(codes(zuWeit.hinweise)).toEqual(["funkreichweite_ueberschritten", "funkreichweite_ueberschritten"]);
    // MFW : aucune portée publique → à saisir.
    expect(stueckliste(blattVon(), "zoellner_mfw").hinweise).toContainEqual({ code: "systemgrenze_nicht_belegt", feld: "funkreichweiteM" });
  });

  it("installation filaire : les longueurs géométriques, sans réserve, et la limite à saisir", () => {
    const l = stueckliste(blattVon({ massnahme: 4 }), "zoellner_autoprowa_kabel", { detektor: "F300", warnlaengeM: 300, abstandM: 30, zentraleKm: "71,470" });
    expect(l.warngeber).toMatchObject({ gesamt: 10, funk: 0, kabel: 10 });
    // 9 intervalles de 30 m ; 870 m de chaque côté jusqu'à la centrale.
    expect(l.kabel).toEqual({ ketteM: 270, annaeherungM: 1740, gesamtM: 2010, ohneReserve: true });
    expect(l).toMatchObject({ sender: 0, repeater: null, detektoren: 4 });
    // 10 selon la maison, 11 selon la figure officielle ; longueur de câble maximale : à saisir.
    expect(l.hinweise).toEqual([
      { code: "warngeber_aufstellregel_mehr", gesamt: 10, nachAufstellregel: 11 },
      { code: "systemgrenze_nicht_belegt", feld: "kabelMaxM" },
      { code: "zusatzversorgung_pruefen" },
    ]);
  });

  it("sans longueur ni écart, une erreur nommée", () => {
    expect(stueckliste(blattVon({}, { warngeber: null }), "generisch")).toEqual({ fehler: "system_warnlaenge_fehlt" });
    expect(stueckliste(blattVon({}, { warngeber: null }), "se_minimel_lynx", { warnlaengeM: 60 })).toEqual({ fehler: "system_abstand_fehlt" });
    expect(stueckliste({ blattArt: "postenplan" }, "generisch")).toEqual({ fehler: "system_kein_warnsystem_blatt" });
    expect(stueckliste(blattVon(), "gibt_es_nicht")).toEqual({ fehler: "system_profil_unbekannt" });
  });
});

describe("⑤ la feuille contre les limites du système", () => {
  it("profil générique : une seule alerte, « les limites ne sont pas contrôlées »", () => {
    expect(systemPruefen(blattVon(), null)).toEqual([{ code: "system_ohne_grenzen_geprueft" }]);
    expect(systemPruefen({ blattArt: "postenplan" }, "generisch")).toEqual([]);
  });

  it("zone plus longue que le Warnbereich usuel du système", () => {
    const lang = blattVon({ kmVon: "70,000", kmBis: "71,910" });
    expect(systemPruefen(lang, "se_minimel_lynx")).toContainEqual({ code: "warnbereich_ueber_ueblicher_laenge", laengeM: 1910, ueblichM: 800 });
    expect(codes(systemPruefen(blattVon(), "se_minimel_lynx"))).not.toContain("warnbereich_ueber_ueblicher_laenge");
    const haus = hausProfil("haus_kabel", "zoellner_autoprowa_kabel", { warnbereichMaxM: { wert: 800, quelle: "haus" } }).profil;
    expect(systemPruefen(lang, haus, { detektor: "F300" })).toContainEqual({ code: "warnbereich_ueber_systemgrenze", laengeM: 1910, maxM: 800 });
  });

  it("Handschalter : 5 s de Mannüberwachung au MFW, 150 m dans une voie de travail non fermée", () => {
    const mfw = systemPruefen(blattVon(), "zoellner_mfw");
    expect(mfw).toContainEqual({ code: "mannueberwachung_zuschlag_pruefen", zuschlagS: 20 });
    expect(mfw).toContainEqual({ code: "profil_widerspruch_quellen", feld: "warngruppenMax" });
    expect(codes(mfw)).not.toContain("handschalter_agl_150m_pruefen");
    const agl = blattVon({ art: "agl", name: "Gleis 1", massnahme: 4, raeumzeitS: 10 });
    expect(agl.einschaltArt).toBe("handschalter");
    expect(systemPruefen(agl, "generisch")).toContainEqual({ code: "handschalter_agl_150m_pruefen", verlaengerungM: 150 });
    expect(codes(systemPruefen(agl, "generisch", { nichtGesperrt: false }))).not.toContain("handschalter_agl_150m_pruefen");
    expect(codes(systemPruefen(blattVon(), "generisch", { regelhinweise: true }))).toContain("atws_planung_handeinschaltung");
  });

  it("un système qui n'est pas une chaîne collective, ou dont l'emploi est restreint", () => {
    expect(codes(systemPruefen(blattVon(), "zoellner_falkon"))).toContain("system_einzelfall_erlaubnis");
    const zvw = systemPruefen(blattVon(), "zoellner_zvw");
    expect(zvw).toContainEqual({ code: "system_nicht_als_feldanlage", typ: "individuell" });
    expect(zvw).toContainEqual({ code: "system_einsatz_eingeschraenkt", einsatz: "nur_vegetation" });
    expect(systemPruefen(blattVon(), "zoellner_nws_lexos")).toContainEqual({ code: "system_nicht_als_feldanlage", typ: "nachwarnung" });
    const fremd = { ...PROFILE.generisch, id: "haus_fremd", hersteller: "Fremd", dbFreigabe: false };
    expect(codes(systemPruefen(blattVon(), fremd))).toContain("system_nicht_in_db_freigabeliste");
  });

  it("vitesse au-delà de ce que le capteur détecte", () => {
    const b = blattVon({ massnahme: 4 });
    expect(systemPruefen(b, "se_minimel_lynx", { detektor: "RSK 89", vKmh: 230 }))
      .toContainEqual({ code: "detektor_geschwindigkeit_ueberschritten", vKmh: 230, vMaxKmh: 220, detektor: "RSK 89" });
    expect(codes(systemPruefen(b, "se_minimel_lynx", { detektor: "RSK123", vKmh: 230 }))).not.toContain("detektor_geschwindigkeit_ueberschritten");
    expect(systemPruefen(b, "zoellner_mfw", { detektor: "F500-SEN", vKmh: 160 })).toContainEqual({ code: "systemgrenze_nicht_belegt", feld: "detektoren.vMaxKmh" });
  });

  it("nombre et écart des Warngeber", () => {
    const b = blattVon();
    // MFW : 17 Teilnehmer au plus (liste de la DB) — 20 Warngeber les dépassent à eux seuls.
    expect(systemPruefen(b, "zoellner_mfw", { warnlaengeM: 600, abstandM: 30 })).toContainEqual({ code: "warngeber_ueber_systemgrenze", anzahl: 20, max: 17 });
    expect(systemPruefen(b, "generisch", { abstandM: 35 })).toContainEqual({ code: "warngeber_abstand_ueber_30", abstandM: 35 });
    // WGH-A+ : l'appareil se règle sur 15 ou 30 m (liste de la DB) ; 27 m n'est pas une position.
    expect(systemPruefen(b, "zoellner_autoprowa_kabel", { abstandM: 27 })).toContainEqual({ code: "warngeber_abstand_nicht_im_profil", abstandM: 27, abstaendeM: [15, 30] });
    expect(codes(systemPruefen(b, "zoellner_autoprowa_kabel", { abstandM: 15 }))).not.toContain("warngeber_abstand_nicht_im_profil");
    // Un écart seulement « usuel » (MINIMEL Lynx, profil de la maison) n'interdit rien.
    expect(codes(systemPruefen(b, "se_minimel_lynx", { abstandM: 27 }))).not.toContain("warngeber_abstand_nicht_im_profil");
    expect(codes(systemPruefen(b, "generisch", { abstandM: 27 }))).toEqual(["system_ohne_grenzen_geprueft"]);
  });

  it("le bruit : 126 dB(A) à 30 m couvrent 97 dB(A), pas 98", () => {
    const b = blattVon();
    const bruit = (o) => codes(systemPruefen(b, "se_minimel_lynx", o)).filter((c) => c.startsWith("stoerschall") || c.startsWith("pegel"));
    expect(bruit({ stoerschallDbA: 97 })).toEqual([]);
    expect(bruit({ stoerschallDbA: 98 })).toEqual(["stoerschall_spitze_maschinenwarngeber", "stoerschall_ueber_abdeckung"]);
    // 120 dB(A) : 91 dB(A) couverts (diagramme).
    expect(bruit({ stoerschallDbA: 95, pegelDbA: 120 })).toEqual(["stoerschall_ueber_abdeckung"]);
    // Plus serré que 30 m, ou deux voies entre la chaîne et le chantier : seul le diagramme tranche.
    expect(bruit({ stoerschallDbA: 95, pegelDbA: 120, abstandM: 15 })).toEqual(["stoerschall_diagramm_lesen"]);
    expect(bruit({ stoerschallDbA: 90, zweiBetriebsgleise: true })).toEqual(["stoerschall_diagramm_lesen"]);
    expect(bruit({ katastermaschine: true, pegelDbA: 106 })).toEqual(["pegel_106_nicht_bei_katastermaschinen"]);
    expect(bruit({ katastermaschine: true, pegelDbA: 110 })).toEqual([]);
    // Sans niveau connu (profil sans marque), la limite se saisit.
    expect(systemPruefen(b, "zoellner_falkon", { stoerschallDbA: 90 })).toContainEqual({ code: "systemgrenze_nicht_belegt", feld: "pegelMaxDbA" });
  });

  it("systemPlanung rend la liste et les alertes d'un seul appel", () => {
    const r = systemPlanung(blattVon(), "se_minimel_lynx");
    expect(r.stueckliste.profil).toBe("se_minimel_lynx");
    expect(codes(r.hinweise)).toEqual(["profil_widerspruch_quellen"]);
    expect(systemPlanung(blattVon({}, { warngeber: null }), "generisch")).toEqual({ stueckliste: null, hinweise: [{ code: "system_ohne_grenzen_geprueft" }, { code: "system_warnlaenge_fehlt" }] });
  });
});

describe("⑥ l'extinction de chaînes : 2.12 → 3.6", () => {
  const modell = (t) => ({ texte: t === undefined ? {} : { "2.12": t } });

  it("la réponse de la BzS est reconnue", () => {
    expect(["entfällt", "Entfällt.", "nicht zutreffend", "-", "keine"].map(ausschaltungArt)).toEqual(Array(5).fill("keine"));
    expect(ausschaltungArt("gemäß beigefügter vertraglicher Regelung mit dem ausführenden Unternehmen")).toBe("vertrag");
    expect(ausschaltungArt("gemäß Bauablaufplan bei den ATWS – Ketten in deren Bereich nicht gearbeitet wird.")).toBe("bauablaufplan");
    expect(ausschaltungArt("Kette 3 nachts aus, Absprache mit der Sicherungsaufsicht")).toBe("festlegung_bzs");
    expect(ausschaltungArt("  ")).toBeNull();
  });

  it("« entfällt » en 2.12 : 3.6 vaut « entfällt », aucune alerte", () => {
    expect(kettenAusschaltung(modell("entfällt"), { mitWarnsystem: true })).toEqual({ art: "keine", text: "entfällt", abschnitt36: "entfällt", anlage3: false, hinweise: [] });
  });

  it("une extinction ordonnée : Anlage 3 due, et 3.6 reste vide tant que personne ne l'a écrit", () => {
    const t = "gemäß Bauablaufplan bei den ATWS – Ketten in deren Bereich nicht gearbeitet wird.";
    const r = kettenAusschaltung(modell(t), { mitWarnsystem: true });
    expect(r).toMatchObject({ art: "bauablaufplan", abschnitt36: null, anlage3: true });
    expect(r.hinweise).toEqual([
      { code: "ketten_ausschaltung_vorgesehen", abschnitt: "2.12", art: "bauablaufplan", text: t },
      { code: "warnbereichsgrenzen_kennzeichnung_fehlt", abschnitt: "3.6" },
    ]);
    const mit = kettenAusschaltung(modell(t), { mitWarnsystem: true, kennzeichnung: " Flatterband an jeder Warnbereichsgrenze " });
    expect(mit.abschnitt36).toBe("Flatterband an jeder Warnbereichsgrenze");
    expect(codes(mit.hinweise)).toEqual(["ketten_ausschaltung_vorgesehen"]);
    expect(codes(kettenAusschaltung(modell(t), { mitWarnsystem: false }).hinweise)).toContain("ausschaltung_ohne_warnsystem");
  });

  it("2.12 illisible : une alerte s'il y a un système, « entfällt » sinon", () => {
    expect(kettenAusschaltung(modell(undefined), { mitWarnsystem: true })).toMatchObject({ art: null, abschnitt36: null, hinweise: [{ code: "ausschaltung_2_12_fehlt" }] });
    expect(kettenAusschaltung(modell(undefined))).toMatchObject({ abschnitt36: "entfällt", hinweise: [] });
    expect(kettenAusschaltung(null).art).toBeNull();
  });

  it("la zone se coupe en chaînes de la longueur saisie", () => {
    const b = blattVon({ kmVon: "70,000", kmBis: "72,000" });
    expect(kettenTeilen(b, 800).ketten).toEqual([
      { nr: 1, kmVon: 70, kmBis: 70.8, laengeM: 800 }, { nr: 2, kmVon: 70.8, kmBis: 71.6, laengeM: 800 }, { nr: 3, kmVon: 71.6, kmBis: 72, laengeM: 400 },
    ]);
    expect(kettenTeilen(b, null)).toEqual({ fehler: "system_kettenlaenge_fehlt" });
    expect(kettenTeilen({}, 800)).toEqual({ fehler: "km_fehlt" });
  });

  it("une chaîne où l'on travaille ne s'éteint pas, ni sa voisine à moins d'une demi-distance", () => {
    const { ketten } = kettenTeilen(blattVon({ kmVon: "70,000", kmBis: "72,000" }), 800);
    expect(aktiveKetten(ketten, { kmVon: "70,100", kmBis: "70,300" })).toEqual({ ein: [1], aus: [2, 3], hinweise: [] });
    // Le chantier finit à 10 m de la limite : la chaîne 2 reste allumée (1a = 15 m).
    expect(aktiveKetten(ketten, { kmVon: "70,700", kmBis: "70,790" }).ein).toEqual([1, 2]);
    expect(aktiveKetten(ketten, { kmVon: "70,700", kmBis: "70,780" }).ein).toEqual([1]);
    expect(aktiveKetten(ketten, { kmVon: "71,700", kmBis: "70,900" }, { aus: [1, 3] })).toEqual({ ein: [2, 3], aus: [1], hinweise: [{ code: "kette_im_arbeitsbereich_aus", kette: 3 }] });
    expect(aktiveKetten(ketten, {})).toEqual({ fehler: "km_fehlt" });
  });
});

describe("⑦ garde-fous du fichier", () => {
  const quelltext = fs.readFileSync(path.resolve(process.cwd(), "src/modules/projektierung/systeme.js"), "utf8");

  it("aucun texte d'écran : les deux filets du banc i18n.logik ne prennent rien", () => {
    const champs = /(?:label|titel|text|hinweis|grund|wort|kurz|desc)\s*:\s*"([^"]{3,})"/g;
    const dictionnaire = /^\s*[a-z_]+:\s*"([^"]{3,})",?\s*$/gm;
    const pris = [champs, dictionnaire].flatMap((re) => [...quelltext.matchAll(re)].map((m) => m[1])).filter((t) => /^[A-ZÄÖÜ]/.test(t));
    expect(pris).toEqual([]);
  });

  it("tout code d'alerte rendu est déclaré dans SYSTEM_CODES, en minuscules, une seule fois", () => {
    const rendus = new Set([...quelltext.matchAll(/(?:melden\(|code: |fehler: |\? )"([a-z0-9_]+)"/g)].map((m) => m[1]));
    // Deux codes existent déjà dans le module (hinweisText.js) et ne sont pas neufs.
    const connus = ["km_fehlt"];
    const libres = ["bauablaufplan", "vertrag", "keine", "festlegung_bzs"];
    expect([...rendus].filter((c) => !SYSTEM_CODES.includes(c) && !connus.includes(c) && !libres.includes(c))).toEqual([]);
    expect(new Set(SYSTEM_CODES).size).toBe(SYSTEM_CODES.length);
    expect(SYSTEM_CODES.every((c) => /^[a-z0-9_]+$/.test(c))).toBe(true);
  });
});

describe("décisions du 16.11.2026 · règles de l'A08 et valeurs fabricant", () => {
  it("chaque valeur porte une source de QUELLEN qui a une URL ; l'introuvable reste null", async () => {
    const { A08_REGELN, HERSTELLERWERTE, QUELLEN: Q, PROFILE: P } = await import("../systeme.js");
    const werte = [...Object.values(A08_REGELN), ...Object.values(HERSTELLERWERTE).flatMap((x) => Object.values(x))];
    for (const x of werte) if (x.wert != null) expect(Q[x.quelle] && Q[x.quelle].url, x.stelle).toBeTruthy();
    expect(Object.keys(HERSTELLERWERTE).every((id) => P[id])).toBe(true);
    expect(A08_REGELN).toMatchObject({ ketteLaengeMaxM: { wert: 800 }, ketteLaengeErsteLetzteMaxM: { wert: 830 }, ketteLaengeManuelleRuecknahmeMaxM: { wert: 400 }, vereinfachtArbeitszeitMaxH: { wert: 16 }, vereinfachtEinschaltstellenMax: { wert: 2 } });
    expect(HERSTELLERWERTE.se_minimel_lynx).toMatchObject({ funkWarnmittelMaxJeZentrale: { wert: 10 }, baustellenlaengeJeKetteM: { wert: 450 }, handtasterKabelMaxM: { wert: 50 }, kabelMaxM: { wert: null } });
    expect(HERSTELLERWERTE.zoellner_autoprowa_kabel).toMatchObject({ baustellenlaengeMinM: { wert: 50 }, baustellenlaengeMaxM: { wert: 1050 } });
    expect(Q.dguv_101_024.url).toBe("https://publikationen.dguv.de/widgets/pdf/download/article/1363");
    expect(P.zoellner_mfw.grenzen.zuschlagMannueberwachungS).toMatchObject({ wert: 20, quelle: "db_foliensatz_4" });
  });
});
