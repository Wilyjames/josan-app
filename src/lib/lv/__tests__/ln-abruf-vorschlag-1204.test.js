// ============================================================
//  M40-D1 (05.12, lot D1, clé projekte:ln_abruf_vorschlag_1204) — LE MODULE PUR lnAbrufTabelle.js, exhaustif.
//  Décisions M10 102 (table lettre → position, Zulagen ajoutées à 0010, nuit / jour férié / K / D-H-P-Q-U-V-W « zuzuordnen »),
//  103 (1 ZSS par personne et par jour d'Einsatz), 7/31 (proposition, rien n'est écrit ; idempotent par LN-Nr.). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { INFRAGO_LEGENDE } from "../../lnwVordruck.js";
import { D_FREIGABE_ZURUECK } from "../../dokument/objekt.js";
import { abrufVorschlag, abrufVorschlaegeFuerProjekt, abrufAusVorschlag, lnZeilenAusDokument, lnAbrufVorschlagAn, ABRUF_TABELLE, abrufHinzufuegen, abrufAbweichungen, ABWEICHUNG_TEXT,
  BUCHSTABE_ZU_KLAEREN, BUCHSTABE_OHNE_POSITION, GRUND_TEXT, LN_ABRUF_VORSCHLAG_SCHALTER, posNr } from "../lnAbrufTabelle.js";

const LV = ["01.01.0010", "01.01.0020", "01.01.0030", "01.01.0040", "01.01.0050", "01.02.0010", "01.02.0020", "01.02.0030", "01.02.0040", "01.02.0050",
  "03.01.0010", "03.01.0020", "03.01.0030", "03.01.0040", "03.02.0010", "03.02.0020", "03.02.0030"].map((nr) => ({ nr }));
const Z = (o = {}) => ({ name: "Person A (erfunden)", tag: "MI", datum: "16.", von: "07:00", bis: "16:00", taetigkeit: "C", svs: "8,5", nz: null, fz: null, ...o });
const sicher = (r) => r.filter((x) => x.position).map((x) => [x.position, x.menge, x.quelle]);
const offen = (r) => r.filter((x) => !x.position).map((x) => [x.grund, x.quelle, x.menge, x.kandidat, x.buchstaben.join("")]);

afterEach(() => _readFromFuerBank(null));

describe("① la table 102 en données, contre la légende de l'app", () => {
  it("chaque lettre de la légende InfraGO est classée une fois : position, « K à vérifier » ou « sans position »", () => {
    const buchstaben = INFRAGO_LEGENDE.map((s) => s.split(" ")[0]);
    expect(buchstaben).toEqual(["A", "C", "D", "F", "H", "K", "L", "M", "O", "P", "Q", "U", "V", "W"]);
    for (const b of buchstaben) {
      const n = [b in ABRUF_TABELLE, BUCHSTABE_ZU_KLAEREN.includes(b), BUCHSTABE_OHNE_POSITION.includes(b)].filter(Boolean).length;
      expect(n, b).toBe(1);
    }
    expect(ABRUF_TABELLE.C).toEqual({ stunden: "01.01.0010", zss: "01.01.0020", nacht: "01.01.0030", sonntag: "01.01.0040", feiertag: "01.01.0050" });
    expect(ABRUF_TABELLE.O).toEqual(ABRUF_TABELLE.C);
    for (const b of ["A", "F", "L"]) expect(ABRUF_TABELLE[b]).toEqual({ stunden: "01.02.0010", zss: "01.02.0020", nacht: "01.02.0030", sonntag: "01.02.0040", feiertag: "01.02.0050" });
    expect(ABRUF_TABELLE.M).toEqual({ stunden: null, zss: "03.02.0010", nacht: null, sonntag: null, feiertag: null });
    // toute position de la table existe dans le LV (§5 de NACHTRAG-MODELL-1203)
    const lv = new Set(LV.map((p) => p.nr));
    for (const t of Object.values(ABRUF_TABELLE)) for (const p of Object.values(t)) if (p) expect(lv.has(p), p).toBe(true);
    expect(posNr("01.01.0010.")).toBe("01.01.0010");
  });
});

