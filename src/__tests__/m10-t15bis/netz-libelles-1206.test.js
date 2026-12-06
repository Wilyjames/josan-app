// ============================================================
//  M40-P8 · 06.12.2026 — LIBELLÉS DES LIENS S104–S108 pour la Leitung (porte visuelle D9 des accroches T15-bis :
//  3 défauts relevés, lot à part demandé par M3 07:49Z). Un défaut par commit, banc rouge avant / vert après.
//   ⓪ clé AUS : la vue Verbindungen et les textes des 170 propositions d'hier = les md5 pris sur la base (titres / Quelle masqués
//      depuis le lot netz-libelles-alt, qui change le texte des sources plus anciennes ; avant : à l'octet, texte compris) ;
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

describe("⓪ clé AUS : la structure du rendu d'hier (md5 de la base, titres / Quelle masqués)", () => {
  // M40-P8 (06.12) : jusqu'au lot netz-libelles-alt, ce ⓪ exigeait aussi le TEXTE à l'octet (md5 81a3c46e… / 23f8951c… / daf55494…).
  // Le lot alt change, comme demandé par M3 (09:45Z, « rendu ne changeant que le texte »), la source des liens plus anciens ;
  // ⓪ garde l'exigence sur tout le reste (ids, ordre, groupes, « neu », Stand, Anlass, wenn), mêmes md5 que netz-libelles-alt ⓪.
  it("vue Verbindungen et textes des propositions, hors titres et Quelle", () => {
    _readFromFuerBank({});
    const kat = DV.drahtKatalog(true, Object.fromEntries(Object.values(DV.DRAHT_T45_SCHALTER).map((k) => [k, true])));
    expect(kat).toHaveLength(170);
    const maske = (x, k) => JSON.parse(JSON.stringify(x), (key, v) => (k.includes(key) ? "·" : v));
    const texte = kat.map((d) => vorschlagText({ tun: "starten", ablauf_id: String(d.nach).split("#")[0], nr: null, anlass: "x:o-1", quelle: d.von, draht_id: d.id, stufe: 1, objekt: "o-1" }));
    expect(md5(maske(verbindungenSicht([]), ["titel"]))).toBe("8093a8c43ae97cdaa8f38491654609ec");
    expect(md5(maske(texte, ["quelle"]))).toBe("8295bcc33f33e9bb7da66ee5454e12fd");
    // M40-P8 (06.12) netz-libelles-alt 0fix (RC, validé M3 11:20Z) : ET le rendu COMPLET du nouvel état, à l'octet — sans cela, la Quelle
    // des autres sortes (kalender, schritt, ende, autres ereignis) n'était plus fixée nulle part. md5(JSON.stringify), valeurs de RC = les miennes.
    expect(md5(verbindungenSicht([]))).toBe("fb4d414b4789f6b3cf2f6303d3ac3f56");
    expect(md5(texte)).toBe("1b7d8c663416e851a882c2531191cb40");
    expect(md5(kat.map((d) => drahtQuelleText(d.von)))).toBe("47bd8ca06c46d36dd29f0337ef8157cc");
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
