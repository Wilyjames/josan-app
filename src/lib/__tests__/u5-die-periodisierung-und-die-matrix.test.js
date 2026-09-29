// ============================================================
//  BANC UPDATE 5 · PREMIER ÉTAGE (UNITÉ) — LA PÉRIODISATION ET LA MATRICE.
//  29.09.2026 (Wortlaut 219, phase C, update 5 ; relevé D6–D11 §4 et §5).
//
//  FIXTURES INVENTÉES, ET DITES TELLES. Les salariés s'appellent « Anton
//  Beispiel », « Berta Muster », « Cäsar Probe » … ; les chantiers « P-Bahnhof
//  Musterstadt ». Les pièces réelles restent hors dépôt.
//
//  CE QUE CE BANC PROTÈGE, en une phrase par famille :
//   · une mission de 1 à 7 jours reste UN brouillon, même à cheval sur deux KW ;
//   · un mois donne quatre ou cinq LN, partielles comprises ;
//   · un service de nuit tient sur UNE ligne, datée du jour de DÉBUT ;
//   · une heure jamais constatée sort marquée `geplant`, et un brouillon
//     `geplant` ne va pas au client ;
//   · un code sans correspondance laisse la case blanche et BLOQUE ;
//   · une journée tombée ne devient jamais des heures prestées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { PAUSE_DEF, setPausenregel } from "../lohn.js";
import {
  LNW_FWD, LNW_INFRAGO, AUSFALL_NACH_STATUS, AUSFALL_IMMER,
  PERIODE_ISO_WOCHE, PERIODE_MONAT, normKunde, rollenCodeSetzen,
} from "../kunden.js";
import {
  lnwPerioden, lnwZeile, lnwZeilen, lnwBlaetter, lnwGabarit, lnwEntwurf,
  lnwVorbereiten, lnwDarfZumKunden, bruttoMinuten, endeDatum,
  fwdTagSchreibweise, datumDeutsch, NICHTS_ZU_MELDEN,
  FWD_ZEILEN_PRO_BLATT, INFRAGO_ZEILEN_PRO_BLATT,
} from "../lnw.js";