describe("② une ligne par lettre (jour de semaine, sans nuit ni jour férié)", () => {
  for (const [b, h, z] of [["C", "01.01.0010", "01.01.0020"], ["O", "01.01.0010", "01.01.0020"], ["A", "01.02.0010", "01.02.0020"], ["F", "01.02.0010", "01.02.0020"], ["L", "01.02.0010", "01.02.0020"]]) {
    it(`${b} → ${h} (heures) + ${z} (1 ZSS)`, () => {
      const r = abrufVorschlag([Z({ taetigkeit: b })], LV);
      expect(sicher(r)).toEqual([[h, 8.5, "stunden"], [z, 1, "zss"]]);
      expect(offen(r)).toEqual([]);
    });
  }
  // M40-D1B : attente changée par la DÉCISION 113 (b) — les heures de M sont montrées « zuzuordnen », pour information (hier : rien)
  it("M (Bahnerder) → la Zulage 03.02.0010 seule (inchangée), ses heures « zuzuordnen » pour information (décision 113 b)", () => {
    const r = abrufVorschlag([Z({ taetigkeit: "M", tag: "SO", nz: "2", fz: "8,5" })], LV);
    expect(sicher(r)).toEqual([["03.02.0010", 1, "zss"]]);
    // D50 de M40 : les NZ / FZ que le LN porte pour M sortent aussi, même motif, sans position, chacune une fois
    expect(offen(r)).toEqual([["bahnerder_stunden", "feiertag", 8.5, null, "M"], ["bahnerder_stunden", "nacht", 2, null, "M"], ["bahnerder_stunden", "stunden", 8.5, null, "M"]]);
  });
  it("K → toute la ligne « zuzuordnen » (pt 102 b), aucune position", () => {
    const r = abrufVorschlag([Z({ taetigkeit: "K" })], LV);
    expect(sicher(r)).toEqual([]);
    expect(offen(r)).toEqual([["buchstabe_k", "stunden", 8.5, null, "K"]]);
  });
  for (const b of ["D", "H", "P", "Q", "U", "V", "W"]) {
    it(`${b} → « zuzuordnen » (aucune position dans ce LV)`, () => {
      const r = abrufVorschlag([Z({ taetigkeit: b })], LV);
      expect(sicher(r)).toEqual([]);
      expect(offen(r)).toEqual([["ohne_position", "stunden", 8.5, null, b]]);
    });
  }
  for (const b of ["", "X", "c/a", "1"]) {
    it(`lettre « ${b} » (absente ou inconnue) → « zuzuordnen »`, () => {
      const r = abrufVorschlag([Z({ taetigkeit: b })], LV);
      expect(sicher(r)).toEqual([]);
      expect(offen(r)).toEqual([["buchstabe_fehlt", "stunden", 8.5, null, b.toUpperCase()]]);
    });
  }
  it("lettre en minuscule ou entourée d'espaces : la même lettre", () => {
    expect(sicher(abrufVorschlag([Z({ taetigkeit: " a " })], LV))).toEqual([["01.02.0010", 8.5, "stunden"], ["01.02.0020", 1, "zss"]]);
  });
});

