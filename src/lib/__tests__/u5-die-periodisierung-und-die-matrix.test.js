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
  fwdTagSchreibweise, datumDeutsch, sakraDesTages,
  FWD_ZEILEN_PRO_BLATT, INFRAGO_ZEILEN_PRO_BLATT,
} from "../lnw.js";

const FWD = normKunde({
  name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD,
  vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const INFRA = normKunde({
  name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO, lnwMitIstzeiten: true, /* 26.10.2026 — le LN suit le Wochenplan ; ce banc mesure la liaison à l'Ist, qui ne vit plus que sous le réglage du Kunde `lnwMitIstzeiten`. */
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
  // CLAUSE 237 (29.09) : « c est 1 par baustelle...si le baustelle est sur
  // plusieurs jours..c est 1 leistungsnachweis c est 1 par baustelle selon son
  // leistungszeitraum ». Les quatre bancs qui tenaient ici mesuraient la
  // découpe de l'update 5 — un brouillon par mission courte, un LN par semaine
  // ISO au-delà, une périodicité réglable chez le Kunde. Cette découpe N'EXISTE
  // PLUS, et ces bancs mesurent maintenant qu'elle a bien disparu : un banc qui
  // garderait l'ancienne règle empêcherait la nouvelle d'exister.
  it("trois jours à cheval sur deux KW = UN Nachweis, pour tout le Leistungszeitraum", () => {
    // 26.09.2026 est un samedi (KW 39), 28.09 un lundi (KW 40).
    const p = lnwPerioden({ von: "2026-09-26", bis: "2026-09-28" });
    expect(p).toHaveLength(1);
    expect(p[0].von).toBe("2026-09-26");
    expect(p[0].bis).toBe("2026-09-28");
    expect(p[0].art).toBe("leistungszeitraum");
    expect(p[0].tage).toBe(3);
  });

  it("huit jours à cheval sur deux mois restent UN SEUL Nachweis, et il porte les deux mois", () => {
    const p = lnwPerioden({ von: "2026-09-26", bis: "2026-10-03" });
    expect(p.map((x) => [x.von, x.bis])).toEqual([["2026-09-26", "2026-10-03"]]);
    // « l'en-tête Monat/Jahr porte le mois du Leistungszeitraum et, s'il en
    // traverse deux, les deux mois » (clause 237).
    expect(p[0].monate).toEqual(["09/2026", "10/2026"]);
  });

  it("un chantier d'un MOIS ne donne toujours qu'UN Nachweis", () => {
    const p = lnwPerioden({ von: "2026-09-01", bis: "2026-09-30" });
    expect(p).toHaveLength(1);
    expect(p[0].von).toBe("2026-09-01");
    expect(p[0].bis).toBe("2026-09-30");
    expect(p[0].tage).toBe(30);
    expect(p[0].monate).toEqual(["09/2026"]);
  });

  it("une périodicité réglée chez le client ne découpe PLUS rien — et ce n'est pas silencieux", () => {
    // Le réglage se relit (personne n'efface ce qu'un humain a inscrit), mais
    // il n'agit plus : un réglage ignoré en silence est pire qu'un réglage
    // refusé, alors la porte le DIT.
    expect(lnwPerioden({ von: "2026-09-26", bis: "2026-09-28", periodizitaet: PERIODE_ISO_WOCHE })).toHaveLength(1);
    expect(lnwPerioden({ von: "2026-09-26", bis: "2026-10-03", periodizitaet: PERIODE_MONAT })
      .map((x) => [x.von, x.bis])).toEqual([["2026-09-26", "2026-10-03"]]);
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
    // LA MARQUE DE LA MAISON A SON PROPRE CHAMP. « geplant » et un Ausfall
    // nommé sont des avertissements INTERNES ; la colonne `Bemerkungen` du
    // formulaire, elle, ne parle que du matériel de la Sakra (règle 2 des
    // trois manuels). Les mélanger aurait envoyé « geplant » au donneur
    // d'ordre au milieu de « 2 x Sh2, 350 m FA, Vorhaltung ».
    expect(r.zeile.marke).toMatch(/geplant/);
    // 08.10.2026 · Wortlaut 514 — la porte AVERTIT avec le compte, elle ne
    // refuse plus (« corrige ca blok bcp », le propriétaire).
    const p = lnwDarfZumKunden([r.zeile]);
    expect(p.ok).toBe(true);
    expect(p.stufe).toBe("warnen");
    expect(p.betroffen).toBe(1);
  });

  it("une Ist-Zeit TRANCHÉE remplace le prévu et lève la marque", () => {
    const einsatz = e({ id: "E1", datum: "2026-09-28", name: "Cäsar Probe", von: "07:00", bis: "15:30" });
    const r = lnwZeile(einsatz, { kunde: INFRA, ist: { E1: { st: "ok", von: "06:45", bis: "16:10" } } });
    expect(r.zeile.von).toBe("06:45");
    expect(r.zeile.bis).toBe("16:10");
    expect(r.zeile.geplant).toBe(false);
    expect(lnwDarfZumKunden([r.zeile]).stufe).toBe("frei");
  });

  it("un relevé encore OUVERT ne remplace rien — le plan reste le plan", () => {
    const einsatz = e({ id: "E2", datum: "2026-09-28", name: "Cäsar Probe" });
    const r = lnwZeile(einsatz, { kunde: INFRA, ist: { E2: { st: "offen", von: "06:00", bis: "18:00" } } });
    expect(r.zeile.von).toBe("07:00");
    expect(r.zeile.geplant).toBe(true);
  });
});

describe("Un code sans correspondance bloque, et reste visible", () => {
  // 14.10.2026, le propriétaire : SAS = Schaltantragsteller → « O » sur le FWD est juste.
  it("300 SAS sur un FWD : « O », sans blocage (14.10.2026) ; 275 MO LF reste sans lettre", () => {
    const r = lnwZeile(e({ datum: "2026-09-28", name: "Dora Beispiel", funktion: "300 SAS" }), { kunde: FWD });
    expect(r.zeile.taetigkeit).toBe("O");
    expect(r.blockiert).toBe(false);
    const r2 = lnwZeile(e({ datum: "2026-09-28", name: "Dora Beispiel", funktion: "275 MO LF" }), { kunde: FWD });
    expect(r2.zeile.taetigkeit).toBeNull();
    expect(r2.blockiert).toBe(true);
    const eintrag = r2.offen.find((o) => o.feld === "funktion_275");
    expect(eintrag.pflicht).toBe(true);
    expect(eintrag.grund).toMatch(/Lokführer/);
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
    for (let i = 0; i < 20; i += 1) liste.push(e({ datum: "2026-09-28", name: `P-${i}`, funktion: "275 MO LF" }));
    const r = lnwZeilen(liste, { kunde: FWD });
    expect(r.offen.filter((o) => o.feld === "funktion_275")).toHaveLength(1);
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
    expect(bez.zeile.marke).toMatch(/Ausfall/);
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
    // Le nom se porte tel que la maison l'a inscrit ; `nameGross` est la
    // version « in Druckbuchstaben » que le FWD et le FSG exigent, et
    // l'InfraGO ne demande pas. Une seule majuscule imposée partout aurait
    // fait écrire à l'InfraGO ce que son manuel ne demande pas.
    expect(r.zeilen.map((z) => z.name)).toEqual(["Hanna Probe"]);
    expect(r.zeilen.map((z) => z.nameGross)).toEqual(["HANNA PROBE"]);
  });
});

describe("Les feuilles : chacune sa loi", () => {
  const drei = ["2026-09-28", "2026-09-29", "2026-09-30"];
  const zwanzig = [];
  for (const d of drei) for (let i = 0; i < 20; i += 1) zwanzig.push(e({ datum: d, name: `P-${String(i).padStart(2, "0")} Muster`, funktion: "100 SI" }));
  // Aucun des vingt n'est Sakra : le jour la NOMME, et c'est ce que le modèle
  // S1 range dans `z.lnw.sakra`. Sans elle, le jour n'a pas de ligne pour son
  // matériel, et la feuille le dirait.
  const sakraDrei = Object.fromEntries(drei.map((d) => [d, "P-00 Muster"]));

  // CLAUSE 237 : le FWD ne tire PLUS une feuille par jour. Son en-tête porte
  // un `Datum` au singulier, d'où l'ancienne déduction ; les manuels corrigés
  // disent « Datum = erster Tag des Blattes ». Les deux imprimés paginent donc
  // pareil : dix lignes, une ligne vide après chaque jour, un jour jamais
  // coupé tant qu'il TIENT.
  it("dix lignes par feuille des DEUX côtés — les douze de l'InfraGO sont tombées", () => {
    expect(FWD_ZEILEN_PRO_BLATT).toBe(10);
    expect(INFRAGO_ZEILEN_PRO_BLATT).toBe(10);
  });

  it("vingt salariés sur trois jours : un jour ne tient pas sur dix lignes, et la feuille le DIT", () => {
    const { zeilen } = lnwZeilen(zwanzig, { kunde: FWD, sakraProTag: sakraDrei });
    expect(zeilen).toHaveLength(60);
    const bl = lnwBlaetter(LNW_FWD, zeilen);
    expect(bl.every((b) => b.zeilen.length <= FWD_ZEILEN_PRO_BLATT)).toBe(true);
    // 21 lignes par jour (20 salariés + la ligne vide) : trois jours en
    // demandent neuf. « Jamais coupé » est ici physiquement impossible, et le
    // banc exige que ce soit NOMMÉ plutôt que subi en silence.
    expect(bl).toHaveLength(9);
    const gemeldet = [...new Set(bl.flatMap((b) => b.ueberlauf))].sort();
    expect(gemeldet).toEqual(drei);
    // Chaque jour COMMENCE bien sur une feuille neuve.
    expect(bl.filter((b) => b.datum === drei[0])).toHaveLength(3);
  });

  it("la Sakra du jour est celle que le jour NOMME, sinon la première fonction Sakra/SAS", () => {
    const desTages = [
      { name: "Bea Muster", funktion: "100 SI" },
      { name: "Anna Muster", funktion: "150 SAKRA" },
      { name: "Cara Muster", funktion: "300 SAS" },
    ];
    // Sans nom posé : la 150 avant la 300, dans cet ordre, et pas « la
    // première de la liste ».
    expect(sakraDesTages(desTages)).toBe("Anna Muster");
    // Un nom posé par le jour (modèle S1, `z.lnw.sakra`) prend la main.
    expect(sakraDesTages(desTages, "Bea Muster")).toBe("Bea Muster");
    // Personne de qualifié, et personne de nommé : « », jamais un repli sur
    // le premier venu — ce serait poser un responsable que personne n'a choisi.
    expect(sakraDesTages([{ name: "Bea Muster", funktion: "100 SI" }])).toBe("");
  });

  it("une ligne VIDE suit chaque jour, et elle n'est pas un manque", () => {
    const zeilen = lnwZeilen([
      e({ datum: "2026-09-28", name: "Anna Muster", funktion: "150 SAKRA" }),
      e({ datum: "2026-09-28", name: "Bea Muster" }),
      e({ datum: "2026-09-29", name: "Anna Muster", funktion: "150 SAKRA" }),
    ], { kunde: INFRA, sakraProTag: {} }).zeilen;
    const bl = lnwBlaetter(LNW_INFRAGO, zeilen);
    expect(bl).toHaveLength(1);
    // 2 + vide + 1 + vide = cinq rangs.
    expect(bl[0].zeilen).toHaveLength(5);
    expect(bl[0].zeilen[2].leer).toBe(true);
    expect(bl[0].zeilen[4].leer).toBe(true);
    // …et la Sakra passe DEVANT, dans son jour (règle 4).
    expect(bl[0].zeilen[0].name).toBe("Anna Muster");
    expect(bl[0].zeilen[0].sakra).toBe(true);
    expect(bl[0].zeilen[1].sakra).toBe(false);
  });

  it("un jour qui ne tient plus sur la feuille en cours COMMENCE sur la suivante", () => {
    // Trois salariés le 28 (4 rangs avec la ligne vide), puis huit le 29
    // (9 rangs) : les neuf ne rentrent pas dans les six restants.
    const einsaetze = [];
    for (let i = 0; i < 3; i += 1) einsaetze.push(e({ datum: "2026-09-28", name: `A-${i} Muster`, funktion: i ? "100 SI" : "150 SAKRA" }));
    for (let i = 0; i < 8; i += 1) einsaetze.push(e({ datum: "2026-09-29", name: `B-${i} Muster`, funktion: i ? "100 SI" : "150 SAKRA" }));
    const { zeilen } = lnwZeilen(einsaetze, { kunde: INFRA });
    const bl = lnwBlaetter(LNW_INFRAGO, zeilen);
    expect(bl).toHaveLength(2);
    expect(bl[0].tage).toEqual(["2026-09-28"]);
    expect(bl[1].tage).toEqual(["2026-09-29"]);
    // Aucun jour n'a débordé : le report a suffi.
    expect(bl.flatMap((b) => b.ueberlauf)).toEqual([]);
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

  it("les numéros connus du client s'écrivent, et les inconnus se réclament AVEC leur motif", () => {
    const r = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Ida Muster" })], kopf });
    const feld = (n) => r.entwurf.zuErgaenzen.find((z) => z.feld === n);
    // « AAR Nummer, Bahnstelle, Rahmenkostenstelle nur, wenn sie bekannt sind »
    // (repère 13) : une case FACULTATIVE ne se réclame pas. Elle se réclamait,
    // et c'était un faux manque.
    expect(feld("b1_aar")).toBeUndefined();
    expect(feld("b1_bahnstelle")).toBeUndefined();
    // La SAP/IH est attendue des Stammdaten. L'interne Nr., elle, est depuis
    // la clause 250 (3) un TEXTE LIBRE écrit pendant la planification : le
    // manque nomme l'endroit où on le ferme, au lieu de renvoyer au donneur
    // d'ordre — un motif que personne ne pouvait suivre.
    expect(feld("b1_interneNr").grund, "Wortlaut 250 (3)").toMatch(/freier Text/);
    expect(feld("b1_interneNr").grund, "…et il dit où").toMatch(/Schicht-Detail/);
    expect(feld("b1_interneNr").grund).not.toMatch(/Auftraggeber/);
    // CLAUSES 239 ET 240 : ces deux cases ne se réclament plus DU TOUT, et ne
    // s'écrivent jamais. Le papier les porte, elles restent vides.
    expect(feld("b1_nr")).toBeUndefined();
    expect(feld("b1_buendel")).toBeUndefined();
    expect(r.entwurf.felder.b1_nr).toBeUndefined();
    expect(r.entwurf.felder.b1_buendel).toBeUndefined();
    // …et un numéro CONNU s'écrit, au lieu de se réclamer.
    const mit = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Ida Muster" })],
      kopf: { ...kopf, aar: "520126092267", interneNr: "4711" } });
    expect(mit.entwurf.felder.b1_aar.wert).toBe("520126092267");
    expect(mit.entwurf.felder.b1_interneNr.wert).toBe("4711");
  });

  it("InfraGO : un Leistungszeitraum sur deux mois porte LES DEUX, il ne reste plus vide", () => {
    // Avant la clause 237, un tel chantier était découpé et l'en-tête restait
    // vide faute de savoir quel mois écrire. Maintenant le Nachweis couvre les
    // deux, et l'en-tête le dit : c'est la vérité, pas un inconnu.
    const p = lnwPerioden({ von: "2026-09-28", bis: "2026-10-04" })[0];
    const r = lnwEntwurf({ kunde: INFRA, periode: p,
      einsaetze: [e({ datum: "2026-09-28", name: "Jonas Muster" }), e({ datum: "2026-10-02", name: "Jonas Muster" })], kopf });
    expect(r.entwurf.felder.b1_monat.wert).toBe("09 / 10");
    expect(r.entwurf.felder.b1_jahr.wert).toBe("2026");
    // La ligne ne porte que le QUANTIÈME (repère 2) ; le mois est dans le Kopf.
    expect(r.entwurf.tabellen.blatt1[0].datumLang).toBe("28.");
  });

  it("NK, SZ et PKW/km restent VIDES, SVS se remplit, et rien n'est jamais « zu ergänzen »", () => {
    // Clause 238 ② : « là où la colonne SVS, et NK ça doit rester vide …
    // partout où tu vois 8,00 là-bas, 1,00 là-bas, tu retires ça ». `null` ET
    // la colonne nommée `frei` sur la ligne : le moteur PDF n'y écrit rien.
    const r = lnwEntwurf({ kunde: INFRA, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Karl Muster", funktion: "150 SAKRA" })], kopf });
    const z = r.entwurf.tabellen.blatt1[0];
    for (const c of ["nk", "sz", "pkwKm"]) expect(z[c]).toBeNull();
    // LN-ZUSCHLAG (Inhaber 30.10.2026, lève 238 ② pour ces colonnes) : SVS = 8 h
    // nettes ; une journée de 8 h sans nuit ni férié laisse ÜZ, NZ et FZ BLANCHES.
    expect(z.svs).toBe("8");
    for (const c of ["uez", "nz", "fz"]) { expect(z[c]).toBeNull(); expect(z.frei).toContain(c); }
    // Clause 238 ③ : les colonnes WGH et EB n'existent plus du tout.
    expect(Object.keys(z)).not.toContain("wgh");
    expect(Object.keys(z)).not.toContain("eb");
    // Clause 233 : la première colonne de matériel se nomme GSM-R.
    expect(Object.keys(z)).toContain("gsmr");
    expect(Object.keys(z)).not.toContain("gsr");
  });

  it("le matériel de la Baustelle remplit les colonnes de la SAKRA, et personne d'autre", () => {
    // La règle 2 des trois manuels, mesurée : la Sakra porte les colonnes et
    // la remarque, les autres lignes restent blanches — et « blanches » veut
    // dire nommées `frei`, pas « zu ergänzen ».
    const material = [
      { artikel: "sh2", menge: 2, von: "2026-09-28", bis: "2026-09-28", modus: "aufenthalt" },
      { artikel: "fa", menge: 1, meter: 350, von: "2026-09-28", bis: "2026-09-28", modus: "aufenthalt" },
    ];
    const r = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [
        e({ datum: "2026-09-28", name: "Lena Muster", funktion: "150 SAKRA" }),
        e({ datum: "2026-09-28", name: "Zoe Muster" }),
      ], kopf, material });
    const [sakra, andere] = r.entwurf.tabellen.blatt1;
    expect(sakra.sh2).toBe("2");
    expect(sakra.baustellenlaenge).toBe("350");
    // Un seul jour, posé et repris : « Aufbau und Abbau », mot pour mot.
    expect(sakra.bemerkungen).toBe("2 x Sh2, 350 m FA, Aufbau und Abbau");
    expect(andere.sh2).toBeNull();
    expect(andere.bemerkungen).toBeNull();
    expect(andere.frei).toContain("sh2");
    expect(andere.frei).toContain("bemerkungen");
    // La commande entière reste en annexe. Jamais regardée (`null`) ≠ regardée
    // et vide (`[]`).
    expect(r.entwurf.tabellen.material_bestellt).toHaveLength(2);
    const ohne = lnwEntwurf({ kunde: FWD, periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      einsaetze: [e({ datum: "2026-09-28", name: "Lena Muster", funktion: "150 SAKRA" })], kopf });
    expect(ohne.entwurf.tabellen.material_bestellt).toBeUndefined();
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
  it("un mois de mission donne UNE préparation, et le réglage du client n'y change rien", () => {
    const einsaetze = [];
    for (let j = 1; j <= 30; j += 1) {
      einsaetze.push(e({ datum: `2026-09-${String(j).padStart(2, "0")}`, name: "Nora Muster", funktion: "150 SAKRA" }));
    }
    const r = lnwVorbereiten({ kunde: INFRA, einsaetze, kopf: { baustelle: "P-Bahnhof Musterstadt" } });
    expect(r.refus).toBeNull();
    expect(r.vorbereitungen).toHaveLength(1);
    expect(r.vorbereitungen[0].entwurf.zeitraum.label).toBe("01.09.2026 – 30.09.2026");
    expect(r.vorbereitungen[0].entwurf.zeitraum.art).toBe("leistungszeitraum");
    // Le réglage du Kunde se LIT toujours — personne n'efface ce qu'un humain
    // a inscrit — mais il n'agit plus, et la porte le DIT : un réglage ignoré
    // en silence est pire qu'un réglage refusé.
    expect(r.periodizitaet.herkunft).toBe("haus");
    expect(r.periodizitaet.wirkt).toBe(false);
    expect(r.periodizitaet.hinweis).toMatch(/gesamten Leistungszeitraum/);
    const geregelt = normKunde({ ...INFRA, periodizitaet: PERIODE_MONAT });
    const m = lnwVorbereiten({ kunde: geregelt, einsaetze, kopf: { baustelle: "P-Bahnhof Musterstadt" } });
    expect(m.periodizitaet.wert).toBe(PERIODE_MONAT);
    expect(m.periodizitaet.herkunft).toBe("kunde");
    expect(m.periodizitaet.wirkt).toBe(false);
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
    // « MO 15 », sans point : le manuel corrigé l'écrit ainsi (repère 2).
    expect(fwdTagSchreibweise("2026-02-22")).toBe("SO 22");
  });
});
