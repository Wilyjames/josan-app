// ============================================================
//  CONCEPT V2 · §14.5 Terrain (C3 20.12.2026, clé concept:v2_empfaenger_pruefung_1220) — banc du lot.
//   ① clé AUS (absente = RÉFÉRENCE calculée ici ; "aus", "AN", "1", true) : torPruefen et gesteZulaessig rendent le même JSON, sur
//      une grille de gestes réels de l'inventaire et des gestes connus, avec ou sans champ `empfaenger`.
//   ② clé AN : sans destinataire lisible, l'exécution reste bloquée (« Empfänger nicht gelesen ») ; absent → « Abwesend » seulement,
//      remplaçant contrôlé ; présent → comme la référence.
//   ③ le contrôle ne débloque jamais rien : tout ce que la référence bloque reste identique ; seul « allein » peut devenir bloqué.
//   ④ aucun motif d'absence, aucun nom, aucun identifiant dans les textes ; module pur.
//  Données de banc, aucune donnée de prod. UTC et Europe/Berlin.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { torPruefen, WEITERE_GESTEN } from "../../ausfuehrung/tore.js";
import { gesteZulaessig, MEISTER, domaeneSchluessel } from "../zulaessigkeit.js";
import { INVENTAR } from "../../../autopilotRessourcen/inventar.js";
import { EMPFAENGER_SCHLUESSEL, EMPFAENGER_TEXT, empfaengerPruefen, empfaengerNoetig, empfaengerPruefungAn } from "../empfaenger1220.js";

const T = 1000000;
const KARTE = { "concept:v2_ausfuehrung_1216": "an", "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an", "autopilot:verw_1214": "an", "autopilot:terrain_1214": "an" };
const mit = (karte, wert) => (wert === undefined ? { ...karte } : { ...karte, [EMPFAENGER_SCHLUESSEL]: wert });
const DA = { gelesen: true, abwesend: false };
const EMPF = [undefined, null, {}, DA, { gelesen: true, abwesend: true }, { gelesen: true, abwesend: true, vertretung: { gelesen: true, abwesend: false } },
  { gelesen: true, abwesend: true, vertretung: { gelesen: true, keine: true } }, { gelesen: true, abwesend: true, vertretung: { gelesen: true, abwesend: true } }];
const GESTEN = [...INVENTAR.map((e) => e.id), ...Object.keys(WEITERE_GESTEN), "gibt_es_nicht"];

function toreFaelle() {
  const out = [];
  for (const geste of GESTEN) for (const stufe of [2, 3, 4, 5]) for (const empf of [...EMPF, "ohne"]) for (const modul of [undefined, "terrain"])
    for (const [recht, ja, ank] of [[true, null, null], [true, { version: "v1" }, null], [true, null, { zeit: T, nein: false }], [undefined, null, null]]) {
      const op = { geste, version: "v1", ...(modul ? { modul } : {}), ...(empf === "ohne" ? {} : { empfaenger: empf }) };
      out.push({ op, lage: { stufen: { res: stufe, verw: stufe, terrain: stufe }, jetzt: T + 2000 }, o: { recht, ja, ankuendigung: ank } });
    }
  return out;
}
const TORE = toreFaelle();
const tor = (f, wert) => torPruefen(f.op, { ...f.lage, karte: mit(KARTE, wert) }, f.o);

const RECHT = { verantwortlich: true, ausfuehrend: true };
const ZKARTE = { [MEISTER]: "an", ...Object.fromEntries(["plan", "terrain", "res", "verw", "komm"].map((d) => [domaeneSchluessel(d), "an"])) };
function zulFaelle() {
  const out = [];
  for (const domaene of ["terrain", "plan", "res", "verw", "komm", "projekte"]) for (const n of [2, 3, 4, 5]) for (const empf of [...EMPF, "ohne"])
    for (const recht of [RECHT, null]) {
      const g = { id: `${domaene}:schritt`, domaene, noetig: 4, ...(empf === "ohne" ? {} : { empfaenger: empf }) };
      out.push({ g, lage: { seite: { global: n }, recht, quellen: { plan: "gelesen" }, jetzt: "2026-12-16T10:00:00Z", zustimmung: { ja: true } } });
    }
  return out;
}
const ZUL = zulFaelle();
const zul = (f, wert) => gesteZulaessig(f.g, { ...f.lage, karte: mit(ZKARTE, wert) });