const FWD = normKunde({
  name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD,
  vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const INFRA = normKunde({
  name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO,
  vorlageVersion: "SiLei (erfunden)", ausfallRegel: AUSFALL_IMMER,
});

const e = (o) => ({
  id: o.id || `${o.datum}-${o.name}`, datum: o.datum, name: o.name,
  funktion: o.funktion || "100 SI", zweitfunktion: o.zweitfunktion || "",
  von: o.von || "07:00", bis: o.bis || "15:30", status: o.status || "",
  sid: o.sid || null,
});

beforeEach(() => { setPausenregel(PAUSE_DEF()); });

describe("La périodisation", () => {
  it("1 à 7 jours = UN brouillon exact, même à cheval sur deux KW", () => {
    // 26.09.2026 est un samedi (KW 39), 28.09 un lundi (KW 40).
    const p = lnwPerioden({ von: "2026-09-26", bis: "2026-09-28" });
    expect(p).toHaveLength(1);
    expect(p[0].von).toBe("2026-09-26");
    expect(p[0].bis).toBe("2026-09-28");
    expect(p[0].art).toBe("einsatz");
    expect(p[0].tage).toBe(3);
  });

  it("plus de 7 jours = un LN par semaine ISO, partielles comprises", () => {
    const p = lnwPerioden({ von: "2026-09-26", bis: "2026-10-03" });
    expect(p.map((x) => [x.von, x.bis])).toEqual([
      ["2026-09-26", "2026-09-27"],
      ["2026-09-28", "2026-10-03"],
    ]);
    expect(p.every((x) => x.art === "iso_woche")).toBe(true);
  });

  it("un chantier d'un MOIS donne quatre ou cinq LN", () => {
    const p = lnwPerioden({ von: "2026-09-01", bis: "2026-09-30" });
    expect(p.length).toBeGreaterThanOrEqual(4);
    expect(p.length).toBeLessThanOrEqual(5);
    expect(p[0].von).toBe("2026-09-01");
    expect(p[p.length - 1].bis).toBe("2026-09-30");
    // Aucun trou, aucun recouvrement : les périodes se touchent bout à bout.
    for (let i = 1; i < p.length; i += 1) {
      const vorTag = new Date(p[i].von);
      vorTag.setDate(vorTag.getDate() - 1);
      expect(vorTag.toISOString().slice(0, 10)).toBe(p[i - 1].bis);
    }
  });

  it("une périodicité réglée par le client prend la main sur la règle du Haus", () => {
    const p = lnwPerioden({ von: "2026-09-26", bis: "2026-09-28", periodizitaet: PERIODE_ISO_WOCHE });
    expect(p).toHaveLength(2);
    const m = lnwPerioden({ von: "2026-09-26", bis: "2026-10-03", periodizitaet: PERIODE_MONAT });
    expect(m.map((x) => [x.von, x.bis])).toEqual([
      ["2026-09-26", "2026-09-30"],
      ["2026-10-01", "2026-10-03"],
    ]);
  });

  it("sans dates, aucune période — et pas une période inventée", () => {
    expect(lnwPerioden({})).toEqual([]);
    expect(lnwPerioden({ von: "2026-09-01" })).toEqual([]);
  });
});

describe("Le service de nuit", () => {
  it("21:00 à 09:45 tient sur UNE ligne, datée du jour de début", () => {
    expect(bruttoMinuten("21:00", "09:45")).toBe(765);
    expect(endeDatum("2026-09-27", "21:00", "09:45")).toBe("2026-09-28");
    const r = lnwZeile(e({ datum: "2026-09-27", name: "Anton Beispiel", von: "21:00", bis: "09:45" }), { kunde: INFRA });
    expect(r.zeile.datum).toBe("2026-09-27");
    expect(r.zeile.endeDatum).toBe("2026-09-28");
    expect(r.zeile.von).toBe("21:00");
    expect(r.zeile.bis).toBe("09:45");
  });

  it("un service de jour ne fabrique pas un lendemain", () => {
    expect(endeDatum("2026-09-27", "07:00", "15:30")).toBe("2026-09-27");
  });

  it("la pause vient de la Pausenregel de la maison, elle n'est pas devinée", () => {
    const r = lnwZeile(e({ datum: "2026-09-27", name: "Anton Beispiel", von: "21:00", bis: "09:45" }), { kunde: INFRA });
    // Règle par défaut : 12 h 45 brut → dernier palier atteint = 60 minutes.
    expect(r.zeile.pause).toBe("60");
    // Sans heures, PAS de pause : on ne calcule pas une pause sur rien. La
    // Schicht est construite à la main — le raccourci `e()` pose des horaires
    // par défaut, et un défaut aurait fait passer le banc pour une mauvaise
    // raison (c'est ce qu'il a fait à son premier essai).
    const ohne = lnwZeile(
      { id: "E0", datum: "2026-09-27", name: "Berta Muster", funktion: "100 SI", von: "", bis: "", status: "" },
      { kunde: INFRA },
    );
    expect(ohne.zeile.pause).toBeNull();
    expect(ohne.blockiert).toBe(true);
    expect(ohne.offen[0].pflicht).toBe(true);
  });
});

describe("Le réel tranché, et le prévu marqué", () => {
  it("sans Ist-Zeit, la ligne sort marquée geplant et n'ira pas au client", () => {
    const r = lnwZeile(e({ datum: "2026-09-28", name: "Cäsar Probe" }), { kunde: INFRA });
    expect(r.zeile.geplant).toBe(true);
    expect(r.zeile.bemerkungen).toMatch(/geplant/);
    expect(lnwDarfZumKunden([r.zeile]).ok).toBe(false);
  });

  it("une Ist-Zeit TRANCHÉE remplace le prévu et lève la marque", () => {
    const einsatz = e({ id: "E1", datum: "2026-09-28", name: "Cäsar Probe", von: "07:00", bis: "15:30" });
    const r = lnwZeile(einsatz, { kunde: INFRA, ist: { E1: { st: "ok", von: "06:45", bis: "16:10" } } });
    expect(r.zeile.von).toBe("06:45");
    expect(r.zeile.bis).toBe("16:10");
    expect(r.zeile.geplant).toBe(false);
    expect(lnwDarfZumKunden([r.zeile]).ok).toBe(true);
  });

  it("un relevé encore OUVERT ne remplace rien — le plan reste le plan", () => {
    const einsatz = e({ id: "E2", datum: "2026-09-28", name: "Cäsar Probe" });
    const r = lnwZeile(einsatz, { kunde: INFRA, ist: { E2: { st: "offen", von: "06:00", bis: "18:00" } } });
    expect(r.zeile.von).toBe("07:00");
    expect(r.zeile.geplant).toBe(true);
  });
});

describe("Un code sans correspondance bloque, et reste visible", () => {
  it("300 SAS sur un FWD : case blanche, entrée PFLICHT, blocage", () => {
    const r = lnwZeile(e({ datum: "2026-09-28", name: "Dora Beispiel", funktion: "300 SAS" }), { kunde: FWD });
    expect(r.zeile.taetigkeit).toBeNull();
    expect(r.blockiert).toBe(true);
    const eintrag = r.offen.find((o) => o.feld === "funktion_300");
    expect(eintrag.pflicht).toBe(true);
    expect(eintrag.grund).toMatch(/Schaltantragsteller/);
  });

  it("la double fonction s'écrit avec une barre oblique quand les DEUX sont sûres", () => {
    const r = lnwZeile(e({ datum: "2026-09-28", name: "Emil Muster", funktion: "150 SA", zweitfunktion: "250 BE" }), { kunde: FWD });
    expect(r.zeile.taetigkeit).toBe("C/M");
    expect(r.blockiert).toBe(false);
  });

  it("une seconde fonction sans correspondance suffit à bloquer la ligne entière", () => {
    const r = lnwZeile(e({ datum: "2026-09-28", name: "Emil Muster", funktion: "150 SA", zweitfunktion: "425 WS HFE" }), { kunde: FWD });
    expect(r.zeile.taetigkeit).toBeNull();
    expect(r.blockiert).toBe(true);
  });

  it("une décision inscrite chez le Kunde débloque la même ligne", () => {
    const geregelt = rollenCodeSetzen(FWD, "350", "L").kunde;
    const r = lnwZeile(e({ datum: "2026-09-28", name: "Frida Probe", funktion: "350 HBÜP" }), { kunde: geregelt });
    expect(r.zeile.taetigkeit).toBe("L");
    expect(r.blockiert).toBe(false);
  });

  it("le même code manquant ne se répète pas soixante fois dans la liste", () => {
    const liste = [];
    for (let i = 0; i < 20; i += 1) liste.push(e({ datum: "2026-09-28", name: `P-${i}`, funktion: "300 SAS" }));
    const r = lnwZeilen(liste, { kunde: FWD });
    expect(r.offen.filter((o) => o.feld === "funktion_300")).toHaveLength(1);
    expect(r.blockiert).toBe(true);
  });
});

describe("Les journées tombées", () => {
  it("un Ausfall bezahlt figure SANS heures ; l'unbezahlt ne figure pas", () => {
    const bez = lnwZeile(e({ datum: "2026-09-28", name: "Gerd Muster", status: "Ausfallschicht bezahlt" }), { kunde: FWD });
    expect(bez.zeile.aufnehmen).toBe(true);
    expect(bez.zeile.von).toBeNull();
    expect(bez.zeile.bis).toBeNull();
    expect(bez.zeile.pause).toBeNull();
    expect(bez.zeile.bemerkungen).toMatch(/Ausfall/);
    const un = lnwZeile(e({ datum: "2026-09-28", name: "Gerd Muster", status: "Ausfallschicht unbezahlt" }), { kunde: FWD });
    expect(un.zeile.aufnehmen).toBe(false);
  });

  it("une décision encore ouverte BLOQUE la feuille et se voit", () => {
    const r = lnwZeile(e({ datum: "2026-09-28", name: "Gerd Muster", status: "Ausfallschicht" }), { kunde: FWD });
    expect(r.blockiert).toBe(true);
    expect(r.offen.some((o) => o.pflicht && /Ausfallschicht/.test(o.label))).toBe(true);
  });

  it("une Schicht tombée ne devient pas une ligne prestée dans lnwZeilen", () => {
    const r = lnwZeilen([
      e({ datum: "2026-09-28", name: "Gerd Muster", status: "Ausfallschicht unbezahlt" }),
      e({ datum: "2026-09-28", name: "Hanna Probe" }),
    ], { kunde: FWD });
    expect(r.zeilen.map((z) => z.name)).toEqual(["HANNA PROBE"]);
  });
});

describe("Les feuilles : chacune sa loi", () => {
  const drei = ["2026-09-28", "2026-09-29", "2026-09-30"];
  const zwanzig = [];
  for (const d of drei) for (let i = 0; i < 20; i += 1) zwanzig.push(e({ datum: d, name: `P-${String(i).padStart(2, "0")} Muster`, funktion: "100 SI" }));

  it("FWD : une feuille par JOUR, dix lignes — vingt salariés sur trois jours = six feuilles", () => {
    const { zeilen } = lnwZeilen(zwanzig, { kunde: FWD });
    expect(zeilen).toHaveLength(60);
    const bl = lnwBlaetter(LNW_FWD, zeilen);
    expect(bl).toHaveLength(6);
    expect(bl.every((b) => b.zeilen.length <= FWD_ZEILEN_PRO_BLATT)).toBe(true);
    // Chaque feuille ne porte qu'UNE date : c'est ce que l'en-tête impose.
    expect(bl.every((b) => new Set(b.zeilen.map((z) => z.datum)).size === 1)).toBe(true);
    expect([...new Set(bl.map((b) => b.datum))]).toEqual(drei);
  });

  it("InfraGO : douze lignes par feuille, sur toute la période", () => {
    const { zeilen } = lnwZeilen(zwanzig, { kunde: INFRA });
    const bl = lnwBlaetter(LNW_INFRAGO, zeilen);
    expect(bl).toHaveLength(Math.ceil(60 / INFRAGO_ZEILEN_PRO_BLATT));
    // …et une feuille d'InfraGO peut porter plusieurs dates, elle.
    expect(bl.some((b) => new Set(b.zeilen.map((z) => z.datum)).size > 1)).toBe(true);
  });

  it("une période sans une seule ligne garde quand même une feuille", () => {
    expect(lnwBlaetter(LNW_FWD, [])).toHaveLength(1);
    expect(lnwBlaetter(LNW_INFRAGO, [])).toHaveLength(1);
  });
});

describe("Jamais une mise en page pour l'autre", () => {
  it("les colonnes du FWD et celles de l'InfraGO ne se recouvrent pas", () => {
    const f = lnwGabarit(LNW_FWD, { blaetter: [{ datum: "2026-09-28", zeilen: [] }] }).gabarit;
    const i = lnwGabarit(LNW_INFRAGO, { blaetter: [{ datum: null, zeilen: [] }] }).gabarit;
    const spalten = (g) => g.abschnitte.find((a) => a.art === "tabelle").spalten.map((s) => s.feld);
    expect(spalten(f)).toContain("unterschrift");
    expect(spalten(f)).toContain("personalnr");
    expect(spalten(i)).not.toContain("unterschrift");
    expect(spalten(i)).toContain("nr");
    expect(spalten(i)).toContain("svs");
    expect(spalten(f)).not.toContain("svs");
    expect(f.titel).toBe("Tagesnachweis/-Protokoll Personal");
    expect(i.titel).toBe("Leistungsnachweis");
  });

  it("un type sans muster est refusé NOMMÉMENT, pas rapproché du plus proche", () => {
    expect(lnwGabarit("andere", {}).refus.code).toBe("kein_muster");
    expect(lnwEntwurf({ kunde: normKunde({ name: "Theta", lnwTyp: "manuell" }) }).refus.code).toBe("kein_muster");
  });

  it("les deux imprimés sont en PAYSAGE, comme les pièces mesurées", () => {
    expect(lnwGabarit(LNW_FWD, { blaetter: [] }).gabarit.querformat).toBe(true);
    expect(lnwGabarit(LNW_INFRAGO, { blaetter: [] }).gabarit.querformat).toBe(true);
  });
});

describe("Le brouillon d'une période", () => {
  const kopf = { auftraggeber: "Muster Bahn Nord GmbH", baustelle: "P-Bahnhof Musterstadt", anr: "A-999001", sap: "133000001", ort: "Musterstadt" };

  it("l'en-tête de gestion est répété sur CHAQUE feuille", () => {
    const einsaetze = [];
    for (let i = 0; i < 12; i += 1) einsaetze.push(e({ datum: "2026-09-28", name: `P-${i} Muster` }));
    const r = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0], einsaetze, kopf });
    expect(r.blaetter).toBe(2);
    expect(r.entwurf.felder.b1_datum.wert).toBe("28.09.2026");
    expect(r.entwurf.felder.b2_datum.wert).toBe("28.09.2026");
    expect(r.entwurf.felder.b1_auftragnehmer.wert).toBe("Josan GmbH");
    expect(r.entwurf.felder.b2_auftragnehmer.wert).toBe("Josan GmbH");
  });

  it("chaque valeur connue porte sa COUCHE F2", () => {
    const r = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Ida Muster" })], kopf });
    expect(r.entwurf.felder.zeitraum.schicht).toBe("plan");
    expect(r.entwurf.felder.b1_sap.wert).toBe("133000001");
  });

  it("les champs sans source du Haus entrent dans « zu ergänzen » AVEC leur motif", () => {
    const r = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Ida Muster" })], kopf });
    const feld = (n) => r.entwurf.zuErgaenzen.find((z) => z.feld === n);
    expect(feld("b1_aar").grund).toMatch(/nicht belegt/);
    expect(feld("b1_bahnstelle")).toBeTruthy();
    expect(feld("b1_interneNr")).toBeTruthy();
    // …et AUCUN d'eux n'est écrit dans les champs.
    expect(r.entwurf.felder.b1_aar).toBeUndefined();
    expect(r.entwurf.felder.b1_bahnstelle).toBeUndefined();
  });

  it("InfraGO : un Monat qui couvre deux mois reste VIDE et le dit", () => {
    const p = lnwPerioden({ von: "2026-09-28", bis: "2026-10-04", periodizitaet: PERIODE_ISO_WOCHE })[0];
    const r = lnwEntwurf({ kunde: INFRA, periode: p,
      einsaetze: [e({ datum: "2026-09-28", name: "Jonas Muster" }), e({ datum: "2026-10-02", name: "Jonas Muster" })], kopf });
    expect(r.entwurf.felder.b1_monat).toBeUndefined();
    expect(r.entwurf.zuErgaenzen.some((z) => /zwei Kalendermonaten/.test(z.grund))).toBe(true);
    // La ligne, elle, porte le DATE complet : rien n'est perdu.
    expect(r.entwurf.tabellen.blatt1[0].datumLang).toBe("28.09.2026");
  });

  it("la zone bureau de l'InfraGO n'est pas au Sakra — et elle ne dit pas « zu ergänzen »", () => {
    const r = lnwEntwurf({ kunde: INFRA, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Karl Muster" })], kopf });
    const z = r.entwurf.tabellen.blatt1[0];
    for (const c of ["svs", "nk", "uez", "nz", "sz", "fz"]) expect(z[c]).toBe(NICHTS_ZU_MELDEN);
    // Les colonnes matériel, elles, sont VRAIMENT inconnues : `null`.
    for (const c of ["gsmr", "wgh", "eg", "eb", "sh2", "pkwKm"]) expect(z[c]).toBeNull();
  });

  it("le matériel seulement planifié va dans un encart nommé, jamais dans les colonnes comptées", () => {
    const r = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Lena Muster" })], kopf,
      material: [{ name: "P-ATWS", menge: "130", einheit: "m", boxen: "4" }] });
    expect(r.entwurf.tabellen.material_geplant[0].lage).toBe("geplant");
    expect(r.entwurf.tabellen.blatt1[0].sh2).toBeNull();
    // Matériel jamais regardé (`null`) ≠ regardé et vide (`[]`).
    const ohne = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Lena Muster" })], kopf });
    expect(ohne.entwurf.tabellen.material_geplant).toBeUndefined();
  });

  it("la signature du salarié reste null — le PDF n'aura rien à recopier", () => {
    const r = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Mia Muster" })], kopf });
    expect(r.entwurf.tabellen.blatt1[0].unterschrift).toBeNull();
    expect(r.entwurf.tabellen.blatt1[0].tagFwd).toBe(fwdTagSchreibweise("2026-09-28"));
    expect(r.entwurf.tabellen.blatt1[0].name).toBe("MIA MUSTER");
  });
});

