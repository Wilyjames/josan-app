// ============================================================
//  M40-P8 · 06.12.2026 — LIBELLÉS DES LIENS S104–S108 pour la Leitung (porte visuelle D9 des accroches T15-bis :
//  3 défauts relevés, lot à part demandé par M3 07:49Z). Un défaut par commit, banc rouge avant / vert après.
//   ⓪ clé AUS : la vue Verbindungen, les textes des 170 propositions d'hier (un par lien du catalogue complet AUS) et
//      les sources des liens = les md5 pris sur la base ec0ec82ce7 AVANT ce lot (à l'octet) ;
//   ① « Planänderung » : la source du fait plan:fahrt_nach_planaenderung s'écrit avec son umlaut ;
//   ② titre lisible : la source des 5 liens est un libellé allemand, jamais l'id brut du fait (« plan:… », « _ ») ;
//   ③ Anlass juste par lien : la nature de l'OBJET du fait (Schicht, Fahrzeugbedarf, Unterkunft, Fahrgemeinschaft,
//      Materialmeldung), plus « Baustelle » pour les cinq ; plan:baustelle_abgeschlossen garde « Baustelle » ;
//   ④ (remarque de RC, M3 09:22Z) le texte de S108 montré à la Leitung ne parle ni de « Fakt » ni d'« Objekt » (termes
//      techniques) : le Stand est « mit der Meldung mitgelesen » ;
//  DONNÉES INVENTÉES (ids d'app). Aucun nom de personne, aucune donnée de paie.
// ============================================================
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as DV from "../../lib/zwilling/drahtVorschlaege.js";
import { DRAHT_T15BIS_1204, T15BIS_SCHALTER } from "../../lib/zwilling/drahtT15bis.js";
import { verbindungenSicht, verbindungTitel } from "../../modules/tagesbericht/netzVerbindungen.js";
import { vorschlagText, drahtQuelleText } from "../../modules/tagesbericht/netzVorschlaege.js";

const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const D = Object.fromEntries(DRAHT_T15BIS_1204.map((d) => [d.id, d]));
const OBJEKT = { S104: "sid-lib-1", S105: "ma-lib-1.20261130", S106: "ma-lib-2.20261204", S107: "fg-lib-1", S108: "ne-lib-1" };
const zeile = (d, objekt) => ({ tun: "starten", ablauf_id: d.nach, nr: null, anlass: `${d.von.slice("ereignis:".length)}:${objekt}`,
  quelle: d.von, draht_id: d.id, stufe: 1, objekt });
const anText = (id) => { _readFromFuerBank({ [T15BIS_SCHALTER]: "an" }); return vorschlagText(zeile(D[id], OBJEKT[id])); };
afterEach(() => { _readFromFuerBank(null); });

describe("⓪ clé AUS : le rendu d'hier à l'octet (md5 pris sur la base ec0ec82ce7, avant ce lot)", () => {
  it("vue Verbindungen, textes des propositions, sources des liens", () => {
    _readFromFuerBank({});
    const kat = DV.drahtKatalog(true, Object.fromEntries(Object.values(DV.DRAHT_T45_SCHALTER).map((k) => [k, true])));
    expect(kat).toHaveLength(170);
    const texte = kat.map((d) => vorschlagText({ tun: "starten", ablauf_id: String(d.nach).split("#")[0], nr: null, anlass: "x:o-1", quelle: d.von, draht_id: d.id, stufe: 1, objekt: "o-1" }));
    expect(md5(verbindungenSicht([]))).toBe("81a3c46e7653cf428bde67d2648aeb76");
    expect(md5(texte)).toBe("23f8951c1df7f4ea69fde692e7e48ad5");
    expect(md5(kat.map((d) => drahtQuelleText(d.von)))).toBe("daf55494420644e6691b255c30a3808b");
  });
});