describe("① clé AUS : identique à la référence (clé absente), à l'octet", () => {
  it(`torPruefen : ${TORE.length} cas × 4 valeurs ≠ "an"`, () => {
    let n = 0; let allein = 0;
    for (const f of TORE) {
      const ref = JSON.stringify(tor(f, undefined));
      if (JSON.parse(ref).modus === "allein") allein += 1;
      for (const w of ["aus", "AN", "1", true]) { expect(JSON.stringify(tor(f, w))).toBe(ref); n += 1; }
    }
    expect(n).toBe(TORE.length * 4);
    expect(allein).toBeGreaterThan(0);   // la grille atteint bien l'exécution
  });
  it(`gesteZulaessig : ${ZUL.length} cas × 4 valeurs ≠ "an"`, () => {
    let koennte = 0;
    for (const f of ZUL) {
      const ref = JSON.stringify(zul(f, undefined));
      if (JSON.parse(ref).koennte) koennte += 1;
      for (const w of ["aus", "AN", "1", true]) expect(JSON.stringify(zul(f, w))).toBe(ref);
    }
    expect(koennte).toBeGreaterThan(0);
  });
  it("la clé ne s'allume que sur « an » d'une carte lue", () => {
    expect(empfaengerPruefungAn({ [EMPFAENGER_SCHLUESSEL]: "an" })).toBe(true);
    for (const k of [null, undefined, {}, { [EMPFAENGER_SCHLUESSEL]: "AN" }, { [EMPFAENGER_SCHLUESSEL]: true }]) expect(empfaengerPruefungAn(k)).toBe(false);
  });
});

describe("② clé AN : destinataire réel et remplaçant, avant l'exécution", () => {
  const basis = { lage: { stufen: { res: 4 }, jetzt: T }, o: { recht: true } };
  const geste = INVENTAR.find((e) => torPruefen({ geste: e.id }, { ...basis.lage, karte: KARTE }, basis.o).modus === "allein").id;
  const OHNE = Symbol("clé absente");
  const run = (op, wert = "an") => torPruefen({ geste, ...op }, { ...basis.lage, karte: mit(KARTE, wert === OHNE ? undefined : wert) }, basis.o);
  it("tore : sans destinataire lisible → bloqué « Empfänger nicht gelesen »", () => {
    for (const e of [undefined, null, {}, { gelesen: false, abwesend: false }, { gelesen: true }]) {
      const r = run({ empfaenger: e });
      expect(r.modus).toBe("vorschlag");
      expect(r.grund).toBe("Empfänger nicht gelesen: nur Vorschlag.");
    }
    expect(run({ modul: "terrain" })).toMatchObject({ modus: "vorschlag", grund: "Empfänger nicht gelesen: nur Vorschlag." });
  });
  it("tore : présent → exécution comme la référence ; absent → remplaçant contrôlé", () => {
    const ref = run({ empfaenger: DA }, OHNE);
    expect(ref.empfaenger).toBeUndefined();
    expect(run({ empfaenger: DA })).toEqual({ ...ref, empfaenger: "empfaenger" });
    expect(run({ empfaenger: EMPF[5] })).toEqual({ ...ref, empfaenger: "vertretung" });
    expect(run({ empfaenger: EMPF[4] })).toMatchObject({ modus: "vorschlag", grund: `${EMPFAENGER_TEXT.vertretungNichtGelesen}: nur Vorschlag.` });
    expect(run({ empfaenger: EMPF[6] })).toMatchObject({ modus: "vorschlag", grund: `${EMPFAENGER_TEXT.keineVertretung}: nur Vorschlag.` });
    expect(run({ empfaenger: EMPF[7] })).toMatchObject({ modus: "vorschlag", grund: `${EMPFAENGER_TEXT.vertretungAbwesend}: nur Vorschlag.` });
    expect(JSON.stringify(run({}))).toBe(JSON.stringify(run({}, OHNE)));   // geste hors terrain, sans champ : rien ne change
  });
  it("zulässigkeit : terrain sans destinataire → blocage point 2 ; présent → comme la référence ; remplaçant → hinweis", () => {
    const L = { seite: { global: 4 }, recht: RECHT, quellen: { plan: "gelesen" }, jetzt: "2026-12-16T10:00:00Z" };
    const z = (g, wert = "an") => gesteZulaessig({ id: "terrain:x", domaene: "terrain", ...g }, { ...L, karte: mit(ZKARTE, wert === OHNE ? undefined : wert) });
    expect(z({}, OHNE).koennte).toBe(true);
    const r = z({});
    expect(r.koennte).toBe(false);
    expect(r.blockaden).toEqual([{ punkt: 2, code: "empfaenger_nicht_gelesen", text: "Empfänger nicht gelesen", quelle: "empfaenger" }]);
    expect(r.text).toBe("Läuft nicht von allein · Empfänger nicht gelesen");
    expect(JSON.stringify(z({ empfaenger: DA }))).toBe(JSON.stringify(z({ empfaenger: DA }, OHNE)));
    const v = z({ empfaenger: EMPF[5] });
    expect(v.koennte).toBe(true);
    expect(v.hinweise[0]).toBe(EMPFAENGER_TEXT.vertretung);
    expect(z({ empfaenger: EMPF[7] }).blockaden.map((x) => x.code)).toEqual(["vertretung_abwesend"]);
    const plan = gesteZulaessig({ id: "plan:x", domaene: "plan" }, { ...L, karte: mit(ZKARTE, "an") });
    expect(JSON.stringify(plan)).toBe(JSON.stringify(gesteZulaessig({ id: "plan:x", domaene: "plan" }, { ...L, karte: mit(ZKARTE, undefined) })));
  });
});

