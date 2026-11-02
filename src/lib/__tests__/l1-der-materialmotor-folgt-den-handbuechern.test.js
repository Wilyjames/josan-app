// ============================================================
//  BANC L1 · PREMIER ÉTAGE (UNITÉ) — LE MOTEUR DU MATÉRIEL, CAS PAR CAS.
//  29.09.2026 (Wortlaut 219 et 230, corrigé par les clauses 233, 237, 238,
//  239 et 240 ; manuels Cockpit régénérés au commit 3fd8085b).
//
//  CE QUE CE BANC MESURE, ET CONTRE QUOI. Chaque cas ci-dessous est un
//  exemple ÉCRIT dans l'un des trois manuels Cockpit, recopié tel quel : les
//  deux tableaux « Beispiel, 1. Fall » et « Beispiel, 2. Fall », les deux
//  écritures de la remarque (« 2 x Sh2, 350 m FA, 2 x EG, 1 x WGH,
//  Vorhaltung » côté FWD ; « 2 x EG, 2 x Sh2, 1 x FA 350 m, Vorhaltung » côté
//  InfraGO), les deux cas de quantité (6 commandés / 8 déclarés ; 4 commandés
//  / 3 utilisés), et la règle de la pause (30 min jusqu'à 10 h, 60 au-delà).
//
//  LE BANC NE PARAPHRASE PAS LE CODE. Les chaînes attendues sont celles du
//  manuel, à la lettre ; si le moteur change d'avis, le banc rougit contre le
//  document que le client signe, pas contre une idée de ce qu'il devrait dire.
//
//  FIXTURES INVENTÉES : le chantier de juin 2026 des manuels est un exemple
//  imprimé (« Hanau, A746331 ») ; aucune donnée personnelle n'entre ici, et
//  les quantités sont celles des tableaux d'exemple.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  VORLAGE, VORLAGEN, AUFTRAGNEHMER, AUFTRAGGEBER_INFRAGO,
  MATERIAL_STATUS, MATERIAL_MODUS, SPALTEN, NUR_SPALTE, ZEILEN_PRO_BLATT,
  ARTIKEL_KATALOG, artikelVon, spaltenFuer, spaltenGabarit,
  materialStatusAmTag, mengeAmTag, postenText, bemerkungLnw, bemerkungBefund,
  spaltenAmTag, pauseMinuten, zahlSchreiben, faMengen, bestellungLesen,
} from "../lnwMaterial.js";

/** Une commande du 15 au 20 juin, en séjour — le « 1. Fall » des manuels. */
const b = (o) => ({ von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT, ...o });

describe("① le statut du jour — « Der Status hängt am Tag, nicht an der Person »", () => {
  it("séjour du 15 au 20 : Aufbau le 15, Vorhaltung entre, Abbau le 20", () => {
    const cmd = b({ artikel: "sh2", menge: 2 });
    expect(materialStatusAmTag(cmd, "2026-06-15")).toBe(MATERIAL_STATUS.AUFBAU);
    for (const t of ["2026-06-16", "2026-06-17", "2026-06-18", "2026-06-19"]) {
      expect(materialStatusAmTag(cmd, t)).toBe(MATERIAL_STATUS.VORHALTUNG);
    }
    expect(materialStatusAmTag(cmd, "2026-06-20")).toBe(MATERIAL_STATUS.ABBAU);
  });

  it("mode quotidien : « Aufbau und Abbau » CHAQUE jour, y compris le premier et le dernier", () => {
    const cmd = b({ artikel: "sh2", menge: 2, modus: MATERIAL_MODUS.TAEGLICH });
    for (const j of [15, 16, 17, 18, 19, 20]) {
      expect(materialStatusAmTag(cmd, `2026-06-${j}`)).toBe(MATERIAL_STATUS.AUFBAU_UND_ABBAU);
    }
  });

  it("un jour unique en séjour vaut « Aufbau und Abbau », pas « Aufbau » seul", () => {
    // « Material wird am gleichen Tag montiert und demontiert » : ni « Aufbau »
    // ni « Abbau » ne serait vrai tout seul.
    const cmd = { artikel: "sh2", menge: 2, von: "2026-06-15", bis: "2026-06-15", modus: "aufenthalt" };
    expect(materialStatusAmTag(cmd, "2026-06-15")).toBe(MATERIAL_STATUS.AUFBAU_UND_ABBAU);
  });

  it("hors période, sans période, sans mode : `null`, et jamais un statut supposé", () => {
    const cmd = b({ artikel: "sh2", menge: 2 });
    expect(materialStatusAmTag(cmd, "2026-06-14")).toBeNull();
    expect(materialStatusAmTag(cmd, "2026-06-21")).toBeNull();
    expect(materialStatusAmTag({ artikel: "sh2", menge: 2, modus: "aufenthalt" }, "2026-06-17")).toBeNull();
    expect(materialStatusAmTag({ ...b({ artikel: "sh2" }), modus: "" }, "2026-06-17")).toBeNull();
    expect(materialStatusAmTag(null, "2026-06-17")).toBeNull();
    expect(materialStatusAmTag(b({ artikel: "sh2" }), "17.06.2026")).toBeNull();
  });
});

