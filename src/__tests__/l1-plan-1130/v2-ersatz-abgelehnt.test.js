// ============================================================
//  L1 v2 · 30.11.2026 (C03-ERSATZ) — « ersatz_abgelehnt » : le remplaçant a
//  refusé, la chaîne le DIT et propose le suivant.
//   ① AUS : aucun état, aucun geste (le dossier reste comme hier) ;
//   ② AN : l'état `ersatz_abgelehnt` nomme le refuseur et propose le premier
//      candidat qui n'est ni l'absent, ni le refuseur, ni « nicht verfügbar » ;
//   ③ AN : le geste défait les étapes 2 puis 1 par leurs portes, inscrit le
//      suivant, et les deux étapes redemandent un oui ; rejouées, elles posent
//      le suivant au plan et lui demandent SA confirmation ;
//   ④ AN : refus nommés (pas de refus, refuseur reproposé, étape 3 partie).
//  Rouge sur 0c82b4026e : le module n'existe pas (aucun état, aucun geste).
//  Monde inventé (aucun vrai nom).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { kettenRepository as K, KETTEN_KEY } from "../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../lib/ketten/abwesenheit.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const MOD = "../../lib/ketten/ersatzAbgelehnt.js";
const SCHALTER = "ketten:ersatz_abgelehnt_1130";
const ABWESEND = "Karim Muster", ERSATZ = "Adel Muster", NEIN = "Nina Muster", NAECHSTE = "Lea Muster";
const TAG = "07.12-13.12.26", DATUM = "2026-12-11", SID = "sid-musterstadt-1", SK = "b0:t4:p0";
const KONTEXT = { block: 0, tag: 4, pi: 0, weekTag: TAG, sid: SID, baustelle: "Musterstadt", abwesender: ABWESEND,
  ersatz: ERSATZ, ersatzMaId: "ma-adel", funktion: "150 SA", datum: DATUM };
const LAGE = { darfEingeplant: () => true, kundenregelGeprueft: true };
const KANDIDATEN = { gelesen: true, kandidaten: [
  { name: ABWESEND, verfuegbarkeit: "frei" }, { name: ERSATZ, maId: "ma-adel", verfuegbarkeit: "frei" },
  { name: NEIN, maId: "ma-nina", verfuegbarkeit: "nicht_verfuegbar" }, { name: NAECHSTE, maId: "ma-lea", verfuegbarkeit: "frei" },
] };
const welt = () => ({
  tag: TAG, monday: "2026-12-07",
  blocks: [{
    titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", sid: SID }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: ABWESEND, maId: "ma-karim", funktion: "150 SA" }, {}, {}] }],
  }],
});
const woche = () => planungRepository.readWeek(TAG);
const zelle = async () => (await woche()).blocks[0].pers[0].perDay[4];
const offeneCloches = async (id) => (await notificationsRepository.list({ art: "ma", id }))
  .filter((n) => n && n.typ === "schicht_bestaetigung");
const stand = (k, code) => ((k.schritte || []).find((s) => s.code === code) || {});

async function bisAbgelehnt({ st = "abgelehnt" } = {}) {
  await planungRepository.writeWeek(TAG, welt());
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-adel", name: ERSATZ }, { id: "ma-karim", name: ABWESEND },
    { id: "ma-nina", name: NEIN }, { id: "ma-lea", name: NAECHSTE }] });
  const a = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
  await K.freigeben({ ketteId: a.kette.id, schritte: ["plan_ersetzen", "bestaetigung_anfordern"] });
  for (const schritt of ["plan_ersetzen", "bestaetigung_anfordern"]) {
    const r = await K.schrittAusfuehren({ ketteId: a.kette.id, schritt, woche: await woche(), ...LAGE });
    expect(r.art, JSON.stringify(r.refus || r.fehler || null)).toBe("erledigt");
  }
  await sSet("state:conf2", { [wKey(TAG, ERSATZ)]: { schichten: { [SK]: { st } } } });
  return a.kette.id;
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: ABWESEND, von: DATUM, bis: DATUM, status: "genehmigt" }]);
  setVerlaufAkteur({ name: "Gerda Muster", drole: "master" });
});
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("C03 v2 ① · AUS : la chaîne d'hier", () => {
  it("le geste refuse (schalter_aus) et rien ne bouge : dossier, cellule, cloche", async () => {
    _readFromFuerBank({});
    const { ersatzAbgelehntWeiter, ersatzAbgelehntAn } = await import(MOD);
    expect(ersatzAbgelehntAn()).toBe(false);
    const id = await bisAbgelehnt();
    const r = await ersatzAbgelehntWeiter({ ketteId: id, naechster: NAECHSTE, naechsterMaId: "ma-lea", woche: await woche() });
    expect(r.refus && r.refus.code).toBe("ersatz_abgelehnt_schalter_aus");
    const k = await K.holen(id);
    expect(k.kontext.ersatz).toBe(ERSATZ);
    expect(stand(k, "plan_ersetzen").stand).toBe("erledigt");
    expect((await zelle()).abgerechnet).toBe(ERSATZ);
    expect(await offeneCloches("ma-adel")).toHaveLength(1);
  });
});