describe("③ les Zulagen s'AJOUTENT à 0010 ; nuit et jour férié « zuzuordnen » ; dimanche", () => {
  it("dimanche (jour du LN « SO ») : 0010 ET 0040, mêmes heures", () => {
    expect(sicher(abrufVorschlag([Z({ tag: "SO" })], LV))).toEqual([["01.01.0010", 8.5, "stunden"], ["01.01.0020", 1, "zss"], ["01.01.0040", 8.5, "sonntag"]]);
    expect(sicher(abrufVorschlag([Z({ tag: "So", taetigkeit: "A" })], LV))).toContainEqual(["01.02.0040", 8.5, "sonntag"]);
  });
  it("samedi ou dimanche qui passe minuit : la part du dimanche « zuzuordnen » (0010 reste sûr) ; vendredi → samedi : rien", () => {
    const r = abrufVorschlag([Z({ tag: "SA", von: "22:00", bis: "06:00", svs: "7,5" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 7.5, "stunden"], ["01.01.0020", 1, "zss"]]);
    expect(offen(r)).toEqual([["sonntag_mitternacht", "sonntag", 7.5, "01.01.0040", "C"]]);
    expect(offen(abrufVorschlag([Z({ tag: "SO", von: "20:00", bis: "04:00", svs: "7,5" })], LV))).toEqual([["sonntag_mitternacht", "sonntag", 7.5, "01.01.0040", "C"]]);
    expect(offen(abrufVorschlag([Z({ tag: "FR", von: "22:00", bis: "06:00", svs: "7,5" })], LV))).toEqual([]);
  });
  it("nuit (NZ du LN) : 0010 sûr + 0030 « zuzuordnen » avec les heures NZ (fenêtre du contrat absente, pt 102 a)", () => {
    const r = abrufVorschlag([Z({ von: "20:00", bis: "05:00", svs: "8,5", nz: "6" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 8.5, "stunden"], ["01.01.0020", 1, "zss"]]);
    expect(offen(r)).toEqual([["nacht", "nacht", 6, "01.01.0030", "C"]]);
  });
  it("jour férié (FZ du LN) : 0010 sûr + 0050 « zuzuordnen » (calendrier du contrat absent)", () => {
    const r = abrufVorschlag([Z({ taetigkeit: "A", fz: "8,5" })], LV);
    expect(sicher(r)).toEqual([["01.02.0010", 8.5, "stunden"], ["01.02.0020", 1, "zss"]]);
    expect(offen(r)).toEqual([["feiertag", "feiertag", 8.5, "01.02.0050", "A"]]);
  });
  it("dimanche férié de nuit : les trois Zulagen à côté de 0010, aucune ne remplace l'autre", () => {
    const r = abrufVorschlag([Z({ tag: "SO", von: "01:00", bis: "09:00", svs: "7,5", nz: "5", fz: "7,5" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 7.5, "stunden"], ["01.01.0020", 1, "zss"], ["01.01.0040", 7.5, "sonntag"]]);
    expect(offen(r)).toEqual([["nacht", "nacht", 5, "01.01.0030", "C"], ["feiertag", "feiertag", 7.5, "01.01.0050", "C"]]);
  });
});

// M40-D1B (05.12) : CE BANC ④ EST REMPLACÉ, comme le veut la DÉCISION 113 de M10 — il épinglait « 1 ZSS par groupe de positions »
// (la même personne en C puis en A le même jour : deux ZSS). Règle 113 : UNE SEULE ZSS par personne et par jour, au groupe de la
// fonction qui a le plus d'heures ce jour-là ; égalité → 01.01 ; M (Bahnerder) n'est pas candidat (03.02.0010 inchangée, heures
// « zuzuordnen ») ; nom comparé après trim + espaces réduits + minuscules. Le jour = la date de la ligne du LN (jour de DÉBUT d'une
// Schicht qui passe minuit, comme hier). Les autres cas d'hier (même personne deux lignes, deux jours, nom absent) sont gardés.
describe("④ ZSS : 1 par personne et par jour d'Einsatz (pt 103, décision 113)", () => {
  it("deux lignes de la même personne le même jour → 1 ZSS ; deux jours → 2 ; deux personnes → 2", () => {
    const r = abrufVorschlag([Z({ von: "06:00", bis: "10:00", svs: "4" }), Z({ von: "12:00", bis: "16:00", svs: "4" }), Z({ datum: "17.", tag: "DO" }), Z({ name: "Person B (erfunden)" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 25, "stunden"], ["01.01.0020", 3, "zss"]]);
  });
  it("la même personne en C puis en A le même jour : UNE ZSS, au groupe qui a le plus d'heures (113 a)", () => {
    expect(sicher(abrufVorschlag([Z({ svs: "8,5" }), Z({ taetigkeit: "A", von: "17:00", bis: "21:00", svs: "4" })], LV)))
      .toEqual([["01.01.0010", 8.5, "stunden"], ["01.01.0020", 1, "zss"], ["01.02.0010", 4, "stunden"]]);
    expect(sicher(abrufVorschlag([Z({ svs: "3" }), Z({ taetigkeit: "A", svs: "9" })], LV)))
      .toEqual([["01.01.0010", 3, "stunden"], ["01.02.0010", 9, "stunden"], ["01.02.0020", 1, "zss"]]);
    // les heures d'un groupe s'additionnent sur ses lignes du jour (C 3 + O 3 = 6 > A 5)
    expect(sicher(abrufVorschlag([Z({ svs: "3" }), Z({ taetigkeit: "O", svs: "3" }), Z({ taetigkeit: "A", svs: "5" })], LV)))
      .toEqual([["01.01.0010", 6, "stunden"], ["01.01.0020", 1, "zss"], ["01.02.0010", 5, "stunden"]]);
  });
  it("égalité d'heures → 01.01 (Sicherungsaufsicht), quel que soit l'ordre des lignes", () => {
    const erwartet = [["01.01.0010", 4, "stunden"], ["01.01.0020", 1, "zss"], ["01.02.0010", 4, "stunden"]];
    expect(sicher(abrufVorschlag([Z({ svs: "4" }), Z({ taetigkeit: "A", svs: "4" })], LV))).toEqual(erwartet);
    expect(sicher(abrufVorschlag([Z({ taetigkeit: "A", svs: "4" }), Z({ svs: "4" })], LV))).toEqual(erwartet);
    expect(sicher(abrufVorschlag([Z({ taetigkeit: "F", svs: "4,25" }), Z({ taetigkeit: "O", svs: "4,25" })], LV)))
      .toEqual([["01.01.0010", 4.25, "stunden"], ["01.01.0020", 1, "zss"], ["01.02.0010", 4.25, "stunden"]]);
  });
  it("personne en M + C le même jour : M « zuzuordnen » (heures), 03.02.0010 inchangée, la ZSS au groupe C même si M a plus d'heures (113 b)", () => {
    const r = abrufVorschlag([Z({ taetigkeit: "M", svs: "9" }), Z({ svs: "2" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 2, "stunden"], ["01.01.0020", 1, "zss"], ["03.02.0010", 1, "zss"]]);
    expect(offen(r)).toEqual([["bahnerder_stunden", "stunden", 9, null, "M"]]);
    // M seul ce jour-là : aucune ZSS de groupe, la Zulage 03.02.0010 comme hier, les heures pour information
    const m = abrufVorschlag([Z({ taetigkeit: "M", svs: "9" })], LV);
    expect(sicher(m)).toEqual([["03.02.0010", 1, "zss"]]);
    expect(offen(m)).toEqual([["bahnerder_stunden", "stunden", 9, null, "M"]]);
  });
  it("noms aux espaces doubles, aux bords ou en majuscules : la même personne (113 c)", () => {
    const r = abrufVorschlag([Z({ name: "Person  A (erfunden)", svs: "4" }), Z({ name: " person a  (ERFUNDEN) ", taetigkeit: "A", svs: "5" }),
      Z({ name: "Person A (erfunden)", taetigkeit: "M", svs: "1" }), Z({ name: "PERSON   A (erfunden)", taetigkeit: "M", svs: "1" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 4, "stunden"], ["01.02.0010", 5, "stunden"], ["01.02.0020", 1, "zss"], ["03.02.0010", 1, "zss"]]);
  });
  it("D50 (1) : M + C la même nuit fériée — les NZ / FZ de M « bahnerder_stunden », celles de C par la règle 102 a ; aucune heure comptée deux fois", () => {
    const r = abrufVorschlag([Z({ taetigkeit: "M", von: "22:00", bis: "06:00", svs: "7,5", nz: "6", fz: "2" }), Z({ von: "20:00", bis: "23:00", svs: "3", nz: "1", fz: "3" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 3, "stunden"], ["01.01.0020", 1, "zss"], ["03.02.0010", 1, "zss"]]);
    expect(offen(r)).toEqual([["nacht", "nacht", 1, "01.01.0030", "C"], ["feiertag", "feiertag", 3, "01.01.0050", "C"],
      ["bahnerder_stunden", "feiertag", 2, null, "M"], ["bahnerder_stunden", "nacht", 6, null, "M"], ["bahnerder_stunden", "stunden", 7.5, null, "M"]]);
    const summe = (q) => r.filter((x) => x.quelle === q).reduce((a, x) => a + x.menge, 0);
    expect([summe("nacht"), summe("feiertag")]).toEqual([7, 5]);   // = NZ 6 + 1 et FZ 2 + 3 du LN : ni perdu ni doublé
  });
  it("D50 (2) : une seule clé « personne » partout — 03.02.0010 comprise ; le module ne réécrit aucun nom", () => {
    const zeilen = [Z({ name: "Person  B (erfunden)", taetigkeit: "M", svs: "4" }), Z({ name: " person b (Erfunden)", taetigkeit: "M", svs: "4" }), Z({ name: "Person B  (erfunden) ", svs: "1" })];
    const vorher = JSON.stringify(zeilen);
    const r = abrufVorschlag(zeilen, LV);
    expect(sicher(r)).toEqual([["01.01.0010", 1, "stunden"], ["01.01.0020", 1, "zss"], ["03.02.0010", 1, "zss"]]);
    expect(JSON.stringify(zeilen)).toBe(vorher);
    expect(lnZeilenAusDokument({ tabellen: { blatt1: [{ name: "Person  B (erfunden)", tag: "MI" }] } })[0].name).toBe("Person  B (erfunden)");   // l'affichage garde le texte du LN
  });
  it("deux personnes distinctes le même jour → deux ZSS, chacune à son groupe", () => {
    expect(sicher(abrufVorschlag([Z(), Z({ name: "Person B (erfunden)", taetigkeit: "A" })], LV)))
      .toEqual([["01.01.0010", 8.5, "stunden"], ["01.01.0020", 1, "zss"], ["01.02.0010", 8.5, "stunden"], ["01.02.0020", 1, "zss"]]);
  });
  it("Schicht qui passe minuit : le jour est celui de la ligne (jour de début, comme hier)", () => {
    // 16. 22:00 → 17. 06:00 (ligne du 16.), puis une ligne du 17. : deux jours → deux ZSS ; le groupe se juge par jour de début
    const r = abrufVorschlag([Z({ tag: "MI", datum: "16.", von: "22:00", bis: "06:00", svs: "7,5" }), Z({ tag: "DO", datum: "17.", taetigkeit: "A", von: "14:00", bis: "18:00", svs: "4" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 7.5, "stunden"], ["01.01.0020", 1, "zss"], ["01.02.0010", 4, "stunden"], ["01.02.0020", 1, "zss"]]);
  });
  it("nom ou jour absent : la ZSS de la ligne « zuzuordnen » (non comptable), les heures restent sûres", () => {
    const r = abrufVorschlag([Z({ name: "" }), Z({ datum: "" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 17, "stunden"]]);
    expect(offen(r)).toEqual([["name_fehlt", "zss", 2, "01.01.0020", "C"]]);
    expect(offen(abrufVorschlag([Z({ name: "   " })], LV))).toEqual([["name_fehlt", "zss", 1, "01.01.0020", "C"]]);
  });
});

describe("⑤ données qui manquent, quantités, LN vide", () => {
  it("LN vide, null, lignes vides du vordruck, Ausfall sans heures → aucune ligne", () => {
    expect(abrufVorschlag([], LV)).toEqual([]);
    expect(abrufVorschlag(null, LV)).toEqual([]);
    expect(abrufVorschlag([{ leer: true }, null, 7, Z({ von: "", bis: "", svs: null })], LV)).toEqual([]);
  });
  it("heures absentes alors que la ligne a ses heures de début et de fin → « zuzuordnen » (stunden_fehlen), jamais recalculées", () => {
    const r = abrufVorschlag([Z({ svs: null })], LV);
    expect(sicher(r)).toEqual([]);
    expect(offen(r)).toEqual([["stunden_fehlen", "stunden", 0, null, "C"]]);
  });
  it("jour de semaine absent : 0010 sûr, la part dimanche « zuzuordnen »", () => {
    const r = abrufVorschlag([Z({ tag: "" })], LV);
    expect(sicher(r)).toEqual([["01.01.0010", 8.5, "stunden"], ["01.01.0020", 1, "zss"]]);
    expect(offen(r)).toEqual([["tag_fehlt", "sonntag", 8.5, "01.01.0040", "C"]]);
  });
  it("décimales allemandes et nombres : « 10,25 », « 1.234,5 », 7.75 ; somme au centième", () => {
    expect(sicher(abrufVorschlag([Z({ svs: "10,25" }), Z({ svs: 7.75, datum: "17." }), Z({ svs: "0,01", datum: "18." })], LV))[0]).toEqual(["01.01.0010", 18.01, "stunden"]);
    expect(sicher(abrufVorschlag([Z({ svs: "1.234,5" })], LV))[0]).toEqual(["01.01.0010", 1234.5, "stunden"]);
  });
  it("aucune quantité négative : SVS négatif = heures absentes ; NZ / FZ négatifs ignorés", () => {
    const r = abrufVorschlag([Z({ svs: "-8" }), Z({ svs: -3 }), Z({ datum: "17.", nz: "-2", fz: -1 })], LV);
    for (const x of r) expect(x.menge >= 0, JSON.stringify(x)).toBe(true);
    expect(sicher(r)).toEqual([["01.01.0010", 8.5, "stunden"], ["01.01.0020", 1, "zss"]]);
    expect(offen(r)).toEqual([["stunden_fehlen", "stunden", 0, null, "C"]]);
    expect(offen(r).find((x) => x[0] === "stunden_fehlen")).toBeTruthy();
  });
  it("position absente du LV du Los → « zuzuordnen » (nicht_im_lv) ; sans LV fourni, la table seule", () => {
    const r = abrufVorschlag([Z({ tag: "SO" })], LV.filter((p) => p.nr !== "01.01.0040"));
    expect(offen(r)).toEqual([["nicht_im_lv", "sonntag", 8.5, "01.01.0040", "C"]]);
    expect(sicher(abrufVorschlag([Z()]))).toEqual([["01.01.0010", 8.5, "stunden"], ["01.01.0020", 1, "zss"]]);
  });
  it("chaque motif a son texte ; aucune ligne sans position n'a de position", () => {
    for (const g of ["nacht", "feiertag", "buchstabe_k", "ohne_position", "buchstabe_fehlt", "tag_fehlt", "stunden_fehlen", "name_fehlt", "sonntag_mitternacht", "nicht_im_lv", "bahnerder_stunden"])
      expect(GRUND_TEXT[g], g).toBeTruthy();
  });
  // M40-D1B : + « bahnerder_stunden » en fin de liste, voulu par la DÉCISION 113 (b) (les heures de M montrées « zuzuordnen »)
  it("une semaine mêlée : ordre du LV, puis les motifs", () => {
    const r = abrufVorschlag([Z(), Z({ taetigkeit: "A", tag: "SO", datum: "20." }), Z({ taetigkeit: "M" }), Z({ taetigkeit: "K" }), Z({ nz: "3", datum: "17." })], LV);
    expect(r.map((x) => x.position || x.grund)).toEqual(["01.01.0010", "01.01.0020", "01.02.0010", "01.02.0020", "01.02.0040", "03.02.0010", "nacht", "buchstabe_k", "bahnerder_stunden"]);
  });
});

// ---- un LN Büro tel que le document le porte (tables blattN du gabarit InfraGO) ----
const zeileDok = (o) => ({ nr: "1", name: "Person A (erfunden)", datumLang: "16.", tag: "MI", von: "07:00", bis: "16:00", pause: "30", taetigkeit: "C", svs: "8,5", nz: null, fz: null, ...o });
const FREIGABE = { art: "freigabe", am: "2026-12-17T09:30:00.000Z", von: "P-LN-Manager (erfunden)", version: 1 };
const dok = (o = {}) => ({ id: "dok-d1-1", wurzel: "dok-d1-1", version: 1, vorlage: "LNW-INFRAGO", zustand: "freigegeben", lnProjekt: "erfunden-p1", lnNummer: "F-2026-0001",
  tabellen: { blatt1: [zeileDok(), { leer: true }, zeileDok({ name: "Person B (erfunden)", taetigkeit: "A", svs: "9" })], blatt2: [zeileDok({ datumLang: "20.", tag: "SO" })] },
  entscheidungen: [FREIGABE], ...o });
const projekt = (abrufe = [], lose = null) => ({ id: "erfunden-p1", lose: lose || [{ id: "los-010", positionen: LV, abrufe }] });

describe("⑥ les lignes d'un LN, le projet, la confirmation", () => {
  it("lnZeilenAusDokument : les tables blattN dans l'ordre, sans la ligne vide", () => {
    expect(lnZeilenAusDokument(dok()).map((z) => [z.name, z.datum, z.taetigkeit, z.svs])).toEqual([
      ["Person A (erfunden)", "16.", "C", "8,5"], ["Person B (erfunden)", "16.", "A", "9"], ["Person A (erfunden)", "20.", "C", "8,5"]]);
    expect(lnZeilenAusDokument(null)).toEqual([]);
    expect(lnZeilenAusDokument({ tabellen: { material_bestellt: [{ name: "x" }] } })).toEqual([]);
  });
  it("le projet : un LN freigegeben → une proposition à côté du Los ; rien n'est écrit dans le projet", () => {
    const p = projekt(); const avant = JSON.stringify(p);
    const v = abrufVorschlaegeFuerProjekt(p, [dok()]);
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ losId: "los-010", ln: "F-2026-0001", dokId: "dok-d1-1", version: 1 });
    expect(sicher(v[0].zeilen)).toEqual([["01.01.0010", 17, "stunden"], ["01.01.0020", 2, "zss"], ["01.01.0040", 8.5, "sonntag"], ["01.02.0010", 9, "stunden"], ["01.02.0020", 1, "zss"]]);
    expect(JSON.stringify(p)).toBe(avant);
  });
  it("idempotent : un LN déjà Abruf (même LN-Nr.) n'est plus proposé ; non freigegeben, Freigabe retirée, autre projet, sans numéro : rien", () => {
    expect(abrufVorschlaegeFuerProjekt(projekt([{ ln: "F-2026-0001", mengen: {} }]), [dok()])).toEqual([]);
    expect(abrufVorschlaegeFuerProjekt(projekt(), [dok({ entscheidungen: [] })])).toEqual([]);
    expect(abrufVorschlaegeFuerProjekt(projekt(), [dok({ entscheidungen: [FREIGABE, { ...FREIGABE, art: D_FREIGABE_ZURUECK, am: "2026-12-17T10:00:00.000Z" }] })])).toEqual([]);
    expect(abrufVorschlaegeFuerProjekt(projekt(), [dok({ lnProjekt: "anderes" })])).toEqual([]);
    expect(abrufVorschlaegeFuerProjekt(projekt(), [dok({ lnNummer: "" })])).toEqual([]);
    expect(abrufVorschlaegeFuerProjekt(null, [dok()])).toEqual([]);
  });
  it("la version en vigueur fait foi : v2 non libérée après v1 libérée → pas de proposition (la Freigabe n'est pas celle de v2)", () => {
    const v2 = dok({ id: "dok-d1-2", version: 2, vorgaenger: "dok-d1-1", entscheidungen: [FREIGABE] });
    expect(abrufVorschlaegeFuerProjekt(projekt(), [dok(), v2])).toEqual([]);
    expect(abrufVorschlaegeFuerProjekt(projekt(), [dok(), { ...v2, entscheidungen: [{ ...FREIGABE, version: 2 }] }])[0]).toMatchObject({ dokId: "dok-d1-2", version: 2 });
  });
  it("plusieurs Lose : losId null (la Leitung choisit le Los), LV non jugé", () => {
    const v = abrufVorschlaegeFuerProjekt(projekt([], [{ id: "a", positionen: LV, abrufe: [] }, { id: "b", positionen: LV, abrufe: [] }]), [dok()]);
    expect(v[0].losId).toBe(null);
  });
  it("abrufAusVorschlag : l'Abruf de la porte existante ({ ln, rechnungNr, datum, mengen }) — seules les lignes avec position partent", () => {
    const v = abrufVorschlaegeFuerProjekt(projekt(), [dok({ tabellen: { blatt1: [zeileDok({ nz: "3" })] } })])[0];
    expect(abrufAusVorschlag(v, { datum: "2026-12-16" })).toEqual({ ln: "F-2026-0001", rechnungNr: "", datum: "2026-12-16", mengen: { "01.01.0010": 8.5, "01.01.0020": 1 }, ausLn: { dokId: "dok-d1-1", version: 1 } });
    // la Leitung donne 0030 à la ligne « nuit » et retire la ZSS
    const i = v.zeilen.findIndex((z) => z.grund === "nacht"); const j = v.zeilen.findIndex((z) => z.position === "01.01.0020");
    expect(abrufAusVorschlag(v, { wahl: { [i]: "01.01.0030.", [j]: "" } })).toEqual({ ln: "F-2026-0001", rechnungNr: "", datum: null, mengen: { "01.01.0010": 8.5, "01.01.0030": 3 }, ausLn: { dokId: "dok-d1-1", version: 1 } });
    expect(abrufAusVorschlag({ ln: "X", zeilen: [{ position: null, menge: 3 }] })).toBe(null);
    expect(abrufAusVorschlag(null)).toBe(null);
  });
});

describe("⑦ la clé", () => {
  it("absente ou autre valeur que « an » : AUS ; « an » : AN", () => {
    expect(LN_ABRUF_VORSCHLAG_SCHALTER).toBe("projekte:ln_abruf_vorschlag_1204");
    _readFromFuerBank({}); expect(lnAbrufVorschlagAn()).toBe(false);
    _readFromFuerBank({ [LN_ABRUF_VORSCHLAG_SCHALTER]: "ja" }); expect(lnAbrufVorschlagAn()).toBe(false);
    _readFromFuerBank({ [LN_ABRUF_VORSCHLAG_SCHALTER]: "an" }); expect(lnAbrufVorschlagAn()).toBe(true);
  });
});

describe("⑧ D38 · coût : mémoïsé, < 1 s sur le plus gros projet du banc, aucun écran ne l'appelle", () => {
  it("mêmes objets → le même résultat (identité), gelé ; autre liste de documents → recalculé", () => {
    const p = projekt(); const docs = [dok()];
    const a = abrufVorschlaegeFuerProjekt(p, docs);
    expect(abrufVorschlaegeFuerProjekt(p, docs)).toBe(a);
    expect(Object.isFrozen(a)).toBe(true);
    expect(abrufVorschlaegeFuerProjekt(p, [dok()])).not.toBe(a);
    expect(abrufVorschlaegeFuerProjekt(p, [dok()])).toEqual(a);
  });
  it("un an de LN (52 LN de 7 jours × 10 personnes = 3 640 lignes) + 500 autres documents : premier calcul < 1 s, second ~0", async () => {
    const tage = ["MO", "DI", "MI", "DO", "FR", "SA", "SO"];
    const ln = (w) => dok({ id: `dok-y-${w}`, wurzel: `dok-y-${w}`, lnNummer: `F-2027-${String(w + 1).padStart(4, "0")}`, tabellen: Object.fromEntries(tage.map((t, i) => [`blatt${i + 1}`,
      [...Array.from({ length: 10 }, (_, k) => zeileDok({ name: `Person ${k} (erfunden)`, datumLang: `${i + 1}.`, tag: t, taetigkeit: ["C", "A", "A", "F", "L", "O", "M", "K", "D", "A"][k], svs: "8,5", nz: k === 3 ? "2" : null })), { leer: true }]])) });
    const docs = [...Array.from({ length: 52 }, (_, w) => ln(w)), ...Array.from({ length: 500 }, (_, i) => ({ id: `fremd-${i}`, vorlage: "X", tabellen: {} }))];
    const p = projekt();
    const t0 = performance.now(); const v = abrufVorschlaegeFuerProjekt(p, docs); const t1 = performance.now(); abrufVorschlaegeFuerProjekt(p, docs); const t2 = performance.now();
    expect(v).toHaveLength(52);
    expect(t1 - t0).toBeLessThan(1000);
    expect(t2 - t1).toBeLessThan(5);
    if (process.env.D1_MESSUNG) (await import("node:fs")).writeFileSync(process.env.D1_MESSUNG, JSON.stringify({ zeilen: 52 * 70, ersterMs: Math.round((t1 - t0) * 10) / 10, memoMs: Math.round((t2 - t1) * 1000) / 1000 }));
  });
  // Branchement D1 (M10 06.12, diffs (a)–(c) du rapport D1) : la garde « aucun importeur » devient une liste FERMÉE d'importeurs,
  // et CHAQUE montage du composant passe par la clé. L'écran AUS reste prouvé à l'octet par ln-abruf-vorschlag-1204-aus.
  it("hors clé, aucun coût au rendu : importeurs = liste fermée, et chaque <AbrufVorschlaege> est monté derrière lnAbrufVorschlagAn()", async () => {
    const { execFileSync } = await import("node:child_process");
    const { readFileSync } = await import("node:fs");
    // n°66 (C3 NP-1220) : pathspec de paie (12:06Z + grep de contenu) ; aucun fichier de paie n'est parcouru.
    const OHNE_PAIE = [];
    const treffer = execFileSync("git", ["grep", "-l", "lnAbrufTabelle", "--", "src", ...OHNE_PAIE], { encoding: "utf8" }).trim().split("\n").filter(Boolean);
    expect(treffer.filter((f) => !/__tests__\//.test(f) && f !== "src/lib/lv/lnAbrufTabelle.js").sort()).toEqual([
      "src/modules/planspiel1215/host/planspiel.gen.js",   // 15.12 · concept:planspiel_1215 : ne l'importe PAS — le CHEMIN figure comme texte dans le catalogue des fiches de la ville ; aucun calcul
      "src/modules/planspiel1215/lesen/fiche.gen.json",    // 15.12 · même catalogue, côté lecteur O7 (données JSON) : le chemin en texte, aucun import
      "src/modules/projekte/components/AbrufVorschlaege.jsx",
      "src/modules/projekte/components/LvLosePanel.jsx",
      "src/modules/projekte/components/NachtragModellPanel.jsx",
      "src/modules/projekte/components/ProjekteLage.jsx",   // 23.12 · projekte:info_standard_1223 : lnAbrufVorschlagAn seulement ; sans elle, les documents ne sont pas lus
      "src/modules/projekte/lage1223.js",   // 23.12 · même clé : abrufVorschlaegeFuerProjekt pour la ligne « freigegebene Leistungsnachweise fehlen » — monté seulement sous infoProjekteAn, rien d'écrit
      "src/modules/projekte/lnStandMassgeblich.js",   // 11.12 · projekte:ln_stand_massgeblich_1211 (096738aaf0) : la table 102 lue pour la consommation des LN ENVOYÉS — appelée seulement sous sa clé (lnStandMassgeblichAn), aucun calcul AUS
      "src/modules/zwillingRegler/q3/schichtLv.js",   // 13.12 · Q3 l.167 (239e6f7736, zwilling:q3_konzept_1213) : lit ABRUF_TABELLE / K_BUEP_GRUPPE / kBuepAn / posNr (lettre du LN → position LV) — pur, lecture seule, aucun montant, n'appelle ni abrufVorschlaegeFuerProjekt ni abrufHinzufuegen
      "src/modules/zwillingRegler/q5t7/planLv.js",    // 13.12 · t7 Q5 l.341 (538ffdb7a6, zwilling:q5_t7_1213) : ne l'importe PAS — le nom figure dans l'en-tête (renvoi documentaire à ABRUF_TABELLE) ; aucun montant
    ]);
    const nutzer = execFileSync("git", ["grep", "-l", "AbrufVorschlaege", "--", "src", ...OHNE_PAIE], { encoding: "utf8" }).trim().split("\n").filter(Boolean)
      .filter((f) => !/__tests__\//.test(f) && f !== "src/modules/projekte/components/AbrufVorschlaege.jsx")
      // 15.12 · concept:planspiel_1215 : le catalogue des fiches de la ville cite le NOM du composant en texte (planspiel.gen.js,
      //  fiche.gen.json) ; aucun des deux ne l'importe ni ne le monte
      .filter((f) => f !== "src/modules/planspiel1215/host/planspiel.gen.js" && f !== "src/modules/planspiel1215/lesen/fiche.gen.json").sort();
    expect(nutzer).toEqual(["src/modules/projekte/components/LvLosePanel.jsx", "src/modules/projekte/components/NachtragModellPanel.jsx"]);
    for (const f of nutzer) {
      const zeilen = readFileSync(f, "utf8").split("\n").filter((z) => z.includes("<AbrufVorschlaege"));
      expect(zeilen.length, f).toBe(1);
      for (const z of zeilen) expect(z, f).toMatch(/lnAbrufVorschlagAn\(\)\s*&&\s*<AbrufVorschlaege/);
    }
  });
});

describe("⑨ D38 · seuls les LN freigegeben ; un LN modifié ou retiré après confirmation : signalé, l'Abruf ne change jamais", () => {
  const bestaetigt = () => { const v = abrufVorschlaegeFuerProjekt(projekt(), [dok()])[0]; return projekt([abrufAusVorschlag(v, { datum: "2026-12-16" })]); };
  it("confirmé, LN inchangé : rien à signaler, plus de proposition", () => {
    const p = bestaetigt();
    expect(abrufAbweichungen(p, [dok()])).toEqual([]);
    expect(abrufVorschlaegeFuerProjekt(p, [dok()])).toEqual([]);
  });
  it("Freigabe retirée → « nicht_mehr_freigegeben » ; version neuve non libérée → idem ; LN disparu → « nicht_gefunden » ; l'Abruf identique", () => {
    const p = bestaetigt(); const avant = JSON.stringify(p);
    const zurueck = dok({ entscheidungen: [FREIGABE, { ...FREIGABE, art: D_FREIGABE_ZURUECK, am: "2026-12-18T10:00:00.000Z" }] });
    expect(abrufAbweichungen(p, [zurueck])).toEqual([{ losId: "los-010", ln: "F-2026-0001", art: "nicht_mehr_freigegeben", text: ABWEICHUNG_TEXT.nicht_mehr_freigegeben }]);
    expect(abrufAbweichungen(p, [dok(), dok({ id: "dok-d1-2", version: 2, vorgaenger: "dok-d1-1" })]).map((x) => x.art)).toEqual(["nicht_mehr_freigegeben"]);
    expect(abrufAbweichungen(p, [])).toEqual([{ losId: "los-010", ln: "F-2026-0001", art: "nicht_gefunden", text: ABWEICHUNG_TEXT.nicht_gefunden }]);
    expect(abrufVorschlaegeFuerProjekt(p, [zurueck])).toEqual([]);
    expect(JSON.stringify(p)).toBe(avant);
  });
  it("nouvelle version LIBÉRÉE (quantités changées) → « neue_fassung » signalé, pas de seconde proposition, l'Abruf identique", () => {
    const p = bestaetigt(); const avant = JSON.stringify(p);
    const v2 = dok({ id: "dok-d1-2", version: 2, vorgaenger: "dok-d1-1", entscheidungen: [{ ...FREIGABE, version: 2 }], tabellen: { blatt1: [zeileDok({ svs: "10" })] } });
    expect(abrufAbweichungen(p, [dok(), v2]).map((x) => x.art)).toEqual(["neue_fassung"]);
    expect(abrufVorschlaegeFuerProjekt(p, [dok(), v2])).toEqual([]);
    expect(JSON.stringify(p)).toBe(avant);
  });
  it("un Abruf saisi à la main (sans origine) n'est pas jugé (hier)", () => {
    expect(abrufAbweichungen(projekt([{ ln: "F-2026-0001", mengen: { "01.01.0010": 1 } }]), [])).toEqual([]);
  });
});

describe("⑩ D38 · idempotence de la porte : deux confirmations = un Abruf", () => {
  it("abrufHinzufuegen : le même LN-Nr. une seconde fois → le Los rendu tel quel", () => {
    const a = abrufAusVorschlag(abrufVorschlaegeFuerProjekt(projekt(), [dok()])[0]);
    const los1 = abrufHinzufuegen(a)({ id: "los-010", abrufe: [] });
    expect(los1.abrufe).toHaveLength(1);
    const los2 = abrufHinzufuegen(a)(los1);
    expect(los2).toBe(los1);
    expect(abrufHinzufuegen(null)(los1)).toBe(los1);
    expect(abrufHinzufuegen(a)({ id: "x" }).abrufe).toEqual([a]);
  });
});