describe("② la quantité — commande, et déclaration de la Sakra", () => {
  it("6 commandés, 8 déclarés : la feuille porte 8 et la différence se NOMME", () => {
    expect(mengeAmTag(6, 8)).toEqual({ menge: 8, bestellt: 6, gemeldet: 8, zusatz: 2 });
    expect(postenText(b({ artikel: "sh2", menge: 6 }), { gemeldet: 8 }))
      .toBe("8 x Sh2 (6 bestellt, 2 zusätzlich)");
  });

  it("4 commandés, 3 utilisés : la commandée RESTE, et rien ne s'explique", () => {
    expect(mengeAmTag(4, 3)).toEqual({ menge: 4, bestellt: 4, gemeldet: 3, zusatz: 0 });
    expect(postenText(b({ artikel: "sh2", menge: 4 }), { gemeldet: 3 })).toBe("4 x Sh2");
  });

  it("aucune des deux valeurs : `null`, et pas un zéro", () => {
    // « keine Menge wird gerundet oder ergänzt, die nicht aus Bestellung oder
    // Meldung der Sakra kommt » : une quantité inconnue reste inconnue.
    expect(mengeAmTag(null, null)).toBeNull();
    expect(mengeAmTag("", undefined)).toBeNull();
    // Une déclaration SEULE compte : la Sakra a constaté, la commande manquait.
    expect(mengeAmTag(null, 3)).toEqual({ menge: 3, bestellt: null, gemeldet: 3, zusatz: 0 });
    // Zéro déclaré est une DÉCLARATION (« rien n'a été utilisé »), pas un vide.
    expect(mengeAmTag(4, 0)).toEqual({ menge: 4, bestellt: 4, gemeldet: 0, zusatz: 0 });
  });

  it("un nombre négatif n'est pas une quantité : il est refusé, pas raboté", () => {
    expect(mengeAmTag(-2, null)).toBeNull();
    expect(zahlSchreiben(-2)).toBe("");
  });

  it("le nombre s'écrit à l'allemande : « 350 », « 8,5 », jamais « 350.0 »", () => {
    expect(zahlSchreiben(350)).toBe("350");
    expect(zahlSchreiben(8.5)).toBe("8,5");
    expect(zahlSchreiben("8,5")).toBe("8,5");
    expect(zahlSchreiben(null)).toBe("");
  });
});