describe("C03 v2 ② · AN : l'état ersatz_abgelehnt et sa proposition", () => {
  it("refus du remplaçant : code ersatz_abgelehnt, refuseur nommé, suivant = premier candidat libre", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { ersatzAbgelehntLage } = await import(MOD);
    const id = await bisAbgelehnt();
    const kette = await K.holen(id);
    const dossier = await K.dossierStand({ ketteId: id });
    const lage = ersatzAbgelehntLage({ kette, dossier, kandidaten: KANDIDATEN });
    expect(lage).toEqual({ code: "ersatz_abgelehnt", abgelehnt: ERSATZ, naechster: { name: NAECHSTE, maId: "ma-lea" },
      kandidatenGelesen: true, gesperrt: [] });
    // candidats non lus : pas de « personne », un « non lu »
    expect(ersatzAbgelehntLage({ kette, dossier, kandidaten: null })).toMatchObject({ naechster: null, kandidatenGelesen: false });
  });
  it("remplaçant qui n'a pas refusé (offen) : aucun état", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { ersatzAbgelehntLage } = await import(MOD);
    const id = await bisAbgelehnt({ st: "offen" });
    expect(ersatzAbgelehntLage({ kette: await K.holen(id), dossier: await K.dossierStand({ ketteId: id }), kandidaten: KANDIDATEN })).toBeNull();
  });
});

describe("C03 v2 ③ · AN : le suivant prend la place", () => {
  it("défait 2 puis 1, inscrit le suivant, redemande les ouis ; rejoué, le suivant est au plan et reçoit SA demande", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { ersatzAbgelehntWeiter } = await import(MOD);
    const id = await bisAbgelehnt();
    const r = await ersatzAbgelehntWeiter({ ketteId: id, naechster: NAECHSTE, naechsterMaId: "ma-lea", woche: await woche() });
    expect(r.art, JSON.stringify(r.refus || r.fehler || null)).toBe("weiter");
    const k = await K.holen(id);
    expect(k.kontext.ersatz).toBe(NAECHSTE);
    expect(k.kontext.ersatzMaId).toBe("ma-lea");
    expect(k.kontext.abgelehnteErsatz.map((a) => a.name)).toEqual([ERSATZ]);
    for (const code of ["plan_ersetzen", "bestaetigung_anfordern"]) {
      expect(stand(k, code).stand).toBe("zu_genehmigen");
      expect(stand(k, code).freigabe).toBeNull();
    }
    const z = await zelle();
    expect(z.abgerechnet || "").toBe("");
    expect(z.gemeldet).toBe(ABWESEND);
    expect(await offeneCloches("ma-adel")).toHaveLength(0);
    // rien ne repart seul : sans oui neuf, l'étape 1 est refusée
    const ohneJa = await K.schrittAusfuehren({ ketteId: id, schritt: "plan_ersetzen", woche: await woche(), ...LAGE });
    expect(ohneJa.art).not.toBe("erledigt");
    await K.freigeben({ ketteId: id, schritte: ["plan_ersetzen", "bestaetigung_anfordern"] });
    for (const schritt of ["plan_ersetzen", "bestaetigung_anfordern"]) {
      const s = await K.schrittAusfuehren({ ketteId: id, schritt, woche: await woche(), ...LAGE });
      expect(s.art, JSON.stringify(s.refus || s.fehler || null)).toBe("erledigt");
    }
    expect((await zelle()).abgerechnet).toBe(NAECHSTE);
    expect(await offeneCloches("ma-lea")).toHaveLength(1);
  });
});

describe("C03 v2 ④ · AN : refus nommés, rien n'est touché", () => {
  it("pas de refus au conf2 : nicht_abgelehnt", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { ersatzAbgelehntWeiter } = await import(MOD);
    const id = await bisAbgelehnt({ st: "bestaetigt" });
    const r = await ersatzAbgelehntWeiter({ ketteId: id, naechster: NAECHSTE, woche: await woche() });
    expect(r.refus && r.refus.code).toBe("ersatz_abgelehnt_nicht_abgelehnt");
    expect((await zelle()).abgerechnet).toBe(ERSATZ);
  });
  it("le refuseur ou l'absent reproposé : schon_abgelehnt", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { ersatzAbgelehntWeiter } = await import(MOD);
    const id = await bisAbgelehnt();
    for (const n of [ERSATZ, ABWESEND.toUpperCase()]) {
      const r = await ersatzAbgelehntWeiter({ ketteId: id, naechster: n, woche: await woche() });
      expect(r.refus && r.refus.code).toBe("ersatz_abgelehnt_schon_abgelehnt");
    }
    expect((await K.holen(id)).kontext.ersatz).toBe(ERSATZ);
  });
  it("une étape au-delà de la 2 est partie : andere_schritte, la cellule et la cloche restent", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const { ersatzAbgelehntWeiter } = await import(MOD);
    const id = await bisAbgelehnt();
    const alle = await sGet(KETTEN_KEY, []);
    await sSet(KETTEN_KEY, alle.map((k) => (k.id !== id ? k : { ...k,
      schritte: k.schritte.map((s) => (s.code === "informationen" ? { ...s, stand: "erledigt" } : s)) })));
    const r = await ersatzAbgelehntWeiter({ ketteId: id, naechster: NAECHSTE, woche: await woche() });
    expect(r.refus && r.refus.code).toBe("ersatz_abgelehnt_andere_schritte");
    expect(r.gesperrt).toEqual(["informationen"]);
    expect((await zelle()).abgerechnet).toBe(ERSATZ);
    expect(await offeneCloches("ma-adel")).toHaveLength(1);
  });
});