describe("La porte unique : d'une mission à ses brouillons", () => {
  it("un mois de mission donne quatre ou cinq préparations, chacune datée", () => {
    const einsaetze = [];
    for (let j = 1; j <= 30; j += 1) {
      einsaetze.push(e({ datum: `2026-09-${String(j).padStart(2, "0")}`, name: "Nora Muster" }));
    }
    const r = lnwVorbereiten({ kunde: INFRA, einsaetze, kopf: { baustelle: "P-Bahnhof Musterstadt" } });
    expect(r.refus).toBeNull();
    expect(r.vorbereitungen.length).toBeGreaterThanOrEqual(4);
    expect(r.vorbereitungen.length).toBeLessThanOrEqual(5);
    expect(r.vorbereitungen[0].entwurf.zeitraum.label).toMatch(/KW \d+/);
    // Ce Kunde n'a PAS réglé de périodicité : c'est la règle de la maison qui
    // s'applique, et la porte le dit au lieu de la faire passer pour une
    // clause du contrat.
    expect(r.periodizitaet.herkunft).toBe("haus");
    const geregelt = normKunde({ ...INFRA, periodizitaet: PERIODE_MONAT });
    const m = lnwVorbereiten({ kunde: geregelt, einsaetze, kopf: { baustelle: "P-Bahnhof Musterstadt" } });
    expect(m.periodizitaet).toEqual({ wert: PERIODE_MONAT, herkunft: "kunde" });
    expect(m.vorbereitungen).toHaveLength(1);
  });

  it("un Kunde sans muster ne produit RIEN, et dit pourquoi", () => {
    const r = lnwVorbereiten({ kunde: normKunde({ name: "Omega", lnwTyp: "manuell" }), einsaetze: [] });
    expect(r.vorbereitungen).toEqual([]);
    expect(r.refus.code).toBe("kein_muster");
  });

  it("sans un seul jour, aucune période — et un refus nommé", () => {
    expect(lnwVorbereiten({ kunde: FWD, einsaetze: [] }).refus.code).toBe("keine_tage");
  });

  it("l'écriture allemande de la date est fixe, quelle que soit la langue de l'écran", () => {
    expect(datumDeutsch("2026-02-22")).toBe("22.02.2026");
    expect(fwdTagSchreibweise("2026-02-22")).toBe("SO. 22");
  });
});