describe("③ les colonnes — trois gabarits, et les corrections du 29.09", () => {
  it("FWD : six colonnes ; InfraGO : GSM-R, EG, Sh2 — et rien d'autre", () => {
    expect(spaltenFuer(VORLAGE.FWD).map((s) => s.id))
      .toEqual(["mfw", "einschaltstellen", "handeinschalter", "baustellenlaenge", "sh2", "warngeber"]);
    // Clause 238 ③ : WGH et EB retirés. Clause 233 : « GS/SR » devient GSM-R.
    expect(spaltenFuer(VORLAGE.INFRAGO).map((s) => s.id)).toEqual(["gsmr", "eg", "sh2"]);
    expect(SPALTEN[VORLAGE.INFRAGO][0].kopf).toBe("GSM-R");
  });

  it("FSG emprunte les colonnes du FWD, et change seulement d'Auftragnehmer", () => {
    expect(spaltenFuer(VORLAGE.FSG)).toEqual(spaltenFuer(VORLAGE.FWD));
    expect(spaltenGabarit(VORLAGE.FSG)).toBe(VORLAGE.FWD);
    expect(AUFTRAGNEHMER[VORLAGE.FWD]).toBe("Josan GmbH");
    expect(AUFTRAGNEHMER[VORLAGE.FSG]).toBe("FSG GmbH");
    expect(AUFTRAGNEHMER[VORLAGE.INFRAGO]).toBe("Josan GmbH");
    expect(AUFTRAGGEBER_INFRAGO).toBe("DB Infrago AG");
  });

  it("un gabarit inconnu n'a AUCUNE colonne — et pas une colonne inventée", () => {
    expect(spaltenFuer("")).toEqual([]);
    expect(spaltenFuer("Tagesnachweis")).toEqual([]);
    expect(VORLAGEN).toEqual(["InfraGO", "FWD", "FSG"]);
  });

  it("dix lignes par feuille : les trois manuels écrivent la même phrase", () => {
    expect(ZEILEN_PRO_BLATT).toBe(10);
  });

  it("le piège du Warngeber : la colonne du FWD n'est PAS le Warnsignalgeber", () => {
    // Manuel FWD, repère 8 : « Material, für das diese Vorlage keine Spalte
    // hat (Erdungsgarnitur, Warnsignalgeber), steht nur hier. »
    expect(artikelVon("wgh").spalte[VORLAGE.FWD]).toBeNull();
    expect(artikelVon("warngeber").spalte[VORLAGE.FWD]).toBe("warngeber");
    expect(artikelVon("eg").spalte[VORLAGE.FWD]).toBeNull();
  });

  it("un article hors catalogue ne reçoit jamais de colonne, même s'il ressemble à une en-tête", () => {
    expect(artikelVon("Sh2-Scheiben")).toBeNull();
    expect(artikelVon("")).toBeNull();
    const { spalten, nurBemerkung } = spaltenAmTag({
      vorlage: VORLAGE.INFRAGO, tag: "2026-06-17",
      material: [b({ artikel: "sh2 scheiben", menge: 9 })],
    });
    expect(spalten.every((s) => s.wert === null)).toBe(true);
    expect(nurBemerkung[0].grund).toBe("unbekannter_artikel");
  });
});

