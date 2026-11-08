// ============================================================
//  29.10.2026 · K4-NOTIF-WERKZEUGE (Koordinator #43 6501224852 ; benannte
//  Ausnahme #43 6500319819 Punkt 2) — DIE GLOCKEN-WÄCHTER ZIEHEN NUR
//  HINFÄLLIGE GLOCKEN ZURÜCK, NIE EINE IM SOLL.
//
//  Unter read_from["notifications:kv"] = "aus" liest `meldungenVomTyp` die
//  Tabelle (glocke_meldungen) statt der Kopie `state:notifv2` (Analyse
//  PRÜFER-17, #36 6500235324) : beim Mounten sehen MaterialWaechter und
//  FuhrparkWaechter nun Tabellenzeilen und rufen glocke_zurueckziehen. Das ist
//  die benannte Ausnahme von « Lesen schreibt nie » (lib/leseAufrufe.js,
//  `glocken_waechter`) — und sie gilt NUR, solange jeder Rückzug hinfällig ist.
//
//  Die Bank spielt die ECHTEN Wächter (React auf seine Effekte reduziert, wie
//  r33-der-waechter-raeumt-vor-dem-lesen) über das ECHTE notificationsRepository
//  (raeumeAuf → hinfaelligeMeldungIds, hinfaelligeUebernommenIds,
//  zurueckziehenAlle) ; gefälscht sind nur die Hooks der Quelle, der Schalter
//  und der Server (rpc : eine Tabelle im Speicher). In BEIDEN Stellungen
//  (kv : die Kopie, aus : die Tabelle) :
//   ① eine Glocke im Soll — was der Wächter selbst gerade sendet, und die
//     Übernahme-Glocke eines Trägers, der noch trägt — wird nie zurückgezogen ;
//   ② jede hinfällige Glocke wird zurückgezogen, genau sie.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aus: false, tabelle: new Map(), aufrufe: [], material: null, fuhrpark: null }));

vi.mock("react", () => ({
  useEffect: (f) => { f(); },
  useMemo: (f) => f(),
  useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications" && faux.aus };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-k4w" } } } }) },
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      if (nom === "glocke_senden") {
        for (const n of args.p_liste || []) faux.tabelle.set(String(n.id), { ...n, weg: false });
        return { data: { geschrieben: (args.p_liste || []).length, empfaenger: (args.p_liste || []).length }, error: null };
      }
      if (nom === "glocke_meldungen") {
        const typen = args.p_typen;
        const zeilen = [...faux.tabelle.values()].filter((z) => !z.weg && (!typen || typen.includes(z.typ)))
          .map((z) => ({ id: "row-" + z.id, quelle_id: z.id, an: z.an, typ: z.typ, prioritaet: "info", titel: z.titel || "", text: z.text || "",
            ziel: null, deadline: null, daten: {}, created_at: "2026-08-18T08:00:00.000Z" }));
        return { data: zeilen, error: null };
      }
      if (nom === "glocke_zurueckziehen") {
        let n = 0;
        for (const id of args.p_ids || []) { const z = faux.tabelle.get(String(id)); if (z && !z.weg) { z.weg = true; n++; } }
        return { data: n, error: null };
      }
      return { data: null, error: null };   // glocke_unveraendert_lesen u. a. : nichts « schon da »
    },
  },
}));
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => faux.material }));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => faux.fuhrpark }));

import { notificationsRepository, _gesendetVergessen } from "../../modules/notifications/repository.js";
import { uebernommenId, UEBERNOMMEN_PRAEFIX } from "../../modules/notifications/ereignisse.js";
import MaterialWaechter from "../../modules/material/components/MaterialWaechter.jsx";
import FuhrparkWaechter from "../../modules/fuhrpark/components/FuhrparkWaechter.jsx";

const JETZT = new Date("2026-08-19T01:55:00Z");
const warte = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };

let store;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(JETZT);
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.aus = false; faux.tabelle = new Map(); faux.aufrufe = [];
  _gesendetVergessen();
});
afterEach(() => { vi.useRealTimers(); delete globalThis.localStorage; });

/** Die Welt vor dem Mounten : dieselben Glocken in der Tabelle UND in der Kopie. */
function posiere(glocken) {
  faux.tabelle = new Map(glocken.map((n) => [n.id, { ...n, weg: false }]));
  store["state:notifv2"] = JSON.stringify(glocken.map((n) => ({ created_at: "2026-08-18T08:00:00.000Z", prioritaet: "info", ...n })));
  faux.aufrufe = [];
  _gesendetVergessen();
}
const gesendet = () => faux.aufrufe.filter((x) => x.nom === "glocke_senden").flatMap((x) => x.args.p_liste || []);
const zurueckgezogen = () => faux.aufrufe.filter((x) => x.nom === "glocke_zurueckziehen").flatMap((x) => x.args.p_ids || []).map(String);