describe("① « Planänderung » avec son umlaut (S107)", () => {
  it("la source du lien et la Quelle de la proposition", () => {
    expect(drahtQuelleText(D.S107.von)).toBe("Ereignis · Fahrt nach Planänderung");
    expect(verbindungTitel(D.S107, { modelle: [{ id: "fahrgemeinschaft_ausfall", name: "Fahrgemeinschaft fällt aus" }] }))
      .toBe("Ereignis · Fahrt nach Planänderung → startet Fahrgemeinschaft fällt aus");
    const t = anText("S107");
    expect(t.quelle).toBe("Ereignis · Fahrt nach Planänderung");
    const { anlassRoh, ...sichtbar } = t;   // anlassRoh : la clé brute, en attribut seulement (jamais montrée)
    expect(anlassRoh).toBe("plan:fahrt_nach_planaenderung:fg-lib-1");
    expect(JSON.stringify(sichtbar)).not.toMatch(/planaenderung/i);
  });
});

const M5 = [{ id: "problem_baustelle", name: "Problem auf der Baustelle" }, { id: "fahrzeug_nehmen", name: "Fahrzeug nehmen" },
  { id: "unterkunft", name: "Unterkunft" }, { id: "fahrgemeinschaft_ausfall", name: "Fahrgemeinschaft fällt aus" }, { id: "material_verlust", name: "Material verloren" }];
const QUELLE = { S104: "Ereignis · Schicht mit Problem-Status", S105: "Ereignis · Fahrzeug benötigt", S106: "Ereignis · Unterkunft fehlt",
  S107: "Ereignis · Fahrt nach Planänderung", S108: "Ereignis · Material nicht bereit" };
describe("② titre lisible : jamais l'id brut du fait (S104–S108)", () => {
  for (const id of Object.keys(QUELLE)) {
    it(id, () => {
      expect(drahtQuelleText(D[id].von)).toBe(QUELLE[id]);
      const titel = verbindungTitel(D[id], { modelle: M5 });
      expect(titel).toBe(`${QUELLE[id]} → startet ${M5.find((m) => m.id === D[id].nach).name}`);
      expect(titel).not.toMatch(/plan:|_/);
      expect(anText(id).quelle).toBe(QUELLE[id]);
    });
  }
  it("la vue Verbindungen sous la clé AN : aucun titre avec « plan: »", () => {
    _readFromFuerBank({ [T15BIS_SCHALTER]: "an" });
    const e = verbindungenSicht([], { modelle: M5 }).eintraege.filter((x) => D[x.id]);
    expect(e.map((x) => x.id)).toEqual(Object.keys(QUELLE));
    for (const x of e) expect(x.titel, x.id).not.toMatch(/plan:|_/);
  });
});

const ANLASS = { S104: "Schicht", S105: "Fahrzeugbedarf", S106: "Unterkunft", S107: "Fahrgemeinschaft", S108: "Materialmeldung" };
describe("③ Anlass juste par lien (S104–S108)", () => {
  for (const id of Object.keys(ANLASS)) it(id, () => { expect(anText(id).anlass).toBe(ANLASS[id]); });
  it("plan:baustelle_abgeschlossen (D2 d'hier) garde « Baustelle »", () => {
    _readFromFuerBank({});
    expect(vorschlagText({ tun: "starten", ablauf_id: "x", nr: null, anlass: "plan:baustelle_abgeschlossen:b-1", quelle: "ereignis:plan:baustelle_abgeschlossen",
      draht_id: null, stufe: 1, objekt: "b-1" }).anlass).toBe("Baustelle");
  });
});

const WENN_S108 = "Material als nicht erhalten gemeldet und noch nicht übergeben; ob Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen, wird mit der Meldung mitgelesen (vom Server gelesen)";
describe("④ texte de S108 sans « Fakt » ni « Objekt » (remarque RC)", () => {
  it("la proposition et la vue Verbindungen (clé AN)", () => {
    expect(anText("S108").wenn).toBe(WENN_S108);
    _readFromFuerBank({ [T15BIS_SCHALTER]: "an" });
    const e = verbindungenSicht([], { modelle: M5 }).eintraege.find((x) => x.id === "S108");
    expect(e.wenn).toBe(WENN_S108);
    expect(`${e.wenn} ${anText("S108").wenn}`).not.toMatch(/Fakt|Objekt/);
  });
});
