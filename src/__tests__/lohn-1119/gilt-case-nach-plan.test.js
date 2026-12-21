// ============================================================
//  LOHN 19.11.2026 — M3.paie x30i, décision M3 duez (via M6) : sous lohn:zb_fremd_schreiben_1118, une entrée
//  EXISTANTE garde son ort à la Meldung ; or la paie (istGilt.statusMapMitAbrechnung) confirmait la case
//  `${weekTag}_${bi}_${d}_${pi}` de l'ORT STOCKÉ. pi bouge quand une ligne est ajoutée au-dessus : la case
//  confirmée devenait celle d'un collègue.
//  REMÈDE 1 : clé lohn:gilt_case_nach_plan_1119 — la case PAR LE PLAN (Einsatz → zeitbefundId → entrée, comme
//  adapter#mitZusatz). REMÈDE 2 : zusatzBasis réduit à l'entrée d'un AUTRE (session MA) ; sa propre entrée et le
//  bureau gardent l'ort de la ligne. À jouer sous TZ=Europe/Berlin ET TZ=UTC. Personnes et contenus INVENTÉS.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { emptyBlock } from "../../lib/woche.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { ABRECHNUNG_GILT_SCHALTER, GILT_CASE_NACH_PLAN_SCHALTER, statusMapMitAbrechnung } from "../../modules/lohn/istGilt.js";
import { statusMapAlle, berechneLohnMonat } from "../../modules/lohn/logic.js";
import { lohnEinsaetzeAus } from "../../modules/lohn/lohnMonatQuelle.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { zusatzBasis, zbFremd } from "../../modules/zeitbefund/repository.js";
import { ABRECHNUNG_OHNE_SID_SCHALTER } from "../../modules/zeitbefund/adapter.js";
import { zeitbefundId } from "../../modules/zeitbefund/logic.js";

const TAG = "09.11-15.11.26", TAG_ISO = "2026-11-09";
const ER = "Testperson Alpha", KOLLEGE = "Testperson Beta", SAKRA = "Testperson Sakra";
const ABR = { id: "k1", art: "abrechnung", kategorie: "einsatz_nicht_erfasst", text: "erfunden", akteur: "Lohnbuero", minuten: 480, version: 1, ts: "2026-11-10T10:00:00Z" };
const ORT = (pi) => ({ weekTag: TAG, bi: 0, d: 0, pi });
const sd = { mitarbeiter: [{ id: "m1", name: ER }, { id: "m2", name: KOLLEGE }, { id: "m3", name: SAKRA }], loehne: { m1: { "100 SI": 20 }, m2: { "100 SI": 20 }, m3: { "150 SA": 22 } } };
const MA = "mitarbeiter";

//  la semaine : bloc 0, lundi, une Schicht 07:00-15:00 (sid « s1 » ou sans sid) ; `namen` = les lignes dans l'ordre (pi)
function woche(namen, { sid = "s1" } = {}) {
  const b = emptyBlock(); b.titles[0] = "BAU-ERFUNDEN";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", sid };   // sid "" : une cellule sans sid (emptyBlock en pose un sinon)
  b.pers = namen.map(([n, f]) => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: f, gemeldet: n, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
  return { tag: TAG, monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}
const AVANT = [[ER, "100 SI"], [SAKRA, "150 SA"]];                             // ER en pi 0
const APRES = [[KOLLEGE, "100 SI"], [ER, "100 SI"], [SAKRA, "150 SA"]];         // une ligne ajoutée au-dessus : ER en pi 1, KOLLEGE en pi 0
const zelle = (pi) => `${TAG}_0_0_${pi}`;

//  l'entrée stockée de ER (décompte du Lohn), écrite quand ER était en pi 0
const idVon = (sid) => zeitbefundId({ sid, tag: TAG_ISO, person: { name: ER } });
const eintrag = (sid) => ({ [idVon(sid)]: { sid: sid || null, tag: TAG_ISO, person: { name: ER, maId: null }, ort: ORT(0), quellen: {}, korrekturen: [ABR], klaerungRef: null, ts: "2026-11-10T10:00:00Z" } });
//  la VRAIE Meldung du Sakra (repository.melden → zusatzBasis, person/ort de la LIGNE du plan, maId de la Durchführung)
function meldung(Z, sid, an) {
  const id = idVon(sid), alt = Z[id];
  const z = zusatzBasis(alt, { sid, tag: TAG_ISO, person: { name: ER, maId: "m1" }, ort: ORT(1) }, an, { id, wer: SAKRA, rolle: MA });
  z.quellen = { ...z.quellen, praesenz: { kanal: "sakra", wer: SAKRA, wann: "2026-11-09T09:00:00Z" } }; z.ts = "2026-11-09T09:00:00Z";
  return { ...Z, [id]: z };
}
const karte = (data, Z) => statusMapMitAbrechnung(statusMapAlle(data, {}, {}), Z, data);
const st = (m, pi) => (m.get(zelle(pi)) || {}).st || "offen";

beforeEach(() => { schalter.an = {}; lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, true); });
afterEach(() => { lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, null); lohnEntscheidSetzen(GILT_CASE_NACH_PLAN_SCHALTER, null); });