// ------------------------------------------------------------
//  MATERIAL — zwei Träger halten Material einer beendeten Baustelle (n°266),
//  ein zweiter Artikel liegt unter dem Mindestbestand (S43).
// ------------------------------------------------------------
const A = "a-funk", A2 = "a-kabel", BAU = "T10-BAU-CONFIRM";
const ID_B = "t14-ma-b", ID_C = "t14-ma-c";
const ART = { id: A, name: "FINALTEST Funkgerät", bestand: 5, mindest: 1, standort: "Lager", kategorie: "sonstiges" };
const ART2 = { id: A2, name: "Kabeltrommel", bestand: 1, mindest: 3, standort: "Lager", kategorie: "sonstiges" };
const WEEKS = [{ tag: "10.08-16.08", monday: "2026-08-10", blocks: [{ titles: [BAU], days: [
  { uhrzeit: "08:00-16:00" }, {}, {}, {}, {}, {}, { uhrzeit: "08:00-16:00" }] }] }];
const BEWEGUNGEN = [
  { id: "b-1", artikelId: A, typ: "ausgabe", menge: 2, baustelle: BAU, empfaenger: "T14-MA-B", empfaengerId: ID_B, ts: "2026-08-19T01:11:00Z" },
  { id: "b-2", artikelId: A, typ: "ausgabe", menge: 1, baustelle: BAU, empfaenger: "T14-MA-C", empfaengerId: ID_C, ts: "2026-08-19T01:11:30Z" },
];
const MITARBEITER = [{ id: ID_B, name: "T14-MA-B" }, { id: ID_C, name: "T14-MA-C" }];
const POSITION = { artikelId: A, baustelle: BAU };
/** Die Übernahme-Glocken der beiden Träger : vom GESTE gesendet, nicht vom
 *  Wächter — sie stehen im Soll, solange der Träger trägt. */
const UEBERNOMMEN_SOLL = [ID_B, ID_C].map((id) => ({ id: uebernommenId(id, POSITION), an: "ma:" + id, typ: "material_ausgegeben", titel: "Material übernommen" }));
const MATERIAL_HINFAELLIG = [
  // ein Artikel, der nicht mehr draußen ist (n°266)
  { id: "material-rg-faellig:a-weg:t10-bau-confirm:2026-08-12:dispo", an: "dispo:material", typ: "material_rueckgabe_faellig", titel: "Material-Rückgabe fällig" },
  // ein Träger, der nichts mehr trägt (n°268)
  { id: `${UEBERNOMMEN_PRAEFIX}${A}:t10-bau-confirm:ma:t14-ma-x`, an: "ma:t14-ma-x", typ: "material_ausgegeben", titel: "Material übernommen" },
  // ein Artikel über dem Mindestbestand (S43)
  { id: "material-bestand:" + A, an: "dispo:material", typ: "material_bestand_niedrig", titel: "Mindestbestand unterschritten" },
];
const material = () => { faux.material = { laedt: false, inventar: [ART, ART2], bewegungen: BEWEGUNGEN, rueckgaben: [], vorschlagEntscheidungen: [] }; };

// ------------------------------------------------------------
//  FUHRPARK — Fahrzeug A : TÜV in 20 Tagen (Stufe 30) ; B ist weg.
// ------------------------------------------------------------
const TUEV_A = "2026-09-08";
const FUHRPARK_HINFAELLIG = [
  { id: "fz-tuev:B:2026-09-01:30:dispo:fuhrpark", an: "dispo:fuhrpark", typ: "fz_tuev", titel: "TÜV-Termin planen" },
  { id: "fz-tuev:A:2026-03-01:abgelaufen:dispo:chefin", an: "dispo:chefin", typ: "fz_tuev", titel: "TÜV ist ABGELAUFEN" },   // die alte TÜV-Frist, inzwischen erneuert
];
const fuhrpark = () => { faux.fuhrpark = { geladen: true, fahrzeuge: [{ id: "A", kennzeichen: "KA-A 1", name: "Sprinter", tuevBis: TUEV_A, status: "aktiv" }] }; };

/** Erster Lauf auf leerer Welt : was der Wächter sendet, ist sein Soll. */
async function sollVon(waechter) {
  posiere([]);
  waechter();
  await warte();
  expect(zurueckgezogen(), "leere Welt : nichts zurückzuziehen").toEqual([]);
  return gesendet().map((n) => ({ id: String(n.id), an: n.an, typ: n.typ, titel: n.titel, text: n.text }));
}

