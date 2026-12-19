// ============================================================
//  TERRAIN O1 · 19.12.2026 — fix:lesen_ohne_schreiben_1219 : REGARDER N'ÉCRIT PAS.
//  `MaterialWaechter` et `FuhrparkWaechter` (coque Dispo, montés sans porte) posaient et retiraient des cloches chez
//  TOUT profil de bureau qui ouvrait l'app. AN : seulement chez qui a le droit d'écrire le domaine (W1-k).
//  DONNÉES INVENTÉES (plaques XX-T…, articles Test…, ids m-…). Aucun nom réel. Inventaire :
//  docs/plan-1217/terrain/LESEN-OHNE-SCHREIBEN-1219.md
//   ① AUS : ce que les sentinelles envoient et retirent = HIER (empreintes prises par ce banc sur b1eebe51f3, code d'origine).
//   ② AN, profil sans le droit (qm, lohn, statistiker, teamleiter pour Fuhrpark…) : aucun envoi, aucun retrait,
//      la Führerschein-Sentinelle reçoit une flotte « nicht gelesen ».
//   ③ AN, profil AVEC le droit : exactement HIER.
//   ④ AN, acteur pas encore connu : rien ne s'écrit.
//   ⑤ seule la valeur « an » allume (« aus », « AN », « true », vide = AUS).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";

// Paie : jamais chargée (attrape par NOM, règle du surveillant) — mêmes formes que les bancs c2.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
// Les autres modules de paie atteints TRANSITIVEMENT (fuhrpark/logic.js → kraftstoff/logic.js → woche.js ; arbeitstage.js →
// urlaubRegel.js → lohnEinstellungenWirkung.js ; …) : remplacés par un module vide, par NOM, jamais ouverts (liste trouvée en
// rejouant le banc sous le surveillant jusqu'à 0 refus). HIER (b1eebe51f3) et ce code jouent sous la MÊME attrape.
const PAIE_LEER = vi.hoisted(() => () => new Proxy({}, { has: () => true,
  get: (_, k) => (k === "then" ? undefined : k === "__esModule" ? true : k === "default" ? {} : () => undefined) }));
vi.mock("../../lib/woche.js", () => PAIE_LEER());
vi.mock("../../lib/lohnEinstellungenWirkung.js", () => PAIE_LEER());
vi.mock("../../modules/lohn/nachweis.js", () => PAIE_LEER());
vi.mock("../../lib/lohn.js", () => PAIE_LEER());

const Z = vi.hoisted(() => ({ fp: null, mat: null, sendeAlle: [], raeumeAuf: [], weg: [], uhr: { aktiv: false, uebernommen: [] } }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useEffect: (f) => { f(); }, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => Z.fp }));
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => Z.mat }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsBackend: () => "tables",
  notificationsRepository: {
    sendeAlle: vi.fn(async (l) => { Z.sendeAlle.push(JSON.parse(JSON.stringify(l))); return l; }),
    raeumeAuf: vi.fn(async (o) => { Z.raeumeAuf.push(JSON.parse(JSON.stringify(o))); }),
    meldungenVomTyp: vi.fn(async () => []),
    zurueckziehenAlle: vi.fn(async (l) => { Z.weg.push(l); }),
  },
}));
vi.mock("../../modules/notifications/waechterUhr.js", async (orig) => ({ ...(await orig()), waechterUhrLesen: vi.fn(async () => Z.uhr) }));

import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import FuhrparkWaechter from "../../modules/fuhrpark/components/FuhrparkWaechter.jsx";
import MaterialWaechter from "../../modules/material/components/MaterialWaechter.jsx";
import * as G from "../../lib/waechterGate.js";

const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const J = "2026-12-04T05:00:00.000Z";
const KEY = "fix:lesen_ohne_schreiben_1219";
const FLOTTE = {
  geladen: true, lesefehler: false,
  fahrzeuge: [
    { id: "fz45", kennzeichen: "XX-T 45", name: "Kombi", status: "verfuegbar", tuevBis: "2027-01-18" },
    { id: "fz20", kennzeichen: "XX-T 20", status: "verfuegbar", tuevBis: "2026-12-24" },
    { id: "fz5", kennzeichen: "XX-T 5", name: "Bus", status: "verfuegbar", tuevBis: "2026-12-09" },
    { id: "fzab", kennzeichen: "XX-T AB", status: "verfuegbar", tuevBis: "2026-12-01", mitarbeiterId: "m-9" },
  ],
  protokolle: [{ id: "p1", fahrzeugId: "fz45", art: "uebernahme", maId: "m-1", maName: "Test Fahrer Eins" }],
  zuordnungen: [{ mitarbeiterId: "m-2", mitarbeiterName: "Test Fahrer Zwei" }],
  fahrzeugAnfragen: [],
  fuehrerscheine: { "m-2": { gueltigBis: "2026-12-20" }, "m-4": { gueltigBis: "2026-11-30" } },
};
const MAT = {
  laedt: false,
  inventar: [{ id: "a-leer", name: "Testbake", bestand: 2, mindest: 3 }, { id: "a-gut", name: "Testlampe", bestand: 10, mindest: 2 }],
  bewegungen: [{ id: "b1", artikelId: "a-leer", typ: "ausgabe", menge: 2, baustelle: "Test-Baustelle", empfaenger: "Test Fahrer Eins", empfaengerId: "m-1", ts: "2026-11-10T07:00:00.000Z" }],
  rueckgaben: [], vorschlagEntscheidungen: {},
};
const MA = [{ id: "m-1", name: "Test Fahrer Eins" }];
// Empreintes d'HIER : ce banc joué sur b1eebe51f3 (code d'origine, sans la clé), mêmes données, même horloge.
const HIER = { fuhrpark: "06a57e42a5b9f677fe0ae570876fc9c3", material: "a49a629ef3141199c564ad3b85b4b920" };