describe(`lohn:gilt_case_nach_plan_1119 · la case confirmée par un décompte est trouvée par le PLAN (TZ=${process.env.TZ || "?"})`, () => {
  for (const sid of ["s1", ""]) {
    it(`LE TROU puis le remède (${sid ? "mit sid" : "ohne sid"}) : la ligne passe de pi 0 à pi 1, Meldung du Sakra`, () => {
      if (!sid) schalter.an = { [ABRECHNUNG_OHNE_SID_SCHALTER]: true };
      const data = { weeks: [woche(APRES, { sid })] };
      //  AUS (zb_fremd AUS) : la ligne réécrit l'ort (pi 1) → la case de ER est confirmée, celle du collègue reste offen
      const zAus = meldung(eintrag(sid), sid, false);
      expect(zAus[idVon(sid)].ort.pi).toBe(1);
      const mAus = karte(data, zAus);
      expect([st(mAus, 0), st(mAus, 1)], "AUS").toEqual(["offen", "bestaetigt"]);
      //  AN (zb_fremd AN, case par l'ort stocké) : l'entrée garde pi 0 → LA CASE DU COLLÈGUE est confirmée (le trou)
      const zAn = meldung(eintrag(sid), sid, true);
      expect(zAn[idVon(sid)].ort.pi).toBe(0);
      const mTrou = karte(data, zAn);
      expect([st(mTrou, 0), st(mTrou, 1)], "le trou x30i").toEqual(["bestaetigt", "offen"]);
      //  REMÈDE 1 : la case par le plan → la case de ER, quel que soit l'ort stocké
      lohnEntscheidSetzen(GILT_CASE_NACH_PLAN_SCHALTER, true);
      for (const [n, Z] of [["ort pi 0 (AN)", zAn], ["ort pi 1 (AUS)", zAus]]) {
        const m = karte(data, Z);
        expect([st(m, 0), st(m, 1)], n).toEqual(["offen", "bestaetigt"]);
        expect(m.get(zelle(1))).toMatchObject({ durchAbrechnung: true });
      }
    });
  }

  it("pas de double confirmation : ER planifié deux fois dans la même Schicht → UNE case (la première ligne fait foi)", () => {
    lohnEntscheidSetzen(GILT_CASE_NACH_PLAN_SCHALTER, true);
    const data = { weeks: [woche([[KOLLEGE, "100 SI"], [ER, "100 SI"], [ER, "200 AR"], [SAKRA, "150 SA"]])] };
    const m = karte(data, eintrag("s1"));
    expect([0, 1, 2, 3].map((pi) => st(m, pi))).toEqual(["offen", "bestaetigt", "offen", "offen"]);
    //  une entrée sans Einsatz au plan ne confirme rien ; un refus humain gagne
    expect(st(karte({ weeks: [woche([[KOLLEGE, "100 SI"]])] }, eintrag("s1")), 0)).toBe("offen");
    const refus = new Map([[zelle(1), { st: "abgelehnt" }]]);
    expect(statusMapMitAbrechnung(refus, eintrag("s1"), data)).toBe(refus);
  });

  //  Tickets bas M3 f41a / M3.paie 763t (mutants survivants) : décompte de 0 minute ; repli sans sid par le PLAN.
  it("ticket A · un décompte de 0 minute (entier ≥ 0) confirme aussi par le plan ; un négatif, non", () => {
    lohnEntscheidSetzen(GILT_CASE_NACH_PLAN_SCHALTER, true);
    const data = { weeks: [woche(APRES)] };
    const mit = (minuten) => ({ [idVon("s1")]: { ...eintrag("s1")[idVon("s1")], korrekturen: [{ ...ABR, minuten }] } });
    const null0 = karte(data, mit(0));
    expect([st(null0, 0), st(null0, 1)], "0 minute").toEqual(["offen", "bestaetigt"]);
    expect(null0.get(zelle(1))).toMatchObject({ durchAbrechnung: true });
    expect([st(karte(data, mit(-1)), 1), st(karte(data, mit(1.5)), 1)], "−1 et 1,5").toEqual(["offen", "offen"]);
  });

  it("ticket A · REPLI SANS SID par le plan : la cellule n'a pas de sid (Einsatz t:…), l'entrée est rangée sous s:… — trouvée seulement sous zeitbefund:abrechnung_ohne_sid", () => {
    lohnEntscheidSetzen(GILT_CASE_NACH_PLAN_SCHALTER, true);
    const data = { weeks: [woche(APRES, { sid: "" })] };
    //  l'entrée de ER sous sa clé s:… (écrite par la Zeiterfassung), sa case (weekTag/bi/d) = celle de l'Einsatz
    const Z = { [idVon("s-alt")]: { ...eintrag("s-alt")[idVon("s-alt")], ort: ORT(0) } };
    expect(idVon("")).toMatch(/^t:/); expect(Object.keys(Z)[0]).toMatch(/^s:/);
    schalter.an = {};   // repli AUS : rien n'est trouvé, rien n'est confirmé
    expect([st(karte(data, Z), 0), st(karte(data, Z), 1)], "repli AUS").toEqual(["offen", "offen"]);
    schalter.an = { [ABRECHNUNG_OHNE_SID_SCHALTER]: true };   // repli AN : la case de ER (pi 1), pas celle du collègue (pi 0)
    const m = karte(data, Z);
    expect([st(m, 0), st(m, 1)], "repli AN").toEqual(["offen", "bestaetigt"]);
    //  deux entrées candidates dans la même case → le repli exige l'unicité : rien
    const zwei = { ...Z, [idVon("s-b")]: { ...eintrag("s-b")[idVon("s-b")], ort: ORT(2) } };
    expect(st(karte(data, zwei), 1), "deux candidates").toBe("offen");
  });

  it("brut/versé IDENTIQUE sur un mois sans déplacement : clé AN = clé AUS, au centime", () => {
    const data = { weeks: [woche(AVANT)] }, Z = eintrag("s1");
    const rechne = () => {
      const m = karte(data, Z);
      return { karte: [...m.entries()].sort(), lohn: berechneLohnMonat({ einsaetze: lohnEinsaetzeAus(data), sd, konfig: { nurBestaetigt: true }, ist: {}, monat: "2026-11", befund: befundKarte({ ist: {}, zusatz: Z }), statusMap: m }).rows.map((r) => [r.name, r.netMin, r.grund, r.brutto]) };
    };
    const aus = rechne();
    lohnEntscheidSetzen(GILT_CASE_NACH_PLAN_SCHALTER, true);
    const an = rechne();
    expect(an).toEqual(aus);
    expect(aus.lohn.find((r) => r[0] === ER), "ER est payé (480 min décomptées)").toBeTruthy();
  });

  it("AUS (défaut) ou sans data.weeks : le calcul d'aujourd'hui, objet pour objet", () => {
    const data = { weeks: [woche(APRES)] }, Z = meldung(eintrag("s1"), "s1", true);
    const roh = statusMapAlle(data, {}, {});
    const heute = statusMapMitAbrechnung(roh, Z);
    expect(statusMapMitAbrechnung(roh, Z, data)).toEqual(heute);
    lohnEntscheidSetzen(GILT_CASE_NACH_PLAN_SCHALTER, true);
    expect(statusMapMitAbrechnung(roh, Z)).toEqual(heute);   // sans plan : aujourd'hui
    lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, false);
    expect(statusMapMitAbrechnung(roh, Z, data)).toBe(roh);  // lohn:abrechnung_gilt_bestaetigt_1117 AUS : la carte telle quelle
  });

  it("REMÈDE 2 : zusatzBasis ne garde l'identité stockée que pour l'entrée d'un AUTRE (session MA) ; sa propre entrée et le bureau prennent la ligne", () => {
    const alt = eintrag("s1")[idVon("s1")], id = idVon("s1");
    const zeile = { sid: "s1", tag: TAG_ISO, person: { name: ER, maId: "m1" }, ort: ORT(1) };
    expect(zbFremd(alt, { id, wer: SAKRA, rolle: MA })).toBe(true);
    expect(zusatzBasis(alt, zeile, true, { id, wer: SAKRA, rolle: MA }).ort).toEqual(ORT(0));             // un autre : la sienne
    expect(zusatzBasis(alt, zeile, true, { id, wer: ER, rolle: MA }).ort).toEqual(ORT(1));                // sa propre entrée : la ligne
    expect(zusatzBasis(alt, zeile, true, { id, wer: "  testperson   ALPHA ", rolle: MA }).ort).toEqual(ORT(1));   // nom replié
    expect(zusatzBasis(alt, zeile, true, { id, wer: "Lohnbuero", rolle: "lohn" }).ort).toEqual(ORT(1));    // bureau : la ligne
    expect(zusatzBasis(alt, zeile, true, { id, wer: "Leitung", rolle: "einsatzleiter" }).person).toEqual({ name: ER, maId: "m1" });
    expect(zusatzBasis(alt, zeile, false, { id, wer: SAKRA, rolle: MA }).ort).toEqual(ORT(1));            // AUS : la ligne
    expect(zusatzBasis(null, zeile, true, { id, wer: SAKRA, rolle: MA }).ort).toEqual(ORT(1));            // nouvelle : la ligne
    //  sans person.name stocké : la part |p: de la clé décide (comme le serveur)
    const ohneName = { ...alt, person: { name: "", maId: null } };
    expect(zbFremd(ohneName, { id: `t:${TAG_ISO}|p:${SAKRA}`, wer: SAKRA, rolle: MA })).toBe(false);
    expect(zbFremd(ohneName, { id: `t:${TAG_ISO}|p:${ER}`, wer: SAKRA, rolle: MA })).toBe(true);
  });
});