describe("③ le contrôle ne débloque jamais rien", () => {
  it("tore : tout ce qui n'est pas « allein » dans la référence reste identique ; « allein » reste « allein » ou devient « vorschlag »", () => {
    let blockiert = 0;
    for (const f of TORE) {
      const ref = tor(f, undefined); const an = tor(f, "an");
      if (ref.modus !== "allein") { expect(JSON.stringify(an)).toBe(JSON.stringify(ref)); continue; }
      if (an.modus === "allein") { const { empfaenger, ...rest } = an; expect(rest).toEqual(ref); expect(["empfaenger", "vertretung", undefined]).toContain(empfaenger); }
      else { expect(an.modus).toBe("vorschlag"); blockiert += 1; }
    }
    expect(blockiert).toBeGreaterThan(0);
  });
  it("zulässigkeit : les blocages de la référence restent tous ; koennte ne passe jamais de false à true", () => {
    for (const f of ZUL) {
      const ref = zul(f, undefined); const an = zul(f, "an");
      expect(an.blockaden.filter((x) => x.quelle !== "empfaenger")).toEqual(ref.blockaden);
      if (!ref.koennte) expect(an.koennte).toBe(false);
    }
  });
});

describe("④ textes et pureté", () => {
  it("seulement « Abwesend », aucun motif, aucun nom, aucun identifiant", () => {
    const texte = Object.values(EMPFAENGER_TEXT).join(" | ");
    expect(texte).not.toMatch(/krank|urlaub|frei|schulung|elternzeit|kur\b|grund|motiv/i);
    expect(texte).not.toMatch(/[0-9a-f]{8}-|\bid\b|_/i);
    for (const e of EMPF) expect(Object.values(EMPFAENGER_TEXT)).toContain(empfaengerPruefen(e).text);
    expect(empfaengerNoetig({ domaene: "terrain" }) && empfaengerNoetig({ modul: "terrain" }) && empfaengerNoetig({ op: { empfaenger: null } })).toBe(true);
    expect(empfaengerNoetig({ domaene: "res", op: {} })).toBe(false);
  });
  it("module pur : aucun import, aucune lecture réseau, aucune écriture", () => {
    const s = readFileSync(new URL("../empfaenger1220.js", import.meta.url), "utf8");
    expect(/^import /m.test(s)).toBe(false);
    expect(s).not.toMatch(/\brpc\(|\.rpc\(|await |fetch\(|insert |update |supabase/);
  });
});