const ruhig = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 0)); };
async function lauf(fn) {
  Z.sendeAlle = []; Z.raeumeAuf = []; Z.weg = [];
  vi.useFakeTimers({ now: new Date(J), toFake: ["Date"] });
  let el; try { el = fn(); } finally { vi.useRealTimers(); }
  await ruhig();
  return { senden: Z.sendeAlle, raeumen: Z.raeumeAuf, weg: Z.weg, el };
}
const fuhrpark = () => lauf(() => { Z.fp = JSON.parse(JSON.stringify(FLOTTE)); return FuhrparkWaechter({ data: null, mitarbeiter: [] }); });
const material = () => lauf(() => { Z.mat = JSON.parse(JSON.stringify(MAT)); return MaterialWaechter({ weeks: [], mitarbeiter: MA }); });
const spur = (r) => md5({ senden: r.senden, raeumen: r.raeumen, weg: r.weg });
const karte = (extra = {}) => _readFromFuerBank({ "fuhrpark:fz02_fristen_glocken": "an", ...extra });
const als = (drole) => setVerlaufAkteur(drole == null ? null : { name: "Test Büro", rolle: drole, drole });

beforeEach(() => { Z.uhr = { aktiv: false, uebernommen: [] }; karte(); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); });

describe("O1 · ① AUS : les sentinelles d'hier, chez tous", () => {
  it("profil sans droit (qm) : envois et retraits = hier (md5)", async () => {
    als("qm");
    const f = await fuhrpark(); const m = await material();
    if (process.env.O1_ZEIGEN) console.log("HIER", JSON.stringify({ fuhrpark: spur(f), material: spur(m) }));
    expect(f.senden.flat().length + f.raeumen.length, "AUS : la sentinelle Fuhrpark écrit (hier)").toBeGreaterThan(0);
    expect(m.senden.flat().length + m.raeumen.length, "AUS : la sentinelle Material écrit (hier)").toBeGreaterThan(0);
    expect(spur(f)).toBe(HIER.fuhrpark);
    expect(spur(m)).toBe(HIER.material);
  });
  it("les portes rendent vrai pour tout profil, la source est le MÊME objet", () => {
    for (const p of ["", "qm", "lohn", "statistiker", "mitarbeiter"]) {
      expect(G.materialWaechterAktiv(p)).toBe(true); expect(G.fuhrparkWaechterAktiv(p)).toBe(true);
    }
    const q = { geladen: true }; expect(G.quelleNurMitRecht(q, G.fuhrparkWaechterAktiv("qm"))).toBe(q);
  });
});

describe("O1 · ② AN, profil qui ne fait que regarder : rien ne s'écrit", () => {
  for (const p of ["qm", "lohn", "statistiker", "verwaltung"]) {
    it(`${p} : ni envoi ni retrait (Fuhrpark, Material)`, async () => {
      karte({ [KEY]: "an" }); als(p);
      const f = await fuhrpark(); const m = await material();
      expect(f.senden).toEqual([]); expect(f.raeumen).toEqual([]); expect(f.weg).toEqual([]);
      expect(m.senden).toEqual([]); expect(m.raeumen).toEqual([]); expect(m.weg).toEqual([]);
      expect(f.el && f.el.props && f.el.props.fp && f.el.props.fp.geladen, "la Führerschein-Sentinelle voit « nicht gelesen »").toBe(false);
    });
  }
  it("teamleiter : Material refusé (ordre du propriétaire 24.10), Fuhrpark refusé", async () => {
    karte({ [KEY]: "an" }); als("teamleiter");
    const f = await fuhrpark(); const m = await material();
    expect(f.senden).toEqual([]); expect(m.senden).toEqual([]); expect(m.raeumen).toEqual([]);
  });
});

describe("O1 · ③ AN, profil avec le droit : exactement hier", () => {
  it("material → Material = hier ; Fuhrpark muet", async () => {
    karte({ [KEY]: "an" }); als("material");
    const m = await material(); const f = await fuhrpark();
    expect(spur(m)).toBe(HIER.material); expect(f.senden).toEqual([]); expect(f.raeumen).toEqual([]);
  });
  it("fuhrpark → Fuhrpark = hier ; Material muet", async () => {
    karte({ [KEY]: "an" }); als("fuhrpark");
    const f = await fuhrpark(); const m = await material();
    expect(spur(f)).toBe(HIER.fuhrpark); expect(m.senden).toEqual([]); expect(m.raeumen).toEqual([]);
  });
  it("chefin → les deux = hier", async () => {
    karte({ [KEY]: "an" }); als("chefin");
    const f = await fuhrpark(); const m = await material();
    expect(spur(f)).toBe(HIER.fuhrpark); expect(spur(m)).toBe(HIER.material);
  });
});

describe("O1 · ④ AN, acteur pas encore connu", () => {
  it("rien ne s'écrit", async () => {
    karte({ [KEY]: "an" }); als(null);
    const f = await fuhrpark(); const m = await material();
    expect(f.senden).toEqual([]); expect(f.raeumen).toEqual([]); expect(m.senden).toEqual([]); expect(m.raeumen).toEqual([]);
  });
});

describe("O1 · ⑤ seule « an » allume", () => {
  for (const v of ["aus", "AN", "true", ""]) {
    it(`« ${v} » = AUS`, async () => {
      karte({ [KEY]: v }); als("qm");
      expect(G.lesenOhneSchreibenAn()).toBe(false);
      const f = await fuhrpark(); const m = await material();
      expect(spur(f)).toBe(HIER.fuhrpark); expect(spur(m)).toBe(HIER.material);
    });
  }
});
