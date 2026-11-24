// ============================================================
//  24.11.2026 · n°1065e (M8) — cloche « zurückgezogen » pour une ABSAGE (décision du propriétaire 22.11 20:04Z,
//  DECISIONS-PROPRIETAIRE:14). Team › fil Disposition (maTeamB1/DispoFaden.jsx) : le Mitarbeiter supprime (🗑, < 30 min)
//  la ligne « ✋ ABSAGE · … » que « Kann nicht » a écrite ; sous la clé glocke:absage_zurueckziehen_1124 = "an", les
//  cloches `ma-meldung:<msgId>:dispo:<rolle>` de CETTE Absage partent au retrait (zurueckziehenAlle), après le verdict.
//  Clé absente / autre valeur : aucun appel, setMsgs reçu tel quel (aujourd'hui). Le vrai geste 🗑 est joué (rendu à plat).
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import * as React from "react";

const KARTE = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../lib/frage.js", () => ({ frage: async () => true }));
const ZURUECK = [];
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { zurueckziehenAlle: async (ids) => { ZURUECK.push([...ids]); return { entfernt: ids.length }; } },
}));

const { default: DispoFaden } = await import("../../modules/maTeamB1/DispoFaden.jsx");
const A = await import("../../modules/notifications/absageZurueck1124.js");
const { maMeldungNotifs } = await import("../../modules/notifications/maMeldung.js");

const SCHALTER = "glocke:absage_zurueckziehen_1124";
const ME = { id: "ma-31" };
const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
const ABSAGE = { id: "abs-1", maId: "ma-31", name: "MA-31", from: "ma", topic: "allgemein", text: "✋ ABSAGE · Teststadt · Mittwoch 25.11.: krank", ts: vor(5), rd: false, rm: true };
const NORMAL = { id: "txt-1", maId: "ma-31", name: "MA-31", from: "ma", topic: "allgemein", text: "Komme 10 Minuten später", ts: vor(4), rd: false, rm: true };
const NOTFALL = { id: "nf-1", maId: "ma-31", name: "MA-31", from: "ma", topic: "problem", text: "🚨 NOTFALL-STANDORT von MA-31: https://maps.google.com/?q=1,2", ts: vor(3), rd: false, rm: true };
const MSGS = [ABSAGE, NORMAL, NOTFALL];
const ROLLEN = ["disposition", "teamleiter"];

function flach(Comp, props) {
  const I = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const alt = I.H;
  const init = (v) => (typeof v === "function" ? v() : v);
  I.H = {
    useState: (v) => [init(v), () => {}], useReducer: (r, a, f) => [f ? f(a) : a, () => {}],
    useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }),
    useEffect: () => {}, useLayoutEffect: () => {}, useInsertionEffect: () => {},
    useContext: (c) => c._currentValue, useId: () => ":r0:", useDebugValue: () => {},
    useSyncExternalStore: (s, g) => g(), useTransition: () => [false, (f) => f()], useDeferredValue: (v) => v,
  };
  try { return Comp(props); } finally { I.H = alt; }
}
function alle(n, aus = []) {
  if (Array.isArray(n)) { n.forEach((x) => alle(x, aus)); return aus; }
  if (!n || typeof n !== "object" || !n.props) return aus;
  aus.push(n);
  alle(React.Children.toArray(n.props.children), aus);
  return aus;
}
const ruhe = () => new Promise((r) => setTimeout(r, 0));
/** Le geste 🗑 « Löschen » sous le message `id`, joué pour de vrai ; rend les appels de setMsgs. */
async function loeschenGeste(id, urteil = true) {
  const setMsgs = vi.fn(() => Promise.resolve(urteil));
  const baum = flach(DispoFaden, { me: ME, name: "MA-31", msgs: MSGS, setMsgs, toast: () => {} });
  const knopf = alle(baum).find((n) => n.props["data-a"] === "w-dispo-del" && n.props["data-v"] === id);
  expect(knopf, "le 🗑 est à l'écran").toBeTruthy();
  await knopf.props.onClick();
  await ruhe(); await ruhe();
  return setMsgs;
}

beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; ZURUECK.length = 0; });