describe("④ la remarque, telle que les manuels l'écrivent", () => {
  // Le matériel de l'exemple imprimé des deux manuels.
  const FWD_MAT = [
    b({ artikel: "sh2", menge: 2 }),
    b({ artikel: "fa", menge: 1, meter: 350 }),
    b({ artikel: "eg", menge: 2 }),
    b({ artikel: "wgh", menge: 1 }),
  ];
  const INFRAGO_MAT = [
    b({ artikel: "eg", menge: 2 }),
    b({ artikel: "sh2", menge: 2 }),
    b({ artikel: "fa", menge: 1, meter: 350 }),
  ];

  it("FWD : « 2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, Vorhaltung »", () => {
    expect(bemerkungLnw({ vorlage: VORLAGE.FWD, material: FWD_MAT, tag: "2026-06-17" }))
      .toBe("2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, Vorhaltung");
  });

  it("InfraGO : « 2 x EG, 2 x Sh2, 1 x FA 350 m, Vorhaltung »", () => {
    // Clause 238 ⑤ : « il doit ecrire le nombre de metres de FA … et ajouter
    // les bemerkung le nombre de FA, nombre de metre et preciser le statut ».
    expect(bemerkungLnw({ vorlage: VORLAGE.INFRAGO, material: INFRAGO_MAT, tag: "2026-06-17" }))
      .toBe("2 x EG, 2 x Sh2, 1 x FA 350 m, Vorhaltung");
  });

  it("FSG écrit comme le FWD — c'est le même formulaire", () => {
    expect(bemerkungLnw({ vorlage: VORLAGE.FSG, material: FWD_MAT, tag: "2026-06-17" }))
      .toBe(bemerkungLnw({ vorlage: VORLAGE.FWD, material: FWD_MAT, tag: "2026-06-17" }));
  });

  it("le statut suit le jour : Aufbau le 15, Abbau le 20", () => {
    expect(bemerkungLnw({ vorlage: VORLAGE.FWD, material: FWD_MAT, tag: "2026-06-15" }))
      .toBe("2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, Aufbau");
    expect(bemerkungLnw({ vorlage: VORLAGE.FWD, material: FWD_MAT, tag: "2026-06-20" }))
      .toBe("2 x Sh2, 350 m FA, 2 x EG, 1 x WGH, Abbau");
  });

  it("le texte libre de la Sakra s'insère AVANT le statut, jamais à sa place", () => {
    expect(bemerkungLnw({
      vorlage: VORLAGE.FWD, material: [b({ artikel: "sh2", menge: 2 })],
      tag: "2026-06-17", freitext: "Zugang über Tor 3",
    })).toBe("2 x Sh2, Zugang über Tor 3, Vorhaltung");
  });

  it("GSM-R ne s'écrit JAMAIS dans la remarque (clause 238 ④)", () => {
    expect(NUR_SPALTE).toEqual(["gsmr"]);
    const mit = [...INFRAGO_MAT, b({ artikel: "gsmr", menge: 1 })];
    const text = bemerkungLnw({ vorlage: VORLAGE.INFRAGO, material: mit, tag: "2026-06-17" });
    expect(text).toBe("2 x EG, 2 x Sh2, 1 x FA 350 m, Vorhaltung");
    expect(text).not.toMatch(/GSM/);
    // Sa quantité est dans SA colonne, sur la ligne de la Sakra.
    const { spalten } = spaltenAmTag({ vorlage: VORLAGE.INFRAGO, material: mit, tag: "2026-06-17" });
    expect(Object.fromEntries(spalten.map((s) => [s.id, s.wert])).gsmr).toBe(1);
  });

  it("le GSM-R se tait là où il A une colonne, et reparaît là où il n'en a pas", () => {
    // Sur le FWD, aucune colonne ne le porte : le taire ferait DISPARAÎTRE du
    // document un matériel réellement commandé, ce qui est bien pire que de
    // le répéter. La règle générale reprend alors la main.
    const mat = [b({ artikel: "sh2", menge: 2 }), b({ artikel: "gsmr", menge: 1 })];
    expect(bemerkungLnw({ vorlage: VORLAGE.FWD, material: mat, tag: "2026-06-17" }))
      .toBe("2 x Sh2, 1 x GSM-R, Vorhaltung");
    expect(bemerkungLnw({ vorlage: VORLAGE.INFRAGO, material: mat, tag: "2026-06-17" }))
      .toBe("2 x Sh2, Vorhaltung");
  });

  it("GSM-R seul ce jour-là : la remarque reste VIDE, et le dit dans `ausgelassen`", () => {
    // Un statut tout seul (« Vorhaltung ») se lirait comme une valeur dont on
    // a perdu le sujet. Le moteur ne l'écrit pas, et il NOMME ce qu'il a tu.
    const r = bemerkungBefund({
      vorlage: VORLAGE.INFRAGO, material: [b({ artikel: "gsmr", menge: 1 })], tag: "2026-06-17",
    });
    expect(r.text).toBe("");
    expect(r.ausgelassen).toEqual([{ artikel: "gsmr", grund: "nur_spalte" }]);
  });

  it("aucun matériel ce jour-là : remarque vide, pas le mot « Vorhaltung » tout seul", () => {
    expect(bemerkungLnw({ vorlage: VORLAGE.FWD, material: FWD_MAT, tag: "2026-06-25" })).toBe("");
    expect(bemerkungLnw({ vorlage: VORLAGE.FWD, material: [], tag: "2026-06-17" })).toBe("");
    expect(bemerkungLnw({ vorlage: VORLAGE.FWD, material: null, tag: "2026-06-17" })).toBe("");
  });

  it("deux statuts le même jour : chacun suit SON matériel, jamais deux à la suite (clause 314)", () => {
    // Une commande en séjour et une autre en quotidien : en taire un
    // mentirait sur l'un des deux matériels ; les poser à la suite (« …,
    // Vorhaltung, Aufbau und Abbau ») ne disait plus lequel allait à quoi.
    // Tranché le 01.10.2026 sur les trois Vorlagen.
    const mix = [
      b({ artikel: "sh2", menge: 2 }),
      b({ artikel: "eg", menge: 2, modus: MATERIAL_MODUS.TAEGLICH }),
    ];
    expect(bemerkungLnw({ vorlage: VORLAGE.INFRAGO, material: mix, tag: "2026-06-17" }))
      .toBe("2 x Sh2 Vorhaltung, 2 x EG Aufbau und Abbau");
  });

  it("une commande sans période ou sans mode ne se glisse pas « au cas où » — elle se RÉCLAME", () => {
    const r = bemerkungBefund({
      vorlage: VORLAGE.FWD, tag: "2026-06-17",
      material: [b({ artikel: "sh2", menge: 2 }), { artikel: "eg", menge: 2 }, { ...b({ artikel: "wgh", menge: 1 }), modus: "" }],
    });
    expect(r.text).toBe("2 x Sh2, Vorhaltung");
    expect(r.offen.map((o) => [o.feld, o.artikel]))
      .toEqual([["material.zeitraum", "eg"], ["material.modus", "wgh"]]);
  });

  it("une FA sans mètres ne s'invente pas — elle se réclame, nommément", () => {
    const r = bemerkungBefund({
      vorlage: VORLAGE.INFRAGO, tag: "2026-06-17", material: [b({ artikel: "fa", menge: 1 })],
    });
    // Ce qui est CONNU s'écrit (le nombre, le statut du jour) ; les mètres
    // manquants ne se devinent pas et se réclament à côté.
    expect(r.text).toBe("1 x FA, Vorhaltung");
    expect(r.offen[0]).toEqual({
      feld: "material.meter", artikel: "fa",
      grund: "Für die feste Absperrung fehlen die auf der Schicht erfassten Meter",
    });
  });

  it("une FA saisie EN MÈTRES se lit comme des mètres, jamais comme un nombre de barrières", () => {
    // Le piège : « menge: 350, einheit: m » est la forme historique. Lire 350
    // comme un NOMBRE de FA écrirait « 350 x FA » sur un document facturé.
    const alt = b({ artikel: "fa", menge: 350, einheit: "m" });
    expect(faMengen(bestellungLesen(alt)).meter.menge).toBe(350);
    expect(faMengen(bestellungLesen(alt)).stueck).toBeNull();
    expect(postenText(alt, { vorlage: VORLAGE.FWD })).toBe("350 m FA");
    expect(postenText(alt, { vorlage: VORLAGE.INFRAGO })).toBe("350 m FA");
    const { spalten } = spaltenAmTag({ vorlage: VORLAGE.FWD, material: [alt], tag: "2026-06-17" });
    expect(Object.fromEntries(spalten.map((s) => [s.id, s.wert])).baustellenlaenge).toBe(350);
  });
});

