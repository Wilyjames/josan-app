// ============================================================
//  HOTFIX 21.12 (COORD2, après C2-SINN) — fix:planspiel_seit_blick_echt_1221 (host/seitHost.jsx) : le journal du haut « Seit deinem
//  letzten Blick » ne réécrit son « zuletzt gesehen » qu'au VRAI regard (refermer le journal ouvert, ou quitter la page journal
//  ouvert), plus à chaque relecture du pouls : le compte monte avec ce qui arrive depuis ce regard. AUS : le comportement d'hier.
//  DONNÉES INVENTÉES. Aucun réseau : les portes du Verlauf sont remplacées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { v: {} };
vi.mock("../../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), readFromKarte: () => KARTE.v }));

const { filStand, filLesen, filQuellen, blickGesehen, seitZeigen, merkSchluessel, seitBlickEchtAn, FIX_SEIT_BLICK_ECHT_SCHALTER } = await import("../seitHost.jsx");
const { lesenFil } = await import("../../lesen/fil.js");

const speicher = (anfang = {}) => { const m = new Map(Object.entries(anfang)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: vi.fn((k, v) => m.set(k, v)), _m: m }; };
const porten = (P) => ({ lesbar: vi.fn(async () => true), lesen: vi.fn(async () => ({ eintraege: P.eintraege, abgeschnitten: false })), speicher: () => P.sp, jetzt: vi.fn(() => P.jetzt), sichtbar: () => true });
const e = (id, ts) => ({ id, ts, domaene: "plan", aktion: "bestaetigt" });
const anzahl = (S) => lesenFil(filQuellen(S), { profil: "chefin" }).anzahl;

beforeEach(() => { KARTE.v = {}; });

describe("fix:planspiel_seit_blick_echt_1221", () => {
  it("① la clé : « an »/« ein » seulement ; carte illisible → AUS", () => {
    expect(FIX_SEIT_BLICK_ECHT_SCHALTER).toBe("fix:planspiel_seit_blick_echt_1221");
    KARTE.v = { [FIX_SEIT_BLICK_ECHT_SCHALTER]: "an" }; expect(seitBlickEchtAn()).toBe(true);
    KARTE.v = { [FIX_SEIT_BLICK_ECHT_SCHALTER]: "aus" }; expect(seitBlickEchtAn()).toBe(false);
    expect(seitBlickEchtAn(() => { throw new Error("x"); })).toBe(false);
  });

  it("② AUS : comme hier — chaque relecture (ville à l'écran) réécrit « zuletzt gesehen » (le rouge du Chef : presque toujours 0)", async () => {
    const P = { sp: speicher(), jetzt: "2026-12-21T09:00:00.000Z", eintraege: [e("a", "2026-12-21T08:00:00Z")] }, T = porten(P);
    const S = filStand("chefin", { porten: T });
    await filLesen(S, { porten: T });
    expect(P.sp.setItem).toHaveBeenCalledTimes(1);
    P.jetzt = "2026-12-21T09:01:00.000Z"; P.eintraege = [e("b", "2026-12-21T09:00:30Z")];
    await filLesen(S, { porten: T });
    expect(P.sp.setItem).toHaveBeenCalledTimes(2);
    expect(JSON.parse(P.sp._m.get(merkSchluessel("chefin"))).zuletzt).toBe("2026-12-21T09:01:00.000Z");   // le « dernier regard » = le dernier pouls
    // au prochain chargement, le fil repart de là : 0 (sauf ce qui arrive dans les secondes suivantes)
    const S2 = filStand("chefin", { porten: porten({ ...P, eintraege: [] }) }); await filLesen(S2, { porten: porten({ ...P, eintraege: [] }) });
    expect(anzahl(S2)).toBe(0);
  });

  it("③ AN : le pouls n'écrit rien ; le compte monte avec ce qui arrive ; le prochain chargement repart du dernier VRAI regard", async () => {
    KARTE.v = { [FIX_SEIT_BLICK_ECHT_SCHALTER]: "an" };
    const P = { sp: speicher({ [merkSchluessel("chefin")]: JSON.stringify({ zuletzt: "2026-12-21T07:00:00.000Z", gesehen: [] }) }), jetzt: "2026-12-21T09:00:00.000Z", eintraege: [e("a", "2026-12-21T08:00:00Z"), e("b", "2026-12-21T08:30:00Z")] }, T = porten(P);
    const S = filStand("chefin", { porten: T });
    await filLesen(S, { porten: T });
    expect(T.lesen).toHaveBeenLastCalledWith({ von: "2026-12-21T06:58:00.000Z", max: 200 });
    expect(anzahl(S)).toBe(2);
    P.jetzt = "2026-12-21T09:01:00.000Z"; P.eintraege = [e("c", "2026-12-21T09:00:30Z")];
    await filLesen(S, { porten: T });
    expect(anzahl(S)).toBe(3);
    expect(P.sp.setItem).not.toHaveBeenCalled();
    const S2 = filStand("chefin", { porten: T });   // rechargement sans avoir regardé : le même point de départ
    expect(S2.zuletzt).toBe("2026-12-21T07:00:00.000Z");
  });

  it("④ le vrai regard : tout ce qui était lu est vu, le compte repart à 0, la marge ne ramène rien ; puis il remonte", async () => {
    KARTE.v = { [FIX_SEIT_BLICK_ECHT_SCHALTER]: "an" };
    const P = { sp: speicher(), jetzt: "2026-12-21T09:00:00.000Z", eintraege: [e("a", "2026-12-21T08:00:00Z"), e("b", "2026-12-21T08:59:30Z")] }, T = porten(P);
    const S = filStand("chefin", { porten: T });
    expect(blickGesehen(S, { porten: T })).toBe(false);   // rien lu : aucun regard retenu
    await filLesen(S, { porten: T }); expect(anzahl(S)).toBe(2);
    expect(blickGesehen(S, { porten: T })).toBe(true);
    expect(anzahl(S)).toBe(0);
    expect(JSON.parse(P.sp._m.get(merkSchluessel("chefin")))).toEqual({ zuletzt: "2026-12-21T09:00:00.000Z", gesehen: ["a", "b"] });
    P.jetzt = "2026-12-21T09:05:00.000Z"; P.eintraege = [e("b", "2026-12-21T08:59:30Z"), e("c", "2026-12-21T09:04:00Z")];   // « b » revient par la marge
    await filLesen(S, { porten: T });
    expect(anzahl(S)).toBe(1);
    expect(blickGesehen(S, { porten: T, merkbar: false })).toBe(false);   // hors « Jetzt » (ZEIT) : rien n'est « vu »
  });

  it("⑤ l'écran : ouvrir puis refermer le journal = le vrai regard (le fil affiché repart à 0) ; AUS : refermer ne retient rien", async () => {
    for (const an of [true, false]) {
      KARTE.v = an ? { [FIX_SEIT_BLICK_ECHT_SCHALTER]: "an" } : {};
      const P = { sp: speicher(), jetzt: "2026-12-21T09:00:00.000Z", eintraege: [e("a", "2026-12-21T08:00:00Z")] }, T = { ...porten(P), sichtbar: () => false };
      const app = { _filPorten: T, lesen: {}, _q: {} };
      app._seit = filStand("chefin", { porten: T }); await filLesen(app._seit, { porten: T });
      app.lesen.fil = lesenFil(filQuellen(app._seit), { profil: "chefin" });
      let props = null; const wurzel = { render: (el) => { props = el.props; }, unmount: () => {} };
      const pl = { seitPlatz: () => ({ setAttribute() {}, removeAttribute() {} }) };
      seitZeigen(app, { pl, wurzelBauen: () => wurzel });
      expect(props.fil.anzahl).toBe(1);
      props.onUmschalten(); expect(app._seit.offen).toBe(true);
      props.onUmschalten(); expect(app._seit.offen).toBe(false);
      if (an) { expect(props.fil.anzahl).toBe(0); expect(P.sp.setItem).toHaveBeenCalledTimes(1); expect(app._q.fil.verlauf).toEqual([]); }
      else { expect(props.fil.anzahl).toBe(1); expect(P.sp.setItem).not.toHaveBeenCalled(); }
    }
  });
});