describe("n°1065e · les règles pures", () => {
  it("une Absage se reconnaît à la ligne que « Kann nicht » écrit ; ni un message ordinaire, ni un Notfall, ni la Dispo", () => {
    expect(A.istAbsageNachricht(ABSAGE)).toBe(true);
    expect(A.istAbsageNachricht(NORMAL)).toBe(false);
    expect(A.istAbsageNachricht(NOTFALL)).toBe(false);
    expect(A.istAbsageNachricht({ ...ABSAGE, from: "dispo" })).toBe(false);
    expect(A.istAbsageNachricht({ ...ABSAGE, id: "" })).toBe(false);
  });
  it("les ids retirés sont EXACTEMENT ceux posés à l'envoi (même fabrique maMeldungNotifs)", () => {
    const gesendet = maMeldungNotifs("absage", { msgId: ABSAGE.id, text: ABSAGE.text, rollen: ROLLEN }).map((n) => n.id);
    expect(A.absageGlockenIds(ABSAGE, ROLLEN)).toEqual(gesendet);
    expect(gesendet).toEqual(["ma-meldung:abs-1:dispo:disposition", "ma-meldung:abs-1:dispo:teamleiter"]);
    expect(A.absageGlockenIds(NOTFALL, ROLLEN)).toEqual([]);
  });
  it("AUS : absageGlockeZurueck n'appelle rien ; verdict false ou qui lève : rien non plus", async () => {
    const repo = { zurueckziehenAlle: vi.fn(async () => ({ entfernt: 1 })) };
    expect(await A.absageGlockeZurueck(ABSAGE, { repo, rollen: ROLLEN })).toEqual({ entfernt: 0, ids: [] });
    expect(await A.absageGlockeZurueck(ABSAGE, { an: true, repo, rollen: ROLLEN, urteil: Promise.resolve(false) })).toEqual({ entfernt: 0, ids: [] });
    expect(await A.absageGlockeZurueck(ABSAGE, { an: true, repo, rollen: ROLLEN, urteil: Promise.reject(new Error("x")) })).toEqual({ entfernt: 0, ids: [] });
    expect(repo.zurueckziehenAlle).not.toHaveBeenCalled();
  });
  it("une porte qui lève ne fait pas lever le geste", async () => {
    const repo = { zurueckziehenAlle: async () => { throw new Error("glocke_zurueckziehen: 503"); } };
    const w = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await A.absageGlockeZurueck(ABSAGE, { an: true, repo, rollen: ROLLEN })).toEqual({ entfernt: 0, ids: A.absageGlockenIds(ABSAGE, ROLLEN) });
    w.mockRestore();
  });
});

describe("n°1065e · le geste 🗑 du fil Disposition", () => {
  it("clé absente (aujourd'hui) : l'Absage supprimée garde sa cloche — aucun retrait, setMsgs inchangé", async () => {
    const setMsgs = await loeschenGeste(ABSAGE.id);
    expect(setMsgs).toHaveBeenCalledTimes(1);
    expect(setMsgs.mock.calls[0][0](MSGS)).toEqual([NORMAL, NOTFALL]);
    expect(ZURUECK).toEqual([]);
  });
  it("clé à une autre valeur (« ein », « aus ») : AUS", async () => {
    for (const v of ["ein", "aus", "true"]) {
      KARTE[SCHALTER] = v;
      await loeschenGeste(ABSAGE.id);
    }
    expect(ZURUECK).toEqual([]);
  });
  it("clé « an » : l'Absage supprimée retire SES cloches (une par profil qui écrit le plan), et elles seules", async () => {
    KARTE[SCHALTER] = "an";
    const setMsgs = await loeschenGeste(ABSAGE.id);
    expect(setMsgs.mock.calls[0][0](MSGS)).toEqual([NORMAL, NOTFALL]);
    expect(ZURUECK).toHaveLength(1);
    expect(ZURUECK[0]).toEqual(A.absageGlockenIds(ABSAGE));
    expect(ZURUECK[0].length).toBeGreaterThan(0);
    expect(ZURUECK[0].every((id) => id.startsWith("ma-meldung:abs-1:dispo:"))).toBe(true);
  });
  it("clé « an » : un message ordinaire ou un NOTFALL supprimé ne retire rien (la cloche Notfall reste, voulu)", async () => {
    KARTE[SCHALTER] = "an";
    await loeschenGeste(NORMAL.id);
    await loeschenGeste(NOTFALL.id);
    expect(ZURUECK).toEqual([]);
  });
  it("clé « an » : suppression refusée par le serveur (verdict false) → la cloche reste", async () => {
    KARTE[SCHALTER] = "an";
    await loeschenGeste(ABSAGE.id, false);
    expect(ZURUECK).toEqual([]);
  });
});