describe("⑤ les colonnes remplies, et le débordement de la clause 239", () => {
  it("FWD : la FA prend la Baustellenlänge en MÈTRES ; EG et WGH partent en remarque", () => {
    const { spalten, nurBemerkung } = spaltenAmTag({
      vorlage: VORLAGE.FWD, tag: "2026-06-17",
      material: [b({ artikel: "sh2", menge: 2 }), b({ artikel: "fa", menge: 1, meter: 350 }), b({ artikel: "eg", menge: 2 })],
    });
    const par = Object.fromEntries(spalten.map((s) => [s.id, s.wert]));
    expect(par.sh2).toBe(2);
    expect(par.baustellenlaenge).toBe(350);
    // Une colonne vide vaut `null`, JAMAIS zéro : les deux ne disent pas la
    // même chose au donneur d'ordre.
    expect(par.mfw).toBeNull();
    expect(par.warngeber).toBeNull();
    expect(nurBemerkung.map((x) => [x.artikel, x.grund])).toEqual([["eg", "ohne_spalte"]]);
  });

  it("deux articles pour UNE colonne : le second déborde dans la remarque, avec son motif", () => {
    // Clause 239 : « si la ligne ou on doit remplir le materiel est saturer il
    // peut continuer a remplir dans la colonne bemerkung ». Les deux quantités
    // ne s'ADDITIONNENT pas : un total inventé serait facturé.
    const { spalten, nurBemerkung } = spaltenAmTag({
      vorlage: VORLAGE.INFRAGO, tag: "2026-06-17",
      material: [b({ artikel: "sh2", menge: 2 }), b({ artikel: "sh2", menge: 3 })],
    });
    expect(Object.fromEntries(spalten.map((s) => [s.id, s.wert])).sh2).toBe(2);
    expect(nurBemerkung).toEqual([{ artikel: "sh2", grund: "spalte_belegt", spalte: "sh2", text: "3 x Sh2" }]);
  });

  it("la quantité déclarée remplit AUSSI la colonne, pas seulement la remarque", () => {
    const { spalten } = spaltenAmTag({
      vorlage: VORLAGE.INFRAGO, tag: "2026-06-17",
      material: [b({ artikel: "sh2", menge: 6 })], gemeldet: [{ artikel: "sh2", menge: 8 }],
    });
    expect(Object.fromEntries(spalten.map((s) => [s.id, s.wert])).sh2).toBe(8);
  });
});