for (const stellung of ["kv", "aus"]) {
  describe(`Stellung ${stellung} — der Wächter zieht nur Hinfälliges zurück`, () => {
    beforeEach(() => { faux.aus = stellung === "aus"; });

    it("MaterialWaechter : ① kein Soll-Rückzug, ② genau die hinfälligen", async () => {
      material();
      const lauf = () => MaterialWaechter({ weeks: WEEKS, mitarbeiter: MITARBEITER });
      const gesendetSoll = await sollVon(lauf);
      // die Regel emittiert hier zwei Familien : Rückgabe fällig (zwei Träger + Dispo) und Mindestbestand (Kabel)
      expect(gesendetSoll.filter((n) => n.typ === "material_rueckgabe_faellig").length).toBe(3);
      expect(gesendetSoll.filter((n) => n.typ === "material_bestand_niedrig").map((n) => n.id)).toEqual(["material-bestand:" + A2]);
      const soll = [...gesendetSoll, ...UEBERNOMMEN_SOLL];
      posiere([...soll, ...MATERIAL_HINFAELLIG]);
      lauf();
      await warte();
      const weg = zurueckgezogen();
      expect(weg.filter((id) => soll.some((n) => n.id === id)), "eine Glocke im Soll wurde zurückgezogen").toEqual([]);
      expect([...new Set(weg)].sort()).toEqual(MATERIAL_HINFAELLIG.map((n) => n.id).sort());
      if (stellung === "aus") for (const n of soll) expect(faux.tabelle.get(n.id).weg, n.id).toBe(false);
      // die Quelle des Wächters folgt dem Schalter : aus = Tabelle, kv = Kopie
      expect(faux.aufrufe.some((x) => x.nom === "glocke_meldungen")).toBe(stellung === "aus");
    });

    it("FuhrparkWaechter : ① kein Soll-Rückzug, ② genau die hinfälligen", async () => {
      fuhrpark();
      const gesendetSoll = await sollVon(() => FuhrparkWaechter());
      // Stufe 60 und 30 sind beide überschritten ; seit Audit 09-M1 (K3-FUHRPARK-M, 30.10.2026)
      // steht nur die TIEFSTE erreichte Stufe im Soll, je zwei Empfänger (vorher beide : bis 6 Glocken)
      expect(gesendetSoll.map((n) => n.id).sort()).toEqual([30].flatMap((st) => ["chefin", "fuhrpark"].map((r) => `fz-tuev:A:${TUEV_A}:${st}:dispo:${r}`)).sort());
      posiere([...gesendetSoll, ...FUHRPARK_HINFAELLIG]);
      FuhrparkWaechter();
      await warte();
      const weg = zurueckgezogen();
      expect(weg.filter((id) => gesendetSoll.some((n) => n.id === id)), "eine Glocke im Soll wurde zurückgezogen").toEqual([]);
      expect([...new Set(weg)].sort()).toEqual(FUHRPARK_HINFAELLIG.map((n) => n.id).sort());
    });

    it("③ raeumeAuf (der gemeinsame Weg) : Soll bleibt, Hinfälliges geht — auch wenn das Soll NUR in der Tabelle steht", async () => {
      const soll = { id: `fz-tuev:A:${TUEV_A}:30:dispo:fuhrpark`, an: "dispo:fuhrpark", typ: "fz_tuev", titel: "TÜV" };
      posiere([soll, FUHRPARK_HINFAELLIG[0]]);
      if (stellung === "aus") store["state:notifv2"] = "[]";   // die eingefrorene Kopie kennt beide nicht
      const r = await notificationsRepository.raeumeAuf({ praefix: "fz-tuev:", typen: ["fz_tuev"], sollIds: [soll.id] });
      expect(r.ids).toEqual([FUHRPARK_HINFAELLIG[0].id]);
      expect(zurueckgezogen()).toEqual([FUHRPARK_HINFAELLIG[0].id]);
    });
  });
}

// ------------------------------------------------------------
//  Der Vermerk in der Liste der benannten Ausnahmen von « Lesen schreibt nie »
//  (lib/leseAufrufe.js, gelesen von scripts/r33/boot-bank/bank.mjs --waechter).
// ------------------------------------------------------------
describe("benannte Ausnahme `glocken_waechter`", () => {
  it("deckt glocke_zurueckziehen mit Obergrenze 5 je Seitenladung — und kein Senden", async () => {
    const { benannteAusnahme, BENANNTE_AUSNAHMEN } = await import("../../lib/leseAufrufe.js");
    expect(BENANNTE_AUSNAHMEN.map((a) => a.name)).toContain("glocken_waechter");
    const z = new Map();
    for (let i = 0; i < 5; i++) expect(benannteAusnahme("rpc/glocke_zurueckziehen", { zaehler: z })).toBe("glocken_waechter");
    expect(benannteAusnahme("rpc/glocke_zurueckziehen", { zaehler: z })).toBe(null);
    expect(benannteAusnahme("rpc/glocke_senden", { zaehler: new Map() })).toBe(null);   // nur im Vorlauf (erststart)
    expect(benannteAusnahme("state:notifv2", { zaehler: new Map() })).toBe(null);
  });
});