describe("⑥ la pause du Nachweis — et non celle de la paie", () => {
  it("jusqu'à dix heures : 30 minutes ; au-delà : 60", () => {
    expect(pauseMinuten("07:00", "15:30")).toBe(30);
    expect(pauseMinuten("22:00", "06:30")).toBe(30);
    // Exactement dix heures : « bis 10 Std. » inclut la dixième.
    expect(pauseMinuten("07:00", "17:00")).toBe(30);
    expect(pauseMinuten("07:00", "17:01")).toBe(60);
    // La nuit 21:00 → 09:45 fait 12 h 45.
    expect(pauseMinuten("21:00", "09:45")).toBe(60);
  });

  it("sans heures lisibles : `null` — une pause supposée est une heure supposée", () => {
    expect(pauseMinuten("", "15:30")).toBeNull();
    expect(pauseMinuten("7h", "15:30")).toBeNull();
    expect(pauseMinuten("25:00", "15:30")).toBeNull();
    expect(pauseMinuten(null, null)).toBeNull();
  });
});

describe("⑦ le catalogue ne ment pas sur lui-même", () => {
  it("chaque article vise une colonne QUI EXISTE, ou aucune", () => {
    for (const a of ARTIKEL_KATALOG) {
      for (const v of [VORLAGE.FWD, VORLAGE.INFRAGO]) {
        const id = a.spalte[v];
        if (id == null) continue;
        expect(SPALTEN[v].map((s) => s.id), `${a.id} → ${v}`).toContain(id);
      }
    }
  });

  it("chaque colonne de matériel est visée par au plus un article", () => {
    for (const v of [VORLAGE.FWD, VORLAGE.INFRAGO]) {
      for (const s of SPALTEN[v]) {
        const visent = ARTIKEL_KATALOG.filter((a) => a.spalte[v] === s.id);
        expect(visent.length, `${v} · ${s.id}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("une ligne de commande sans article ni texte ne se lit pas — `null`, pas `{}`", () => {
    expect(bestellungLesen(null)).toBeNull();
    expect(bestellungLesen({})).toBeNull();
    expect(bestellungLesen([])).toBeNull();
    expect(bestellungLesen({ artikel: "sh2" }).menge).toBeNull();
  });
});
